import {Card,PageHeader,Pill,EmptyState,LoadingSpinner} from './sales-ui.js';
import {createAddLeadDialog} from './sales-add-lead.js';
import {PIPELINE_STAGES,DEMO_STATUSES,labelOf,todayISO,exportCsv} from './sales-logic.js';
export const PIPELINE_EXPORT_FIELDS=Object.freeze(['company','name','email','phone','website','niche','location','pipeline_stage','demo_status','touch_count','replies','calls_booked','subscription_plan','quoted_price','next_action','next_action_date','loss_reason']);
export const isOverdue=(lead,now=new Date())=>!!lead.next_action_date&&String(lead.next_action_date).slice(0,10)<todayISO(now);
export const groupLeads=leads=>PIPELINE_STAGES.map(stage=>({...stage,leads:leads.filter(lead=>lead.pipeline_stage===stage.id)}));
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(text,fn,cls='')=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b;};
function downloadIcon(){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
 p.setAttribute('d','M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5');svg.append(p);return svg;
}
export function createPipelinePage({container,header,legacy,api,getMe,notice,openLegacy,editor}){
 let owner=null,epoch=0,records=[],pending=new Set(),drag=null,dragUntil=0,loaded=false,loading=false,advanced=false,ui=null,toastTimer=null;
 const current=t=>epoch===t&&owner!==null&&getMe()?.id===owner;
 const addDialog=createAddLeadDialog({api,getMe,onState:draw,onCreated:lead=>{
  if(owner!==getMe()?.id)return;
  applyLeadChange({kind:'create',id:lead.id,lead});
  toast('Lead added',lead.company);
  document.dispatchEvent(new CustomEvent('sales:lead-changed',{detail:{kind:'create',id:lead.id,lead}}));
 }});
 const interactionOpen=()=>editor.isOpen()||addDialog.isOpen();
 function reset(){
  epoch++;owner=null;records=[];pending.clear();drag=null;dragUntil=0;loaded=false;loading=false;advanced=false;
  clearTimeout(toastTimer);ui=null;addDialog.reset();container.replaceChildren();legacy.hidden=true;
 }
 function toast(title,description){
  if(!ui)return;ui.toast.replaceChildren(el('strong','',title),el('p','',description));ui.toast.hidden=false;clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{if(ui)ui.toast.hidden=true;},5500);
 }
 function error(message){if(ui){ui.error.textContent=message;ui.error.hidden=!message;}if(message)notice(message,true);}
 function replaceRecord(record){const i=records.findIndex(x=>x.id===record.id);if(i<0)records=[record,...records];else records=records.map(x=>x.id===record.id?record:x);}
 function showProject(result){
  if(result.project_created&&result.project)toast('Project created',result.project.client_name+' is now in onboarding.');
 }
 async function move(id,stage){
  const before=records.find(r=>r.id===id);
  if(!before||before.pipeline_stage===stage||pending.has(id)||interactionOpen()||!loaded)return;
  const token=epoch;pending.add(id);replaceRecord({...before,pipeline_stage:stage});error('');draw();
  // Loss editor opens immediately, but its save waits for the stage write.
  if(stage==='closed_lost'){void editor.open({...before,pipeline_stage:stage},{waiting:true,focusLoss:true});toast('Add the loss reason','Knowing why deals die is how the next pitch gets better.');}
  try{
   const result=await api('/pipeline/leads/'+encodeURIComponent(id),'PATCH',{pipeline_stage:stage,expected_stage:before.pipeline_stage});
   if(!current(token))return;
   replaceRecord(result.lead);showProject(result);
  }catch(e){
   if(current(token)){replaceRecord(before);editor.closeFor(id);error(e.message);}
  }finally{if(current(token)){pending.delete(id);draw();editor.release(id);}}
 }
 function draw(){
  if(!ui)return;
  const scroll=ui.board.scrollLeft;ui.board.replaceChildren();
  ui.export.disabled=!loaded||!records.length||pending.size>0||interactionOpen();
  ui.add.disabled=!loaded||interactionOpen();
  if(!loaded)return;
  if(!records.length){ui.empty.replaceChildren(EmptyState({title:'No leads yet',hint:'Use Find leads to pull in real businesses from one niche, or add a lead by hand.'}));ui.empty.hidden=false;ui.board.hidden=true;return;}
  ui.empty.hidden=true;ui.board.hidden=false;
  const min=ui.fitFilter.value;
  const filtered=records.filter(r=>min==='all'||(min==='unknown'?!r.sales_fit_version:r.sales_fit_version&&Number.isInteger(r.lead_score)&&r.lead_score>=Number(min)));
  const sorted=[...filtered].sort((a,b)=>(b.sales_fit_version?b.lead_score??-1:-1)-(a.sales_fit_version?a.lead_score??-1:-1));
  for(const stage of groupLeads(sorted)){
   const col=el('section','sales-pipeline-column');col.dataset.stage=stage.id;
   const head=el('div','sales-pipeline-column-head');head.append(el('h2','',stage.label),el('span','sales-pipeline-muted',String(stage.leads.length)));col.append(head);
   const list=el('div','sales-pipeline-cards');col.append(list);
   col.addEventListener('dragover',e=>{if(!drag||pending.has(drag)||interactionOpen())return;e.preventDefault();e.dataTransfer.dropEffect='move';col.classList.add('is-over');});
   col.addEventListener('dragleave',e=>{if(!col.contains(e.relatedTarget))col.classList.remove('is-over');});
   col.addEventListener('drop',e=>{e.preventDefault();col.classList.remove('is-over');const id=drag;drag=null;dragUntil=Date.now()+300;if(id)void move(id,stage.id);});
   for(const lead of stage.leads){
    const card=el('article','sales-pipeline-card');card.draggable=!pending.has(lead.id)&&!interactionOpen();card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-label','Edit '+lead.company);
    if(pending.has(lead.id))card.classList.add('is-saving');
    card.append(el('div','sales-pipeline-company',lead.company),el('div','sales-pipeline-muted',[lead.niche,(lead.touch_count??0)+' touches'].filter(Boolean).join(' · ')));
    const badges=el('div','sales-pipeline-pills');
    if(lead.sales_fit_version&&Number.isInteger(lead.lead_score)){
     badges.append(Pill({label:'Fit '+lead.lead_score+'/100'}));
     const details=el('details','sales-pipeline-muted');
     details.append(el('summary','','Scoring evidence'));
     details.addEventListener('click',e=>e.stopPropagation());
     details.addEventListener('keydown',e=>e.stopPropagation());
     for(const reason of lead.sales_fit_evidence?.reasons||[]){
      const p=el('p','',String(reason.points)+' — '+reason.note);
      for(const src of reason.sources||[]){try{const u=new URL(src);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)continue;const a=el('a','',' Source');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';p.append(a);}catch{}}
      details.append(p);
     }
     details.append(el('p','','Confidence: '+(lead.sales_fit_evidence?.confidence||'unknown')+' · Pricing and demand unverified.'));
     if(lead.next_action)details.append(el('p','',lead.next_action));
     card.append(details);
    }else badges.append(Pill({label:'Fit not assessed'}));
    badges.append(Pill({label:lead.email_status==='found'?'Email found':lead.email_status==='not_found'?'Call list':'Email not searched',tone:lead.email_status==='found'?'success':lead.email_status==='not_found'?'warn':'neutral'}));
    if(lead.demo_status&&lead.demo_status!=='not_offered')badges.append(Pill({label:labelOf(DEMO_STATUSES,lead.demo_status)}));
    if(isOverdue(lead))badges.append(Pill({label:'Overdue',tone:'danger'}));
    if(badges.childNodes.length)card.append(badges);
    card.addEventListener('click',()=>{if(!drag&&Date.now()>=dragUntil&&!pending.has(lead.id))void editor.open(lead);});
    card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!pending.has(lead.id))void editor.open(lead);}});
    card.addEventListener('dragstart',e=>{if(pending.has(lead.id)||interactionOpen()){e.preventDefault();return;}drag=lead.id;e.dataTransfer.setData('text/plain',lead.id);e.dataTransfer.effectAllowed='move';card.classList.add('is-dragging');});
    card.addEventListener('dragend',()=>{drag=null;dragUntil=Date.now()+300;card.classList.remove('is-dragging');for(const c of ui.board.querySelectorAll('.is-over'))c.classList.remove('is-over');});
    list.append(card);
   }
   ui.board.append(col);
  }
  ui.board.scrollLeft=scroll;
 }
 async function load(){
  const token=epoch;loading=true;loaded=false;error('');ui.empty.hidden=false;ui.empty.replaceChildren(LoadingSpinner({label:'Loading leads'}));ui.board.hidden=true;draw();
  try{
   const all=[];
   for(let offset=0;;offset+=200){
    const response=await api('/leads?limit=200&offset='+offset);if(!current(token))return;
    if(!Array.isArray(response.leads))throw Error('Invalid leads response.');
    all.push(...response.leads);if(response.leads.length<200)break;
    if(offset>=100000)throw Error('Too many leads to load. Export unavailable.');
   }
   records=[...new Map(all.map(r=>[r.id,r])).values()];loaded=true;
  }catch(e){if(current(token)){ui.empty.replaceChildren(EmptyState({title:'Could not load leads',hint:e.message,button:btn('Retry',()=>void load())}));error(e.message);}}
  finally{if(current(token)){loading=false;draw();}}
 }
 function build(){
  const board=el('div','sales-pipeline-board'),empty=el('div'),err=el('p','sales-pipeline-error');err.hidden=true;err.setAttribute('role','alert');
  const toastEl=el('div','sales-find-toast');toastEl.hidden=true;toastEl.setAttribute('role','status');
  const exportButton=btn('Export',()=>{if(loaded&&!pending.size&&!interactionOpen())exportCsv('respondo-pipeline.csv',records,PIPELINE_EXPORT_FIELDS);},'sales-agency-quiet sales-pipeline-export');
  exportButton.prepend(downloadIcon());const add=btn('Add lead',()=>addDialog.open(),'primary');
  const legacyBtn=btn('Company register',async()=>{advanced=!advanced;legacyBtn.textContent=advanced?'Hide company register':'Company register';legacyBtn.setAttribute('aria-expanded',String(advanced));legacy.hidden=!advanced;if(advanced)await openLegacy();},'sales-agency-quiet');
  legacyBtn.setAttribute('aria-expanded','false');
  const fitFilter=el('select');fitFilter.setAttribute('aria-label','Minimum fit score');
  for(const [value,label] of [['all','All fit scores'],['70','70+ fit'],['40','40+ fit'],['unknown','Not assessed']]){const opt=el('option','',label);opt.value=value;fitFilter.append(opt);}
  fitFilter.addEventListener('change',draw);
  container.replaceChildren(err,fitFilter,empty,board,legacyBtn,toastEl,addDialog.dialog);
  ui={board,empty,error:err,toast:toastEl,export:exportButton,add,fitFilter};
 }
 function show(){
  const user=getMe();if(!user)return;
  if(owner!==user.id){reset();owner=user.id;}
  if(!ui)build();
  header.replaceChildren(PageHeader({title:'Pipeline',subtitle:'Drag a lead to move it. Closing one as won opens a project for it.',buttons:[ui.export,ui.add]}));
  container.hidden=false;legacy.hidden=!advanced;
  if(advanced)void openLegacy();
  if(!loading&&!pending.size&&!interactionOpen())void load();else draw();
 }
 function hide(){if(addDialog.isOpen()&&!addDialog.isBusy())addDialog.close();container.hidden=true;legacy.hidden=true;}
 function applyLeadChange(change){
  if(owner!==getMe()?.id)return;
  if(change.kind==='delete')records=records.filter(r=>r.id!==change.id);
  else if(change.lead)replaceRecord(change.lead);
  draw();
 }
 return {show,hide,reset,applyLeadChange,refreshControls:draw,isAdding:addDialog.isBusy};
}
