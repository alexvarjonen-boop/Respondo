import {randomUUID} from 'node:crypto';
import {withLeadActor} from './sales-leads.mjs';

export const QA_ITEMS=Object.freeze(["pages_load","links_work","mobile_checked","forms_submit","click_to_call","business_details_match","trust_elements_present","seo_meta_written","images_optimised","analytics_ssl_redirects","cta_above_fold","copy_proofread"]);
export const QA_STATUSES=Object.freeze(['in_progress','failed_sent_back','passed','approved_for_handover']);
export const qaSql="\nCREATE TABLE IF NOT EXISTS respondo_crm.delivery_qa (\n id uuid PRIMARY KEY,\n created_by text NOT NULL CHECK(btrim(created_by)<>''),\n project_id uuid NOT NULL UNIQUE REFERENCES respondo_crm.client_projects(id) ON DELETE RESTRICT,\n client_name text,\n checked_date date,\n pages_load boolean,\n links_work boolean,\n mobile_checked boolean,\n forms_submit boolean,\n click_to_call boolean,\n business_details_match boolean,\n trust_elements_present boolean,\n seo_meta_written boolean,\n images_optimised boolean,\n analytics_ssl_redirects boolean,\n cta_above_fold boolean,\n copy_proofread boolean,\n items_passed integer GENERATED ALWAYS AS ((CASE WHEN pages_load IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN links_work IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN mobile_checked IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN forms_submit IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN click_to_call IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN business_details_match IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN trust_elements_present IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN seo_meta_written IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN images_optimised IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN analytics_ssl_redirects IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN cta_above_fold IS TRUE THEN 1 ELSE 0 END)+(CASE WHEN copy_proofread IS TRUE THEN 1 ELSE 0 END)) STORED,\n items_failed integer GENERATED ALWAYS AS ((CASE WHEN pages_load IS FALSE THEN 1 ELSE 0 END)+(CASE WHEN links_work IS FALSE THEN 1 ELSE 0 END)+(CASE WHEN mobile_checked IS FALSE THEN 1 ELSE 0 END)+(CASE WHEN forms_submit IS FALSE THEN 1 ELSE 0 END)+(CASE WHEN click_to_call IS FALSE THEN 1 ELSE 0 END)+(CASE WHEN business_details_match IS FALSE THEN 1 ELSE 0 END)+(CASE WHEN trust_elements_present IS FALSE THEN 1 ELSE 0 END)+(CASE WHEN seo_meta_written IS FALSE THEN 1 ELSE 0 END)+(CASE WHEN images_optimised IS FALSE THEN 1 ELSE 0 END)+(CASE WHEN analytics_ssl_redirects IS FALSE THEN 1 ELSE 0 END)+(CASE WHEN cta_above_fold IS FALSE THEN 1 ELSE 0 END)+(CASE WHEN copy_proofread IS FALSE THEN 1 ELSE 0 END)) STORED,\n fixes_required text,\n qa_status text NOT NULL DEFAULT 'in_progress' CHECK(qa_status IN ('in_progress','failed_sent_back','passed','approved_for_handover')),\n notes text,\n created_at timestamptz NOT NULL DEFAULT now(),\n updated_at timestamptz NOT NULL DEFAULT now(),\n CHECK(qa_status NOT IN ('passed','approved_for_handover') OR items_passed=12)\n);\nCREATE INDEX IF NOT EXISTS sales_qa_creator_updated_idx ON respondo_crm.delivery_qa(created_by,updated_at DESC,id);\nCREATE INDEX IF NOT EXISTS sales_qa_status_idx ON respondo_crm.delivery_qa(created_by,qa_status);\nALTER TABLE respondo_crm.delivery_qa ENABLE ROW LEVEL SECURITY;\nALTER TABLE respondo_crm.delivery_qa FORCE ROW LEVEL SECURITY;\nREVOKE ALL ON respondo_crm.delivery_qa FROM PUBLIC;\nDROP POLICY IF EXISTS qa_read ON respondo_crm.delivery_qa;\nDROP POLICY IF EXISTS qa_insert ON respondo_crm.delivery_qa;\nDROP POLICY IF EXISTS qa_update ON respondo_crm.delivery_qa;\nDROP POLICY IF EXISTS qa_delete ON respondo_crm.delivery_qa;\nCREATE POLICY qa_read ON respondo_crm.delivery_qa FOR SELECT USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY qa_insert ON respondo_crm.delivery_qa FOR INSERT WITH CHECK (\n created_by=nullif(current_setting('respondo.lead_actor',true),'') AND EXISTS (\n  SELECT 1 FROM respondo_crm.client_projects p WHERE p.id=project_id AND\n  (p.created_by=nullif(current_setting('respondo.lead_actor',true),'') OR current_setting('respondo.lead_admin',true)='true')\n ));\nCREATE POLICY qa_update ON respondo_crm.delivery_qa FOR UPDATE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true'))) WITH CHECK ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY qa_delete ON respondo_crm.delivery_qa FOR DELETE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE OR REPLACE FUNCTION respondo_crm.qa_update_guard() RETURNS trigger LANGUAGE plpgsql AS $qa_guard$\n BEGIN\n  IF NEW.created_by IS DISTINCT FROM OLD.created_by OR NEW.project_id IS DISTINCT FROM OLD.project_id THEN\n   RAISE EXCEPTION 'QA creator and project are immutable';\n  END IF;\n  NEW.updated_at=now();\n  RETURN NEW;\n END;\n$qa_guard$;\nDROP TRIGGER IF EXISTS qa_update_guard ON respondo_crm.delivery_qa;\nCREATE TRIGGER qa_update_guard BEFORE UPDATE ON respondo_crm.delivery_qa\n FOR EACH ROW EXECUTE FUNCTION respondo_crm.qa_update_guard();\n";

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
 return {items_passed:QA_ITEMS.filter(k=>record[k]===true).length,items_failed:QA_ITEMS.filter(k=>record[k]===false).length};
}
function ensureStatus(record){
 if(['passed','approved_for_handover'].includes(record.qa_status)&&countQA(record).items_passed!==QA_ITEMS.length)
  throw new QAInputError('Kaikki 12 tarkistusta on hyväksyttävä ennen luovutusta.',409);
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
  const p=await c.query('SELECT id,client_name FROM respondo_crm.client_projects WHERE '+scope+' AND id=$3',[who.id,who.admin,data.project_id]);
  if(!p.rowCount)throw new QAInputError('Projektia ei löytynyt.',404);
  if(!Object.hasOwn(data,'client_name'))data.client_name=p.rows[0].client_name;
  const fields=Object.entries(data),cols=['id','created_by',...fields.map(([k])=>k)],vals=[randomUUID(),who.id,...fields.map(([,v])=>v)];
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
  ensureStatus({...row,...data});
  return (await c.query('UPDATE respondo_crm.delivery_qa SET '+fields.map(([k],i)=>k+'=$'+(i+4)).join(',')+' WHERE '+scope+' AND id=$3 RETURNING *',[who.id,who.admin,id,...fields.map(([,v])=>v)])).rows[0]||null;
 });
}
export async function deleteQA(pool,sales,id){
 if(!validId(id))return false;
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('DELETE FROM respondo_crm.delivery_qa WHERE '+scope+' AND id=$3 RETURNING id',[who.id,who.admin,id])).rowCount===1);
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
 api.get('/delivery-qa',handle(async(req,res)=>res.json({records:await listQA(pool,req.sales,{limit:Number(req.query.limit??100),offset:Number(req.query.offset??0),projectId:req.query.project_id??null})})));
 api.get('/delivery-qa/:id',handle(async(req,res)=>{const row=await getQA(pool,req.sales,req.params.id);return row?res.json(row):missing(res);}));
 api.post('/delivery-qa',handle(async(req,res)=>res.status(201).json(await createQA(pool,req.sales,req.body))));
 api.patch('/delivery-qa/:id',handle(async(req,res)=>{const row=await updateQA(pool,req.sales,req.params.id,req.body);return row?res.json(row):missing(res);}));
 api.delete('/delivery-qa/:id',handle(async(req,res)=>await deleteQA(pool,req.sales,req.params.id)?res.json({ok:true}):missing(res)));
}
