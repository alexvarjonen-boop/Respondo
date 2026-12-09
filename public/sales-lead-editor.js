import {PIPELINE_STAGES,PRIORITIES,CHANNELS,DEMO_STATUSES,SUBSCRIPTION_PLANS} from './sales-logic.js';
import {LoadingSpinner} from './sales-ui.js';

export const LEAD_EDITOR_GROUPS=Object.freeze([
 [['company','Company','text',300],['name','Contact name','text',200],['email','Email','email',320],['phone','Phone','tel',80],['website','Website','text',2048],['niche','Niche','text',300],['location','Location','text',300],['quoted_price','Quote (EUR/mo if plan selected)','money'],['subscription_plan','Subscription plan','select',SUBSCRIPTION_PLANS]],
 [['pipeline_stage','Stage','select',PIPELINE_STAGES],['priority','Priority','select',PRIORITIES],['outreach_channel','Channel','select',CHANNELS],['demo_status','Demo status','select',DEMO_STATUSES],['demo_url','Demo link','text',2048],['replies','Replies','number'],['calls_booked','Calls booked','number'],['next_action_date','Next action date','date']],
 [['next_action','Next action','text',2000],['current_site_weaknesses','Verified customer service opportunities','textarea',20000],['loss_reason','Why it was lost','textarea',2000],['notes','Notes','textarea',20000],['decision_maker','Speaking to the decision maker','checkbox']]
].map(group=>Object.freeze(group.map(Object.freeze))));
export const LEAD_EDITOR_FIELDS=Object.freeze(LEAD_EDITOR_GROUPS.flat());
export function leadEditorPayload(controls,original=null){
 const data={};
 for(const [key,,type] of LEAD_EDITOR_FIELDS){
  const input=controls[key];
  if(type==='checkbox')data[key]=input.checked;
  else if(type==='money')data[key]=input.value===''?null:Number(input.value);
  else if(type==='number')data[key]=input.value===''?0:Number(input.value);
  else data[key]=input.value||null;
 }
 // Hidden loss reason is retained, not erased on a subsequent stage change.
 if(data.pipeline_stage!=='closed_lost')data.loss_reason=original?.loss_reason??null;
 if(original)data.expected_stage=original.pipeline_stage;
 return data;
}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(text,handler,cls='')=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',handler);return b;};
function trashIcon(){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
 p.setAttribute('d','M3 6h18M8 6V3h8v3M5 6l1 15h12l1-15M10 10v7m4-7v7');svg.append(p);return svg;
}
function field(spec,lead){
 const [key,label,type,arg]=spec,wrap=el('label','sales-lead-field');
 const input=el(type==='select'?'select':type==='textarea'?'textarea':'input');input.name=key;
 const value=lead?.[key]??(key==='pipeline_stage'?'new':key==='demo_status'?'not_offered':type==='number'?0:'');
 if(type==='select'){
  if(['priority','outreach_channel','subscription_plan'].includes(key)){const o=el('option','','Not set');o.value='';input.append(o);}
  for(const entry of arg){const o=el('option','',entry.label);o.value=entry.id;input.append(o);}
 }else if(type==='textarea'){input.rows=3;input.maxLength=arg;}
 else{
  input.type=type==='money'?'number':type;
  if(type==='money'||type==='number'){input.min='0';input.step=type==='money'?'0.01':'1';input.max=type==='money'?'9999999999.99':'2147483647';}
  else if(type!=='date'&&type!=='checkbox')input.maxLength=arg;
 }
 if(key==='company')input.required=true;
 if(type==='checkbox'){input.checked=!!lead?.[key];wrap.classList.add('sales-lead-check');wrap.append(input,el('span','',label));}
 else{input.value=type==='date'?String(value).slice(0,10):String(value);wrap.append(el('span','',label),input);}
 return {wrap,input};
}
export function createLeadEditor({api,getMe,onChanged=()=>{},onState=()=>{},notice=()=>{}}){
 const dialog=el('dialog','sales-lead-drawer'),toast=el('div','sales-find-toast sales-lead-toast');
 toast.hidden=true;toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');
 document.body.append(dialog,toast);
 let epoch=0,session=null,active=null,busy=false,waiting=false,loading=false,ui=null,toastTimer=null;
 const valid=t=>t===epoch&&session!==null&&getMe()?.id===session;
 const isOpen=()=>dialog.open;
 const isBusy=()=>busy||waiting||loading;
 function notify(title,description){
  toast.replaceChildren(el('strong','',title),el('p','',description));toast.hidden=false;clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{toast.hidden=true;},5500);
 }
 function close(force=false){
  if(isBusy()&&!force)return false;
  epoch++;active=null;ui=null;busy=false;waiting=false;loading=false;session=null;
  if(dialog.open)dialog.close();dialog.replaceChildren();onState();return true;
 }
 function reset(){close(true);clearTimeout(toastTimer);toast.hidden=true;}
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 function displayError(e){if(ui){ui.error.textContent=e.message||String(e);ui.error.hidden=false;}else notice(e.message||String(e),true);}
 function sync(){
  if(!ui)return;
  ui.save.disabled=isBusy();ui.close.disabled=isBusy();if(ui.touch)ui.touch.disabled=isBusy();if(ui.remove)ui.remove.disabled=isBusy();
  dialog.setAttribute('aria-busy',String(isBusy()));onState();
 }
 function finish(kind,result,id){
  const title=kind==='touch'?'Touch logged':kind==='delete'?'Lead deleted':result.project_created?'Project created':'Lead saved';
  const desc=kind==='touch'?'Next follow-up set for three days from now.':kind==='delete'?'The lead was removed.':result.project_created?result.project.client_name+' is now in onboarding.':result.lead.company;
  close(true);notify(title,desc);
  // Consumers receive the authoritative server record rather than a stale form.
  onChanged({kind,id,lead:result?.lead??null,project:result?.project??null});
 }
 function render(lead,focusLoss=false){
  active=lead;const token=epoch,form=el('form','sales-lead-editor-form'),controls={},wrappers={};
  const head=el('div','sales-lead-drawer-head'),heading=el('h2','',lead?.company||'Add lead');
  heading.id='salesLeadDrawerTitle';dialog.setAttribute('aria-labelledby',heading.id);
  const closeButton=btn('Close',()=>close(),'sales-agency-quiet');head.append(heading,closeButton);
  const top=el('div','sales-lead-touch-row');
  let touch=null;
  if(lead?.id){
   touch=btn('Log a touch',()=>void mutate('touch'),'sales-agency-quiet');
   const count=el('span','sales-lead-muted',(lead.touch_count??0)+' touches'+(lead.last_contacted?' · Last contacted '+String(lead.last_contacted).slice(0,10):''));
   top.append(touch,count);form.append(top);
  }
  LEAD_EDITOR_GROUPS.forEach((group,i)=>{
   const section=el('div',i===2?'sales-lead-full':'sales-lead-grid');
   for(const spec of group){const f=field(spec,lead);controls[spec[0]]=f.input;wrappers[spec[0]]=f.wrap;section.append(f.wrap);}
   form.append(section);
  });
  const visibility=()=>{wrappers.loss_reason.hidden=controls.pipeline_stage.value!=='closed_lost';};
  controls.pipeline_stage.addEventListener('change',visibility);visibility();
  const error=el('p','sales-pipeline-error');error.hidden=true;error.setAttribute('role','alert');
  const footer=el('div','sales-lead-footer'),save=el('button','primary','Save changes');save.type='submit';footer.append(save);
  let remove=null;
  if(lead?.id){
   remove=btn('Delete',()=>{if(!isBusy()&&confirm('Delete this lead and its linked messages, call logs and demos? Existing customer projects are kept.'))void mutate('delete');},'sales-agency-quiet sales-agency-danger sales-lead-delete');
   remove.prepend(trashIcon());footer.append(remove);
  }
  form.append(error,footer);
  ui={save,close:closeButton,touch,remove,error,controls};
  async function mutate(kind){
   if(!valid(token)||isBusy())return;
   if(kind==='save'&&!form.reportValidity())return;
   busy=true;error.hidden=true;sync();
   try{
    const id=lead?.id,encoded=id?encodeURIComponent(id):null;
    let result;
    if(kind==='touch')result={lead:await api('/leads/'+encoded+'/touch','POST',{})};
    else if(kind==='delete'){await api('/leads/'+encoded,'DELETE',{});result={};}
    else result=await api(id?'/pipeline/leads/'+encoded:'/pipeline/leads',id?'PATCH':'POST',leadEditorPayload(controls,lead));
    if(valid(token))finish(kind,result,id??result.lead?.id);
   }catch(e){if(valid(token))displayError(e);}
   finally{if(valid(token)){busy=false;sync();}}
  }
  form.addEventListener('submit',e=>{e.preventDefault();void mutate('save');});
  dialog.replaceChildren(head,form);
  if(!dialog.open)dialog.showModal();
  sync();(focusLoss?controls.loss_reason:controls.company).focus();
 }
 async function open(leadOrId=null,{waiting:wait=false,focusLoss=false}={}){
  if(!getMe()||isOpen()||isBusy())return false;
  session=getMe().id;const token=++epoch;waiting=wait;
  if(typeof leadOrId==='string'){
   loading=true;dialog.replaceChildren(LoadingSpinner({label:'Loading lead'}));dialog.showModal();onState();
   try{const lead=await api('/leads/'+encodeURIComponent(leadOrId));if(!valid(token))return false;loading=false;render(lead,focusLoss);return true;}
   catch(e){if(valid(token)){close(true);notice(e.message,true);}return false;}
  }
  render(leadOrId,focusLoss);return true;
 }
 function release(id){if(active?.id!==id)return;waiting=false;sync();}
 function closeFor(id){if(active?.id===id)close(true);}
 return {open,close,closeFor,release,reset,isOpen,isBusy,notify};
}
