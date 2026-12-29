// Reno: explicit workspace opt-in, internal-only operations, tenant/user scoped settings.
export const renoModes=['manual','copilot','autopilot'];
export function validateRenoSettings(x={}){
 const mode=x.mode;if(!renoModes.includes(mode))throw TypeError('Invalid autonomy mode');
 const minutes=Number(x.minutes),hourly=Number(x.hourly),monthly=Number(x.monthly);
 if(![minutes,hourly,monthly].every(Number.isFinite)||minutes<0||minutes>120||hourly<0||hourly>1000||monthly<0||monthly>100000)throw TypeError('Invalid ROI assumptions');
 return {mode,minutes,hourly,monthly};
}
export async function ensureRenoSchema(db){
 await db.query(`CREATE TABLE IF NOT EXISTS public.respondo_reno_settings(
 tenant_id UUID PRIMARY KEY REFERENCES public.tenants(id) ON DELETE CASCADE,
 mode TEXT NOT NULL DEFAULT 'manual' CHECK(mode IN ('manual','copilot','autopilot')),
 minutes NUMERIC NOT NULL DEFAULT 0,hourly NUMERIC NOT NULL DEFAULT 0,monthly NUMERIC NOT NULL DEFAULT 0,
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
 await db.query('ALTER TABLE public.respondo_reno_settings ENABLE ROW LEVEL SECURITY');
 await db.query('REVOKE ALL ON public.respondo_reno_settings FROM PUBLIC');
 await db.query(`CREATE TABLE IF NOT EXISTS public.respondo_reno_memory(
 tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
 user_key TEXT NOT NULL, note TEXT NOT NULL DEFAULT '',updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 PRIMARY KEY(tenant_id,user_key))`);
 await db.query('ALTER TABLE public.respondo_reno_memory ENABLE ROW LEVEL SECURITY');
 await db.query('REVOKE ALL ON public.respondo_reno_memory FROM PUBLIC');
 const roles=await db.query("SELECT rolname FROM pg_roles WHERE rolname=ANY($1::text[])",[['anon','authenticated','service_role']]);
 for(const {rolname} of roles.rows||[])if(['anon','authenticated','service_role'].includes(rolname)){
 await db.query('REVOKE ALL ON public.respondo_reno_settings FROM '+rolname);await db.query('REVOKE ALL ON public.respondo_reno_memory FROM '+rolname);}
}
export async function renoSettings(db,id,user){
 const [s,m]=await Promise.all([db.query('SELECT mode,minutes,hourly,monthly,updated_at FROM respondo_reno_settings WHERE tenant_id=$1',[id]),db.query('SELECT note FROM respondo_reno_memory WHERE tenant_id=$1 AND user_key=$2',[id,String(user)])]);
 return {mode:'manual',minutes:0,hourly:0,monthly:0,...s.rows[0],note:m.rows[0]?.note||'',tenantId:String(id)};
}
export async function saveRenoSettings(db,id,user,input){
 const x=validateRenoSettings(input);
 if(x.mode==='autopilot'&&input.authorized!==true)throw TypeError('Explicit authorization required');
 await db.query(`INSERT INTO respondo_reno_settings(tenant_id,mode,minutes,hourly,monthly) VALUES($1,$2,$3,$4,$5)
 ON CONFLICT(tenant_id) DO UPDATE SET mode=EXCLUDED.mode,minutes=EXCLUDED.minutes,hourly=EXCLUDED.hourly,monthly=EXCLUDED.monthly,updated_at=CASE WHEN respondo_reno_settings.mode IS DISTINCT FROM EXCLUDED.mode THEN NOW() ELSE respondo_reno_settings.updated_at END`,[id,x.mode,x.minutes,x.hourly,x.monthly]);
 return renoSettings(db,id,user);
}
export async function saveRenoMemory(db,id,user,input){
 if(typeof input.note!=='string'||input.note.length>1000)throw TypeError('Memory must be a short note');
 if(!input.note.trim())await db.query('DELETE FROM respondo_reno_memory WHERE tenant_id=$1 AND user_key=$2',[id,String(user)]);
 else await db.query(`INSERT INTO respondo_reno_memory(tenant_id,user_key,note) VALUES($1,$2,$3)
 ON CONFLICT(tenant_id,user_key) DO UPDATE SET note=EXCLUDED.note,updated_at=NOW()`,[id,String(user),input.note.trim()]);
 return renoSettings(db,id,user);
}
// One bounded database-only routine. Existing task uniqueness makes repeated workers safe.
export async function runRenoInternalTasks(db){
 return db.query(`WITH candidates AS (
 SELECT l.tenant_id,l.id,'lead'::text AS kind,'lead_followup'::text AS task_key,'Follow up on customer lead'::text AS title,l.created_at
 FROM leads l JOIN respondo_reno_settings s ON s.tenant_id=l.tenant_id JOIN tenants t ON t.id=l.tenant_id
 WHERE s.mode='autopilot' AND t.active=TRUE AND t.subscription_status IN ('active','trialing') AND l.status='new' AND l.created_at>=GREATEST(s.updated_at,NOW()-INTERVAL '7 days')
 AND NOT EXISTS(SELECT 1 FROM respondo_native_tasks n WHERE n.tenant_id=l.tenant_id AND n.source_kind='lead' AND n.source_id=l.id AND n.task_key='lead_followup')
 UNION ALL
 SELECT a.tenant_id,a.id,'action','action_review','Review customer request',a.created_at
 FROM action_requests a JOIN respondo_reno_settings s ON s.tenant_id=a.tenant_id JOIN tenants t ON t.id=a.tenant_id
 WHERE s.mode='autopilot' AND t.active=TRUE AND t.subscription_status IN ('active','trialing') AND a.status IN ('new','in_progress') AND a.created_at>=GREATEST(s.updated_at,NOW()-INTERVAL '7 days')
 AND NOT EXISTS(SELECT 1 FROM respondo_native_tasks n WHERE n.tenant_id=a.tenant_id AND n.source_kind='action' AND n.source_id=a.id AND n.task_key='action_review')
 ), batch AS (SELECT * FROM candidates ORDER BY created_at LIMIT 100)
 INSERT INTO respondo_native_tasks(tenant_id,source_kind,source_id,task_key,title,details,priority,due_at,created_by)
 SELECT tenant_id,kind,id,task_key,title,'Review the original record in Respondo.','normal',NOW()+INTERVAL '24 hours','reno-autopilot' FROM batch
 ON CONFLICT(tenant_id,source_kind,source_id,task_key) DO NOTHING RETURNING id`);
}
export async function renoConversion(db,id){
 const r=await db.query(`WITH visitors AS (SELECT DISTINCT visitor_ref FROM conversations WHERE tenant_id=$1 AND created_at>=NOW()-INTERVAL '30 days' AND visitor_ref IS NOT NULL AND visitor_ref<>'')
 SELECT count(*)::int AS visitors,count(*) FILTER(WHERE EXISTS(SELECT 1 FROM leads l WHERE l.tenant_id=$1 AND l.visitor_ref=visitors.visitor_ref AND l.created_at>=NOW()-INTERVAL '30 days'))::int AS linked_leads FROM visitors`,[id]);
 return r.rows[0]||null;
}
