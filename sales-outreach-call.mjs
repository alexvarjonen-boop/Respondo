import {randomUUID} from 'node:crypto';
import {withLeadActor} from './sales-leads.mjs';
import {OUTREACH_FORMATS as LABELLED_OUTREACH_FORMATS,OUTREACH_STATUSES as LABELLED_OUTREACH_STATUSES,CALL_OUTCOMES as LABELLED_CALL_OUTCOMES,ids} from './public/sales-logic.js';
import {looseName} from './sales-discovery.mjs';
export const outreachCallSql="\nCREATE TABLE IF NOT EXISTS respondo_crm.outreach (\n id uuid PRIMARY KEY,\n created_by text NOT NULL CHECK(btrim(created_by)<>''),\n title text NOT NULL CHECK(btrim(title)<>''),\n content text,\n format text CHECK(format IN ('cold_dm','cold_email','call_opener','follow_up')),\n status text NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','sent','replied','archived')),\n lead_id uuid REFERENCES respondo_crm.leads(id) ON DELETE RESTRICT,\n lead_company text, story_used text,\n created_at timestamptz NOT NULL DEFAULT now(),\n updated_at timestamptz NOT NULL DEFAULT now()\n);\nCREATE TABLE IF NOT EXISTS respondo_crm.call_logs (\n id uuid PRIMARY KEY,\n created_by text NOT NULL CHECK(btrim(created_by)<>''),\n lead_id uuid NOT NULL REFERENCES respondo_crm.leads(id) ON DELETE RESTRICT,\n company text, phone text, called_date date,\n outcome text CHECK(outcome IN ('no_answer','gatekeeper','not_interested','call_back','interested','meeting_booked','wrong_number')),\n duration_minutes numeric(10,2) CHECK(duration_minutes>=0),\n spoke_to_decision_maker boolean,\n notes text,\n created_at timestamptz NOT NULL DEFAULT now(),\n updated_at timestamptz NOT NULL DEFAULT now()\n);\nCREATE INDEX IF NOT EXISTS sales_call_log_date_idx ON respondo_crm.call_logs(created_by,called_date DESC);\nCREATE INDEX IF NOT EXISTS sales_outreach_status_idx ON respondo_crm.outreach(created_by,status);\n\nALTER TABLE respondo_crm.outreach ENABLE ROW LEVEL SECURITY;\nALTER TABLE respondo_crm.outreach FORCE ROW LEVEL SECURITY;\nREVOKE ALL ON respondo_crm.outreach FROM PUBLIC;\nDROP POLICY IF EXISTS outreach_read ON respondo_crm.outreach;\nDROP POLICY IF EXISTS outreach_insert ON respondo_crm.outreach;\nDROP POLICY IF EXISTS outreach_update ON respondo_crm.outreach;\nDROP POLICY IF EXISTS outreach_delete ON respondo_crm.outreach;\nCREATE POLICY outreach_read ON respondo_crm.outreach FOR SELECT USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY outreach_insert ON respondo_crm.outreach FOR INSERT WITH CHECK (created_by=nullif(current_setting('respondo.lead_actor',true),''));\nCREATE POLICY outreach_update ON respondo_crm.outreach FOR UPDATE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true'))) WITH CHECK ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY outreach_delete ON respondo_crm.outreach FOR DELETE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE INDEX IF NOT EXISTS sales_outreach_creator_updated_idx ON respondo_crm.outreach(created_by,updated_at DESC,id);\nCREATE INDEX IF NOT EXISTS sales_outreach_lead_idx ON respondo_crm.outreach(lead_id);\nDROP TRIGGER IF EXISTS outreach_update_guard ON respondo_crm.outreach;\nCREATE TRIGGER outreach_update_guard BEFORE UPDATE ON respondo_crm.outreach\n FOR EACH ROW EXECUTE FUNCTION respondo_crm.brand_story_update_guard();\n\n\nALTER TABLE respondo_crm.call_logs ENABLE ROW LEVEL SECURITY;\nALTER TABLE respondo_crm.call_logs FORCE ROW LEVEL SECURITY;\nREVOKE ALL ON respondo_crm.call_logs FROM PUBLIC;\nDROP POLICY IF EXISTS call_log_read ON respondo_crm.call_logs;\nDROP POLICY IF EXISTS call_log_insert ON respondo_crm.call_logs;\nDROP POLICY IF EXISTS call_log_update ON respondo_crm.call_logs;\nDROP POLICY IF EXISTS call_log_delete ON respondo_crm.call_logs;\nCREATE POLICY call_log_read ON respondo_crm.call_logs FOR SELECT USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY call_log_insert ON respondo_crm.call_logs FOR INSERT WITH CHECK (created_by=nullif(current_setting('respondo.lead_actor',true),''));\nCREATE POLICY call_log_update ON respondo_crm.call_logs FOR UPDATE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true'))) WITH CHECK ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY call_log_delete ON respondo_crm.call_logs FOR DELETE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE INDEX IF NOT EXISTS sales_call_log_creator_updated_idx ON respondo_crm.call_logs(created_by,updated_at DESC,id);\nCREATE INDEX IF NOT EXISTS sales_call_log_lead_idx ON respondo_crm.call_logs(lead_id);\nDROP TRIGGER IF EXISTS call_log_update_guard ON respondo_crm.call_logs;\nCREATE TRIGGER call_log_update_guard BEFORE UPDATE ON respondo_crm.call_logs\n FOR EACH ROW EXECUTE FUNCTION respondo_crm.brand_story_update_guard();\n\n";

