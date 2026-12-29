import {CHANNELS} from './sales-logic.js';
export const MANUAL_LEAD_FIELDS=Object.freeze([
 ['company','Company','text',300],['name','Contact name','text',200],['phone','Phone','tel',80],
 ['website','Website','text',2048],['niche','Niche','text',300],['location','City','text',300],['address','Address','text',1000],
 ['outreach_channel','Channel','select',CHANNELS]
].map(Object.freeze));
export const canSaveManualLead=company=>typeof company==='string'&&company.trim().length>0;
export function manualLeadPayload(controls){
 return Object.fromEntries(MANUAL_LEAD_FIELDS.map(([key])=>[key,controls[key].value.trim()||null]));
}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
export function createAddLeadDialog({api,getMe,onCreated=()=>{},onState=()=>{}}){
 const dialog=el('dialog','sales-add-lead-dialog');
 let generation=0,busy=false,owner=null;
 function close(force=false){
  if(busy&&!force)return false;
  generation++;owner=null;busy=false;
  if(dialog.open)dialog.close();
  dialog.replaceChildren();onState();return true;
 }
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 function open(){
  const user=getMe();if(!user||dialog.open||busy)return;
  owner=user.id;const token=++generation;
  const valid=()=>token===generation&&getMe()?.id===owner;
  const title=el('h2','','Add a lead');title.id='salesAddLeadTitle';dialog.setAttribute('aria-labelledby',title.id);
  const form=el('form','sales-add-lead-form'),grid=el('div','sales-add-lead-grid'),controls={};
  for(const [key,label,type,arg] of MANUAL_LEAD_FIELDS){
   const wrap=el('label','sales-lead-field');wrap.append(el('span','',label));
   const input=el(type==='select'?'select':'input');input.name=key;
   if(type==='select'){
    const empty=el('option','','Not set');empty.value='';input.append(empty);
    for(const entry of arg){const o=el('option','',entry.label);o.value=entry.id;input.append(o);}
   }else{input.type=type;input.maxLength=arg;}
   if(key==='company'){input.required=true;wrap.classList.add('wide');}
   controls[key]=input;wrap.append(input);grid.append(wrap);
  }
  const error=el('p','sales-pipeline-error');error.hidden=true;error.setAttribute('role','alert');
  const actions=el('div','sales-add-lead-actions'),cancel=el('button','sales-agency-quiet','Cancel'),save=el('button','primary','Save');
  cancel.type='button';save.type='submit';cancel.addEventListener('click',()=>close());
  function sync(){
   save.disabled=busy||!canSaveManualLead(controls.company.value);save.textContent=busy?'Saving…':'Save';cancel.disabled=busy;
   for(const input of Object.values(controls))input.disabled=busy;
   dialog.setAttribute('aria-busy',String(busy));
  }
  controls.company.addEventListener('input',sync);
  form.addEventListener('submit',async e=>{
   e.preventDefault();
   if(busy||!valid()||!canSaveManualLead(controls.company.value)||!form.reportValidity())return;
   const payload=manualLeadPayload(controls);busy=true;sync();onState();error.hidden=true;
   try{
    const result=await api('/pipeline/leads/manual','POST',payload);
    if(!valid())return;
    if(!result?.lead?.id)throw Error('Invalid lead response.');
    const lead=result.lead;close(true);onCreated(lead);
   }catch(e){if(valid()){error.textContent=e.message;error.hidden=false;}}
   finally{if(valid()){busy=false;sync();onState();}}
  });
  actions.append(cancel,save);form.append(grid,error,actions);dialog.replaceChildren(title,form);sync();dialog.showModal();onState();controls.company.focus();
 }
 return {dialog,open,close,reset:()=>close(true),isOpen:()=>dialog.open,isBusy:()=>busy};
}
