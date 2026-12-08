import {Card,PageHeader,Pill,EmptyState,LoadingSpinner} from './sales-ui.js';
import {PIPELINE_STAGES,DEMO_STATUSES,CHANNELS,PRIORITIES,labelOf,todayISO,isClosed,exportCsv} from './sales-logic.js';
export const PIPELINE_EXPORT_FIELDS=Object.freeze(['company','name','email','phone','website','niche','location','pipeline_stage','demo_status','touch_count','replies','calls_booked','quoted_price','next_action','next_action_date','loss_reason']);
export const isOverdue=(lead,now=new Date())=>!!lead.next_action_date&&String(lead.next_action_date).slice(0,10)<todayISO(now);
export const groupLeads=leads=>PIPELINE_STAGES.map(stage=>({...stage,leads:leads.filter(lead=>lead.pipeline_stage===stage.id)}));
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(text,fn,cls='')=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b;};
const fields=[
 ['company','Company','text',300],['name','Contact name','text',200],['email','Email','email',320],['phone','Phone','tel',80],['website','Website','text',2048],['address','Address','text',1000],['niche','Niche','text',300],['location','Location','text',300],['source','Source','text',300],['outreach_channel','Channel','select',CHANNELS],['pipeline_stage','Stage','select',PIPELINE_STAGES],['demo_status','Demo status','select',DEMO_STATUSES],['demo_url','Demo URL','text',2048],['priority','Priority','select',PRIORITIES],['quoted_price','Quoted price (€)','money'],['touch_count','Touches','number'],['replies','Replies','number'],['calls_booked','Calls booked','number'],['last_contacted','Last contacted','date'],['next_action','Next action','text',2000],['next_action_date','Next action date','date'],['decision_maker','Decision maker','checkbox'],['current_site_weaknesses','Website observations','textarea',20000],['loss_reason','Loss reason','textarea',2000],['notes','Notes','textarea',20000]
];
export function leadEditorPayload(controls,original=null){
 const data={};
 for(const [key,,type] of fields){
  const input=controls[key];let value;
  if(type==='checkbox')value=input.checked;
  else if(type==='money')value=input.value===''?null:Number(input.value);
  else if(type==='number')value=input.value===''?0:Number(input.value);
  else value=input.value||null;
  if(!original||input.dataset.initial!==String(type==='checkbox'?input.checked:input.value))data[key]=value;
 }
 if(original)data.expected_stage=original.pipeline_stage;
 return data;
}
function downloadIcon(){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
 p.setAttribute('d','M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5');svg.append(p);return svg;
}
export function createPipelinePage({container,header,legacy,api,getMe,notice,openLegacy}){
 let owner=null,epoch=0,records=[],pending=new Set(),drag=null,dragUntil=0,loaded=false,loading=false,editing=false,advanced=false,ui=null,toastTimer=null;
 const current=t=>epoch===t&&owner!==null&&getMe()?.id===owner;
 function reset(){
  epoch++;owner=null;records=[];pending.clear();drag=null;dragUntil=0;loaded=false;loading=false;editing=false;advanced=false;
  clearTimeout(toastTimer);if(ui?.dialog.open)ui.dialog.close();container.replaceChildren();ui=null;legacy.hidden=true;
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
  if(!before||before.pipeline_stage===stage||pending.has(id)||editing||!loaded)return;
  const token=epoch;pending.add(id);replaceRecord({...before,pipeline_stage:stage});error('');draw();
  // Loss editor opens immediately, but its save waits for the stage write.
  if(stage==='closed_lost'){openEditor({...before,pipeline_stage:stage},true);toast('Add the loss reason','Knowing why deals die is how the next pitch gets better.');}
  try{
   const result=await api('/pipeline/leads/'+encodeURIComponent(id),'PATCH',{pipeline_stage:stage,expected_stage:before.pipeline_stage});
   if(!current(token))return;
   replaceRecord(result.lead);showProject(result);
  }catch(e){
   if(current(token)){replaceRecord(before);if(ui.editorId===id&&ui.dialog.open)ui.dialog.close();error(e.message);}
  }finally{if(current(token)){pending.delete(id);draw();if(ui.editorId===id&&ui.dialog.open)ui.save.disabled=false;}}
 }
 function draw(){
  if(!ui)return;
  const scroll=ui.board.scrollLeft;ui.board.replaceChildren();
  ui.export.disabled=!loaded||!records.length||pending.size>0||editing;
  ui.add.disabled=!loaded||editing;
  if(!loaded)return;
  if(!records.length){ui.empty.replaceChildren(EmptyState({title:'No leads yet',hint:'Use Find leads to pull in real businesses from one niche, or add a lead by hand.'}));ui.empty.hidden=false;ui.board.hidden=true;return;}
  ui.empty.hidden=true;ui.board.hidden=false;
  for(const stage of groupLeads(records)){
   const col=el('section','sales-pipeline-column');col.dataset.stage=stage.id;
   const head=el('div','sales-pipeline-column-head');head.append(el('h2','',stage.label),el('span','sales-pipeline-muted',String(stage.leads.length)));col.append(head);
   const list=el('div','sales-pipeline-cards');col.append(list);
   col.addEventListener('dragover',e=>{if(!drag||pending.has(drag)||editing)return;e.preventDefault();e.dataTransfer.dropEffect='move';col.classList.add('is-over');});
   col.addEventListener('dragleave',e=>{if(!col.contains(e.relatedTarget))col.classList.remove('is-over');});
   col.addEventListener('drop',e=>{e.preventDefault();col.classList.remove('is-over');const id=drag;drag=null;dragUntil=Date.now()+300;if(id)void move(id,stage.id);});
   for(const lead of stage.leads){
    const card=el('article','sales-pipeline-card');card.draggable=!pending.has(lead.id)&&!editing;card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-label','Edit '+lead.company);
    if(pending.has(lead.id))card.classList.add('is-saving');
    card.append(el('div','sales-pipeline-company',lead.company),el('div','sales-pipeline-muted',[lead.niche,(lead.touch_count??0)+' touches'].filter(Boolean).join(' · ')));
    const badges=el('div','sales-pipeline-pills');
    if(lead.demo_status&&lead.demo_status!=='not_offered')badges.append(Pill({label:labelOf(DEMO_STATUSES,lead.demo_status)}));
    if(isOverdue(lead))badges.append(Pill({label:'Overdue',tone:'danger'}));
    if(badges.childNodes.length)card.append(badges);
    card.addEventListener('click',()=>{if(!drag&&Date.now()>=dragUntil&&!pending.has(lead.id))openEditor(lead);});
    card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!pending.has(lead.id))openEditor(lead);}});
    card.addEventListener('dragstart',e=>{if(pending.has(lead.id)||editing){e.preventDefault();return;}drag=lead.id;e.dataTransfer.setData('text/plain',lead.id);e.dataTransfer.effectAllowed='move';card.classList.add('is-dragging');});
    card.addEventListener('dragend',()=>{drag=null;dragUntil=Date.now()+300;card.classList.remove('is-dragging');for(const c of ui.board.querySelectorAll('.is-over'))c.classList.remove('is-over');});
    list.append(card);
   }
   ui.board.append(col);
  }
  ui.board.scrollLeft=scroll;
 }
 function openEditor(lead=null,waiting=false){
  if(!ui||ui.dialog.open||editing)return;
  const token=epoch,form=el('form','sales-pipeline-editor-form'),grid=el('div','sales-pipeline-editor-grid'),controls={};
  ui.editorId=lead?.id??null;ui.editorError=el('p','sales-pipeline-error');ui.editorError.hidden=true;ui.editorError.setAttribute('role','alert');
  const title=el('h2','',lead?'Edit lead':'Add lead');title.id='salesPipelineEditorTitle';ui.dialog.setAttribute('aria-labelledby',title.id);
  for(const [key,label,type,arg] of fields){
   const wrap=el('label','sales-pipeline-field');wrap.append(el('span','',label));
   const input=el(type==='textarea'?'textarea':type==='select'?'select':'input');input.name=key;
   let value=lead?.[key]??(key==='pipeline_stage'?'new':key==='demo_status'?'not_offered':type==='number'?0:'');
   if(type==='select'){
    if(!['pipeline_stage','demo_status'].includes(key)){const option=el('option','','—');option.value='';input.append(option);}
    for(const option of arg){const o=el('option','',option.label);o.value=option.id;input.append(o);}
   }else if(type==='textarea'){input.rows=3;input.maxLength=arg;wrap.classList.add('wide');}
   else{input.type=type==='money'?'number':type;if(type==='money'||type==='number'){input.min='0';input.step=type==='money'?'0.01':'1';}else if(type!=='checkbox'&&type!=='date')input.maxLength=arg;}
   if(type==='checkbox')input.checked=!!lead?.[key];else input.value=type==='date'?String(value).slice(0,10):String(value);
   input.dataset.initial=String(type==='checkbox'?input.checked:input.value);if(key==='company')input.required=true;
   controls[key]=input;wrap.append(input);grid.append(wrap);
  }
  const actions=el('div','sales-pipeline-editor-actions');
  const cancel=btn('Cancel',()=>{if(!editing)ui.dialog.close();},'sales-agency-quiet');
  const save=el('button','primary','Save');save.type='submit';save.disabled=waiting;ui.save=save;
  actions.append(cancel,save);form.append(grid,ui.editorError,actions);
  form.addEventListener('submit',async e=>{
   e.preventDefault();if(editing||pending.has(lead?.id)||!form.reportValidity()||!current(token))return;
   editing=true;save.disabled=true;cancel.disabled=true;ui.editorError.hidden=true;draw();
   try{
    const payload=leadEditorPayload(controls,lead),result=await api(lead?'/pipeline/leads/'+encodeURIComponent(lead.id):'/pipeline/leads',lead?'PATCH':'POST',payload);
    if(!current(token))return;
    replaceRecord(result.lead);ui.dialog.close();showProject(result);
    if(!result.project_created)toast('Lead saved',result.lead.company);
   }catch(e){if(current(token)){ui.editorError.textContent=e.message;ui.editorError.hidden=false;}}
   finally{if(current(token)){editing=false;save.disabled=false;cancel.disabled=false;draw();}}
  });
  ui.dialog.replaceChildren(title,form);ui.dialog.showModal();
  (waiting?controls.loss_reason:controls.company).focus();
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
  const dialog=el('dialog','sales-pipeline-dialog');dialog.addEventListener('cancel',e=>{if(editing)e.preventDefault();});
  const toastEl=el('div','sales-find-toast');toastEl.hidden=true;toastEl.setAttribute('role','status');
  const exportButton=btn('Export',()=>{if(loaded&&!pending.size&&!editing)exportCsv('respondo-pipeline.csv',records,PIPELINE_EXPORT_FIELDS);},'sales-agency-quiet sales-pipeline-export');
  exportButton.prepend(downloadIcon());const add=btn('Add lead',()=>openEditor(),'primary');
  const legacyBtn=btn('Company register',async()=>{advanced=!advanced;legacyBtn.textContent=advanced?'Hide company register':'Company register';legacyBtn.setAttribute('aria-expanded',String(advanced));legacy.hidden=!advanced;if(advanced)await openLegacy();},'sales-agency-quiet');
  legacyBtn.setAttribute('aria-expanded','false');
  container.replaceChildren(err,empty,board,legacyBtn,dialog,toastEl);
  ui={board,empty,error:err,dialog,toast:toastEl,export:exportButton,add,editorId:null,save:null};
 }
 function show(){
  const user=getMe();if(!user)return;
  if(owner!==user.id){reset();owner=user.id;}
  if(!ui)build();
  header.replaceChildren(PageHeader({title:'Pipeline',subtitle:'Drag a lead to move it. Closing one as won opens a project for it.',buttons:[ui.export,ui.add]}));
  container.hidden=false;legacy.hidden=!advanced;
  if(advanced)void openLegacy();
  if(!loading&&!pending.size&&!editing)void load();else draw();
 }
 function hide(){container.hidden=true;legacy.hidden=true;if(ui?.dialog.open&&!editing)ui.dialog.close();}
 return {show,hide,reset};
}
