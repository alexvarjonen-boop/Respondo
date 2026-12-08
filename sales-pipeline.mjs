import {randomUUID} from 'node:crypto';
import {withLeadActor,validateLead,LeadInputError} from './sales-leads.mjs';
import {ensureProjectForLead,ProjectInputError} from './sales-projects.mjs';
import {PIPELINE_STAGES,ids} from './public/sales-logic.js';
const stages=ids(PIPELINE_STAGES),scope='(created_by=$1 OR $2::boolean)';
const validId=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
export class PipelineError extends Error{
 constructor(message,status=400){super(message);this.name='PipelineError';this.status=status;}
}
export async function savePipelineLead(pool,sales,id,input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new PipelineError('Invalid lead.');
 const {expected_stage,...raw}=input;
 if(id!==null&&!validId(id))return null;
 if(expected_stage!==undefined&&!stages.includes(expected_stage))throw new PipelineError('Invalid previous stage.');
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
   record=fields.length?(await c.query('UPDATE respondo_crm.leads SET '+fields.map(([k],i)=>k+'=$'+(i+4)).join(',')+' WHERE '+scope+' AND id=$3 RETURNING *',[who.id,who.admin,id,...fields.map(([,v])=>v)])).rows[0]:previous;
  }
  // Stage changes and project creation commit together. Existing projects are
  // never removed when a lead is moved away from Closed won.
  let conversion=null;
  if(record.pipeline_stage==='closed_won'&&(!previous||previous.pipeline_stage!=='closed_won'||raw.pipeline_stage==='closed_won'))conversion=await ensureProjectForLead(c,who,record);
  return {lead:record,project:conversion?.project??null,project_created:conversion?.created??false};
 });
}
export function mountPipelineRoutes(api,pool){
 const handler=id=>async(req,res,next)=>{
  try{const result=await savePipelineLead(pool,req.sales,id?req.params.id:null,req.body);return result?res.status(id?200:201).json(result):res.status(404).json({error:'Lead not found.'});}
  catch(e){if(e instanceof PipelineError||e instanceof LeadInputError||e instanceof ProjectInputError)return res.status(e.status||400).json({error:e.message});if(e.code==='23505')return res.status(409).json({error:'A project is already linked to this lead.'});next(e);}
 };
 api.post('/pipeline/leads',handler(false));
 api.patch('/pipeline/leads/:id',handler(true));
}
