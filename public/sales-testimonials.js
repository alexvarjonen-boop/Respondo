import {Card,PageHeader,Pill,EmptyState,LoadingSpinner} from './sales-ui.js';
import {TESTIMONIAL_SOURCES,labelOf,todayISO,exportCsv} from './sales-logic.js';

export const TESTIMONIAL_EXPORT_FIELDS=Object.freeze(['client_name','quote','result','source','created_date']);
export function sortTestimonials(rows){
 return [...rows].sort((a,b)=>Number(!!b.favorite)-Number(!!a.favorite)||String(b.created_at??'').localeCompare(String(a.created_at??''))||String(a.id).localeCompare(String(b.id)));
}
export function displayQuote(value){
 const quote=typeof value==='string'?value.trim():'';
 if(!quote)return '';
 if(/^["“”«»„]/u.test(quote)&&/["“”«»]$/u.test(quote))return '“'+quote.slice(1,-1)+'”';
 return '“'+quote+'”';
}
export function testimonialBlock(row){
 return [displayQuote(row.quote),'— '+row.client_name,row.result?.trim()?row.result:null].filter(Boolean).join('\n');
}
export function testimonialExportRows(rows){
 return rows.map(row=>{
  const date=row.created_at?new Date(row.created_at):null;
  return {...row,created_date:date&&Number.isFinite(date.getTime())?todayISO(date):''};
 });
}
export async function fetchTestimonialRecords(api,path,key){
 const all=[];
 for(let offset=0;offset<=100000;offset+=200){
  const r=await api(path+'?limit=200&offset='+offset);
  if(!Array.isArray(r[key]))throw Error('Invalid '+key+' response.');
  all.push(...r[key]);
  if(r[key].length<200)return [...new Map(all.map(x=>[x.id,x])).values()];
 }
 throw Error('Too many '+key+' to load completely.');
}
export function testimonialInput({client_name,quote,result,source,project_id,favorite}){
 return {client_name:client_name.trim(),quote,result:result.trim()||null,source:source||null,project_id:project_id||null,favorite:!!favorite};
}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(text,handler,cls='sales-agency-quiet')=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',handler);return b;};
function field(label,input){const wrap=el('label','sales-lead-field');wrap.append(el('span','',label),input);return wrap;}
function option(value,label){const o=el('option','',label);o.value=value;return o;}
export function createTestimonialsPage({container,header,api,getMe,notice,onChanged=()=>{}}){
 let owner=null,epoch=0,request=0,visible=false,loading=false,loaded=false,creating=false,records=[],ui=null,dialog=null;
 const pending=new Set();
 const current=t=>epoch===t&&owner!==null&&getMe()?.id===owner;
 const isBusy=()=>creating||pending.size>0;
 function reset(){
  epoch++;request++;owner=null;visible=false;loading=false;loaded=false;creating=false;pending.clear();records=[];
  if(dialog?.open)dialog.close();dialog=null;ui=null;container.replaceChildren();container.hidden=true;
 }
 function hide(){if(dialog?.open&&!creating)dialog.close();visible=false;request++;loading=false;container.hidden=true;}
 function error(message){if(ui){ui.error.textContent=message;ui.error.hidden=!message;}if(message)notice(message,true);}
 function sync(){if(ui){ui.add.disabled=loading||isBusy();ui.export.disabled=!loaded||loading||isBusy()||!records.length;}}
 async function mutate(row,remove=false){
  if(loading||isBusy()||!getMe())return;
  if(remove&&!confirm('Delete this testimonial?'))return;
  const token=epoch;pending.add(row.id);error('');draw();
  try{
   if(remove){
    await api('/testimonials/'+encodeURIComponent(row.id),'DELETE',{});
    if(!current(token))return;records=records.filter(r=>r.id!==row.id);onChanged({kind:'delete',id:row.id});
   }else{
    const updated=await api('/testimonials/'+encodeURIComponent(row.id),'PATCH',{favorite:!row.favorite});
    if(!current(token))return;if(updated?.id!==row.id)throw Error('Invalid testimonial response.');
    records=records.map(r=>r.id===row.id?updated:r);onChanged({kind:'update',record:updated});
   }
   notice(remove?'Testimonial deleted.':'Favourite updated.');
  }catch(e){if(current(token))error(e.message);}
  finally{if(current(token)){pending.delete(row.id);draw();}}
 }
 function renderCard(row){
  const body=el('div','sales-testimonial-card');
  if(row.quote?.trim())body.append(el('blockquote','sales-testimonial-quote',displayQuote(row.quote)));
  else body.append(el('p','sales-create-muted','No quote recorded.'));
  body.append(el('p','sales-testimonial-client',row.client_name));
  const pills=el('div','sales-testimonial-pills');
  if(row.result?.trim())pills.append(Pill({label:row.result,tone:'accent'}));
  if(row.source)pills.append(Pill({label:labelOf(TESTIMONIAL_SOURCES,row.source)}));
  if(pills.childNodes.length)body.append(pills);
  const actions=el('div','sales-testimonial-actions');
  const copy=btn('Copy',async()=>{
   try{await navigator.clipboard.writeText(testimonialBlock(row));if(copy.isConnected){copy.textContent='Copied';setTimeout(()=>{if(copy.isConnected)copy.textContent='Copy';},1800);}}
   catch{notice('Clipboard unavailable. Select and copy the quote manually.',true);}
  });
  const favorite=btn(row.favorite?'Favourited':'Favourite',()=>void mutate(row),'sales-agency-quiet sales-testimonial-favorite');
  favorite.setAttribute('aria-pressed',String(!!row.favorite));favorite.setAttribute('aria-label',(row.favorite?'Remove favourite: ':'Mark favourite: ')+row.client_name);
  const remove=btn('Delete',()=>void mutate(row,true),'sales-agency-quiet sales-agency-danger');
  remove.setAttribute('aria-label','Delete testimonial from '+row.client_name);
  favorite.disabled=remove.disabled=loading||isBusy();actions.append(copy,favorite,remove);body.append(actions);return Card({children:body});
 }
 function draw(){
  if(!ui)return;sync();ui.list.replaceChildren();
  if(loading&&!loaded){ui.list.append(LoadingSpinner({label:'Loading testimonials'}));return;}
  if(!loaded)return;
  if(!records.length){ui.list.append(EmptyState({title:'No proof yet',hint:'Ask at handover, while they are still happy. A recorded before-and-after number beats a paragraph of praise.'}));return;}
  for(const row of sortTestimonials(records))ui.list.append(renderCard(row));
 }
 async function refresh(){
  if(!visible||!ui||isBusy())return;
  const token=epoch,seq=++request;loading=true;error('');draw();
  try{const rows=await fetchTestimonialRecords(api,'/testimonials','testimonials');if(!current(token)||seq!==request||!visible)return;records=rows;loaded=true;}
  catch(e){if(current(token)&&seq===request&&visible){loaded=false;error(e.message);}}
  finally{if(current(token)&&seq===request&&visible){loading=false;draw();if(!loaded)ui.list.append(EmptyState({title:'Could not load testimonials',hint:'Try loading the proof library again.',button:btn('Retry',()=>void refresh())}));}}
 }
 function openAdd(){
  if(!visible||loading||isBusy()||dialog?.open||!getMe())return;
  const token=epoch;
  if(!dialog){dialog=el('dialog','sales-add-lead-dialog sales-testimonial-dialog');container.append(dialog);dialog.addEventListener('cancel',e=>{if(creating)e.preventDefault();});}
  const title=el('h2','','Add testimonial');title.id='salesTestimonialTitle';dialog.setAttribute('aria-labelledby',title.id);
  const form=el('form','sales-add-lead-form'),name=el('input'),quote=el('textarea'),result=el('input'),source=el('select'),project=el('select'),favorite=el('input');
  name.required=true;name.maxLength=300;quote.rows=5;quote.required=true;quote.maxLength=100000;
  result.placeholder='50k to 130k a month';result.maxLength=10000;
  source.append(option('','Not set'));for(const s of TESTIMONIAL_SOURCES)source.append(option(s.id,s.label));
  project.append(option('','No linked project'));project.disabled=true;
  const projectHint=el('p','sales-create-muted','Loading projects…');projectHint.setAttribute('role','status');
  favorite.type='checkbox';const check=el('label','sales-lead-field sales-lead-check');check.append(favorite,el('span','','Favourite'));
  const consent=el('p','sales-create-muted','Record the client’s actual words and verified result. Confirm permission before using identifiable testimonials publicly.');
  const err=el('p','sales-pipeline-error');err.hidden=true;err.setAttribute('role','alert');
  const save=el('button','primary','Save');save.type='submit';const cancel=btn('Cancel',()=>{if(!creating)dialog.close();});
  const actions=el('div','sales-add-lead-actions');actions.append(cancel,save);
  form.append(field('Client name',name),field('Quote',quote),field('Result',result),field('Source',source),field('Project (optional)',project),projectHint,check,consent,err,actions);
  let projectReady=false;
  const stillOpen=()=>current(token)&&dialog?.open&&form.isConnected;
  function syncForm(){
   save.disabled=creating||!name.value.trim()||!quote.value.trim();save.textContent=creating?'Saving…':'Save';cancel.disabled=creating;
   for(const input of [name,quote,result,source,favorite])input.disabled=creating;
   project.disabled=creating||!projectReady;dialog.setAttribute('aria-busy',String(creating));
  }
  name.addEventListener('input',syncForm);quote.addEventListener('input',syncForm);
  form.addEventListener('submit',async e=>{
   e.preventDefault();if(!stillOpen()||creating||!name.value.trim()||!quote.value.trim()||!form.reportValidity())return;
   const payload=testimonialInput({client_name:name.value,quote:quote.value,result:result.value,source:source.value,project_id:project.value,favorite:favorite.checked});
   creating=true;err.hidden=true;syncForm();draw();
   try{
    const row=await api('/testimonials','POST',payload);
    if(!current(token))return;if(!row?.id)throw Error('Invalid saved testimonial.');
    records=[row,...records.filter(r=>r.id!==row.id)];dialog.close();notice('Testimonial added.');onChanged({kind:'create',record:row});
   }catch(e){if(stillOpen()){err.textContent=e.message;err.hidden=false;}}
   finally{if(current(token)){creating=false;syncForm();draw();}}
  });
  dialog.replaceChildren(title,form);syncForm();dialog.showModal();name.focus();
  void (async()=>{
   try{
    const rows=await fetchTestimonialRecords(api,'/projects','projects');
    if(!stillOpen())return;
    rows.sort((a,b)=>String(a.client_name).localeCompare(String(b.client_name),'fi')||String(a.id).localeCompare(String(b.id)));
    for(const row of rows)project.append(option(row.id,row.client_name+(row.project_phase?' · '+row.project_phase.replaceAll('_',' '):'')));
    projectReady=true;projectHint.textContent=rows.length?'':'No projects yet.';projectHint.hidden=rows.length>0;
   }catch{if(stillOpen())projectHint.textContent='Projects could not be loaded. You can save without a project.';}
   finally{if(stillOpen())syncForm();}
  })();
 }
 function build(){
  const add=btn('Add testimonial',openAdd,'primary'),exportButton=btn('Export',()=>{if(loaded&&!loading&&!isBusy()&&records.length)exportCsv('respondo-testimonials.csv',testimonialExportRows(sortTestimonials(records)),TESTIMONIAL_EXPORT_FIELDS);});
  const list=el('div','sales-testimonial-list'),err=el('p','sales-pipeline-error');err.hidden=true;err.setAttribute('role','alert');
  container.replaceChildren(err,list);ui={add,export:exportButton,list,error:err};
 }
 function show(){
  const user=getMe();if(!user)return;
  if(owner!==user.id){reset();owner=user.id;}
  visible=true;container.hidden=false;if(!ui)build();
  header.replaceChildren(PageHeader({title:'Testimonials',subtitle:'Proof you can drop into a proposal, a DM, or a sales page.',buttons:[ui.export,ui.add]}));
  if(isBusy())draw();else void refresh();
 }
 return {show,hide,reset,refresh,isBusy};
}
