import {Card,PageHeader,Pill,EmptyState,LoadingSpinner} from './sales-ui.js';
import {PIPELINE_STAGES,CALL_OUTCOMES,labelOf,todayISO} from './sales-logic.js';
export function phoneLinks(phone){
 const raw=typeof phone==='string'?phone.trim():'',digits=raw.replace(/\D/g,'');
 if(digits.length<5||digits.length>15||! /^[+0-9\s().-]+$/.test(raw))return null;
 const intl=digits.startsWith('00')?digits.slice(2):digits.startsWith('0')?'358'+digits.slice(1):digits;
 return {tel:'tel:'+(raw.startsWith('+')?'+':'')+digits,whatsapp:'https://wa.me/'+intl};
}
export function websiteLink(value){
 if(typeof value!=='string'||!value.trim())return null;
 try{const u=new URL(/^https?:\/\//i.test(value.trim())?value.trim():'https://'+value.trim());if(!['http:','https:'].includes(u.protocol)||u.username||u.password||!u.hostname.includes('.')||/[\s\\]/.test(value.trim()))return null;return u.href;}catch{return null;}
}
export const isQueueOverdue=(lead,date=todayISO())=>!!lead.next_action_date&&String(lead.next_action_date).slice(0,10)<date;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(text,handler,cls='')=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',handler);return b;};
const iconPaths={website:'M7 17 17 7M7 7h10v10M5 5h14v14H5z',phone:'M5 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c0 1-1 2-2 2C10 21 3 14 3 5c0-1 1-2 2-2z',whatsapp:'M4 20l1-4a8 8 0 1 1 3 3l-4 1z M9 8c0 4 3 7 7 7l1-2-3-1-1 1-2-2 1-1-1-3z'};
function icon(kind){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.6','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
 p.setAttribute('d',iconPaths[kind]);svg.append(p);return svg;
}
function link(href,label,kind,cls,external=false){
 const a=el('a',cls);a.href=href;a.setAttribute('aria-label',label);a.title=label;a.append(icon(kind));
 if(kind==='phone')a.append(document.createTextNode(label));
 if(external){a.target='_blank';a.rel='noopener noreferrer';}return a;
}
export function createCallQueuePage({container,header,api,getMe,notice,onChanged=()=>{}}){
 let owner=null,epoch=0,request=0,visible=false,busy=false,ui=null,dialog=null;
 const current=t=>t===epoch&&owner!==null&&getMe()?.id===owner;
 function reset(){
  epoch++;request++;owner=null;visible=false;busy=false;
  if(dialog?.open)dialog.close();dialog?.remove();dialog=null;ui=null;container.replaceChildren();container.hidden=true;
 }
 function hide(){visible=false;request++;container.hidden=true;if(dialog?.open&&!busy)dialog.close();}
 function renderRow(lead,date){
  const body=el('div','sales-call-row'),left=el('div','sales-call-info'),top=el('div','sales-call-name-row');
  const company=el('button','sales-call-name',lead.company);company.type='button';company.dataset.openLead=lead.id;top.append(company,Pill({label:labelOf(PIPELINE_STAGES,lead.pipeline_stage)}));
  if(isQueueOverdue(lead,date))top.append(Pill({label:'Overdue',tone:'danger'}));
  if(lead.priority==='hot')top.append(Pill({label:'Hot',tone:'accent'}));
  left.append(top,el('p','sales-call-muted',[lead.next_action||'Follow up',lead.niche,(lead.touch_count??0)+' touches'].filter(Boolean).join(' · ')));
  if(lead.current_site_weaknesses){const note=el('p','sales-call-note',lead.current_site_weaknesses);note.title=lead.current_site_weaknesses;left.append(note);}
  if(lead.contact_blocked)left.append(el('p','sales-call-muted','Already in the contact register. Contact actions disabled.'));
  const right=el('div','sales-call-actions'),website=websiteLink(lead.website),phone=phoneLinks(lead.phone);
  if(website)right.append(link(website,'Open website','website','sales-agency-quiet sales-call-icon',true));
  if(phone&&!lead.contact_blocked){
   right.append(link(phone.whatsapp,'Open WhatsApp','whatsapp','sales-agency-quiet sales-call-icon',true),link(phone.tel,lead.phone,'phone','primary sales-call-dial'));
  }else{
   const no=el('button','primary sales-call-dial',lead.contact_blocked?'Contacted':'No number');no.type='button';no.disabled=true;right.append(no);
  }
  right.append(btn('Log call',()=>openLog(lead),'sales-agency-quiet'));
  body.append(left,right);return Card({children:body});
 }
 function section(title,list,date,empty){
  const section=el('section','sales-call-section'),head=el('div','sales-call-section-head');
  head.append(el('h2','',title),el('span','sales-call-muted',String(list.length)));section.append(head);
  if(!list.length)section.append(EmptyState(empty));else for(const lead of list)section.append(renderRow(lead,date));
  return section;
 }
 async function refresh(){
  if(!visible||!ui)return;
  const token=epoch,seq=++request;
  try{
   const data=await api('/call-queue');if(!current(token)||seq!==request||!visible)return;
   ui.count.textContent=data.calls_today+' calls logged today';
   ui.body.replaceChildren(
    section('Due today',data.due,data.date,{title:'Nothing due',hint:'Every follow-up is handled. Work the fresh list below.'}),
    section('Never contacted',data.fresh,data.date,{title:'No fresh numbers',hint:'Find leads in a niche and they will appear here.'})
   );
  }catch(e){if(current(token)&&seq===request&&visible){ui.count.textContent='Calls today unavailable';ui.body.replaceChildren(EmptyState({title:'Could not load call queue',hint:e.message,button:btn('Retry',()=>void refresh())}));}}
 }
 function openLog(lead){
  if(!visible||busy||dialog?.open||!getMe())return;
  const token=epoch,requestId=crypto.randomUUID();
  if(!dialog){dialog=el('dialog','sales-add-lead-dialog sales-call-outcome-dialog');container.append(dialog);dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault();});}
  const title=el('h2','','How did the call with '+lead.company+' go?');title.id='salesCallLogTitle';dialog.setAttribute('aria-labelledby',title.id);
  const form=el('form','sales-add-lead-form'),outcomes=el('div','sales-call-outcomes'),duration=el('input'),decision=el('input'),notes=el('textarea');
  let chosen=null;const choices=[];
  outcomes.setAttribute('role','group');outcomes.setAttribute('aria-label','Call outcome');
  for(const entry of CALL_OUTCOMES){
   const button=btn(entry.label,()=>{chosen=entry.id;sync();},'sales-agency-quiet sales-call-outcome');
   button.setAttribute('aria-pressed','false');outcomes.append(button);choices.push({button,id:entry.id});
  }
  duration.type='number';duration.min='0';duration.step='0.01';duration.max='99999999.99';decision.type='checkbox';notes.rows=3;notes.maxLength=100000;
  notes.placeholder='What they said, objections, what you promised';
  function field(label,input,check=false){const wrap=el('label',check?'sales-lead-field sales-lead-check':'sales-lead-field');if(check)wrap.append(input,el('span','',label));else wrap.append(el('span','',label),input);return wrap;}
  const details=el('div','sales-call-outcome-details');details.append(field('Minutes',duration),field('Spoke to decision maker',decision,true));
  const error=el('p','sales-pipeline-error');error.hidden=true;error.setAttribute('role','alert');
  const save=el('button','primary','Save');save.type='submit';save.disabled=true;
  const cancel=btn('Cancel',()=>{if(!busy)dialog.close();},'sales-agency-quiet');
  const actions=el('div','sales-add-lead-actions');actions.append(cancel,save);
  form.append(outcomes,details,field('Notes',notes),error,actions);
  function sync(){
   save.disabled=busy||!chosen;save.textContent=busy?'Saving…':'Save';cancel.disabled=busy;
   for(const c of [duration,decision,notes])c.disabled=busy;
   for(const {button,id} of choices){button.disabled=busy;button.setAttribute('aria-pressed',String(chosen===id));}
  }
  form.addEventListener('submit',async e=>{
   e.preventDefault();if(busy||!current(token)||!form.reportValidity()||!chosen)return;
   const payload={request_id:requestId,outcome:chosen,duration_minutes:duration.value===''?null:Number(duration.value),spoke_to_decision_maker:decision.checked,notes:notes.value};
   busy=true;sync();error.hidden=true;
   try{
    const result=await api('/call-queue/'+encodeURIComponent(lead.id)+'/outcome','POST',payload);
    if(!current(token))return;
    if(!result?.call?.id||!result?.lead?.id)throw Error('Invalid call response.');
    dialog.close();notice('Call logged.');onChanged({kind:'call',id:lead.id,call:result.call,lead:result.lead});await refresh();
   }catch(e){if(current(token)){error.textContent=e.message;error.hidden=false;}}
   finally{if(current(token)){busy=false;sync();}}
  });
  dialog.replaceChildren(title,form);sync();dialog.showModal();choices[0].button.focus();
 }
 function show(){
  const me=getMe();if(!me)return;
  if(owner!==me.id){reset();owner=me.id;}
  visible=true;container.hidden=false;
  if(!ui){const count=el('span','sales-call-muted','Loading calls today'),body=el('div','sales-call-sections');container.replaceChildren(body);ui={count,body};}
  header.replaceChildren(PageHeader({title:'Call queue',subtitle:'Tap a number to ring it from your phone, then log what happened.',buttons:ui.count}));
  ui.body.replaceChildren(LoadingSpinner({label:'Loading call queue'}));void refresh();
 }
 return {show,hide,reset,refresh,isBusy:()=>busy};
}
