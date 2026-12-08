// Respondo Sales shared vocabulary and pure business rules. Browser and Node compatible.
const labelled=entries=>Object.freeze(entries.map(([id,label])=>Object.freeze({id,label})));
export const PIPELINE_STAGES=labelled([["new","New"],["contacted","Contacted"],["qualified","Qualified"],["proposal_sent","Proposal sent"],["negotiation","Negotiation"],["closed_won","Closed won"],["closed_lost","Closed lost"]]);
export const PROJECT_PHASES=labelled([["onboarding","Onboarding"],["content","Content"],["brief_sent","Brief sent"],["in_build","In build"],["qa","QA"],["revisions","Revisions"],["handover","Handover"],["complete","Complete"]]);
export const BRIEF_STATUSES=labelled([["not_started","Not started"],["drafted","Drafted"],["sent","Sent"],["accepted","Accepted"],["in_progress","In progress"],["delivered","Delivered"]]);
export const CHANNELS=labelled([["cold_call","Cold call"],["instagram_dm","Instagram DM"],["facebook_dm","Facebook DM"],["linkedin_dm","LinkedIn DM"],["email","Email"],["referral","Referral"],["walk_in","Walk in"]]);
export const DEMO_STATUSES=labelled([["not_offered","No demo"],["demo_promised","Demo owed"],["demo_built","Ready to present"],["demo_presented","Presented"],["demo_declined","Declined"]]);
export const PRIORITIES=labelled([["low","Low"],["medium","Medium"],["high","High"],["hot","Hot"]]);
export const CALL_OUTCOMES=labelled([["no_answer","No answer"],["gatekeeper","Gatekeeper"],["call_back","Call back"],["interested","Interested"],["meeting_booked","Meeting booked"],["not_interested","Not interested"],["wrong_number","Wrong number"]]);
export const OUTREACH_FORMATS=labelled([["cold_dm","Cold DM"],["cold_email","Cold email"],["call_opener","Call opener"],["follow_up","Follow up"]]);
export const OUTREACH_STATUSES=labelled([["draft","Draft"],["sent","Sent"],["replied","Replied"],["archived","Archived"]]);
export const OBJECTION_SOURCES=labelled([["dm","DM"],["comment","Comment"],["sales_call","Sales call"],["email","Email"],["checkout","Checkout"]]);
export const TESTIMONIAL_SOURCES=labelled([["dm","DM"],["comment","Comment"],["email","Email"],["call","Call"],["review","Review"]]);
export const QA_ITEMS=labelled([["pages_load","All pages load correctly"],["links_work","All links and buttons work"],["mobile_checked","Checked on mobile"],["forms_submit","Forms submit and reach the client"],["click_to_call","Click to call works"],["business_details_match","Business details match (hours, address, services)"],["trust_elements_present","Trust elements present (reviews, guarantees, about)"],["seo_meta_written","SEO titles and meta descriptions written"],["images_optimised","Images optimised and sized correctly"],["analytics_ssl_redirects","Analytics installed, SSL active, redirects work"],["cta_above_fold","Clear call to action above the fold"],["copy_proofread","Copy proofread, no placeholder text"]]);
export const ROUTINE_ITEMS=labelled([["touches","Log a touch on every lead due today"],["find","Find leads in one niche"],["write","Write and send one outreach message"]]);
export const SALES_PAGE_SECTIONS=labelled([["headline","Headline"],["subheadline","Subheadline"],["value_snapshot","Value snapshot"],["problem","The problem"],["promise","The promise"],["included","What's included"],["who","Who it's for and not for"],["testimonials","Testimonials"],["value_stack","Value stack and price"],["risk_reversal","Risk reversal"],["urgency","Urgency"],["faq","FAQ"],["cta","Final call to action"]]);
export const QA_STATUSES=labelled([["in_progress","In progress"],["failed_sent_back","Failed – sent back"],["passed","Passed"],["approved_for_handover","Approved for handover"]]);

export const ids=list=>Object.freeze(list.map(item=>item.id));
export const labelOf=(list,id)=>list.find(item=>item.id===id)?.label??'—';

