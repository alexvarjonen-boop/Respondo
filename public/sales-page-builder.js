import {Card,CardHeader,Pill,AiNotice} from './sales-ui.js';
import {SALES_PAGE_SECTIONS} from './sales-logic.js';

const textFor=(page,key)=>typeof page?.[key]==='string'?page[key]:'';
export const isWritten=(page,key)=>!!textFor(page,key).trim();
export function wholeSalesPage(page){
 return SALES_PAGE_SECTIONS.filter(s=>isWritten(page,s.id)).map(s=>s.label+'\n\n'+textFor(page,s.id)).join('\n\n');
}
export function sectionSaveInput(page,key,content){
 if(!SALES_PAGE_SECTIONS.some(s=>s.id===key)||typeof content!=='string')throw Error('Invalid sales page section.');
 return {content,expected_content:textFor(page,key)};
}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(text,handler,cls='sales-agency-quiet')=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',handler);return b;};

// One controller per open offer editor. Drafts are not discarded by row redraws.
export function createSalesPageBuilder({offer,api,isCurrent,onSaved=()=>{},onState=()=>{},notice=()=>{},isOfferDirty=()=>false}){
 const root=el('section','sales-page-builder'),list=el('div','sales-builder-list'),entries=new Map();
 let page={...(offer.sales_page??{})},active=null,disposed=false;
 const drafts=new Map(),expanded=new Set();
 const alive=()=>!disposed&&isCurrent();
 const isBusy=()=>active!==null;
 const isDirty=()=>drafts.size>0;
 const displayError=(row,error)=>row.error.replaceChildren(AiNotice({error,lang:'en'}));
 const hasDraft=key=>drafts.has(key);
 const copyAll=btn('Copy whole page',()=>void copy(wholeSalesPage(page),copyAll));
 const hint=el('p','sales-create-muted','Write these in order. Each one reads the ones before it, so the page holds together.');
 const saveHint=el('p','sales-create-muted','Save offer details before writing. Save any section edits before writing the next section or copying the page.');
 saveHint.hidden=true;
 async function copy(content,button){
  if(!content.trim()||!alive())return;
  try{
   await navigator.clipboard.writeText(content);
   if(!alive())return;
   const previous=button.textContent;button.textContent='Copied';
   setTimeout(()=>{if(alive()&&button.isConnected)button.textContent=previous;},1800);
  }catch{if(alive())notice('Clipboard unavailable. Select and copy the text manually.',true);}
 }
 function sync(){
  const dirty=isDirty(),offerDirty=isOfferDirty();
  copyAll.disabled=isBusy()||dirty||!wholeSalesPage(page);
  saveHint.hidden=!(dirty||offerDirty);
  for(const [key,row] of entries){
   const written=isWritten(page,key),writing=active?.key===key&&active.kind==='write',saving=active?.key===key&&active.kind==='save';
   row.status.replaceChildren(Pill({label:written?'Written':'Empty',tone:written?'good':'neutral'}));
   row.write.replaceChildren(...(writing?[el('span','sales-find-spinner'),document.createTextNode('Writing')]:[document.createTextNode(written?'Rewrite':'Write')]));
   row.write.disabled=isBusy()||dirty||offerDirty;
   row.toggle.disabled=!written&&!hasDraft(key);row.toggle.textContent=expanded.has(key)?'Collapse':'Expand';
   row.toggle.setAttribute('aria-expanded',String(expanded.has(key)));
   row.body.hidden=!expanded.has(key);
   row.input.disabled=isBusy();
   row.copy.disabled=!written||isBusy()||hasDraft(key);
   row.save.disabled=isBusy()||!hasDraft(key);row.save.textContent=saving?'Saving…':'Save section';
   row.discard.disabled=isBusy()||!hasDraft(key);
  }
  onState();
 }
 async function persist(key,content){
  const result=await api('/offers/'+encodeURIComponent(offer.id)+'/sections/'+encodeURIComponent(key),'PATCH',sectionSaveInput(page,key,content));
  if(!alive())return false;
  if(result?.id!==offer.id||typeof result.sales_page?.[key]!=='string')throw Error('Invalid section save response.');
  page={...result.sales_page};drafts.delete(key);
  for(const [id,row] of entries)if(!hasDraft(id))row.input.value=textFor(page,id);
  if(isWritten(page,key))expanded.add(key);
  onSaved(result);return true;
 }
 async function write(key){
  if(!alive()||isBusy()||isDirty()||isOfferDirty())return;
  if(isWritten(page,key)&&!confirm('Replace the saved text for this section?'))return;
  const row=entries.get(key);row.error.replaceChildren();active={key,kind:'write'};sync();
  let generated;
  try{
   const result=await api('/write-sales-section','POST',{offer_id:offer.id,section:key});
   if(!alive())return;
   if(typeof result?.content!=='string'||!result.content.trim())throw Error('Invalid writing response.');
   generated=result.content;
   await persist(key,generated);
  }catch(e){
   if(alive()){
    // If generation succeeded but persistence failed, preserve the draft.
    if(generated!==undefined){drafts.set(key,generated);row.input.value=generated;expanded.add(key);}
    displayError(row,e);
   }
  }finally{if(alive()){active=null;sync();}}
 }
 async function save(key){
  if(!alive()||isBusy()||!hasDraft(key))return;
  const row=entries.get(key);row.error.replaceChildren();active={key,kind:'save'};sync();
  try{await persist(key,drafts.get(key));}catch(e){if(alive())displayError(row,e);}
  finally{if(alive()){active=null;sync();}}
 }
 for(const s of SALES_PAGE_SECTIONS){
  const key=s.id,row=el('article','sales-builder-row'),top=el('div','sales-builder-row-head'),status=el('span');
  const label=el('h3','',s.label),writeButton=btn('Write',()=>void write(key),'sales-agency-quiet sales-builder-write');
  const toggle=btn('Expand',()=>{if(expanded.has(key))expanded.delete(key);else expanded.add(key);sync();},'sales-agency-quiet');
  const body=el('div','sales-builder-body'),input=el('textarea');
  input.rows=5;input.maxLength=100000;input.value=textFor(page,key);input.setAttribute('aria-label',s.label+' text');
  const buttons=el('div','sales-builder-actions'),copyButton=btn('Copy',()=>void copy(textFor(page,key),copyButton)),saveButton=btn('Save section',()=>void save(key),'primary');
  const discard=btn('Discard edits',()=>{drafts.delete(key);input.value=textFor(page,key);sync();});
  const error=el('div','sales-builder-error');error.setAttribute('aria-live','polite');
  input.addEventListener('input',()=>{if(input.value===textFor(page,key))drafts.delete(key);else drafts.set(key,input.value);sync();});
  buttons.append(copyButton,discard,saveButton);body.append(input,buttons);
  top.append(label,status,toggle,writeButton);row.append(top,body,error);list.append(row);
  entries.set(key,{status,write:writeButton,toggle,body,input,copy:copyButton,save:saveButton,discard,error});
 }
 root.append(Card({children:[CardHeader({title:'Sales page builder',right:copyAll}),hint,saveHint,list]}));
 return {root,sync,isBusy,isDirty,dispose:()=>{disposed=true;drafts.clear();}};
}
