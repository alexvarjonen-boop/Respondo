import {randomUUID} from 'node:crypto';
import {withLeadActor} from './sales-leads.mjs';
import {QA_ITEMS as LABELLED_QA_ITEMS,QA_STATUSES as LABELLED_QA_STATUSES,ids,qaCreateInput,todayISO} from './public/sales-logic.js';

export const QA_ITEMS=ids(LABELLED_QA_ITEMS);
export const QA_STATUSES=ids(LABELLED_QA_STATUSES);
export const qaSql="\nCREATE TABLE IF NOT EXISTS respondo_crm.delivery_qa (\n id uuid PRIMARY KEY,\n created_by text NOT NULL CHECK(btrim(created_by)<>''),\n project_id uuid NOT NULL UNIQUE REFERENCES respondo_crm.client_projects(id) ON DELETE RESTRICT,\n client_name text,\n checked_date date,\n assistant_widget_loads boolean,\n assistant_mobile_usable boolean,\n assistant_knowledge_ready boolean,\n assistant_answers_grounded boolean,\n assistant_uncertainty_handled boolean,\n assistant_languages_work boolean,\n assistant_lead_intake boolean,\n assistant_lead_delivery boolean,\n assistant_human_handoff boolean,\n assistant_privacy_checked boolean,\n assistant_embed_verified boolean,\n assistant_client_acceptance boolean,\n items_passed integer GENERATED ALWAYS AS ((CASE WHEN assistant_widget_loads IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_mobile_usable IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_knowledge_ready IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_answers_grounded IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_uncertainty_handled IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_languages_work IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_lead_intake IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_lead_delivery IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_human_handoff IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_privacy_checked IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_embed_verified IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_client_acceptance IS TRUE THEN 1 ELSE 0 END)) STORED,\n items_failed integer GENERATED ALWAYS AS ((CASE WHEN assistant_widget_loads IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_mobile_usable IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_knowledge_ready IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_answers_grounded IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_uncertainty_handled IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_languages_work IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_lead_intake IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_lead_delivery IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_human_handoff IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_privacy_checked IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_embed_verified IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_client_acceptance IS NOT TRUE THEN 1 ELSE 0 END)) STORED,\n fixes_required text,\n qa_status text NOT NULL DEFAULT 'in_progress' CHECK(qa_status IN ('in_progress','failed_sent_back','passed','approved_for_handover')),\n notes text,\n created_at timestamptz NOT NULL DEFAULT now(),\n updated_at timestamptz NOT NULL DEFAULT now(),\n CONSTRAINT assistant_qa_all_passed CHECK(qa_status NOT IN ('passed','approved_for_handover') OR items_passed=12)\n);\nCREATE INDEX IF NOT EXISTS sales_qa_creator_updated_idx ON respondo_crm.delivery_qa(created_by,updated_at DESC,id);\nCREATE INDEX IF NOT EXISTS sales_qa_status_idx ON respondo_crm.delivery_qa(created_by,qa_status);\nALTER TABLE respondo_crm.delivery_qa ENABLE ROW LEVEL SECURITY;\nALTER TABLE respondo_crm.delivery_qa FORCE ROW LEVEL SECURITY;\nREVOKE ALL ON respondo_crm.delivery_qa FROM PUBLIC;\nDROP POLICY IF EXISTS qa_read ON respondo_crm.delivery_qa;\nDROP POLICY IF EXISTS qa_insert ON respondo_crm.delivery_qa;\nDROP POLICY IF EXISTS qa_update ON respondo_crm.delivery_qa;\nDROP POLICY IF EXISTS qa_delete ON respondo_crm.delivery_qa;\nCREATE POLICY qa_read ON respondo_crm.delivery_qa FOR SELECT USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY qa_insert ON respondo_crm.delivery_qa FOR INSERT WITH CHECK (\n (created_by=nullif(current_setting('respondo.lead_actor',true),'') OR current_setting('respondo.lead_admin',true)='true') AND EXISTS (\n  SELECT 1 FROM respondo_crm.client_projects p WHERE p.id=project_id AND\n  (p.created_by=nullif(current_setting('respondo.lead_actor',true),'') OR current_setting('respondo.lead_admin',true)='true')\n  AND p.created_by=delivery_qa.created_by\n ));\nCREATE POLICY qa_update ON respondo_crm.delivery_qa FOR UPDATE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true'))) WITH CHECK ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY qa_delete ON respondo_crm.delivery_qa FOR DELETE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE OR REPLACE FUNCTION respondo_crm.qa_update_guard() RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, pg_temp AS $qa_guard$\n BEGIN\n  IF NEW.created_by IS DISTINCT FROM OLD.created_by OR NEW.project_id IS DISTINCT FROM OLD.project_id THEN\n   RAISE EXCEPTION 'QA creator and project are immutable';\n  END IF;\n  NEW.updated_at=now();\n  RETURN NEW;\n END;\n$qa_guard$;\nDROP TRIGGER IF EXISTS qa_update_guard ON respondo_crm.delivery_qa;\nCREATE TRIGGER qa_update_guard BEFORE UPDATE ON respondo_crm.delivery_qa\n FOR EACH ROW EXECUTE FUNCTION respondo_crm.qa_update_guard();\n\n-- Preserve legacy checklist data; never treat it as passed assistant QA.\nDO $assistant_qa_migration$\nDECLARE\n prior_actor text := current_setting('respondo.lead_actor',true);\n prior_admin text := current_setting('respondo.lead_admin',true);\n old_check record;\nBEGIN\n IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='respondo_crm' AND table_name='delivery_qa' AND column_name='assistant_widget_loads') THEN\n  PERFORM set_config('respondo.lead_actor','admin',true);\n  PERFORM set_config('respondo.lead_admin','true',true);\n  ALTER TABLE respondo_crm.delivery_qa ADD COLUMN IF NOT EXISTS legacy_qa_status text;\n  UPDATE respondo_crm.delivery_qa SET legacy_qa_status=qa_status,qa_status='in_progress';\n  ALTER TABLE respondo_crm.delivery_qa RENAME COLUMN items_passed TO legacy_items_passed;\n  ALTER TABLE respondo_crm.delivery_qa RENAME COLUMN items_failed TO legacy_items_failed;\n  FOR old_check IN SELECT conname FROM pg_constraint WHERE conrelid='respondo_crm.delivery_qa'::regclass AND contype='c' AND pg_get_constraintdef(oid) LIKE '%legacy_items_passed%' LOOP\n   EXECUTE format('ALTER TABLE respondo_crm.delivery_qa DROP CONSTRAINT %I',old_check.conname);\n  END LOOP;\n  ALTER TABLE respondo_crm.delivery_qa ADD COLUMN assistant_widget_loads boolean;\n  ALTER TABLE respondo_crm.delivery_qa ADD COLUMN assistant_mobile_usable boolean;\n  ALTER TABLE respondo_crm.delivery_qa ADD COLUMN assistant_knowledge_ready boolean;\n  ALTER TABLE respondo_crm.delivery_qa ADD COLUMN assistant_answers_grounded boolean;\n  ALTER TABLE respondo_crm.delivery_qa ADD COLUMN assistant_uncertainty_handled boolean;\n  ALTER TABLE respondo_crm.delivery_qa ADD COLUMN assistant_languages_work boolean;\n  ALTER TABLE respondo_crm.delivery_qa ADD COLUMN assistant_lead_intake boolean;\n  ALTER TABLE respondo_crm.delivery_qa ADD COLUMN assistant_lead_delivery boolean;\n  ALTER TABLE respondo_crm.delivery_qa ADD COLUMN assistant_human_handoff boolean;\n  ALTER TABLE respondo_crm.delivery_qa ADD COLUMN assistant_privacy_checked boolean;\n  ALTER TABLE respondo_crm.delivery_qa ADD COLUMN assistant_embed_verified boolean;\n  ALTER TABLE respondo_crm.delivery_qa ADD COLUMN assistant_client_acceptance boolean;\n  ALTER TABLE respondo_crm.delivery_qa ADD COLUMN items_passed integer GENERATED ALWAYS AS ((CASE WHEN assistant_widget_loads IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_mobile_usable IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_knowledge_ready IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_answers_grounded IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_uncertainty_handled IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_languages_work IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_lead_intake IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_lead_delivery IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_human_handoff IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_privacy_checked IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_embed_verified IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_client_acceptance IS TRUE THEN 1 ELSE 0 END)) STORED;\n  ALTER TABLE respondo_crm.delivery_qa ADD COLUMN items_failed integer GENERATED ALWAYS AS ((CASE WHEN assistant_widget_loads IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_mobile_usable IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_knowledge_ready IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_answers_grounded IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_uncertainty_handled IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_languages_work IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_lead_intake IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_lead_delivery IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_human_handoff IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_privacy_checked IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_embed_verified IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_client_acceptance IS NOT TRUE THEN 1 ELSE 0 END)) STORED;\n  ALTER TABLE respondo_crm.delivery_qa ADD CONSTRAINT assistant_qa_all_passed CHECK(qa_status NOT IN ('passed','approved_for_handover') OR items_passed=12);\n  PERFORM set_config('respondo.lead_actor',coalesce(prior_actor,''),true);\n  PERFORM set_config('respondo.lead_admin',coalesce(prior_admin,''),true);\n END IF;\nEND;\n$assistant_qa_migration$;\n\n-- Existing assistant QA rows must count unchecked (NULL) items as failing too.\nDO $qa_failed_count$\nBEGIN\n IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='respondo_crm' AND table_name='delivery_qa' AND column_name='items_failed' AND generation_expression NOT LIKE '%IS NOT TRUE%') THEN\n  ALTER TABLE respondo_crm.delivery_qa DROP COLUMN items_failed;\n  ALTER TABLE respondo_crm.delivery_qa ADD COLUMN items_failed integer GENERATED ALWAYS AS ((CASE WHEN assistant_widget_loads IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_mobile_usable IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_knowledge_ready IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_answers_grounded IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_uncertainty_handled IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_languages_work IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_lead_intake IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_lead_delivery IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_human_handoff IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_privacy_checked IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_embed_verified IS NOT TRUE THEN 1 ELSE 0 END)+(CASE WHEN assistant_client_acceptance IS NOT TRUE THEN 1 ELSE 0 END)) STORED;\n END IF;\nEND;\n$qa_failed_count$;\n";