export const OUTREACH_FORMATS=ids(LABELLED_OUTREACH_FORMATS);
export const OUTREACH_STATUSES=ids(LABELLED_OUTREACH_STATUSES);
export const CALL_OUTCOMES=ids(LABELLED_CALL_OUTCOMES);
const models=Object.freeze({
 outreach:Object.freeze({table:'outreach',required:'title',fields:Object.freeze({title:340,content:100000,lead_company:300,story_used:2000}),choices:Object.freeze({format:OUTREACH_FORMATS,status:OUTREACH_STATUSES})}),
 call:Object.freeze({table:'call_logs',required:'lead_id',fields:Object.freeze({company:300,phone:80,notes:100000}),choices:Object.freeze({outcome:CALL_OUTCOMES})})
});
const scope='(created_by=$1 OR $2::boolean)';
const validId=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
export class OutreachCallInputError extends Error{
 constructor(message,status=400){super(message);this.name='OutreachCallInputError';this.status=status;}
}
const invalid=k=>{throw new OutreachCallInputError('Virheellinen kenttä: '+k);};
const model=kind=>{if(!Object.hasOwn(models,kind))throw new Error('Unknown outreach/call model');return models[kind];};
export function validateOutreachCall(kind,input,{creating=false}={}){
 const m=model(kind);
 if(!input||typeof input!=='object'||Array.isArray(input))throw new OutreachCallInputError('Anna tiedot objektina.');
 const data={};
 for(const [key,value] of Object.entries(input)){
  if(Object.hasOwn(m.fields,key)){
   if(value===null&&key!==m.required){data[key]=null;continue;}
   if(typeof value!=='string'||value.length>m.fields[key]||value.includes('\0')||(key===m.required&&!value.trim()))invalid(key);
   data[key]=['content','notes'].includes(key)?value:value.trim()||null;
  }else if(Object.hasOwn(m.choices,key)){
   if(value===null&&key!=='status'){data[key]=null;continue;}
   if(!m.choices[key].includes(value))invalid(key);data[key]=value;
  }else if(key==='lead_id'){
   if(kind==='call'&&!creating)invalid(key);
   if(value===null&&kind==='outreach'){data[key]=null;continue;}
   if(!validId(value))invalid(key);data[key]=value;
  }else if(kind==='call'&&key==='called_date'){
   if(value===null){data[key]=null;continue;}
   if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||value.startsWith('0000-'))invalid(key);
   const d=new Date(value+'T00:00:00Z');
   if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==value)invalid(key);
   data[key]=value;
  }else if(kind==='call'&&key==='duration_minutes'){
   if(value===null){data[key]=null;continue;}
   if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>99999999.99||Math.abs(value*100-Math.round(value*100))>0.0001)invalid(key);
   data[key]=value.toFixed(2);
  }else if(kind==='call'&&key==='spoke_to_decision_maker'){
   if(value!==null&&typeof value!=='boolean')invalid(key);data[key]=value;
  }else invalid(key);
 }
 if(creating&&!data[m.required])invalid(m.required);
 return data;
}
async function linkedLead(c,who,leadId){
 if(!leadId)return null;
 const r=await c.query('SELECT id,company,phone FROM respondo_crm.leads WHERE '+scope+' AND id=$3 FOR KEY SHARE',[who.id,who.admin,leadId]);
 if(!r.rowCount)throw new OutreachCallInputError('Liidiä ei löytynyt.',404);
 return r.rows[0];
}
// A call log records a call that already occurred. Its exclusion is permanent;
// deleting or editing the log does not make the company callable again.
export async function rememberCall(c,lead){
 const key=looseName(lead.company);
 if(!key)return;
 await c.query("SELECT pg_advisory_xact_lock(hashtext('sales-contact:'||$1))",[key]);
 await c.query("INSERT INTO respondo_crm.contact_exclusions(kind,key) VALUES('name',$1) ON CONFLICT DO NOTHING",[key]);
}
export async function listOutreachCall(pool,sales,kind,{limit=100,offset=0,leadId=null}={}){
 const m=model(kind);
 if(!Number.isInteger(limit)||limit<1||limit>200||!Number.isInteger(offset)||offset<0||offset>100000||(leadId!==null&&!validId(leadId)))throw new OutreachCallInputError('Virheellinen haku.');
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('SELECT * FROM respondo_crm.'+m.table+' WHERE '+scope+' AND ($5::uuid IS NULL OR lead_id=$5::uuid) ORDER BY '+(kind==='outreach'?'created_at':'updated_at')+' DESC,id LIMIT $3 OFFSET $4',[who.id,who.admin,limit,offset,leadId])).rows);
}
export async function getOutreachCall(pool,sales,kind,id){
 const m=model(kind);if(!validId(id))return null;
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('SELECT * FROM respondo_crm.'+m.table+' WHERE '+scope+' AND id=$3',[who.id,who.admin,id])).rows[0]||null);
}
export async function createOutreachCall(pool,sales,kind,input){
 const m=model(kind),data=validateOutreachCall(kind,input,{creating:true});
 return withLeadActor(pool,sales,async(c,who)=>{
  const lead=await linkedLead(c,who,data.lead_id);
  if(lead&&kind==='call'){
   if(!Object.hasOwn(data,'company'))data.company=lead.company;
   if(!Object.hasOwn(data,'phone'))data.phone=lead.phone;
  }
  if(lead&&kind==='outreach'&&!Object.hasOwn(data,'lead_company'))data.lead_company=lead.company;
  const fields=Object.entries(data),cols=['id','created_by',...fields.map(([k])=>k)],vals=[randomUUID(),who.id,...fields.map(([,v])=>v)];
  const row=(await c.query('INSERT INTO respondo_crm.'+m.table+' ('+cols.join(',')+') VALUES ('+vals.map((_,i)=>'$'+(i+1)).join(',')+') RETURNING *',vals)).rows[0];
  if(kind==='call')await rememberCall(c,lead);
  return row;
 });
}
export async function updateOutreachCall(pool,sales,kind,id,input){
 const m=model(kind),data=validateOutreachCall(kind,input);
 if(!validId(id))return null;
 if(!Object.keys(data).length)return getOutreachCall(pool,sales,kind,id);
 return withLeadActor(pool,sales,async(c,who)=>{
  const row=(await c.query('SELECT * FROM respondo_crm.'+m.table+' WHERE '+scope+' AND id=$3 FOR UPDATE',[who.id,who.admin,id])).rows[0];
  if(!row)return null;
  const lead=await linkedLead(c,who,data.lead_id);
  if(kind==='outreach'&&Object.hasOwn(data,'lead_id')&&!Object.hasOwn(data,'lead_company'))data.lead_company=lead?.company??null;
  const fields=Object.entries(data);
  const updated=(await c.query('UPDATE respondo_crm.'+m.table+' SET '+fields.map(([k],i)=>k+'=$'+(i+4)).join(',')+' WHERE '+scope+' AND id=$3 RETURNING *',[who.id,who.admin,id,...fields.map(([,v])=>v)])).rows[0]||null;
  // Row lock serializes status transitions; repeated PATCH replied is a no-op
  // for the reply counter. Count each actual transition, not every request.
  if(kind==='outreach'&&updated&&row.status!=='replied'&&updated.status==='replied'&&updated.lead_id){
   const bumped=await c.query('UPDATE respondo_crm.leads SET replies=replies+1 WHERE '+scope+' AND id=$3 RETURNING id',[who.id,who.admin,updated.lead_id]);
   if(!bumped.rowCount)throw new OutreachCallInputError('Linked lead not found.',404);
  }
  return updated;
 });
}
export async function deleteOutreachCall(pool,sales,kind,id){
 const m=model(kind);if(!validId(id))return false;
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('DELETE FROM respondo_crm.'+m.table+' WHERE '+scope+' AND id=$3 RETURNING id',[who.id,who.admin,id])).rowCount===1);
}
export function mountOutreachCallRoutes(api,pool){
 const handle=fn=>async(req,res,next)=>{
  try{await fn(req,res);}catch(e){
   if(e instanceof OutreachCallInputError)return res.status(e.status).json({error:e.message});
   if(e.code==='23503')return res.status(409).json({error:'Linkitetty liidi ei ole enää käytettävissä.'});
   next(e);
  }
 };
 const missing=res=>res.status(404).json({error:'Tietuetta ei löytynyt.'});
 for(const [kind,path,key] of [['outreach','/outreach','messages'],['call','/call-logs','calls']]){
  api.get(path,handle(async(req,res)=>res.json({[key]:await listOutreachCall(pool,req.sales,kind,{limit:Number(req.query.limit??100),offset:Number(req.query.offset??0),leadId:req.query.lead_id??null})})));
  api.get(path+'/:id',handle(async(req,res)=>{const row=await getOutreachCall(pool,req.sales,kind,req.params.id);return row?res.json(row):missing(res);}));
  api.post(path,handle(async(req,res)=>res.status(201).json(await createOutreachCall(pool,req.sales,kind,req.body))));
  api.patch(path+'/:id',handle(async(req,res)=>{const row=await updateOutreachCall(pool,req.sales,kind,req.params.id,req.body);return row?res.json(row):missing(res);}));
  api.delete(path+'/:id',handle(async(req,res)=>await deleteOutreachCall(pool,req.sales,kind,req.params.id)?res.json({ok:true}):missing(res)));
 }
}
