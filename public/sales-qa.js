import {Card,CardHeader,PageHeader,Pill,EmptyState,LoadingSpinner} from './sales-ui.js';
import {QA_ITEMS,QA_STATUSES,labelOf} from './sales-logic.js';
import {fetchProjects} from './sales-projects.js';

export const activeQAProjects=rows=>rows.filter(p=>p.project_phase!=='complete');
export function qaProgress(record){const passed=QA_ITEMS.filter(k=>record?.[k.id]===true).length;return {passed,failed:QA_ITEMS.length-passed};}
export function safeQAWebsite(value){try{const u=new URL(value);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null;}catch{return null;}}
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
const btn=(label,fn,cls='sales-agency-quiet')=>{const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;};
export function createQAPage({container,header,api,getMe,notice,onChanged=()=>{}}){
 let owner=null,epoch=0,request=0,visible=false,loading=false,busy=false,projects=[],selected='',project=null,record=null,ui=null,error='',toastTimer=null;
 let drafts={};
 const current=t=>epoch===t&&owner!==null&&getMe()?.id===owner;
 const dirty=()=>!!record&&Object.keys(drafts).some(k=>drafts[k]!==String(record[k]??''));
 function reset(){epoch++;request++;owner=null;visible=loading=busy=false;projects=[];selected='';project=record=ui=null;drafts={};error='';clearTimeout(toastTimer);container.replaceChildren();container.hidden=true;}
 function hide(){visible=false;container.hidden=true;if(!busy){request++;loading=false;}}
 function toast(title,description){
  if(!ui)return;ui.toast.replaceChildren(el('strong','',title),el('p','',description));ui.toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{if(ui)ui.toast.hidden=true;},5000);
 }
 function selectOptions(){
  if(!ui)return;
  ui.select.replaceChildren();
  if(!projects.length){const o=el('option','','No active projects');o.value='';ui.select.append(o);}
  for(const p of projects){const o=el('option','',p.client_name);o.value=p.id;ui.select.append(o);}
  ui.select.value=selected;ui.select.disabled=loading||busy||!projects.length||dirty();
 }
 function draw(){
  if(!ui)return;selectOptions();ui.error.textContent=error;ui.error.hidden=!error;ui.body.replaceChildren();
  if(loading){ui.body.append(LoadingSpinner({label:'Loading checklist'}));return;}
  if(!projects.length&&!error){ui.body.append(EmptyState({title:'No active projects',hint:'QA runs against a customer setup. Agree a subscription first, or add a setup by hand.'}));return;}
  if(!record||!project){ui.body.append(btn('Retry',()=>void refresh()));return;}
  const {passed,failed}=qaProgress(record),approved=record.qa_status==='approved_for_handover';
  const main=el('div','sales-qa-main'),right=el('div','sales-qa-side'),rows=el('div','sales-qa-rows');
  for(const item of QA_ITEMS){
   const label=el('label','sales-qa-check'),check=el('input');check.type='checkbox';check.checked=record[item.id]===true;check.disabled=busy||approved;
   // Include unsaved text in the same patch instead of racing a blur save.
   label.addEventListener('pointerdown',e=>{if(!check.disabled&&dirty())e.preventDefault();});
   check.addEventListener('change',()=>void mutate('save',{[item.id]:check.checked}));
   label.append(check,el('span','',item.label));rows.append(label);
  }
  main.append(Card({children:[CardHeader({title:project.client_name,right:Pill({label:passed+' of '+QA_ITEMS.length+' passing',tone:failed?'warn':'good'})}),rows]}));
  const status=el('div','sales-qa-status');status.append(el('p','sales-create-muted','Status'),el('strong','',labelOf(QA_STATUSES,record.qa_status)));
  if(record.checked_date)status.append(el('p','sales-create-muted','Checked '+String(record.checked_date).slice(0,10)));
  const href=safeQAWebsite(project.site_url);
  if(href){const link=el('a','sales-qa-site',project.site_url);link.href=href;link.target='_blank';link.rel='noopener noreferrer';status.append(link);}
  right.append(Card({children:status}));
  function textarea(key,label,rowCount,placeholder=''){
   const box=el('div','sales-qa-field'),wrap=el('label','sales-lead-field'),input=el('textarea');
   input.rows=rowCount;input.maxLength=100000;input.placeholder=placeholder;input.value=drafts[key]??record[key]??'';input.disabled=busy||(approved&&key==='fixes_required');
   wrap.append(el('span','',label),input);box.append(wrap);
   input.addEventListener('input',()=>{if(input.value===String(record[key]??''))delete drafts[key];else drafts[key]=input.value;selectOptions();syncActions();});
   input.addEventListener('blur',()=>{if(Object.hasOwn(drafts,key)&&!busy)void mutate('save');});
   return {box,input};
  }
  const fix=textarea('fixes_required','Fixes required',5,'One line per assistant fix. These become open setup corrections.');
  const send=btn('Send back for fixes',()=>void mutate('fixes'),'sales-agency-quiet sales-qa-action');fix.box.append(send);right.append(Card({children:fix.box}));
  const notes=textarea('notes','Notes',3);right.append(Card({children:notes.box}));
  const approve=btn(approved?'Already approved':failed?failed+' checks still failing':'Approve for activation',()=>void mutate('approve'),'primary sales-qa-action');right.append(approve);
  const retry=btn('Retry saving changes',()=>void mutate('save'));retry.hidden=!dirty()||!error;right.append(retry);
  // Mouse actions use the current draft without triggering a competing blur save.
  for(const action of [send,approve,retry])action.addEventListener('pointerdown',e=>e.preventDefault());
  function syncActions(){send.disabled=busy||approved||!failed||!fix.input.value.trim();approve.disabled=busy||approved||!!failed;}
  syncActions();ui.body.append(main,right);
 }
 async function loadProject(id){
  if(busy||dirty()||!visible||!id)return;
  const token=epoch,seq=++request;selected=id;record=project=null;drafts={};loading=true;error='';draw();
  try{
   const r=await api('/projects/'+encodeURIComponent(id)+'/qa/ensure','POST',{});
   if(!current(token)||seq!==request||!visible)return;
   if(r.project?.id!==id||r.record?.project_id!==id)throw Error('Invalid checklist response.');
   project=r.project;record=r.record;
  }catch(e){if(current(token)&&seq===request&&visible)error=e.message;}
  finally{if(current(token)&&seq===request&&visible){loading=false;draw();}}
 }
 async function refresh(){
  if(!visible||!ui||busy||dirty())return;
  const token=epoch,seq=++request;loading=true;error='';record=project=null;draw();
  try{
   const list=await fetchProjects(api);
   if(!current(token)||seq!==request||!visible)return;
   projects=activeQAProjects(list);selected=projects.some(p=>p.id===selected)?selected:projects[0]?.id??'';
   loading=false;if(selected){await loadProject(selected);return;}
  }catch(e){if(current(token)&&seq===request&&visible)error=e.message;}
  finally{if(current(token)&&seq===request&&visible){loading=false;draw();}}
 }
 async function mutate(action,extra={}){
  if(!visible||busy||loading||!record||!project)return;
  const token=epoch,id=project.id,patch={...drafts,...extra};
  if(action==='save'&&!Object.keys(patch).length)return;
  busy=true;error='';draw();
  try{
   const r=await api('/projects/'+encodeURIComponent(id)+'/qa','PATCH',{action,patch});
   if(!current(token))return;
   if(r.project?.id!==id||r.record?.project_id!==id)throw Error('Invalid saved checklist.');
   project=r.project;record=r.record;drafts={};projects=projects.map(p=>p.id===id?project:p);onChanged(project);
   if(action==='fixes')toast('Sent back for fixes','The fix list is now on the customer setup as open corrections.');
   else if(action==='approve')toast('Approved for activation',project.client_name+' moved to activation review.');
  }catch(e){if(current(token)){error=e.message;notice(error,true);}}
  finally{if(current(token)){busy=false;draw();}}
 }
 function build(){
  const select=el('select','sales-qa-project-select');select.setAttribute('aria-label','Customer setup');select.addEventListener('change',()=>void loadProject(select.value));
  const body=el('div','sales-qa-layout'),err=el('p','sales-pipeline-error'),toastEl=el('div','sales-find-toast');err.hidden=true;err.setAttribute('role','alert');toastEl.hidden=true;toastEl.setAttribute('role','status');
  container.replaceChildren(err,body,toastEl);ui={select,body,error:err,toast:toastEl};
 }
 function show(){
  const user=getMe();if(!user)return;if(owner!==user.id){reset();owner=user.id;}
  visible=true;container.hidden=false;if(!ui)build();
  header.replaceChildren(PageHeader({title:'QA checklist',subtitle:'Twelve checks before an AI assistant is ready for customer use. All twelve must pass before activation approval.',buttons:ui.select}));
  if(busy||dirty())draw();else void refresh();
 }
 return {show,hide,reset,refresh,isBusy:()=>busy||dirty()};
}