const scope='(created_by=$1 OR $2::boolean)';
const validId=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
const textFields={client_name:300,fixes_required:100000,notes:100000};
export class QAInputError extends Error{
 constructor(message,status=400){super(message);this.name='QAInputError';this.status=status;}
}
const invalid=key=>{throw new QAInputError('Virheellinen QA-kenttä: '+key);};
export function validateQA(input,{creating=false}={}){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new QAInputError('Anna tarkistuksen tiedot.');
 const data={};
 for(const [key,value] of Object.entries(input)){
  if(key==='project_id'){
   if(!creating||!validId(value))invalid(key);data[key]=value;
  }else if(QA_ITEMS.includes(key)){
   if(value!==null&&typeof value!=='boolean')invalid(key);data[key]=value;
  }else if(Object.hasOwn(textFields,key)){
   if(value===null){data[key]=null;continue;}
   if(typeof value!=='string'||value.length>textFields[key])invalid(key);data[key]=value.trim()||null;
  }else if(key==='checked_date'){
   if(value===null){data[key]=null;continue;}
   if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||value.startsWith('0000-'))invalid(key);
   const parsed=new Date(value+'T00:00:00Z');
   if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==value)invalid(key);
   data[key]=value;
  }else if(key==='qa_status'){
   if(!QA_STATUSES.includes(value))invalid(key);data[key]=value;
  }else invalid(key);
 }
 if(creating&&!data.project_id)invalid('project_id');
 return data;
}
export function countQA(record){
 return {items_passed:QA_ITEMS.filter(k=>record[k]===true).length,items_failed:QA_ITEMS.filter(k=>record[k]!==true).length};
}
function ensureStatus(record){
 if(['passed','approved_for_handover'].includes(record.qa_status)&&countQA(record).items_passed!==QA_ITEMS.length)
  throw new QAInputError('Kaikki 12 AI-assistentin tarkistusta on hyväksyttävä ennen käyttöönoton valmistumista.',409);
}
export async function listQA(pool,sales,{limit=100,offset=0,projectId=null}={}){
 if(!Number.isInteger(limit)||limit<1||limit>200||!Number.isInteger(offset)||offset<0||offset>100000||(projectId!==null&&!validId(projectId)))throw new QAInputError('Virheellinen haku.');
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('SELECT * FROM respondo_crm.delivery_qa WHERE '+scope+' AND ($5::uuid IS NULL OR project_id=$5::uuid) ORDER BY updated_at DESC,id LIMIT $3 OFFSET $4',[who.id,who.admin,limit,offset,projectId])).rows);
}
export async function getQA(pool,sales,id){
 if(!validId(id))return null;
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('SELECT * FROM respondo_crm.delivery_qa WHERE '+scope+' AND id=$3',[who.id,who.admin,id])).rows[0]||null);
}
export async function createQA(pool,sales,input){
 const data=validateQA(input,{creating:true});
 ensureStatus(data);
 return withLeadActor(pool,sales,async(c,who)=>{
  const p=await c.query('SELECT id,client_name,created_by FROM respondo_crm.client_projects WHERE '+scope+' AND id=$3',[who.id,who.admin,data.project_id]);
  if(!p.rowCount)throw new QAInputError('Projektia ei löytynyt.',404);
  if(!Object.hasOwn(data,'client_name'))data.client_name=p.rows[0].client_name;
  const fields=Object.entries(data),cols=['id','created_by',...fields.map(([k])=>k)],vals=[randomUUID(),p.rows[0].created_by??who.id,...fields.map(([,v])=>v)];
  return (await c.query('INSERT INTO respondo_crm.delivery_qa ('+cols.join(',')+') VALUES ('+vals.map((_,i)=>'$'+(i+1)).join(',')+') RETURNING *',vals)).rows[0];
 });
}
export async function updateQA(pool,sales,id,input){
 const data=validateQA(input);
 if(!validId(id))return null;
 return withLeadActor(pool,sales,async(c,who)=>{
  const row=(await c.query('SELECT * FROM respondo_crm.delivery_qa WHERE '+scope+' AND id=$3 FOR UPDATE',[who.id,who.admin,id])).rows[0];
  if(!row)return null;
  const fields=Object.entries(data);
  if(!fields.length)return row;
  if(row.qa_status==='approved_for_handover'&&(data.qa_status&&data.qa_status!==row.qa_status||QA_ITEMS.some(k=>Object.hasOwn(data,k)&&data[k]!==row[k])))throw new QAInputError('Approved QA is locked.',409);
  ensureStatus({...row,...data});
  return (await c.query('UPDATE respondo_crm.delivery_qa SET '+fields.map(([k],i)=>k+'=$'+(i+4)).join(',')+' WHERE '+scope+' AND id=$3 RETURNING *',[who.id,who.admin,id,...fields.map(([,v])=>v)])).rows[0]||null;
 });
}
export async function deleteQA(pool,sales,id){
 if(!validId(id))return false;
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('DELETE FROM respondo_crm.delivery_qa WHERE '+scope+' AND id=$3 RETURNING id',[who.id,who.admin,id])).rowCount===1);
}
// Workflow operations lock project before QA, matching the completion gate.
export function qaWorkflowPatch(record,input={},now=new Date()){
 if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!QA_ITEMS.includes(k)&&!['notes','fixes_required'].includes(k)))throw new QAInputError('Invalid checklist update.');
 const data=validateQA(input);
 if(record.qa_status==='approved_for_handover'&&(QA_ITEMS.some(k=>Object.hasOwn(data,k)&&data[k]!==record[k])||Object.hasOwn(data,'fixes_required')&&(data.fixes_required??'')!==(record.fixes_required??'')))throw new QAInputError('Approved QA is locked.',409);
 const next={...record,...data},counts=countQA(next);
 return {...data,checked_date:todayISO(now),qa_status:record.qa_status==='approved_for_handover'?record.qa_status:counts.items_failed===0?'passed':next.fixes_required?.trim()?'failed_sent_back':'in_progress'};
}
async function lockActiveProject(c,who,id){
 const project=(await c.query('SELECT * FROM respondo_crm.client_projects WHERE '+scope+' AND id=$3 FOR UPDATE',[who.id,who.admin,id])).rows[0];
 if(!project)throw new QAInputError('Project not found.',404);
 if(project.project_phase==='complete')throw new QAInputError('Setup is already complete.',409);
 return project;
}
async function getOrCreateProjectQA(c,who,project,now){
 const found=(await c.query('SELECT * FROM respondo_crm.delivery_qa WHERE '+scope+' AND project_id=$3 FOR UPDATE',[who.id,who.admin,project.id])).rows[0];
 if(found)return found;
 const data=validateQA(qaCreateInput(project,now),{creating:true}),fields=Object.entries(data),cols=['id','created_by',...fields.map(([k])=>k)],vals=[randomUUID(),project.created_by,...fields.map(([,v])=>v)];
 const row=(await c.query('INSERT INTO respondo_crm.delivery_qa ('+cols.join(',')+') VALUES ('+vals.map((_,i)=>'$'+(i+1)).join(',')+') ON CONFLICT(project_id) DO NOTHING RETURNING *',vals)).rows[0];
 if(row)return row;
 throw new QAInputError('This checklist already exists or is inaccessible. Reload or contact the administrator.',409);
}
export async function ensureProjectQA(pool,sales,id,now=new Date()){
 if(!validId(id))throw new QAInputError('Project not found.',404);
 return withLeadActor(pool,sales,async(c,who)=>{
  const project=await lockActiveProject(c,who,id);
  const record=await getOrCreateProjectQA(c,who,project,now);
  return {project,record};
 });
}
export async function saveQAWorkflow(pool,sales,id,input,now=new Date()){
 if(!validId(id))throw new QAInputError('Project not found.',404);
 if(!input||typeof input!=='object'||Array.isArray(input)||!['save','fixes','approve'].includes(input.action)||Object.keys(input).some(k=>!['action','patch'].includes(k)))throw new QAInputError('Invalid QA action.');
 return withLeadActor(pool,sales,async(c,who)=>{
  let project=await lockActiveProject(c,who,id);
  const record=await getOrCreateProjectQA(c,who,project,now);
  const patch=qaWorkflowPatch(record,input.patch??{},now),next={...record,...patch};
  const counts=countQA(next);
  if(input.action!=='save'&&record.qa_status==='approved_for_handover')throw new QAInputError('Already approved.',409);
  if(input.action==='fixes'){
   if(!next.fixes_required?.trim()||counts.items_failed===0)throw new QAInputError('Record a fix list and at least one failing check.',409);
   patch.qa_status='failed_sent_back';
  }
  if(input.action==='approve'){
   if(counts.items_failed!==0)throw new QAInputError('All twelve assistant checks must pass before activation approval.',409);
   patch.qa_status='approved_for_handover';
  }
  const fields=Object.entries(patch);
  const saved=(await c.query('UPDATE respondo_crm.delivery_qa SET '+fields.map(([k],i)=>k+'=$'+(i+4)).join(',')+' WHERE '+scope+' AND id=$3 RETURNING *',[who.id,who.admin,record.id,...fields.map(([,v])=>v)])).rows[0];
  if(!saved)throw new QAInputError('Checklist not found.',404);
  if(input.action==='fixes'||input.action==='approve'){
   const fixes=input.action==='fixes';
   const revision=fixes?saved.fixes_required:(project.revision_requests??'').trim()===(saved.fixes_required??'').trim()?null:project.revision_requests;
   project=(await c.query('UPDATE respondo_crm.client_projects SET project_phase=$4,revision_requests=$5,completed_date=NULL WHERE '+scope+' AND id=$3 RETURNING *',[who.id,who.admin,id,fixes?'revisions':'handover',revision])).rows[0];
   if(!project)throw new QAInputError('Project not found.',404);
  }
  return {project,record:saved};
 });
}
export function mountQARoutes(api,pool){
 const handle=fn=>async(req,res,next)=>{
  try{await fn(req,res);}catch(e){
   if(e instanceof QAInputError)return res.status(e.status).json({error:e.message});
   if(e.code==='23505')return res.status(409).json({error:'Projektille ei voitu luoda toista tarkistusta.'});
   if(e.code==='23503')return res.status(409).json({error:'Projekti ei ole enää käytettävissä.'});
   next(e);
  }
 };
 const missing=res=>res.status(404).json({error:'Tarkistusta ei löytynyt.'});
 api.post('/projects/:id/qa/ensure',handle(async(req,res)=>res.json(await ensureProjectQA(pool,req.sales,req.params.id))));
 api.patch('/projects/:id/qa',handle(async(req,res)=>res.json(await saveQAWorkflow(pool,req.sales,req.params.id,req.body))));
 api.get('/delivery-qa',handle(async(req,res)=>res.json({records:await listQA(pool,req.sales,{limit:Number(req.query.limit??100),offset:Number(req.query.offset??0),projectId:req.query.project_id??null})})));
 api.get('/delivery-qa/:id',handle(async(req,res)=>{const row=await getQA(pool,req.sales,req.params.id);return row?res.json(row):missing(res);}));
 api.post('/delivery-qa',handle(async(req,res)=>res.status(201).json(await createQA(pool,req.sales,req.body))));
 api.patch('/delivery-qa/:id',handle(async(req,res)=>{const row=await updateQA(pool,req.sales,req.params.id,req.body);return row?res.json(row):missing(res);}));
 api.delete('/delivery-qa/:id',handle(async(req,res)=>await deleteQA(pool,req.sales,req.params.id)?res.json({ok:true}):missing(res)));
}
