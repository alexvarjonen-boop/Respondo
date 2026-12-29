import {randomUUID} from 'node:crypto';
const categories=new Set(['incorrect','technical','other']);
export function validateWidgetIssue(payload){
  if(!payload||typeof payload!=='object'||Array.isArray(payload))throw TypeError('Invalid report');
  const {category,description}=payload;
  if(!categories.has(category)||typeof description!=='string'||!description.trim()||description.length>1000)throw TypeError('Invalid report');
  return {category,description:description.trim(),lang:['fi','sv','en'].includes(payload.lang)?payload.lang:'fi'};
}
export async function ensureWidgetIssueSchema(db){
  await db.query(`CREATE TABLE IF NOT EXISTS public.respondo_widget_issues(
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    category TEXT NOT NULL CHECK(category IN ('incorrect','technical','other')),
    description TEXT NOT NULL CHECK(length(description) BETWEEN 1 AND 1000),
    lang TEXT NOT NULL CHECK(lang IN ('fi','sv','en')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  await db.query('CREATE INDEX IF NOT EXISTS respondo_widget_issues_created_idx ON public.respondo_widget_issues(created_at DESC)');
  await db.query('ALTER TABLE public.respondo_widget_issues ENABLE ROW LEVEL SECURITY');
  await db.query('REVOKE ALL PRIVILEGES ON TABLE public.respondo_widget_issues FROM PUBLIC');
  const roles=await db.query("SELECT rolname FROM pg_roles WHERE rolname=ANY($1::text[])",[['anon','authenticated','service_role']]);
  for(const row of roles.rows||[])if(['anon','authenticated','service_role'].includes(row.rolname))await db.query('REVOKE ALL PRIVILEGES ON TABLE public.respondo_widget_issues FROM '+row.rolname);
}
export async function saveWidgetIssue(db,tenantId,payload){
  const report=validateWidgetIssue(payload),id=randomUUID();
  await db.query('INSERT INTO public.respondo_widget_issues(id,tenant_id,category,description,lang) VALUES($1,$2,$3,$4,$5)',[id,tenantId,report.category,report.description,report.lang]);
  return {id};
}
export async function listWidgetIssues(db){
  const result=await db.query('SELECT id,tenant_id,category,description,lang,created_at FROM public.respondo_widget_issues ORDER BY created_at DESC LIMIT 200');
  return result.rows;
}
