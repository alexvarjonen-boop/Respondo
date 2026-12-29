import {Card,PageHeader,StatTile,Pill,EmptyState,LoadingSpinner} from './sales-ui.js';
import {isClosed,fmtMoney,SUBSCRIPTION_PLANS,quotedMonthlyAmount,monthlyQuoteLabel} from './sales-logic.js';
import {salesHref} from './sales-routes.js';

export const DEMO_STEP_TITLES=Object.freeze({build:'Demo is built',pitch:'Log the pitch',close:'Close the deal',decline:'Demo declined'});
export const DEMO_COLUMNS=Object.freeze([
 {id:'promised',label:'Promised',hint:'Prepare the assistant demo within 48 hours'},
 {id:'built',label:'Built',hint:'Present it, do not just send it'},
 {id:'pitched',label:'Pitched',hint:'Price on the table'},
 {id:'closed',label:'Closed',hint:'Assistant setup queued'}
].map(Object.freeze));
export function demoFunnel(leads){
 const promised=leads.filter(l=>l.demo_status&&l.demo_status!=='not_offered');
 const open=leads.filter(l=>!isClosed(l.pipeline_stage));
 const outstanding=open.filter(l=>l.demo_status==='demo_promised');
 const built=promised.filter(l=>['demo_built','demo_presented'].includes(l.demo_status));
 const pitched=promised.filter(l=>l.demo_status==='demo_presented');
 const won=promised.filter(l=>l.pipeline_stage==='closed_won');
 // Quoted prices are decimal EUR values, not verified or collected payments.
 const known=won.map(l=>quotedMonthlyAmount(l)).filter(v=>v!==null);
 const revenue=known.reduce((sum,v)=>sum+Math.round(v*100),0)/100;
 const unknown=won.length-known.length;
 const pitchedWon=won.filter(l=>l.demo_status==='demo_presented').length;
 return {promised:promised.length,outstanding:outstanding.length,built:built.length,pitched:pitched.length,won:won.length,pitchedWon,revenue,unknown,average:known.length?revenue/known.length:null,
  columns:{promised:outstanding,built:open.filter(l=>l.demo_status==='demo_built'),pitched:open.filter(l=>l.demo_status==='demo_presented'),closed:won}};
}
export function demoStatTiles(f){
 return [
   {label:'Demos promised',value:f.promised,hint:f.outstanding?f.outstanding+' still to build':'All built',tone:f.outstanding?'danger':'neutral'},
   {label:'Built',value:f.built,hint:funnelRate(f.built,f.promised)+' of promised'},
   {label:'Pitched',value:f.pitched,hint:funnelRate(f.pitched,f.built)+' of built'},
   {label:'Agreed subscriptions',value:f.won,hint:funnelRate(f.pitchedWon,f.pitched)+' agreement rate after pitching',tone:f.won?'accent':'neutral'},
   {label:'Agreed monthly value',value:fmtMoney(f.revenue),hint:f.unknown?f.unknown+' missing plan or quote':f.average===null?'No agreed subscriptions':fmtMoney(f.average)+'/mo average'}
  ];
}
export function stepAge(lead,now=new Date()){
 const value=lead.pipeline_stage==='closed_won'?lead.won_at:lead.demo_status_changed_at;
 if(!value)return {days:null,overdue:false};
 const time=new Date(value).getTime(),elapsed=now.getTime()-time;
 if(!Number.isFinite(elapsed)||elapsed<0)return {days:null,overdue:false};
 return {days:Math.floor(elapsed/86400000),overdue:lead.demo_status==='demo_promised'&&!isClosed(lead.pipeline_stage)&&elapsed>172800000};
}
export const funnelRate=(n,d)=>d?Math.round(n/d*100)+'%':'—';
export function demoActionPatch(lead,action){
 if(isClosed(lead.pipeline_stage))throw Error('Lead is already closed.');
 const base={expected_stage:lead.pipeline_stage,expected_demo_status:lead.demo_status};
 if(action==='build'&&lead.demo_status==='demo_promised')return {...base,demo_status:'demo_built'};
 if(action==='pitch'&&lead.demo_status==='demo_built')return {...base,demo_status:'demo_presented'};
 if(action==='decline'&&['demo_built','demo_presented'].includes(lead.demo_status))return {...base,demo_status:'demo_declined'};
 if(action==='close'&&lead.demo_status==='demo_presented')return {...base,pipeline_stage:'closed_won'};
 throw Error('This demo action is no longer available.');
}
export async function fetchDemoLeads(api){
 const all=[];
 for(let offset=0;offset<=100000;offset+=200){
  const response=await api('/leads?limit=200&offset='+offset);
  if(!Array.isArray(response.leads))throw Error('Invalid leads response.');
  all.push(...response.leads);
  if(response.leads.length<200)return [...new Map(all.map(l=>[l.id,l])).values()];
 }
 throw Error('Too many leads to load the complete demo funnel.');
}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(text,handler,cls='')=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',handler);return b;};
function pipelineLink(text){const link=el('a','sales-agency-quiet sales-demo-link',text);link.href=salesHref('/pipeline');return link;}
export function createDemoSalesPage({container,header,legacy,legacyTabs,api,getMe,notice,onChanged=()=>{},openLegacy}){
 let owner=null,epoch=0,request=0,visible=false,loading=false,loaded=false,advanced=false,leads=[],pending=new Set(),ui=null,dialog=null,toastTimer=null;
 const current=t=>epoch===t&&owner!==null&&getMe()?.id===owner;
 function reset(){
  epoch++;request++;owner=null;visible=false;loading=false;loaded=false;advanced=false;leads=[];pending.clear();if(dialog?.open)dialog.close();dialog=null;ui=null;clearTimeout(toastTimer);container.replaceChildren();container.hidden=true;legacy.hidden=true;legacyTabs.hidden=true;
 }
 function hide(){if(dialog?.open&&!pending.size)dialog.close();visible=false;request++;loading=false;container.hidden=true;legacy.hidden=true;legacyTabs.hidden=true;}
 function error(message){if(ui){ui.error.textContent=message;ui.error.hidden=!message;}if(message)notice(message,true);}
 function toast(title,description){
  if(!ui)return;ui.toast.replaceChildren(el('strong','',title),el('p','',description));ui.toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{if(ui)ui.toast.hidden=true;},5000);
 }
 function openStep(lead,action){
  if(!visible||loading||pending.size||dialog?.open||!getMe())return;
  try{demoActionPatch(lead,action);}catch(e){error(e.message);return;}
  const token=epoch;
  if(!dialog){
   dialog=el('dialog','sales-add-lead-dialog sales-demo-step-dialog');container.append(dialog);
   dialog.addEventListener('cancel',e=>{if(pending.size)e.preventDefault();});
  }
  const title=el('h2','',DEMO_STEP_TITLES[action]+' · '+lead.company);title.id='salesDemoStepTitle';dialog.setAttribute('aria-labelledby',title.id);
  const form=el('form','sales-add-lead-form'),controls=[];
  function field(label,input){const wrap=el('label','sales-lead-field');wrap.append(el('span','',label),input);controls.push(input);form.append(wrap);}
  let link=null,price=null,plan=null;
  if(action==='build'){
   link=el('input');link.type='url';link.placeholder='https://';link.maxLength=2048;link.required=true;link.value=lead.demo_url??'';
   field('Demo link',link);
  }
  if(action==='pitch'||action==='close'){
   plan=el('select');const none=el('option','','Select subscription');none.value='';plan.append(none);
   for(const p of SUBSCRIPTION_PLANS){const o=el('option','',p.label);o.value=p.id;plan.append(o);}
   plan.required=true;plan.value=lead.subscription_plan??'';field('Subscription plan',plan);
   price=el('input');price.type='number';price.min='0';price.step='0.01';price.max='9999999999.99';price.required=true;price.value=lead.subscription_plan?lead.quoted_price??'':'';
   field(action==='pitch'?'Quoted monthly price (EUR incl. VAT)':'Agreed monthly price (EUR incl. VAT)',price);
   form.append(el('p','sales-create-muted','Record the actual agreed terms. An annual subscription price here is its monthly equivalent, not an invoice amount.'));
  }
  const notes=el('textarea');notes.rows=3;notes.maxLength=action==='decline'?2000:20000;
  if(action==='pitch')notes.placeholder='Their reaction, objections, what you promised';
  field(action==='decline'?'Why they said no':'Notes',notes);
  if(action==='close')form.append(el('p','sales-create-muted','Assistant setup is created in Customer setup. This does not start a subscription or confirm payment.'));
  const err=el('p','sales-pipeline-error');err.hidden=true;err.setAttribute('role','alert');
  const save=el('button','primary','Save');save.type='submit';
  const cancel=btn('Cancel',()=>{if(!pending.size)dialog.close();},'sales-agency-quiet');
  const actions=el('div','sales-add-lead-actions');actions.append(cancel,save);form.append(err,actions);
  function sync(){
   const busy=pending.has(lead.id);save.disabled=busy||!!(link&&!link.value.trim())||!!(plan&&(!plan.value||price.value===''));save.textContent=busy?'Saving…':'Save';cancel.disabled=busy;
   for(const input of controls)input.disabled=busy;
   dialog.setAttribute('aria-busy',String(busy));
  }
  link?.addEventListener('input',sync);
  plan?.addEventListener('change',()=>{price.value='';sync();});price?.addEventListener('input',sync);
  form.addEventListener('submit',async e=>{
   e.preventDefault();if(!current(token)||pending.size||!form.reportValidity()||(link&&!link.value.trim()))return;
   const payload={action,expected_stage:lead.pipeline_stage,expected_demo_status:lead.demo_status,notes:notes.value};
   if(link)payload.demo_url=link.value.trim();
   if(price){payload.quoted_price=Number(price.value);payload.subscription_plan=plan.value;}
   pending.add(lead.id);err.hidden=true;error('');sync();draw();
   let success=false;
   try{
    const result=await api('/pipeline/leads/'+encodeURIComponent(lead.id)+'/demo-step','POST',payload);
    if(!current(token))return;
    if(result?.lead?.id!==lead.id)throw Error('Invalid lead response.');
    leads=leads.map(l=>l.id===lead.id?result.lead:l);
    dialog.close();success=true;
    if(result.project_created&&result.project)toast('Project created',result.project.client_name+' is now in onboarding.');
    else toast('Demo updated',result.lead.company);
    onChanged({kind:'demo',id:lead.id,lead:result.lead,project:result.project??null});
   }catch(e){if(current(token)){err.textContent=e.message;err.hidden=false;}}
   finally{if(current(token)){pending.delete(lead.id);sync();draw();if(success)void refresh();}}
  });
  dialog.replaceChildren(title,form);sync();dialog.showModal();(link||price||notes).focus();
 }
 function renderLead(lead,column,now){
  const body=el('div','sales-demo-card-body'),head=el('div','sales-demo-card-head');
  const company=el('button','sales-call-name',lead.company);company.type='button';company.dataset.openLead=lead.id;company.disabled=pending.has(lead.id);head.append(company);
  const age=stepAge(lead,now);
  if(column==='promised'&&age.overdue)head.append(Pill({label:'Overdue',tone:'danger'}));
  body.append(head,el('p','sales-create-muted',[lead.quoted_price!=null?monthlyQuoteLabel(lead):null,age.days===null?'Time in step unknown':age.days+' '+(age.days===1?'day':'days')+' in step'].filter(Boolean).join(' · ')));
  const controls=el('div','sales-demo-card-actions');
  const add=(text,action,style='sales-agency-quiet')=>{const b=btn(text,()=>openStep(lead,action),style);b.disabled=loading||pending.has(lead.id);controls.append(b);};
  if(column==='promised')add('Mark built','build','primary');
  if(column==='built'){add('Log the pitch','pitch','primary');add('Declined','decline');}
  if(column==='pitched'){add('Record agreement','close','primary');add('Declined','decline');}
  if(controls.childNodes.length)body.append(controls);
  return Card({children:body,className:'sales-demo-lead'});
 }
 function draw(){
  if(!ui)return;
  ui.content.replaceChildren();
  if(loading&&!loaded){ui.content.append(LoadingSpinner({label:'Loading demos'}));return;}
  if(!loaded)return;
  const f=demoFunnel(leads),stats=el('div','sales-demo-stats');
  const tiles=demoStatTiles(f);
  for(const tile of tiles)stats.append(StatTile(tile));ui.content.append(stats);
  ui.content.append(el('p','sales-create-muted','Monthly value includes only agreed quotes with a known subscription plan. These are not verified payments or active subscriptions. Use existing sales tools for payment tracking.'));
  if(!f.promised&&!f.columns.closed.length){
   ui.content.append(EmptyState({title:'No demos promised yet',hint:'Open a lead in the pipeline and set demo status to Demo owed. It will appear here with a 48 hour clock.',button:pipelineLink('Open pipeline')}));return;
  }
  const board=el('div','sales-demo-board'),now=new Date();
  for(const spec of DEMO_COLUMNS){
   const column=el('section','sales-pipeline-column sales-demo-column'),head=el('div','sales-pipeline-column-head');
   head.append(el('h2','',spec.label),el('span','sales-pipeline-muted',String(f.columns[spec.id].length)));
   column.append(head,el('p','sales-demo-rule',spec.hint));
   const cards=el('div','sales-pipeline-cards');
   const records=[...f.columns[spec.id]].sort((a,b)=>(stepAge(b,now).days??-1)-(stepAge(a,now).days??-1)||a.company.localeCompare(b.company,'fi'));
   for(const lead of records)cards.append(renderLead(lead,spec.id,now));
   column.append(cards);board.append(column);
  }
  ui.content.append(board);
 }
 async function refresh(){
  if(!visible||!ui||pending.size)return;
  const token=epoch,seq=++request;loading=true;error('');draw();
  try{
   const records=await fetchDemoLeads(api);
   if(!current(token)||seq!==request||!visible)return;
   leads=records;loaded=true;
  }catch(e){if(current(token)&&seq===request&&visible){loaded=false;error(e.message);}}
  finally{if(current(token)&&seq===request&&visible){loading=false;draw();if(!loaded)ui.content.append(EmptyState({title:'Could not load demos',hint:'Try loading the demo funnel again.',button:btn('Retry',()=>void refresh())}));}}
 }
 function build(){
  const content=el('div','sales-demo-content'),err=el('p','sales-pipeline-error');err.hidden=true;err.setAttribute('role','alert');
  const toastEl=el('div','sales-find-toast');toastEl.hidden=true;toastEl.setAttribute('role','status');
  const extra=btn('Existing sales tools',async()=>{
   advanced=!advanced;extra.textContent=advanced?'Hide existing sales tools':'Existing sales tools';extra.setAttribute('aria-expanded',String(advanced));legacyTabs.hidden=!advanced;
   if(advanced){try{await openLegacy();}catch(e){error(e.message);}}else for(const id of ['growth','companies','discovery','commissions','materials','training','sellers','settings']){const panel=document.getElementById(id);if(panel)panel.hidden=true;}
  },'sales-agency-quiet');
  extra.setAttribute('aria-expanded','false');
  container.replaceChildren(err,content,extra,toastEl);ui={content,error:err,toast:toastEl,extra};
 }
 function show(){
  const user=getMe();if(!user)return;
  if(owner!==user.id){reset();owner=user.id;}
  visible=true;container.hidden=false;if(!ui)build();
  header.replaceChildren(PageHeader({title:'Sales',subtitle:'Personalised AI assistant demos, pitches and agreed subscriptions. Paid conversions are tracked separately.',buttons:pipelineLink('Promise a demo from the pipeline')}));
  legacyTabs.hidden=!advanced;legacy.hidden=!advanced;
  if(advanced)void openLegacy().catch(e=>error(e.message));
  if(!pending.size)void refresh();else draw();
 }
 return {show,hide,reset,refresh,isBusy:()=>pending.size>0};
}