const calendar=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Helsinki',year:'numeric',month:'2-digit',day:'2-digit'});
export function todayISO(now=new Date()){
 const parts=Object.fromEntries(calendar.formatToParts(now).map(({type,value})=>[type,value]));
 return parts.year+'-'+parts.month+'-'+parts.day;
}
export function datePlusDays(days,now=new Date()){
 if(!Number.isSafeInteger(days))throw new TypeError('Days must be an integer');
 const day=new Date(todayISO(now)+'T00:00:00Z');
 day.setUTCDate(day.getUTCDate()+days);
 return day.toISOString().slice(0,10);
}
export const isClosed=stage=>stage==='closed_won'||stage==='closed_lost';
const euro=new Intl.NumberFormat('fi-FI',{style:'currency',currency:'EUR'});
export const fmtMoney=value=>euro.format(Number(value??0));
export function logTouch(lead,now=new Date()){
 return {...lead,touch_count:Number(lead.touch_count??0)+1,last_contacted:todayISO(now),next_action_date:datePlusDays(3,now),pipeline_stage:lead.pipeline_stage==='new'?'contacted':lead.pipeline_stage};
}
export function convertLeadToProject(lead){
 // Database numeric values may arrive as decimal strings.
 const value=lead.quoted_price==null?null:Number(lead.quoted_price);
 return {
  client_name:lead.company?.trim()||lead.name?.trim()||'',
  contact_name:lead.name??null,contact_email:lead.email??null,contact_phone:lead.phone??null,
  niche:lead.niche??null,lead_id:lead.id,deal_value:value,developer_share:0,margin:value,
  project_phase:'onboarding',brief_status:'not_started',onboarding_form_sent:false,
  testimonial_captured:false,referral_requested:false
 };
}
export function projectBlockers(project){
 if(project.project_phase==='complete')return 'Complete';
 const blockers=[];
 if(!project.onboarding_form_sent)blockers.push('onboarding form not sent');
 if(['not_started','drafted'].includes(project.brief_status??'not_started'))blockers.push('brief not sent');
 if(!project.assigned_developer?.trim())blockers.push('no developer assigned');
 if(project.revision_requests?.trim())blockers.push('revisions open');
 return blockers.join(' · ')||'Nothing blocking';
}
export function emptyQaRecord(project,now=new Date()){
 return {
  project_id:project.id,client_name:project.client_name,checked_date:todayISO(now),
  ...Object.fromEntries(QA_ITEMS.map(({id})=>[id,false])),
  items_passed:0,items_failed:QA_ITEMS.length,fixes_required:'',qa_status:'in_progress',notes:''
 };
}
// Derived columns belong to the database; strip them only in explicit builders.
export function projectCreateInput(lead){
 const {margin,...input}=convertLeadToProject(lead);return input;
}
export function qaCreateInput(project,now=new Date()){
 const {items_passed,items_failed,...input}=emptyQaRecord(project,now);return input;
}

// Shared CSV export; no network request or page is needed.
function csvCell(value){
 if(value==null)return '';
 let cell=typeof value==='object'?JSON.stringify(value):String(value);
 // Prevent untrusted strings from executing spreadsheet formulas.
 // Numeric values (including negative numbers) remain numeric.
 if(typeof value==='string'&&(/^\s*[=+@-]/.test(cell)||/^[\t\r\n]/.test(cell)))cell="'"+cell;
 return /[",\r\n]/.test(cell)?'"'+cell.replace(/"/g,'""')+'"':cell;
}
export function recordsToCsv(records,fields){
 if(!Array.isArray(records)||!Array.isArray(fields)||!fields.every(f=>typeof f==='string'&&f.length>0))throw new TypeError('Expected records and field names');
 return [fields.map(csvCell).join(','),...records.map(record=>fields.map(field=>csvCell(record!=null&&Object.hasOwn(record,field)?record[field]:null)).join(','))].join('\r\n');
}
export function exportCsv(filename,records,fields){
 if(typeof filename!=='string'||!filename.trim())throw new TypeError('Filename required');
 const name=filename.trim().replace(/[/\\\u0000-\u001f\u007f]/g,'_');
 const blob=new Blob(['\uFEFF',recordsToCsv(records,fields)],{type:'text/csv;charset=utf-8'});
 const anchor=document.createElement('a');
 const url=URL.createObjectURL(blob);
 try{
  anchor.href=url;
  anchor.download=/\.csv$/i.test(name)?name:name+'.csv';
  anchor.hidden=true;
  document.body.append(anchor);
  anchor.click();
 }finally{
  anchor.remove();
  // Delay revocation until the browser has started processing the download.
  setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
}

// Call outcome rules: the server applies this patch to the locked current lead.
const followUpDays=Object.freeze({no_answer:1,gatekeeper:2,call_back:2,interested:1,meeting_booked:1,not_interested:null,wrong_number:null});
export function callOutcomePatch(lead,outcome,spokeToDecisionMaker=false,now=new Date()){
 if(!Object.hasOwn(followUpDays,outcome))throw new TypeError('Invalid call outcome');
 const days=followUpDays[outcome],dead=days===null;
 const stage=dead?'closed_lost':outcome==='meeting_booked'?'qualified':lead.pipeline_stage==='new'?'contacted':lead.pipeline_stage;
 const action=dead?'':outcome==='call_back'?'Call back as agreed':outcome==='interested'?'Send follow-up and demo':outcome==='meeting_booked'?'Prepare for meeting':'Call again';
 const patch={touch_count:Number(lead.touch_count??0)+1,last_contacted:todayISO(now),pipeline_stage:stage,
  calls_booked:Number(lead.calls_booked??0)+(outcome==='meeting_booked'?1:0),
  decision_maker:!!(lead.decision_maker||spokeToDecisionMaker),next_action_date:dead?null:datePlusDays(days,now),next_action:action};
 if(dead&&lead.pipeline_stage!=='closed_lost')patch.loss_reason=outcome==='wrong_number'?'Wrong number':'Not interested';
 return patch;
}
