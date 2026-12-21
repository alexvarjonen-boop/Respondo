import {Card,PageHeader,Pill,EmptyState,LoadingSpinner,AiNotice} from './sales-ui.js';
import {OBJECTION_SOURCES,labelOf,exportCsv} from './sales-logic.js';
export const OBJECTION_EXPORT_FIELDS=Object.freeze(['objection','source','answer']);
export async function fetchObjections(api){
 const all=[];
 for(let offset=0;offset<=100000;offset+=200){
  const r=await api('/objections?limit=200&offset='+offset);
  if(!Array.isArray(r.objections))throw Error('Invalid objections response.');
  all.push(...r.objections);
  if(r.objections.length<200)return [...new Map(all.map(x=>[x.id,x])).values()].sort((a,b)=>String(b.created_at??'').localeCompare(String(a.created_at??''))||String(a.id).localeCompare(String(b.id)));
 }
 throw Error('Too many objections to load. Export unavailable.');
}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(text,handler,cls='sales-agency-quiet')=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',handler);return b;};
function field(label,input){const wrap=el('label','sales-lead-field');wrap.append(el('span','',label),input);return wrap;}
export function createObjectionsPage({container,header,api,getMe,notice}){
 let owner=null,epoch=0,request=0,visible=false,loading=false,loaded=false,adding=false,records=[],ui=null;
 const drafts=new Map(),pending=new Map(),errors=new Map();
 const current=t=>epoch===t&&owner!==null&&getMe()?.id===owner;
 const isBusy=()=>adding||pending.size>0;
 const isDirty=()=>drafts.size>0;
 function reset(){epoch++;request++;owner=null;visible=false;loading=false;loaded=false;adding=false;records=[];drafts.clear();pending.clear();errors.clear();ui=null;container.replaceChildren();container.hidden=true;}
 function hide(){visible=false;request++;loading=false;container.hidden=true;}
 function sync(){
  if(!ui)return;ui.add.disabled=adding||loading||!ui.objection.value.trim();ui.add.textContent=adding?'Adding…':'Add';
  ui.objection.disabled=adding;ui.source.disabled=adding;ui.export.disabled=!loaded||loading||!records.length||isBusy()||isDirty();
 }
 async function add(){
  if(!ui||adding||loading||!getMe()||!ui.objection.value.trim())return;
  const token=epoch,payload={objection:ui.objection.value.trim(),source:ui.source.value||null};
  adding=true;ui.formError.replaceChildren();sync();
  try{
   const row=await api('/objections','POST',payload);
   if(!current(token))return;if(!row?.id)throw Error('Invalid objection response.');
   records=[row,...records.filter(r=>r.id!==row.id)];ui.objection.value='';ui.source.value='';notice('Objection added.');
  }catch(e){if(current(token))ui.formError.replaceChildren(AiNotice({error:e,lang:'en'}));}
  finally{if(current(token)){adding=false;draw();if(!loaded)void refresh();}}
 }
 async function persist(row,content){
  const result=await api('/objections/'+encodeURIComponent(row.id)+'/answer','PATCH',{content,expected_content:row.answer??''});
  if(result?.id!==row.id)throw Error('Invalid saved answer.');
  return result;
 }
 async function mutate(row,kind){
  if(pending.has(row.id)||loading||!getMe())return;
  if(kind==='write'&&drafts.has(row.id))return;
  if(kind==='write'&&row.answer?.trim()&&!confirm('Replace the saved answer?'))return;
  if(kind==='save'&&!drafts.has(row.id))return;
  const token=epoch;let generated;
  pending.set(row.id,kind);errors.delete(row.id);draw();
  try{
   if(kind==='write'){
    const r=await api('/objection-content','POST',{objection_id:row.id});
    if(!current(token))return;
    if(typeof r?.content!=='string'||!r.content.trim())throw Error('Invalid writing response.');
    generated=r.content;
   }
   const result=await persist(row,kind==='write'?generated:drafts.get(row.id));
   if(!current(token))return;
   records=records.map(r=>r.id===result.id?result:r);drafts.delete(row.id);notice('Answer saved.');
  }catch(e){if(current(token)){if(generated!==undefined)drafts.set(row.id,generated);errors.set(row.id,e);}}
  finally{if(current(token)){pending.delete(row.id);draw();}}
 }
 function renderCard(row){
  const body=el('div','sales-objection-card'),top=el('div','sales-objection-head');
  top.append(el('h3','',row.objection),Pill({label:row.source?labelOf(OBJECTION_SOURCES,row.source):'Not set'}));body.append(top);
  const written=!!row.answer?.trim(),working=pending.has(row.id);
  if(!written&&!drafts.has(row.id))body.append(el('p','sales-create-muted','No answer written yet.'));
  const actions=el('div','sales-objection-actions'),write=btn(written?'Rewrite':'Write my answer',()=>void mutate(row,'write'),'primary sales-builder-write');
  if(pending.get(row.id)==='write')write.replaceChildren(el('span','sales-find-spinner'),document.createTextNode('Writing'));
  write.disabled=working||loading||drafts.has(row.id);actions.append(write);
  if(written||drafts.has(row.id)){
   const answer=el('textarea','sales-objection-answer');answer.rows=4;answer.maxLength=100000;answer.value=drafts.get(row.id)??row.answer??'';answer.setAttribute('aria-label','Answer');answer.disabled=working;
   body.append(field('Answer',answer));
   const copy=btn('Copy',async()=>{try{await navigator.clipboard.writeText(answer.value);if(copy.isConnected){copy.textContent='Copied';setTimeout(()=>{if(copy.isConnected)copy.textContent='Copy';},1800);}}catch{notice('Clipboard unavailable. Select and copy the answer manually.',true);}});
   const save=btn(pending.get(row.id)==='save'?'Saving…':'Save answer',()=>void mutate(row,'save'),'sales-agency-quiet');
   const discard=btn('Discard edits',()=>{drafts.delete(row.id);errors.delete(row.id);draw();});
   function syncRow(){const dirty=drafts.has(row.id);save.disabled=working||loading||!dirty;discard.disabled=working||!dirty;write.disabled=working||loading||dirty;sync();}
   answer.addEventListener('input',()=>{if(answer.value===(row.answer??''))drafts.delete(row.id);else drafts.set(row.id,answer.value);syncRow();});
   actions.append(copy,discard,save);syncRow();
  }
  body.append(actions);
  if(errors.has(row.id))body.append(AiNotice({error:errors.get(row.id),lang:'en'}));
  return Card({children:body});
 }
 function draw(){
  if(!ui)return;sync();ui.list.replaceChildren();
  if(loading&&!loaded){ui.list.append(LoadingSpinner({label:'Loading objections'}));return;}
  if(!loaded&&!records.length)return;
  if(!records.length){ui.list.append(EmptyState({title:'No objections yet',hint:'Add the reasons prospects give you, then write an answer for next time.'}));return;}
  for(const row of records)ui.list.append(renderCard(row));
 }
 async function refresh(){
  if(!visible||!ui||isBusy()||isDirty())return;
  const token=epoch,seq=++request;loading=true;ui.loadError.replaceChildren();draw();
  try{const rows=await fetchObjections(api);if(!current(token)||seq!==request||!visible)return;records=rows;loaded=true;}
  catch(e){if(current(token)&&seq===request&&visible){loaded=false;ui.loadError.replaceChildren(AiNotice({error:e,lang:'en'}),btn('Retry',()=>void refresh()));}}
  finally{if(current(token)&&seq===request&&visible){loading=false;draw();}}
 }
 function build(){
  const objection=el('input');objection.required=true;objection.maxLength=10000;objection.placeholder='What did the prospect say?';
  const source=el('select'),none=el('option','','Not set');none.value='';source.append(none);
  for(const entry of OBJECTION_SOURCES){const o=el('option','',entry.label);o.value=entry.id;source.append(o);}
  const form=el('form','sales-objection-form'),addButton=el('button','primary','Add');addButton.type='submit';addButton.disabled=true;
  const formError=el('div','sales-objection-error');form.append(field('Objection',objection),field('Source',source),addButton,formError);
  const list=el('div','sales-outreach-list'),loadError=el('div','sales-objection-error');
  const exportButton=btn('Export',()=>{if(loaded&&!loading&&!isBusy()&&!isDirty()&&records.length)exportCsv('respondo-objections.csv',records,OBJECTION_EXPORT_FIELDS);});
  container.replaceChildren(Card({children:form}),loadError,list);ui={objection,source,add:addButton,formError,list,loadError,export:exportButton};
  objection.addEventListener('input',sync);form.addEventListener('submit',e=>{e.preventDefault();void add();});
 }
 function show(){
  const user=getMe();if(!user)return;
  if(owner!==user.id){reset();owner=user.id;}
  visible=true;container.hidden=false;if(!ui)build();
  header.replaceChildren(PageHeader({title:'Objections',subtitle:'Every reason a prospect gives you for not buying, with your answer ready for next time.',buttons:ui.export}));
  if(isBusy()||isDirty())draw();else void refresh();
 }
 return {show,hide,reset,refresh,isBusy:()=>isBusy()||isDirty()};
}
