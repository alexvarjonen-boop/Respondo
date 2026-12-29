import {Card,CardHeader,PageHeader,AiNotice} from './sales-ui.js';
import {OUTREACH_FORMATS,isClosed,labelOf} from './sales-logic.js';
import {salesHref} from './sales-routes.js';

export function openLeads(records){
 return [...new Map(records.filter(r=>r?.id&&!isClosed(r.pipeline_stage)).map(r=>[r.id,r])).values()]
  .sort((a,b)=>a.company.localeCompare(b.company,'fi')||a.id.localeCompare(b.id));
}
export const leadOptionLabel=lead=>[lead.company,lead.niche].filter(Boolean).join(' · ');
export function outreachDraftInput(result){
 return {title:labelOf(OUTREACH_FORMATS,result.format)+' — '+result.lead.company,content:result.content,format:result.format,status:'draft',lead_id:result.lead.id,lead_company:result.lead.company,story_used:result.story_used||''};
}
export async function fetchOpenLeads(api){
 const all=[];
 for(let offset=0;offset<=100000;offset+=200){
  const response=await api('/leads?limit=200&offset='+offset);
  if(!Array.isArray(response.leads))throw Error('Invalid leads response.');
  all.push(...response.leads);
  if(response.leads.length<200)return openLeads(all);
 }
 throw Error('Too many leads to load. Narrow the lead list first.');
}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(text,handler,cls='')=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',handler);return b;};
function field(label,input){const wrap=el('label','sales-lead-field');wrap.append(el('span','',label),input);return wrap;}
export function createWritingPage({container,header,api,getMe,notice,onSaved=()=>{}}){
 let owner=null,epoch=0,loadSeq=0,visible=false,loading=false,writing=false,saving=false,leads=[],result=null,ui=null,toastTimer=null,copyTimer=null;
 const current=t=>epoch===t&&owner!==null&&getMe()?.id===owner;
 function reset(){
  epoch++;loadSeq++;owner=null;visible=false;loading=false;writing=false;saving=false;leads=[];result=null;ui=null;
  clearTimeout(toastTimer);clearTimeout(copyTimer);container.replaceChildren();container.hidden=true;
 }
 function hide(){visible=false;container.hidden=true;}
 function showError(error){if(ui)ui.error.replaceChildren(AiNotice({error,lang:'en'}));}
 function clearError(){ui?.error.replaceChildren();}
 function selectedLead(){return leads.find(l=>l.id===ui?.lead.value);}
 function sync(){
  if(!ui)return;
  const disabled=loading||writing||saving;
  ui.lead.disabled=disabled||!leads.length;ui.format.disabled=disabled;ui.angle.disabled=disabled;
  ui.write.disabled=disabled||!selectedLead();
  ui.write.replaceChildren(...(writing?[el('span','sales-find-spinner'),document.createTextNode('Writing')]:[document.createTextNode('Write it')]));
  if(ui.save){ui.save.disabled=writing||saving||!!result?.saved;ui.save.textContent=result?.saved?'Saved':saving?'Saving…':'Save';}
  if(ui.copy)ui.copy.disabled=writing;
  const lead=selectedLead();
  ui.weakness.hidden=!lead?.current_site_weaknesses?.trim();
  ui.weakness.replaceChildren(el('span','sales-create-known','What we know: '),document.createTextNode(lead?.current_site_weaknesses||''));
  ui.empty.hidden=loading||leads.length>0;
  ui.loading.hidden=!loading;
 }
 function toast(){
  if(!ui)return;ui.toast.textContent='Saved to your outreach library';ui.toast.hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>{if(ui)ui.toast.hidden=true;},5000);
 }
 function drawResult(){
  clearTimeout(copyTimer);ui.output.replaceChildren();ui.copy=null;ui.save=null;
  if(!result)return;
  if(result.story_used)ui.output.append(el('p','sales-create-muted','Story used: '+result.story_used));
  const text=el('div','sales-create-message',result.content);
  const copy=btn('Copy',async()=>{
   const snapshot=result,token=epoch;
   try{
    await navigator.clipboard.writeText(snapshot.content);
    if(!current(token)||result!==snapshot||ui.copy!==copy)return;
    copy.textContent='Copied';clearTimeout(copyTimer);copyTimer=setTimeout(()=>{if(ui?.copy===copy)copy.textContent='Copy';},2000);
   }catch{if(current(token)&&result===snapshot){notice('Clipboard unavailable. Select and copy the message manually.',true);}}
  },'sales-agency-quiet');
  const save=btn('Save',()=>void saveDraft(),'primary');ui.copy=copy;ui.save=save;
  const actions=el('div','sales-create-actions');actions.append(copy,save);
  const body=el('div','sales-create-result');body.append(text,actions);
  ui.output.append(Card({children:[CardHeader({title:labelOf(OUTREACH_FORMATS,result.format)+' — '+result.lead.company}),body]}));
 }
 async function refresh(){
  if(!visible||!ui)return;
  const token=epoch,seq=++loadSeq,previous=ui.lead.value;loading=true;sync();
  try{
   const records=await fetchOpenLeads(api);if(!current(token)||seq!==loadSeq)return;
   leads=records;
   const blank=el('option','','Choose a lead');blank.value='';ui.lead.replaceChildren(blank);
   for(const lead of leads){const o=el('option','',leadOptionLabel(lead));o.value=lead.id;ui.lead.append(o);}
   ui.lead.value=leads.some(l=>l.id===previous)?previous:'';
  }catch(e){if(current(token)&&seq===loadSeq){showError(e);}}
  finally{if(current(token)&&seq===loadSeq){loading=false;sync();}}
 }
 async function write(){
  if(!ui||loading||writing||saving)return;
  const lead=selectedLead();if(!lead)return;
  const token=epoch,format=ui.format.value,angle=ui.angle.value.trim().slice(0,500);
  // Keep the previous result on a failed rewrite; successful output is bound to
  // the exact selected lead/format at request time, not the current controls.
  writing=true;clearError();sync();
  try{
   const data=await api('/write-outreach','POST',{lead_id:lead.id,format,angle});
   if(!current(token))return;
   if(typeof data?.content!=='string'||!data.content.trim()||typeof data.story_used!=='string')throw Error('Invalid writing response.');
   result={lead:{id:lead.id,company:lead.company},format,content:data.content,story_used:data.story_used,saved:false};
   drawResult();
  }catch(e){if(current(token))showError(e);}
  finally{if(current(token)){writing=false;sync();}}
 }
 async function saveDraft(){
  if(!ui||!result||result.saved||writing||saving)return;
  const token=epoch,snapshot=result;saving=true;clearError();sync();
  try{
   const record=await api('/outreach','POST',outreachDraftInput(snapshot));
   if(!current(token))return;
   if(!record?.id)throw Error('Invalid saved draft response.');
   snapshot.saved=true;toast();onSaved(record);
  }catch(e){if(current(token))showError(e);}
  finally{if(current(token)){saving=false;sync();}}
 }
 function build(){
  const lead=el('select'),format=el('select'),angle=el('textarea');
  const emptyOption=el('option','','Choose a lead');emptyOption.value='';lead.append(emptyOption);
  for(const entry of OUTREACH_FORMATS){const option=el('option','',entry.label);option.value=entry.id;format.append(option);}
  format.value='cold_dm';angle.rows=2;angle.maxLength=500;angle.placeholder='Focus on repetitive questions or quote intake. Mention an existing assistant demo if available.';
  const grid=el('div','sales-create-grid');grid.append(field('Lead',lead),field('Format',format));
  const empty=el('p','sales-create-muted','No open leads. Start with '),find=el('a','','Find leads');find.href=salesHref('/find-leads');empty.append(find,document.createTextNode('.'));
  const loadingLine=el('p','sales-create-muted','Loading leads…');loadingLine.setAttribute('role','status');
  const weakness=el('div','sales-create-weakness');weakness.hidden=true;
  const form=el('form','sales-create-controls'),writeButton=el('button','primary sales-find-search sales-create-write','Write it');writeButton.type='submit';writeButton.disabled=true;
  form.append(grid,loadingLine,empty,weakness,field('Angle, optional',angle),writeButton);
  form.addEventListener('submit',e=>{e.preventDefault();void write();});
  lead.addEventListener('change',sync);
  const error=el('div'),output=el('div','sales-create-output'),toastEl=el('div','sales-find-toast');toastEl.hidden=true;toastEl.setAttribute('role','status');toastEl.setAttribute('aria-live','polite');
  container.replaceChildren(Card({children:form}),error,output,toastEl);
  ui={lead,format,angle,write:writeButton,empty,loading:loadingLine,weakness,error,output,toast:toastEl,copy:null,save:null};
 }
 function show(){
  const me=getMe();if(!me)return;
  if(owner!==me.id){reset();owner=me.id;}
  visible=true;container.hidden=false;
  if(!ui)build();
  header.replaceChildren(PageHeader({title:'Create',subtitle:'Pick a lead and a format. The message comes out in your voice, built on what we know about their site.'}));
  void refresh();
 }
 return {show,hide,reset,refresh,isSaving:()=>saving};
}
