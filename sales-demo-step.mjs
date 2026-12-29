import {withLeadActor,validateLead,LeadInputError} from './sales-leads.mjs';
import {ensureProjectForLead,ProjectInputError} from './sales-projects.mjs';
import {PIPELINE_STAGES,DEMO_STATUSES,SUBSCRIPTION_PLANS,todayISO,datePlusDays,isClosed} from './public/sales-logic.js';

const scope='(created_by=$1 OR $2::boolean)';
const validId=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
export class DemoStepError extends Error{
 constructor(message,status=400){super(message);this.name='DemoStepError';this.status=status;}
}
const allowedSteps=Object.freeze({build:['demo_promised'],pitch:['demo_built'],close:['demo_presented'],decline:['demo_built','demo_presented']});
export function normalizeDemoStep(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new DemoStepError('Invalid demo action.');
 const allowed=new Set(['action','expected_stage','expected_demo_status','demo_url','quoted_price','subscription_plan','notes']);
 for(const key of Object.keys(input))if(!allowed.has(key))throw new DemoStepError('Invalid field: '+key);
 const {action,expected_stage,expected_demo_status}=input;
 if(!Object.hasOwn(allowedSteps,action)||!PIPELINE_STAGES.some(s=>s.id===expected_stage)||!DEMO_STATUSES.some(s=>s.id===expected_demo_status))throw new DemoStepError('Invalid demo action or previous stage.');
 const notes=input.notes??'';
 if(typeof notes!=='string'||notes.includes('\0')||notes.length>(action==='decline'?2000:20000))throw new DemoStepError('Notes are too long or invalid.');
 const data={action,expected_stage,expected_demo_status,notes:notes.trim()};
 if(action==='build'){
  if(typeof input.demo_url!=='string'||!input.demo_url.trim()||input.demo_url.length>2048)throw new DemoStepError('Enter a demo link before marking it built.');
  try{
   const url=new URL(input.demo_url.trim());
   if(!['http:','https:'].includes(url.protocol)||url.username||url.password||/[\r\n]/.test(input.demo_url))throw Error('Invalid link');
   data.demo_url=input.demo_url.trim();
  }catch{throw new DemoStepError('Enter a valid HTTP or HTTPS demo link.');}
 }else if(action==='pitch'||action==='close'){
  if(!Object.hasOwn(input,'quoted_price'))throw new DemoStepError('Provide the quoted or agreed monthly price.');
  const price=input.quoted_price;
  if(!SUBSCRIPTION_PLANS.some(p=>p.id===input.subscription_plan))throw new DemoStepError('Select the subscription plan.');
  if(typeof price!=='number'||!Number.isFinite(price)||price<0||price>9999999999.99||Math.abs(price*100-Math.round(price*100))>0.0001)throw new DemoStepError('Enter the agreed monthly price in euros.');
  data.quoted_price=price;data.subscription_plan=input.subscription_plan;
 }
 return data;
}
export function demoStepPatch(lead,input,now=new Date()){
 const {action,expected_stage,expected_demo_status,notes,demo_url,quoted_price,subscription_plan}=normalizeDemoStep(input);
 if(isClosed(lead.pipeline_stage)||lead.pipeline_stage!==expected_stage||lead.demo_status!==expected_demo_status||!allowedSteps[action].includes(lead.demo_status))throw new DemoStepError('The lead or demo changed elsewhere. Refresh and try again.',409);
 const today=todayISO(now),patch={};
 if(action!=='build'){patch.touch_count=Number(lead.touch_count??0)+1;patch.last_contacted=today;}
 if(notes){
  const existing=lead.notes??'';
  patch.notes=(existing?existing+'\n':'')+today+' — '+notes;
  if(patch.notes.length>20000)throw new DemoStepError('The combined notes exceed 20,000 characters. Shorten the new entry.');
 }
 if(action==='build')Object.assign(patch,{demo_status:'demo_built',demo_url,next_action:'Present the demo',next_action_date:datePlusDays(1,now)});
 if(action==='pitch')Object.assign(patch,{demo_status:'demo_presented',pipeline_stage:'proposal_sent',quoted_price,subscription_plan,next_action:'Follow up on the proposal',next_action_date:datePlusDays(2,now)});
 if(action==='close')Object.assign(patch,{pipeline_stage:'closed_won',quoted_price,subscription_plan,next_action:null,next_action_date:null});
 if(action==='decline')Object.assign(patch,{demo_status:'demo_declined',pipeline_stage:'closed_lost',loss_reason:notes||'Declined after demo',next_action:null,next_action_date:null});
 return patch;
}
export async function saveDemoStep(pool,sales,id,input,now=new Date()){
 if(!validId(id))throw new DemoStepError('Lead not found.',404);
 const normalized=normalizeDemoStep(input);
 return withLeadActor(pool,sales,async(c,who)=>{
  const args=[who.id,who.admin,id];
  const lead=(await c.query('SELECT * FROM respondo_crm.leads WHERE '+scope+' AND id=$3 FOR UPDATE',args)).rows[0];
  if(!lead)throw new DemoStepError('Lead not found.',404);
  const patch=demoStepPatch(lead,normalized,now),validated=validateLead(patch);
  // Retain original note bytes rather than trimming the previous note history.
  if(Object.hasOwn(patch,'notes'))validated.notes=patch.notes;
  const fields=Object.entries(validated);
  const updated=(await c.query('UPDATE respondo_crm.leads SET '+fields.map(([key],i)=>key+'=$'+(i+4)).join(',')+' WHERE '+scope+' AND id=$3 RETURNING *',[...args,...fields.map(([,v])=>v)])).rows[0];
  if(!updated)throw new DemoStepError('Lead update failed.',409);
  const conversion=normalized.action==='close'?await ensureProjectForLead(c,who,updated):null;
  return {lead:updated,project:conversion?.project??null,project_created:conversion?.created??false};
 });
}
export function mountDemoStepRoutes(api,pool){
 api.post('/pipeline/leads/:id/demo-step',async(req,res,next)=>{
  try{res.json(await saveDemoStep(pool,req.sales,req.params.id,req.body));}
  catch(e){if(e instanceof DemoStepError||e instanceof LeadInputError||e instanceof ProjectInputError)return res.status(e.status||400).json({error:e.message});if(e.code==='23505')return res.status(409).json({error:'A project is already linked to this lead.'});next(e);}
 });
}
