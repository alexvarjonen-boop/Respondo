import {Card,CardHeader,PageHeader,Pill,EmptyState,LoadingSpinner} from './sales-ui.js';
import {fmtMoney,SUBSCRIPTION_PLANS,monthlyQuoteLabel} from './sales-logic.js';
import {createSalesPageBuilder} from './sales-page-builder.js';
export const OFFER_TEXT_FIELDS=Object.freeze([['promise','Promise'],['transformation','Transformation'],['for_who','Who it is for'],['not_for','Who it is not for']].map(Object.freeze));
export function includedTotal(items){
 return items.reduce((sum,item)=>{const n=Number(item.value);return sum+(Number.isFinite(n)&&n>=0?Math.round(n*100):0);},0)/100;
}
export function offerFormPayload({name,price,subscription_plan,is_main,promise,transformation,for_who,not_for,included}){
 return {name:name.trim(),price:price===''||price==null?null:Number(price),...(subscription_plan===undefined?{}:{subscription_plan:subscription_plan||null}),is_main:!!is_main,promise:promise.trim(),transformation:transformation.trim(),for_who:for_who.trim(),not_for:not_for.trim(),included:included.map(i=>({name:i.name.trim(),description:i.description.trim(),value:i.value===''?0:Number(i.value)}))};
}
export async function fetchOffers(api){
 const all=[];
 for(let offset=0;offset<=100000;offset+=200){
  const r=await api('/offers?limit=200&offset='+offset);
  if(!Array.isArray(r.offers))throw Error('Invalid offers response.');
  all.push(...r.offers);
  if(r.offers.length<200)return [...new Map(all.map(o=>[o.id,o])).values()];
 }
 throw Error('Too many offers to load.');
}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(text,handler,cls='')=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',handler);return b;};
function field(label,input){const wrap=el('label','sales-lead-field');wrap.append(el('span','',label),input);return wrap;}
export function createOfferHub({container,header,api,getMe,notice,onSaved=()=>{}}){
 let owner=null,epoch=0,request=0,visible=false,loading=false,loaded=false,busy=false,offers=[],ui=null,dialog=null,builder=null;
 const current=t=>epoch===t&&owner!==null&&getMe()?.id===owner;
 function reset(){
  epoch++;request++;owner=null;visible=false;loading=false;loaded=false;busy=false;offers=[];
  builder?.dispose();builder=null;if(dialog?.open)dialog.close();dialog=null;ui=null;container.replaceChildren();container.hidden=true;
 }
 function hide(){if(dialog?.open&&!busy&&!builder?.isBusy()&&!builder?.isDirty())dialog.close();visible=false;request++;loading=false;container.hidden=true;}
 function error(message){if(ui){ui.error.textContent=message;ui.error.hidden=!message;}if(message)notice(message,true);}
 function draw(){
  if(!ui)return;ui.add.disabled=busy||loading;ui.list.replaceChildren();
  if(loading&&!loaded){ui.list.append(LoadingSpinner({label:'Loading offers'}));return;}
  if(!loaded)return;
  if(!offers.length){ui.list.append(EmptyState({title:'No offers yet',hint:'Start with one: your standard AI customer service package. Name it, price it, and list what is inside.',button:btn('New offer',()=>openEditor(),'primary')}));return;}
  for(const offer of offers){
   const body=el('div','sales-offer-summary'),top=el('div','sales-offer-summary-top'),name=el('h3','',offer.name);
   const nameButton=btn(offer.name,()=>openEditor(offer),'sales-call-name');nameButton.disabled=busy||loading;nameButton.setAttribute('aria-label','Edit '+offer.name);name.replaceChildren(nameButton);top.append(name);
   if(offer.is_main)top.append(Pill({label:'Main offer',tone:'accent'}));
   const price=el('strong','sales-offer-price',monthlyQuoteLabel({...offer,quoted_price:offer.price}));
   top.append(price);body.append(top);
   if(offer.promise)body.append(el('p','sales-create-muted sales-offer-promise',offer.promise));
   const n=Array.isArray(offer.included)?offer.included.length:0;
   body.append(el('p','sales-create-muted',n+' included '+(n===1?'item':'items')));
   const card=Card({children:body,className:'sales-offer-summary-card'});
   card.addEventListener('click',e=>{if(!e.target.closest('button,a,input')&&!busy&&!loading)openEditor(offer);});
   ui.list.append(card);
  }
 }
 async function refresh(){
  if(!visible||!ui||busy||builder?.isBusy())return;
  const token=epoch,seq=++request;loading=true;error('');draw();
  try{const rows=await fetchOffers(api);if(!current(token)||seq!==request||!visible)return;offers=rows;loaded=true;}
  catch(e){if(current(token)&&seq===request&&visible){loaded=false;error(e.message);}}
  finally{if(current(token)&&seq===request&&visible){loading=false;draw();if(!loaded)ui.list.append(EmptyState({title:'Could not load offers',hint:'Try loading the offer list again.',button:btn('Retry',()=>void refresh())}));}}
 }
 function openEditor(offer=null){
  if(!visible||busy||loading||dialog?.open||!getMe())return;
  const token=epoch;
  if(!dialog){dialog=el('dialog','sales-add-lead-dialog sales-offer-dialog');container.append(dialog);dialog.addEventListener('cancel',e=>{if(busy||builder?.isBusy()||(builder?.isDirty()&&!confirm('Discard unsaved section edits?')))e.preventDefault();});dialog.addEventListener('close',()=>{if(!dialog?.open){builder?.dispose();builder=null;}});}
  builder?.dispose();builder=null;
  const title=el('h2','',offer?'Edit offer':'New offer');title.id='salesOfferEditorTitle';dialog.setAttribute('aria-labelledby',title.id);
  const form=el('form','sales-add-lead-form'),head=el('div','sales-offer-fields'),controls={};
  const name=el('input');name.required=true;name.maxLength=300;name.value=offer?.name??'';
  const price=el('input');price.type='number';price.min='0';price.step='0.01';price.max='9999999999.99';price.value=offer?.price??'';
  const plan=el('select'),none=el('option','','Not specified');none.value='';plan.append(none);
  for(const p of SUBSCRIPTION_PLANS){const o=el('option','',p.label);o.value=p.id;plan.append(o);}plan.value=offer?.subscription_plan??'';
  head.append(field('Name',name),field('Price (EUR/mo if plan selected)',price),field('Subscription plan',plan));form.append(head);
  const check=el('input');check.type='checkbox';check.checked=!!offer?.is_main;
  const checkLabel=el('label','sales-lead-field sales-lead-check');checkLabel.append(check,el('span','','This is my main offer'));form.append(checkLabel);
  for(const [key,label] of OFFER_TEXT_FIELDS){
   const input=el('textarea');input.rows=4;input.maxLength=100000;input.value=offer?.[key]??'';controls[key]=input;form.append(field(label,input));
  }
  const items=el('div','sales-offer-items'),itemRows=[];
  const total=el('p','sales-offer-total');total.setAttribute('aria-live','polite');
  const itemHeader=el('div','sales-offer-summary-top');itemHeader.append(el('h3','','Included'));
  const add=btn('Add item',()=>appendItem({name:'',description:'',value:''}),'sales-agency-quiet');itemHeader.append(add);
  form.append(itemHeader,items,total);
  const itemValues=()=>itemRows.map(row=>({name:row.name.value,description:row.description.value,value:row.value.value}));
  function updateTotal(){total.textContent='Total stated value: '+fmtMoney(includedTotal(itemValues()));add.disabled=busy||itemRows.length>=200;}
  function appendItem(item){
   if(busy||itemRows.length>=200)return;
   const node=el('div','sales-offer-item'),n=el('input'),d=el('textarea'),v=el('input');
   n.value=item.name??'';n.required=true;n.maxLength=300;d.value=item.description??'';d.rows=2;d.maxLength=10000;
   v.type='number';v.min='0';v.step='0.01';v.max='9999999999.99';v.value=item.value??'';
   const row={node,name:n,description:d,value:v,remove:null};
   const remove=btn('Remove',()=>{if(busy)return;const idx=itemRows.indexOf(row);if(idx>=0)itemRows.splice(idx,1);node.remove();updateTotal();builder?.sync();},'sales-agency-quiet sales-agency-danger');
   row.remove=remove;node.append(field('Item name',n),field('Description',d),field('Value (EUR)',v),remove);itemRows.push(row);items.append(node);v.addEventListener('input',updateTotal);updateTotal();
  }
  for(const item of Array.isArray(offer?.included)?offer.included:[])appendItem(item);
  updateTotal();
  const err=el('p','sales-pipeline-error');err.hidden=true;err.setAttribute('role','alert');
  const save=el('button','primary','Save');save.type='submit';const cancel=btn('Cancel',()=>{if(!busy&&!builder?.isBusy()&&(!builder?.isDirty()||confirm('Discard unsaved section edits?')))dialog.close();},'sales-agency-quiet');
  const actions=el('div','sales-add-lead-actions');actions.append(cancel,save);form.append(err,actions);
  const readPayload=()=>offerFormPayload({name:name.value,price:price.value,subscription_plan:plan.value,is_main:check.checked,...Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,v.value])),included:itemValues()});
  const initialPayload=JSON.stringify(readPayload());
  const offerDirty=()=>JSON.stringify(readPayload())!==initialPayload;
  function sync(){
   const sectionBusy=!!builder?.isBusy();
   save.disabled=busy||sectionBusy||!!builder?.isDirty()||!name.value.trim();save.textContent=busy?'Saving…':'Save';cancel.disabled=busy||sectionBusy;
   for(const input of [name,price,plan,check,...Object.values(controls),...itemRows.flatMap(r=>[r.name,r.description,r.value,r.remove])])input.disabled=busy;
   updateTotal();dialog.setAttribute('aria-busy',String(busy));
  }
  name.addEventListener('input',sync);
  form.addEventListener('input',()=>builder?.sync());
  form.addEventListener('change',()=>builder?.sync());
  items.addEventListener('click',()=>builder?.sync());
  add.addEventListener('click',()=>builder?.sync());
  form.addEventListener('submit',async e=>{
   e.preventDefault();if(!current(token)||busy||builder?.isBusy()||builder?.isDirty()||!name.value.trim()||!form.reportValidity())return;
   if(itemRows.some(r=>!r.name.value.trim())){err.textContent='Each included item needs a name.';err.hidden=false;return;}
   const payload=offerFormPayload({name:name.value,price:price.value,subscription_plan:plan.value,is_main:check.checked,...Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,v.value])),included:itemValues()});
   busy=true;err.hidden=true;sync();draw();let success=false;
   try{
    const result=await api(offer?'/offers/'+encodeURIComponent(offer.id):'/offers',offer?'PATCH':'POST',payload);
    if(!current(token))return;if(!result?.id)throw Error('Invalid offer response.');
    const savedOwner=result.created_by??offer?.created_by??owner;
    if(result.is_main)offers=offers.map(o=>o.id!==result.id&&o.created_by===savedOwner?{...o,is_main:false}:o);
    offers=[result,...offers.filter(o=>o.id!==result.id)];dialog.close();success=true;notice('Offer saved.');onSaved(result);
   }catch(e){if(current(token)){err.textContent=e.message;err.hidden=false;}}
   finally{if(current(token)){busy=false;sync();draw();if(success)void refresh();}}
  });
  dialog.replaceChildren(title,form);
  if(offer){
   builder=createSalesPageBuilder({offer,api,isCurrent:()=>current(token)&&dialog?.open,isOfferDirty:offerDirty,notice,onState:sync,onSaved:updated=>{
    offers=offers.map(o=>o.id===updated.id?updated:o);onSaved(updated);draw();
   }});
   dialog.append(builder.root);
  }else dialog.append(el('p','sales-create-muted','Save the offer first, then reopen it to build the sales page.'));
  sync();dialog.showModal();builder?.sync();name.focus();
 }
 function build(){
  const add=btn('New offer',()=>openEditor(),'primary'),list=el('div','sales-offer-list'),err=el('p','sales-pipeline-error');err.hidden=true;err.setAttribute('role','alert');
  container.replaceChildren(err,list);ui={add,list,error:err};
 }
 function show(){
  const user=getMe();if(!user)return;
  if(owner!==user.id){reset();owner=user.id;}
  visible=true;container.hidden=false;if(!ui)build();
  header.replaceChildren(PageHeader({title:'Offer hub',subtitle:'Define Respondo AI subscription offers and reusable sales copy.',buttons:ui.add}));
  if(busy)draw();else void refresh();
 }
 return {show,hide,reset,refresh,isBusy:()=>busy||!!builder?.isBusy()||!!builder?.isDirty()};
}
