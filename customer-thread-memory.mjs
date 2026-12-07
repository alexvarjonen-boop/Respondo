// Explicit customer-to-thread links for the owner-only unified inbox.
// Never infer identity from matching names, email strings or browser visitor IDs.
// Linked transcripts are not injected into public or unauthenticated chat prompts.
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function check(...ids){if(ids.some(id=>typeof id!=='string'||!UUID.test(id)))throw new TypeError('Invalid workspace, thread or customer ID');}
export async function ensureCustomerMemorySchema(db){
 await db.query(`CREATE TABLE IF NOT EXISTS public.respondo_customer_thread_links(
  tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  thread_id UUID NOT NULL REFERENCES public.chat_threads(id) ON DELETE CASCADE,
  contact_id UUID NOT NULL REFERENCES public.respondo_native_contacts(id) ON DELETE CASCADE,
  linked_by TEXT NOT NULL,linked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(tenant_id,thread_id))`);
 await db.query('CREATE INDEX IF NOT EXISTS idx_customer_memory_contact ON public.respondo_customer_thread_links(tenant_id,contact_id)');
 await db.query('ALTER TABLE public.respondo_customer_thread_links ENABLE ROW LEVEL SECURITY');
 await db.query('REVOKE ALL PRIVILEGES ON TABLE public.respondo_customer_thread_links FROM PUBLIC');
 const r=await db.query("SELECT rolname FROM pg_roles WHERE rolname=ANY($1::text[])",[['anon','authenticated','service_role']]);
 for(const x of r.rows||[])if(['anon','authenticated','service_role'].includes(x.rolname))await db.query('REVOKE ALL PRIVILEGES ON TABLE public.respondo_customer_thread_links FROM '+x.rolname);
}
export async function setCustomerThreadLink(db,tenantId,threadId,userId,payload={}){
 check(tenantId,threadId);
 if(payload.confirm!==true)throw new TypeError('Explicit confirmation required');
 if(payload.contactId===null){
  const r=await db.query('DELETE FROM respondo_customer_thread_links WHERE tenant_id=$1 AND thread_id=$2 RETURNING thread_id',[tenantId,threadId]);
  return {linked:false,changed:r.rowCount===1};
 }
 check(payload.contactId);
 const r=await db.query(`INSERT INTO respondo_customer_thread_links(tenant_id,thread_id,contact_id,linked_by)
 SELECT t.tenant_id,t.id,c.id,$4 FROM chat_threads t
 JOIN respondo_native_contacts c ON c.tenant_id=t.tenant_id AND c.id=$3
 WHERE t.tenant_id=$1 AND t.id=$2
 ON CONFLICT(tenant_id,thread_id) DO UPDATE SET contact_id=EXCLUDED.contact_id,linked_by=EXCLUDED.linked_by,linked_at=NOW()
 RETURNING contact_id`,[tenantId,threadId,payload.contactId,String(userId||'').slice(0,120)]);
 if(!r.rowCount)throw new TypeError('Thread or contact not found in workspace');
 return {linked:true,contactId:r.rows[0].contact_id};
}
export async function customerThreadMemory(db,tenantId,threadId){
 check(tenantId,threadId);
 const thread=await db.query('SELECT id FROM chat_threads WHERE tenant_id=$1 AND id=$2',[tenantId,threadId]);
 if(!thread.rowCount)return null;
 const [contact,options,messages]=await Promise.all([
  db.query(`SELECT c.id,c.name,c.email,c.phone FROM respondo_customer_thread_links l
   JOIN respondo_native_contacts c ON c.tenant_id=l.tenant_id AND c.id=l.contact_id
   WHERE l.tenant_id=$1 AND l.thread_id=$2`,[tenantId,threadId]),
  db.query(`SELECT id,name,email,phone FROM respondo_native_contacts WHERE tenant_id=$1
   ORDER BY updated_at DESC LIMIT 100`,[tenantId]),
  db.query(`SELECT m.id,m.thread_id,m.source_channel,m.role,m.message,m.created_at
   FROM respondo_customer_thread_links own
   JOIN respondo_customer_thread_links other ON other.tenant_id=own.tenant_id AND other.contact_id=own.contact_id
   JOIN chat_threads t ON t.tenant_id=other.tenant_id AND t.id=other.thread_id
   JOIN chat_messages m ON m.tenant_id=t.tenant_id AND m.thread_id=t.id
   WHERE own.tenant_id=$1 AND own.thread_id=$2 AND other.thread_id<>$2
   ORDER BY m.created_at DESC LIMIT 60`,[tenantId,threadId])
 ]);
 return {contact:contact.rows[0]||null,contacts:options.rows||[],messages:(messages.rows||[]).reverse(),
  ownerVerifiedLinksOnly:true,publicChatMemoryEnabled:false};
}
