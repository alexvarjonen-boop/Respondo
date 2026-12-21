// Automatic request follow-up reminders, not marketing consent or external mail.
// Only recent outstanding requests are eligible, and activation is per workspace.
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function validateFollowupSettings(p={}){
 if(p.confirm!==true||typeof p.enabled!=='boolean'||![24,48,72,168].includes(Number(p.delayHours)))throw new TypeError('Confirm activation and choose a supported delay');
 return {enabled:p.enabled,delayHours:Number(p.delayHours)};
}
export async function ensureFollowupSchema(db){
 await db.query(`CREATE TABLE IF NOT EXISTS public.respondo_followup_settings(
 tenant_id UUID PRIMARY KEY REFERENCES public.tenants(id) ON DELETE CASCADE,
 enabled BOOLEAN NOT NULL DEFAULT FALSE,delay_hours INT NOT NULL DEFAULT 48 CHECK(delay_hours IN (24,48,72,168)),
 enabled_at TIMESTAMPTZ,updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
 await db.query('ALTER TABLE public.respondo_followup_settings ENABLE ROW LEVEL SECURITY');
 await db.query('REVOKE ALL PRIVILEGES ON TABLE public.respondo_followup_settings FROM PUBLIC');
 const r=await db.query("SELECT rolname FROM pg_roles WHERE rolname=ANY($1::text[])",[['anon','authenticated','service_role']]);
 for(const x of r.rows||[])if(['anon','authenticated','service_role'].includes(x.rolname))await db.query('REVOKE ALL PRIVILEGES ON TABLE public.respondo_followup_settings FROM '+x.rolname);
}
export async function followupSettings(db,id){
 if(!UUID.test(id||''))throw new TypeError('Invalid workspace');
 const r=await db.query('SELECT enabled,delay_hours FROM respondo_followup_settings WHERE tenant_id=$1',[id]);
 return {enabled:r.rows[0]?.enabled===true,delayHours:r.rows[0]?.delay_hours||48,externalSendingEnabled:false};
}
export async function saveFollowupSettings(db,id,payload){
 if(!UUID.test(id||''))throw new TypeError('Invalid workspace');
 const x=validateFollowupSettings(payload);
 await db.query(`INSERT INTO respondo_followup_settings(tenant_id,enabled,delay_hours,enabled_at)
 VALUES($1,$2,$3,CASE WHEN $2 THEN NOW() ELSE NULL END)
 ON CONFLICT(tenant_id) DO UPDATE SET enabled=EXCLUDED.enabled,delay_hours=EXCLUDED.delay_hours,
 enabled_at=CASE WHEN NOT EXCLUDED.enabled THEN NULL WHEN NOT respondo_followup_settings.enabled THEN NOW()
 ELSE respondo_followup_settings.enabled_at END,updated_at=NOW()`,[id,x.enabled,x.delayHours]);
 return followupSettings(db,id);
}
export async function enqueueDueRequestFollowups(db){
 // A single atomic insert makes concurrent workers and repeated polls safe.
 // No contact data copied to tasks; the staff member reviews the actual lead
 // before contact. Do not select imported CRM contacts or past closed requests.
 const r=await db.query(`WITH due AS (
 SELECT l.id,l.tenant_id,l.created_at
 FROM leads l JOIN respondo_followup_settings s ON s.tenant_id=l.tenant_id AND s.enabled
 JOIN tenants t ON t.id=l.tenant_id AND t.active AND t.subscription_status IN ('active','trialing')
 LEFT JOIN respondo_native_contacts c ON c.tenant_id=l.tenant_id AND c.source_lead_id=l.id
 WHERE l.status='new' AND l.created_at>=s.enabled_at
 AND l.created_at>NOW()-INTERVAL '14 days'
 AND l.created_at+s.delay_hours*INTERVAL '1 hour'<=NOW()
 AND (c.id IS NULL OR c.stage IN ('new','qualified'))
 AND NOT EXISTS(SELECT 1 FROM respondo_native_tasks a WHERE a.tenant_id=l.tenant_id
  AND a.source_kind='lead' AND a.source_id=l.id AND a.task_key='lead_followup')
 AND (COALESCE(l.email,'')<>'' OR COALESCE(l.phone,'')<>'')
 ORDER BY l.created_at LIMIT 100
 )
 INSERT INTO respondo_native_tasks(tenant_id,source_kind,source_id,task_key,title,details,status,priority,due_at,created_by)
 SELECT tenant_id,'lead',id,'lead_followup','Customer request follow-up',
 'Review the original request in Leads. Contact only about that request; no marketing permission is implied.',
 'open','normal',NOW(),'automation' FROM due
 ON CONFLICT(tenant_id,source_kind,source_id,task_key) DO NOTHING RETURNING id`);
 return {queued:r.rowCount||0,externalMessagesSent:0};
}
