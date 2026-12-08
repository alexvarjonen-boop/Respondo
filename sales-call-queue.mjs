import {withLeadActor,validateLead,LeadInputError} from './sales-leads.mjs';
import {validateOutreachCall,OutreachCallInputError,rememberCall} from './sales-outreach-call.mjs';
import {todayISO,callOutcomePatch,isClosed,CALL_OUTCOMES} from './public/sales-logic.js';
const priority="CASE l.priority WHEN 'hot' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 ELSE 4 END";
const blocked="EXISTS (SELECT 1 FROM respondo_crm.contact_exclusions x WHERE (x.kind='name' AND x.key=respondo_crm.contact_name_key(l.company)) OR (x.kind='business' AND x.key=l.source_business_id))";
const open="(l.created_by=$1 OR $2::boolean) AND l.pipeline_stage NOT IN ('closed_won','closed_lost')";
const columns="l.id,l.company,l.phone,l.website,l.niche,l.pipeline_stage,l.priority,l.touch_count,l.next_action,l.next_action_date,l.last_contacted,l.current_site_weaknesses";
export async function getCallQueue(pool,sales,now=new Date()){
 const today=todayISO(now);
 return withLeadActor(pool,sales,async(c,who)=>{
  const args=[who.id,who.admin,today];
  const due=await c.query('SELECT '+columns+', '+blocked+' AS contact_blocked FROM respondo_crm.leads l WHERE '+open+' AND l.next_action_date <= $3::date ORDER BY l.next_action_date ASC,'+priority+',l.id',args);
  const fresh=await c.query('SELECT '+columns+', false AS contact_blocked FROM respondo_crm.leads l WHERE '+open+" AND l.next_action_date IS NULL AND l.last_contacted IS NULL AND nullif(btrim(l.phone),'') IS NOT NULL AND NOT "+blocked+' ORDER BY '+priority+',l.id LIMIT 20',args.slice(0,2));
  const count=await c.query('SELECT count(*)::int AS count FROM respondo_crm.call_logs WHERE (created_by=$1 OR $2::boolean) AND called_date=$3::date',args);
  return {date:today,due:due.rows,fresh:fresh.rows,calls_today:Number(count.rows[0]?.count??0)};
 });
}
const validId=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
export class CallOutcomeError extends Error{
 constructor(message,status=400){super(message);this.name='CallOutcomeError';this.status=status;}
}
export async function saveCallOutcome(pool,sales,leadId,input,now=new Date()){
 if(!validId(leadId))throw new CallOutcomeError('Invalid lead.',404);
 if(!input||typeof input!=='object'||Array.isArray(input))throw new CallOutcomeError('Invalid call details.');
 const allowed=new Set(['request_id','outcome','duration_minutes','spoke_to_decision_maker','notes']);
 for(const key of Object.keys(input))if(!allowed.has(key))throw new CallOutcomeError('Invalid field: '+key);
 if(!validId(input.request_id))throw new CallOutcomeError('Invalid request ID.');
 if(!CALL_OUTCOMES.some(x=>x.id===input.outcome))throw new CallOutcomeError('Choose a call outcome.');
 if(input.spoke_to_decision_maker!==undefined&&typeof input.spoke_to_decision_maker!=='boolean')throw new CallOutcomeError('Invalid decision maker flag.');
 const data=validateOutreachCall('call',{lead_id:leadId,called_date:todayISO(now),outcome:input.outcome,duration_minutes:input.duration_minutes??null,spoke_to_decision_maker:input.spoke_to_decision_maker??false,notes:input.notes??''},{creating:true});
 return withLeadActor(pool,sales,async(c,who)=>{
  const args=[who.id,who.admin,leadId];
  const lead=(await c.query('SELECT * FROM respondo_crm.leads WHERE (created_by=$1 OR $2::boolean) AND id=$3 FOR UPDATE',args)).rows[0];
  if(!lead)throw new CallOutcomeError('Lead not found.',404);
  // A retried HTTP request returns the committed record without counting twice.
  const prior=(await c.query('SELECT * FROM respondo_crm.call_logs WHERE created_by=$1 AND id=$2',[who.id,input.request_id])).rows[0];
  if(prior){
   if(prior.lead_id!==leadId||prior.outcome!==data.outcome)throw new CallOutcomeError('This request ID has already been used.',409);
   return {call:prior,lead,replayed:true};
  }
  if(isClosed(lead.pipeline_stage))throw new CallOutcomeError('The lead is already closed. Refresh the queue.',409);
  const patch=validateLead(callOutcomePatch(lead,data.outcome,data.spoke_to_decision_maker,now));
  const call=(await c.query('INSERT INTO respondo_crm.call_logs (id,created_by,lead_id,company,phone,called_date,outcome,duration_minutes,spoke_to_decision_maker,notes) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *',[input.request_id,who.id,leadId,lead.company,lead.phone,data.called_date,data.outcome,data.duration_minutes,data.spoke_to_decision_maker,data.notes])).rows[0];
  await rememberCall(c,lead);
  if(lead.source_business_id)await c.query("INSERT INTO respondo_crm.contact_exclusions(kind,key) VALUES('business',$1) ON CONFLICT DO NOTHING",[lead.source_business_id]);
  const entries=Object.entries(patch);
  const updated=(await c.query('UPDATE respondo_crm.leads SET '+entries.map(([key],i)=>key+'=$'+(i+4)).join(',')+' WHERE (created_by=$1 OR $2::boolean) AND id=$3 RETURNING *',[...args,...entries.map(([,value])=>value)])).rows[0];
  if(!updated)throw new CallOutcomeError('Lead update failed.',409);
  return {call,lead:updated,replayed:false};
 });
}
export function mountCallQueueRoutes(api,pool){
 api.post('/call-queue/:id/outcome',async(req,res,next)=>{
  try{const result=await saveCallOutcome(pool,req.sales,req.params.id,req.body);res.status(result.replayed?200:201).json(result);}
  catch(e){if(e instanceof CallOutcomeError||e instanceof OutreachCallInputError||e instanceof LeadInputError)return res.status(e.status||400).json({error:e.message});if(e.code==='23505')return res.status(409).json({error:'This call was already submitted. Refresh the queue.'});next(e);}
 });
 api.get('/call-queue',async(req,res,next)=>{
  try{res.json(await getCallQueue(pool,req.sales));}catch(e){next(e);}
 });
}
