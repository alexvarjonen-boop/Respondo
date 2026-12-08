import {randomUUID} from 'node:crypto';
import {withLeadActor} from './sales-leads.mjs';
import {PROJECT_PHASES,BRIEF_STATUSES,ids,projectCreateInput} from './public/sales-logic.js';

export const PROJECT_CHOICES=Object.freeze({
 project_phase:ids(PROJECT_PHASES),
 brief_status:ids(BRIEF_STATUSES)
});
const scope='(created_by=$1 OR $2::boolean)';
export const projectSql=`
CREATE TABLE IF NOT EXISTS respondo_crm.client_projects (
 id uuid PRIMARY KEY,
 created_by text NOT NULL CHECK(btrim(created_by)<>''),
 client_name text NOT NULL CHECK(btrim(client_name)<>''),
 contact_name text, contact_email text, contact_phone text,
 lead_id uuid UNIQUE REFERENCES respondo_crm.leads(id) ON DELETE SET NULL,
 niche text,
 deal_value numeric(12,2) CHECK(deal_value>=0),
 developer_share numeric(12,2) CHECK(developer_share>=0),
 margin numeric(13,2) GENERATED ALWAYS AS (deal_value-developer_share) STORED,
 project_phase text NOT NULL DEFAULT 'onboarding' CHECK(project_phase IN ('onboarding','content','brief_sent','in_build','qa','revisions','handover','complete')),
 completed_date date,
 onboarding_form_sent boolean DEFAULT false,
 onboarding_form jsonb CHECK(onboarding_form IS NULL OR (
  jsonb_typeof(onboarding_form)='object' AND
  onboarding_form ?& ARRAY['intro','sections','assets_needed'] AND
  jsonb_typeof(onboarding_form->'intro')='string' AND
  jsonb_typeof(onboarding_form->'sections')='array' AND
  jsonb_typeof(onboarding_form->'assets_needed')='array'
 )),
 onboarding_answers text, developer_brief text,
 brief_status text NOT NULL DEFAULT 'not_started' CHECK(brief_status IN ('not_started','drafted','sent','accepted','in_progress','delivered')),
 assigned_developer text, site_url text, deadline date, revision_requests text,
 testimonial_captured boolean DEFAULT false, referral_requested boolean DEFAULT false,
 notes text,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sales_projects_creator_updated_idx ON respondo_crm.client_projects(created_by,updated_at DESC,id);
CREATE INDEX IF NOT EXISTS sales_projects_phase_idx ON respondo_crm.client_projects(created_by,project_phase);
CREATE INDEX IF NOT EXISTS sales_projects_deadline_idx ON respondo_crm.client_projects(created_by,deadline);
ALTER TABLE respondo_crm.client_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE respondo_crm.client_projects FORCE ROW LEVEL SECURITY;
REVOKE ALL ON respondo_crm.client_projects FROM PUBLIC;
DROP POLICY IF EXISTS project_read ON respondo_crm.client_projects;
DROP POLICY IF EXISTS project_insert ON respondo_crm.client_projects;
DROP POLICY IF EXISTS project_update ON respondo_crm.client_projects;
DROP POLICY IF EXISTS project_delete ON respondo_crm.client_projects;
CREATE POLICY project_read ON respondo_crm.client_projects FOR SELECT USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));
CREATE POLICY project_insert ON respondo_crm.client_projects FOR INSERT WITH CHECK (created_by=nullif(current_setting('respondo.lead_actor',true),''));
CREATE POLICY project_update ON respondo_crm.client_projects FOR UPDATE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true'))) WITH CHECK ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));
CREATE POLICY project_delete ON respondo_crm.client_projects FOR DELETE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));
CREATE OR REPLACE FUNCTION respondo_crm.project_update_guard() RETURNS trigger LANGUAGE plpgsql AS $project_guard$
 BEGIN
  IF NEW.created_by IS DISTINCT FROM OLD.created_by THEN
   RAISE EXCEPTION 'Project creator is immutable';
  END IF;
  NEW.updated_at=now();
  RETURN NEW;
 END;
$project_guard$;
DROP TRIGGER IF EXISTS project_update_guard ON respondo_crm.client_projects;
CREATE TRIGGER project_update_guard BEFORE UPDATE ON respondo_crm.client_projects
 FOR EACH ROW EXECUTE FUNCTION respondo_crm.project_update_guard();
`;

