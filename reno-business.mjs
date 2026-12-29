// Explicitly saved Reno checkpoints and read-only business insights.
export function normalizeCheckpoint(input){
 if(!Array.isArray(input)||input.length>40)throw TypeError('Maximum 40 messages');
 return input.map(x=>{if(!x||!['user','assistant'].includes(x.role)||typeof x.text!=='string'||!x.text.trim()||x.text.length>2000)throw TypeError('Invalid checkpoint message');return {role:x.role,text:x.text.trim()};});
}
export async function ensureRenoCheckpointSchema(db){
 await db.query(`CREATE TABLE IF NOT EXISTS public.respondo_reno_checkpoints(
 tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
 user_key TEXT NOT NULL,messages JSONB NOT NULL DEFAULT '[]'::jsonb,
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),PRIMARY KEY(tenant_id,user_key))`);
 await db.query('ALTER TABLE public.respondo_reno_checkpoints ENABLE ROW LEVEL SECURITY');
 await db.query('REVOKE ALL ON public.respondo_reno_checkpoints FROM PUBLIC');
 const r=await db.query("SELECT rolname FROM pg_roles WHERE rolname=ANY($1::text[])",[['anon','authenticated','service_role']]);
 for(const x of r.rows||[])if(['anon','authenticated','service_role'].includes(x.rolname))await db.query('REVOKE ALL ON public.respondo_reno_checkpoints FROM '+x.rolname);
}
export async function getRenoCheckpoint(db,id,user){
 const r=await db.query("SELECT messages,updated_at FROM respondo_reno_checkpoints WHERE tenant_id=$1 AND user_key=$2",[id,String(user)]);
 return {tenantId:String(id),messages:r.rows[0]?.messages||[],updatedAt:r.rows[0]?.updated_at||null};
}
export async function saveRenoCheckpoint(db,id,user,input){
 const messages=normalizeCheckpoint(input.messages);
 if(!messages.length)await db.query('DELETE FROM respondo_reno_checkpoints WHERE tenant_id=$1 AND user_key=$2',[id,String(user)]);
 else await db.query(`INSERT INTO respondo_reno_checkpoints(tenant_id,user_key,messages) VALUES($1,$2,$3::jsonb)
 ON CONFLICT(tenant_id,user_key) DO UPDATE SET messages=EXCLUDED.messages,updated_at=NOW()`,[id,String(user),JSON.stringify(messages)]);
 return getRenoCheckpoint(db,id,user);
}
export async function renoBusinessSignals(db,id){
 const [counts,intents,activity]=await Promise.all([
 db.query(`SELECT count(*) FILTER(WHERE created_at>=NOW()-INTERVAL '7 days')::int AS current,
 count(*) FILTER(WHERE created_at<NOW()-INTERVAL '7 days')::int AS previous
 FROM conversations WHERE tenant_id=$1 AND created_at>=NOW()-INTERVAL '14 days'`,[id]),
 db.query(`SELECT COALESCE(NULLIF(BTRIM(intent),''),'unknown') AS intent,count(*)::int AS total,
 count(*) FILTER(WHERE handoff=TRUE)::int AS handoffs FROM conversations
 WHERE tenant_id=$1 AND created_at>=NOW()-INTERVAL '30 days' GROUP BY 1 ORDER BY total DESC LIMIT 10`,[id]),
 db.query(`SELECT title,source_kind,status,created_at,completed_at FROM respondo_native_tasks
 WHERE tenant_id=$1 AND created_by='reno-autopilot' ORDER BY created_at DESC LIMIT 20`,[id])
 ]);
 return {benchmark:counts.rows[0]||null,intents:intents.rows||[],activity:activity.rows||[]};
}
