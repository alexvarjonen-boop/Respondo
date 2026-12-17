import {randomUUID} from 'node:crypto';
import {withLeadActor,validateLead,LeadInputError} from './sales-leads.mjs';
import {ensureProjectForLead,ProjectInputError} from './sales-projects.mjs';
import {mountDemoStepRoutes} from './sales-demo-step.mjs';
import {PIPELINE_STAGES,DEMO_STATUSES,ids,datePlusDays} from './public/sales-logic.js';
const stages=ids(PIPELINE_STAGES),scope='(created_by=$1 OR $2::boolean)';
const validId=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
export class PipelineError extends Error{
 constructor(message,status=400){super(message);this.name='PipelineError';this.status=status;}
}
export async function savePipelineLead(pool,sales,id,input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new PipelineError('Invalid lead.');
 const {expected_stage,expected_demo_status,...raw}=input;
 if(id!==null&&!validId(id))return null;
 if(expected_stage!==undefined&&!stages.includes(expected_stage))throw new PipelineError('Invalid previous stage.');
 if(expected_demo_status!==undefined&&!DEMO_STATUSES.some(x=>x.id===expected_demo_status))throw new PipelineError('Invalid previous demo status.');
 const fields=Object.entries(validateLead(raw,{creating:id===null}));
 return withLeadActor(pool,sales,async(c,who)=>{
  let record,previous=null;
  if(id===null){
   const columns=['id','created_by',...fields.map(([k])=>k)],values=[randomUUID(),who.id,...fields.map(([,v])=>v)];
   record=(await c.query('INSERT INTO respondo_crm.leads ('+columns.join(',')+') VALUES ('+values.map((_,i)=>'$'+(i+1)).join(',')+') RETURNING *',values)).rows[0];
  }else{
   previous=(await c.query('SELECT * FROM respondo_crm.leads WHERE '+scope+' AND id=$3 FOR UPDATE',[who.id,who.admin,id])).rows[0];
   if(!previous)return null;
   if(expected_stage!==undefined&&previous.pipeline_stage!==expected_stage)throw new PipelineError('The lead changed elsewhere. Refresh and try again.',409);
   if(expected_demo_status!==undefined&&previous.demo_status!==expected_demo_status)throw new PipelineError('The demo changed elsewhere. Refresh and try again.',409);
   record=fields.length?(await c.query('UPDATE respondo_crm.leads SET '+fields.map(([k],i)=>k+'=$'+(i+4)).join(',')+' WHERE '+scope+' AND id=$3 RETURNING *',[who.id,who.admin,id,...fields.map(([,v])=>v)])).rows[0]:previous;
  }
  // Stage changes and project creation commit together. Existing projects are
  // never removed when a lead is moved away from Closed won.
  let conversion=null;
  if(record.pipeline_stage==='closed_won'&&(!previous||previous.pipeline_stage!=='closed_won'||raw.pipeline_stage==='closed_won'))conversion=await ensureProjectForLead(c,who,record);
  return {lead:record,project:conversion?.project??null,project_created:conversion?.created??false};
 });
}
export function manualLeadInput(input,now=new Date()){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new PipelineError('Invalid lead.');
 const allowed=new Set(['company','name','phone','website','niche','location','address','outreach_channel']);
 for(const key of Object.keys(input))if(!allowed.has(key))throw new PipelineError('Invalid manual lead field: '+key);
 return validateLead({...input,source:'Added by hand',pipeline_stage:'new',demo_status:'not_offered',touch_count:0,replies:0,calls_booked:0,next_action:'Make first contact',next_action_date:datePlusDays(1,now)},{creating:true});
}
export async function createManualLead(pool,sales,input,now=new Date()){
 // Reuse the authenticated creation transaction; defaults cannot be overridden by the browser.
 return savePipelineLead(pool,sales,null,manualLeadInput(input,now));
}
export function mountPipelineRoutes(api,pool){
 mountDemoStepRoutes(api,pool);
 api.post('/pipeline/leads/manual',async(req,res,next)=>{
  try{res.status(201).json(await createManualLead(pool,req.sales,req.body));}
  catch(e){if(e instanceof PipelineError||e instanceof LeadInputError)return res.status(e.status||400).json({error:e.message});next(e);}
 });
 const handler=id=>async(req,res,next)=>{
  try{const result=await savePipelineLead(pool,req.sales,id?req.params.id:null,req.body);return result?res.status(id?200:201).json(result):res.status(404).json({error:'Lead not found.'});}
  catch(e){if(e instanceof PipelineError||e instanceof LeadInputError||e instanceof ProjectInputError)return res.status(e.status||400).json({error:e.message});if(e.code==='23505')return res.status(409).json({error:'A project is already linked to this lead.'});next(e);}
 };
 api.post('/pipeline/leads',handler(false));
 api.patch('/pipeline/leads/:id',handler(true));
}