const textFields={client_name:300,contact_name:200,contact_email:320,contact_phone:80,niche:300,onboarding_answers:100000,developer_brief:100000,assigned_developer:300,site_url:2048,revision_requests:100000,notes:100000};
const booleans=['onboarding_form_sent','testimonial_captured','referral_requested'];
const dates=['completed_date','deadline'];
const amounts=['deal_value','developer_share'];
const validId=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
const allowed=new Set([...Object.keys(textFields),...Object.keys(PROJECT_CHOICES),...booleans,...dates,...amounts,'lead_id','onboarding_form']);
export class ProjectInputError extends Error{
 constructor(message,status=400){super(message);this.name='ProjectInputError';this.status=status;}
}
const invalid=key=>{throw new ProjectInputError('Virheellinen projektikenttä: '+key);};
function isObject(v){return v!==null&&typeof v==='object'&&!Array.isArray(v);}
function exactKeys(v,keys){return isObject(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));}
function validateForm(form){
 if(form===null)return null;
 const fail=()=>invalid('onboarding_form');
 const str=(v,max)=>typeof v==='string'&&v.length<=max;
 if(!exactKeys(form,['intro','sections','assets_needed'])||!str(form.intro,20000)||!Array.isArray(form.sections)||form.sections.length>100||!Array.isArray(form.assets_needed)||form.assets_needed.length>200||!form.assets_needed.every(v=>str(v,2000)))fail();
 for(const section of form.sections){
  if(!exactKeys(section,['title','why','questions'])||!str(section.title,500)||!str(section.why,5000)||!Array.isArray(section.questions)||section.questions.length>100||!section.questions.every(q=>str(q,4000)))fail();
 }
 const json=JSON.stringify(form);
 if(json.length>150000)fail();
 return json;
}
export function validateProject(input,{creating=false}={}){
 if(!isObject(input))throw new ProjectInputError('Anna projektin tiedot.');
 const result={};
 for(const [key,value] of Object.entries(input)){
  if(!allowed.has(key))invalid(key);
  if(Object.hasOwn(textFields,key)){
   if(value===null&&key!=='client_name'){result[key]=null;continue;}
   if(typeof value!=='string'||value.length>textFields[key])invalid(key);
   const clean=value.trim();if(key==='client_name'&&!clean)invalid(key);result[key]=clean||null;
  }else if(Object.hasOwn(PROJECT_CHOICES,key)){
   if(!PROJECT_CHOICES[key].includes(value))invalid(key);result[key]=value;
  }else if(booleans.includes(key)){
   if(value!==null&&typeof value!=='boolean')invalid(key);result[key]=value;
  }else if(dates.includes(key)){
   if(value===null){result[key]=null;continue;}
   if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||value.startsWith('0000-'))invalid(key);
   const parsed=new Date(value+'T00:00:00Z');
   if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==value)invalid(key);result[key]=value;
  }else if(amounts.includes(key)){
   if(value===null){result[key]=null;continue;}
   if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>9999999999.99||Math.abs(value*100-Math.round(value*100))>0.0001)invalid(key);
   result[key]=value.toFixed(2);
  }else if(key==='lead_id'){
   if(value!==null&&!validId(value))invalid(key);result[key]=value;
  }else if(key==='onboarding_form')result[key]=validateForm(value);
 }
 if(creating&&!result.client_name)invalid('client_name');
 return result;
}
async function checkLead(c,who,leadId){
 if(!leadId)return;
 const r=await c.query('SELECT id FROM respondo_crm.leads WHERE '+scope+' AND id=$3',[who.id,who.admin,leadId]);
 if(!r.rowCount)throw new ProjectInputError('Liidiä ei löytynyt.',404);
}
export async function listProjects(pool,sales,{limit=100,offset=0}={}){
 if(!Number.isInteger(limit)||limit<1||limit>200||!Number.isInteger(offset)||offset<0||offset>100000)throw new ProjectInputError('Virheellinen sivutus.');
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('SELECT * FROM respondo_crm.client_projects WHERE '+scope+' ORDER BY updated_at DESC,id LIMIT $3 OFFSET $4',[who.id,who.admin,limit,offset])).rows);
}
export async function getProject(pool,sales,id){
 if(!validId(id))return null;
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('SELECT * FROM respondo_crm.client_projects WHERE '+scope+' AND id=$3',[who.id,who.admin,id])).rows[0]||null);
}
export async function createProject(pool,sales,input){
 const data=validateProject(input,{creating:true}),fields=Object.entries(data);
 return withLeadActor(pool,sales,async(c,who)=>{
  await checkLead(c,who,data.lead_id);
  const cols=['id','created_by',...fields.map(([k])=>k)];
  const vals=[randomUUID(),who.id,...fields.map(([,v])=>v)];
  const r=await c.query('INSERT INTO respondo_crm.client_projects ('+cols.join(',')+') VALUES ('+vals.map((_,i)=>'$'+(i+1)).join(',')+') RETURNING *',vals);
  return r.rows[0];
 });
}
export async function convertClosedLead(pool,sales,leadId){
 if(!validId(leadId))return null;
 return withLeadActor(pool,sales,async(c,who)=>{
  const lead=(await c.query('SELECT * FROM respondo_crm.leads WHERE '+scope+' AND id=$3 FOR UPDATE',[who.id,who.admin,leadId])).rows[0];
  if(!lead)return null;
  if(lead.pipeline_stage!=='closed_won')throw new ProjectInputError('Vain voitetusta liidistä voidaan luoda asiakasprojekti.',409);
  const existing=(await c.query('SELECT * FROM respondo_crm.client_projects WHERE '+scope+' AND lead_id=$3',[who.id,who.admin,leadId])).rows[0];
  if(existing)return {project:existing,created:false};
  const data=validateProject(projectCreateInput(lead),{creating:true}),fields=Object.entries(data);
  const cols=['id','created_by',...fields.map(([k])=>k)],vals=[randomUUID(),who.id,...fields.map(([,v])=>v)];
  const r=await c.query('INSERT INTO respondo_crm.client_projects ('+cols.join(',')+') VALUES ('+vals.map((_,i)=>'
 const data=validateProject(input),fields=Object.entries(data);
 if(!validId(id))return null;
 if(!fields.length)return getProject(pool,sales,id);
 return withLeadActor(pool,sales,async(c,who)=>{
  const target=await c.query('SELECT id FROM respondo_crm.client_projects WHERE '+scope+' AND id=$3 FOR UPDATE',[who.id,who.admin,id]);
  if(!target.rowCount)return null;
  await checkLead(c,who,data.lead_id);
  const r=await c.query('UPDATE respondo_crm.client_projects SET '+fields.map(([k],i)=>k+'=$'+(i+4)).join(',')+' WHERE '+scope+' AND id=$3 RETURNING *',[who.id,who.admin,id,...fields.map(([,v])=>v)]);
  return r.rows[0]||null;
 });
}
export async function deleteProject(pool,sales,id){
 if(!validId(id))return false;
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('DELETE FROM respondo_crm.client_projects WHERE '+scope+' AND id=$3 RETURNING id',[who.id,who.admin,id])).rowCount===1);
}
export function mountProjectRoutes(api,pool){
 const handle=fn=>async(req,res,next)=>{
  try{await fn(req,res);}catch(e){
   if(e instanceof ProjectInputError)return res.status(e.status).json({error:e.message});
   if(e.code==='23505')return res.status(409).json({error:'Liidiin on jo liitetty projekti.'});
   if(e.code==='23503')return res.status(409).json({error:req.method==='DELETE'?'Poista projektin linkitetyt QA-tarkistukset ja asiakassuositukset ensin.':'Liidi ei ole enää käytettävissä.'});
   next(e);
  }
 };
 const missing=res=>res.status(404).json({error:'Projektia ei löytynyt.'});
 api.get('/projects',handle(async(req,res)=>res.json({projects:await listProjects(pool,req.sales,{limit:Number(req.query.limit??100),offset:Number(req.query.offset??0)})})));
 api.get('/projects/:id',handle(async(req,res)=>{const project=await getProject(pool,req.sales,req.params.id);return project?res.json(project):missing(res);}));
 api.post('/leads/:id/convert-to-project',handle(async(req,res)=>{const result=await convertClosedLead(pool,req.sales,req.params.id);return result?res.status(result.created?201:200).json(result):missing(res);}));
 api.post('/projects',handle(async(req,res)=>res.status(201).json(await createProject(pool,req.sales,req.body))));
 api.patch('/projects/:id',handle(async(req,res)=>{const project=await updateProject(pool,req.sales,req.params.id,req.body);return project?res.json(project):missing(res);}));
 api.delete('/projects/:id',handle(async(req,res)=>await deleteProject(pool,req.sales,req.params.id)?res.json({ok:true}):missing(res)));
}
+(i+1)).join(',')+') RETURNING *',vals);
  return {project:r.rows[0],created:true};
 });
}
export async function updateProject(pool,sales,id,input){
 const data=validateProject(input),fields=Object.entries(data);
 if(!validId(id))return null;
 if(!fields.length)return getProject(pool,sales,id);
 return withLeadActor(pool,sales,async(c,who)=>{
  const target=await c.query('SELECT id FROM respondo_crm.client_projects WHERE '+scope+' AND id=$3 FOR UPDATE',[who.id,who.admin,id]);
  if(!target.rowCount)return null;
  await checkLead(c,who,data.lead_id);
  const r=await c.query('UPDATE respondo_crm.client_projects SET '+fields.map(([k],i)=>k+'=$'+(i+4)).join(',')+' WHERE '+scope+' AND id=$3 RETURNING *',[who.id,who.admin,id,...fields.map(([,v])=>v)]);
  return r.rows[0]||null;
 });
}
export async function deleteProject(pool,sales,id){
 if(!validId(id))return false;
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('DELETE FROM respondo_crm.client_projects WHERE '+scope+' AND id=$3 RETURNING id',[who.id,who.admin,id])).rowCount===1);
}
export function mountProjectRoutes(api,pool){
 const handle=fn=>async(req,res,next)=>{
  try{await fn(req,res);}catch(e){
   if(e instanceof ProjectInputError)return res.status(e.status).json({error:e.message});
   if(e.code==='23505')return res.status(409).json({error:'Liidiin on jo liitetty projekti.'});
   if(e.code==='23503')return res.status(409).json({error:req.method==='DELETE'?'Poista projektin linkitetyt QA-tarkistukset ja asiakassuositukset ensin.':'Liidi ei ole enää käytettävissä.'});
   next(e);
  }
 };
 const missing=res=>res.status(404).json({error:'Projektia ei löytynyt.'});
 api.get('/projects',handle(async(req,res)=>res.json({projects:await listProjects(pool,req.sales,{limit:Number(req.query.limit??100),offset:Number(req.query.offset??0)})})));
 api.get('/projects/:id',handle(async(req,res)=>{const project=await getProject(pool,req.sales,req.params.id);return project?res.json(project):missing(res);}));
 api.post('/projects',handle(async(req,res)=>res.status(201).json(await createProject(pool,req.sales,req.body))));
 api.patch('/projects/:id',handle(async(req,res)=>{const project=await updateProject(pool,req.sales,req.params.id,req.body);return project?res.json(project):missing(res);}));
 api.delete('/projects/:id',handle(async(req,res)=>await deleteProject(pool,req.sales,req.params.id)?res.json({ok:true}):missing(res)));
}
