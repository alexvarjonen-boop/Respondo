import {Card,PageHeader,Pill,EmptyState,LoadingSpinner} from './sales-ui.js';
import {OUTREACH_FORMATS,OUTREACH_STATUSES,labelOf,todayISO,exportCsv} from './sales-logic.js';
export const OUTREACH_EXPORT_FIELDS=Object.freeze(['title','format','status','lead_company','story_used','content','created_date']);
export const filterOutreach=(rows,status)=>rows.filter(r=>status==='all'||r.status===status);
export function exportOutreachRows(rows){
 return rows.map(row=>{
  const date=row.created_at?new Date(row.created_at):null;
  return {...row,created_date:date&&Number.isFinite(date.getTime())?todayISO(date):''};
 });
}
export async function fetchOutreach(api){
 const all=[];
 for(let offset=0;offset<=100000;offset+=200){
  const response=await api('/outreach?limit=200&offset='+offset);
  if(!Array.isArray(response.messages))throw Error('Invalid outreach response.');
  all.push(...response.messages);
  if(response.messages.length<200)return [...new Map(all.map(r=>[r.id,r])).values()].sort((a,b)=>String(b.created_at??'').localeCompare(String(a.created_at??''))||String(a.id).localeCompare(String(b.id)));
 }
 throw Error('Too many messages to load. Export unavailable.');
}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(text,handler,cls='')=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',handler);return b;};
function trashIcon(){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
 p.setAttribute('d','M3 6h18M8 6V3h8v3M5 6l1 15h12l1-15M10 10v7m4-7v7');svg.append(p);return svg;
}
export function createOutreachLibrary({container,header,api,getMe,notice,onChanged=()=>{}}){
 let owner=null,epoch=0,request=0,visible=false,loading=false,loaded=false,rows=[],filter='all',expanded=new Set(),pending=new Set(),ui=null;
 const current=t=>epoch===t&&owner!==null&&getMe()?.id===owner;
 function reset(){
  epoch++;request++;owner=null;visible=false;loading=false;loaded=false;rows=[];filter='all';expanded.clear();pending.clear();ui=null;container.replaceChildren();container.hidden=true;
 }
 function hide(){visible=false;container.hidden=true;request++;loading=false;}
 function error(message){if(ui){ui.error.textContent=message;ui.error.hidden=!message;}if(message)notice(message,true);}
 function sync(){
  if(!ui)return;
  ui.export.disabled=!loaded||loading||!rows.length||pending.size>0;
  for(const [id,b] of ui.filters)b.setAttribute('aria-pressed',String(filter===id));
 }
 async function mutate(record,status,remove=false){
  if(pending.has(record.id)||loading||!getMe())return;
  if(!remove&&record.status===status)return;
  if(remove&&!confirm('Delete this outreach message?'))return;
  const token=epoch;pending.add(record.id);error('');draw();
  try{
   if(remove){await api('/outreach/'+encodeURIComponent(record.id),'DELETE',{});if(!current(token))return;rows=rows.filter(r=>r.id!==record.id);expanded.delete(record.id);}
   else{
    const updated=await api('/outreach/'+encodeURIComponent(record.id),'PATCH',{status});
    if(!current(token))return;if(updated?.id!==record.id)throw Error('Invalid outreach response.');
    rows=rows.map(r=>r.id===updated.id?updated:r);
    if(status==='replied'&&record.status!=='replied'&&updated.lead_id)onChanged({kind:'reply',id:updated.lead_id});
   }
   notice(remove?'Message deleted.':'Status updated.');
  }catch(e){if(current(token))error(e.message);}
  finally{if(current(token)){pending.delete(record.id);draw();}}
 }
 function renderCard(record){
  const body=el('div','sales-outreach-card-body'),head=el('div','sales-outreach-card-head'),title=el('h3','',record.title);
  const pills=el('div','sales-outreach-pills');
  pills.append(Pill({label:labelOf(OUTREACH_FORMATS,record.format)}),Pill({label:labelOf(OUTREACH_STATUSES,record.status),tone:record.status==='replied'?'good':'neutral'}));
  head.append(title,pills);body.append(head);
  if(record.lead_company)body.append(el('p','sales-create-muted',record.lead_company));
  const content=el('div','sales-outreach-content',record.content??'');
  const isExpanded=expanded.has(record.id);
  content.classList.toggle('is-expanded',isExpanded);
  const toggle=btn(isExpanded?'Show less':'Show more',()=>{
   if(expanded.has(record.id))expanded.delete(record.id);else expanded.add(record.id);
   content.classList.toggle('is-expanded',expanded.has(record.id));toggle.textContent=expanded.has(record.id)?'Show less':'Show more';
   toggle.setAttribute('aria-expanded',String(expanded.has(record.id)));
  },'sales-outreach-toggle');
  toggle.setAttribute('aria-expanded',String(isExpanded));
  // Keep the toggle available when the text can wrap on narrow screens.
  toggle.hidden=!(record.content??'').trim();
  body.append(content,toggle);
  const actions=el('div','sales-outreach-actions'),copy=btn('Copy',async()=>{
   try{await navigator.clipboard.writeText(record.content??'');if(copy.isConnected){copy.textContent='Copied';setTimeout(()=>{if(copy.isConnected)copy.textContent='Copy';},2000);}}
   catch{notice('Clipboard unavailable. Select and copy the message manually.',true);}
  },'sales-agency-quiet');
  const select=el('select','sales-outreach-status');
  select.setAttribute('aria-label','Status for '+record.title);
  for(const s of OUTREACH_STATUSES){const o=el('option','',s.label);o.value=s.id;select.append(o);}
  select.value=record.status;select.disabled=pending.has(record.id)||loading;
  select.addEventListener('change',()=>void mutate(record,select.value));
  const remove=btn('Delete',()=>void mutate(record,null,true),'sales-agency-quiet sales-agency-danger sales-lead-delete');remove.prepend(trashIcon());remove.disabled=select.disabled;remove.setAttribute('aria-label','Delete '+record.title);
  actions.append(copy,select,remove);body.append(actions);
  return Card({children:body});
 }
 function draw(){
  if(!ui)return;sync();ui.list.replaceChildren();
  if(loading&&!loaded){ui.list.append(LoadingSpinner({label:'Loading outreach'}));return;}
  if(!loaded)return;
  if(!rows.length){ui.list.append(EmptyState({title:'Nothing here yet',hint:'Write a message in Create and save it. Marking one as replied bumps the reply count on that lead.'}));return;}
  const filtered=filterOutreach(rows,filter);
  if(!filtered.length){ui.list.append(EmptyState({title:'No '+filter+' messages',hint:'Choose another status to see more messages.'}));return;}
  for(const row of filtered)ui.list.append(renderCard(row));
 }
 async function refresh(){
  if(!visible||!ui||pending.size)return;
  const token=epoch,seq=++request;loading=true;error('');draw();
  try{const data=await fetchOutreach(api);if(!current(token)||seq!==request||!visible)return;rows=data;loaded=true;}
  catch(e){if(current(token)&&seq===request&&visible){loaded=false;error(e.message);}}
  finally{if(current(token)&&seq===request&&visible){loading=false;draw();if(!loaded)ui.list.append(EmptyState({title:'Could not load outreach',hint:'Try loading your messages again.',button:btn('Retry',()=>void refresh())}));}}
 }
 function build(){
  const filters=el('div','sales-outreach-filters'),map=new Map();
  for(const s of [{id:'all',label:'All'},...OUTREACH_STATUSES]){
   const b=btn(s.label,()=>{filter=s.id;draw();},'sales-agency-quiet sales-outreach-filter');map.set(s.id,b);filters.append(b);
  }
  const exportButton=btn('Export',()=>{if(loaded&&!loading&&!pending.size&&rows.length)exportCsv('respondo-outreach.csv',exportOutreachRows(rows),OUTREACH_EXPORT_FIELDS);},'sales-agency-quiet');
  const list=el('div','sales-outreach-list'),err=el('p','sales-pipeline-error');err.hidden=true;err.setAttribute('role','alert');
  container.replaceChildren(filters,err,list);ui={filters:map,export:exportButton,list,error:err};
 }
 function show(){
  const user=getMe();if(!user)return;
  if(owner!==user.id){reset();owner=user.id;}
  visible=true;container.hidden=false;if(!ui)build();
  header.replaceChildren(PageHeader({title:'Outreach library',subtitle:'Every message you have written, with where it got to.',buttons:ui.export}));
  if(pending.size)draw();else void refresh();
 }
 return {show,hide,reset,refresh,isBusy:()=>pending.size>0};
}
