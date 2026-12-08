import {Card,PageHeader,StatTile,Pill,EmptyState,LoadingSpinner} from './sales-ui.js';
import {isClosed,fmtMoney} from './sales-logic.js';
import {salesHref} from './sales-routes.js';

export const DEMO_COLUMNS=Object.freeze([
 {id:'promised',label:'Promised',hint:'Build within 48 hours'},
 {id:'built',label:'Built',hint:'Present it, do not just send it'},
 {id:'pitched',label:'Pitched',hint:'Price on the table'},
 {id:'closed',label:'Closed',hint:'Handed to Projects'}
].map(Object.freeze));
export function demoFunnel(leads){
 const promised=leads.filter(l=>l.demo_status&&l.demo_status!=='not_offered');
 const open=leads.filter(l=>!isClosed(l.pipeline_stage));
 const outstanding=open.filter(l=>l.demo_status==='demo_promised');
 const built=leads.filter(l=>['demo_built','demo_presented'].includes(l.demo_status)||l.pipeline_stage==='closed_won');
 const pitched=leads.filter(l=>l.demo_status==='demo_presented'||l.pipeline_stage==='closed_won');
 const won=promised.filter(l=>l.pipeline_stage==='closed_won');
 // Quoted prices are decimal EUR values, not verified or collected payments.
 const revenue=won.reduce((sum,l)=>sum+Math.round(Number(l.quoted_price??0)*100),0)/100;
 return {promised:promised.length,outstanding:outstanding.length,built:built.length,pitched:pitched.length,won:won.length,revenue,average:won.length?revenue/won.length:null,
  columns:{promised:outstanding,built:open.filter(l=>l.demo_status==='demo_built'),pitched:open.filter(l=>l.demo_status==='demo_presented'),closed:leads.filter(l=>l.pipeline_stage==='closed_won')}};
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
 let owner=null,epoch=0,request=0,visible=false,loading=false,loaded=false,advanced=false,leads=[],pending=new Set(),ui=null,toastTimer=null;
 const current=t=>epoch===t&&owner!==null&&getMe()?.id===owner;
 function reset(){
  epoch++;request++;owner=null;visible=false;loading=false;loaded=false;advanced=false;leads=[];pending.clear();ui=null;clearTimeout(toastTimer);container.replaceChildren();container.hidden=true;legacy.hidden=true;legacyTabs.hidden=true;
 }
 function hide(){visible=false;request++;loading=false;container.hidden=true;legacy.hidden=true;legacyTabs.hidden=true;}
 function error(message){if(ui){ui.error.textContent=message;ui.error.hidden=!message;}if(message)notice(message,true);}
 function toast(title,description){
  if(!ui)return;ui.toast.replaceChildren(el('strong','',title),el('p','',description));ui.toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{if(ui)ui.toast.hidden=true;},5000);
 }
 async function mutate(lead,action){
  if(loading||pending.has(lead.id)||!getMe())return;
  const token=epoch;let patch;
  try{patch=demoActionPatch(lead,action);}catch(e){error(e.message);return;}
  if(action==='close'&&!confirm('Mark '+lead.company+' as closed won and create its onboarding project?'))return;
  pending.add(lead.id);error('');draw();
  try{
   const result=await api('/pipeline/leads/'+encodeURIComponent(lead.id),'PATCH',patch);
   if(!current(token))return;
   if(result?.lead?.id!==lead.id)throw Error('Invalid lead response.');
   leads=leads.map(l=>l.id===lead.id?result.lead:l);
   if(result.project_created&&result.project)toast('Project created',result.project.client_name+' is now in onboarding.');
   else toast('Demo updated',result.lead.company);
   onChanged({kind:'demo',id:lead.id,lead:result.lead,project:result.project??null});
  }catch(e){if(current(token))error(e.message);}
  finally{if(current(token)){pending.delete(lead.id);draw();}}
 }
 function renderLead(lead,column,now){
  const body=el('div','sales-demo-card-body'),head=el('div','sales-demo-card-head');
  const company=el('button','sales-call-name',lead.company);company.type='button';company.dataset.openLead=lead.id;company.disabled=pending.has(lead.id);head.append(company);
  const age=stepAge(lead,now);
  if(column==='promised'&&age.overdue)head.append(Pill({label:'Overdue',tone:'danger'}));
  body.append(head,el('p','sales-create-muted',[lead.quoted_price!=null?fmtMoney(lead.quoted_price):null,age.days===null?'Time in step unknown':age.days+' '+(age.days===1?'day':'days')+' in step'].filter(Boolean).join(' · ')));
  const controls=el('div','sales-demo-card-actions');
  const add=(text,action,style='sales-agency-quiet')=>{const b=btn(text,()=>void mutate(lead,action),style);b.disabled=loading||pending.has(lead.id);controls.append(b);};
  if(column==='promised')add('Mark built','build','primary');
  if(column==='built'){add('Log the pitch','pitch','primary');add('Declined','decline');}
  if(column==='pitched'){add('Close it','close','primary');add('Declined','decline');}
  if(controls.childNodes.length)body.append(controls);
  return Card({children:body,className:'sales-demo-lead'});
 }
 function draw(){
  if(!ui)return;
  ui.content.replaceChildren();
  if(loading&&!loaded){ui.content.append(LoadingSpinner({label:'Loading demos'}));return;}
  if(!loaded)return;
  const f=demoFunnel(leads),stats=el('div','sales-demo-stats');
  const tiles=[
   {label:'Demos promised',value:f.promised,hint:f.outstanding?f.outstanding+' still to build':'All built',tone:f.outstanding?'danger':'neutral'},
   {label:'Built',value:f.built,hint:funnelRate(f.built,f.promised)+' of promised'},
   {label:'Pitched',value:f.pitched,hint:funnelRate(f.pitched,f.built)+' of built'},
   {label:'Closed from demos',value:f.won,hint:funnelRate(f.won,f.pitched)+' close rate after pitching',tone:f.won?'accent':'neutral'},
   {label:'Revenue from demos',value:fmtMoney(f.revenue),hint:f.average===null?'No closes yet':fmtMoney(f.average)+' average deal size'}
  ];
  for(const tile of tiles)stats.append(StatTile(tile));ui.content.append(stats);
  ui.content.append(el('p','sales-create-muted','Revenue uses quoted deal values, not confirmed payments. Missing quoted prices count as zero.'));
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
  header.replaceChildren(PageHeader({title:'Sales',subtitle:'Free chatbot demo, pitch, close. Every lead you promised a demo to, tracked to the quoted deal value.',buttons:pipelineLink('Promise a demo from the pipeline')}));
  legacyTabs.hidden=!advanced;legacy.hidden=!advanced;
  if(advanced)void openLegacy().catch(e=>error(e.message));
  if(!pending.size)void refresh();else draw();
 }
 return {show,hide,reset,refresh,isBusy:()=>pending.size>0};
}
