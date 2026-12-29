import {Card,CardHeader,PageHeader,EmptyState,AiNotice,Pill} from './sales-ui.js';
import {labelOf,PIPELINE_STAGES} from './sales-logic.js';

const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(text,handler,cls='')=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',handler);return b;};
function control(label,placeholder,{number=false}={}){
 const wrap=el('label','sales-find-field');wrap.append(el('span','',label));
 const input=el('input');input.type=number?'number':'text';
 if(number){input.min='1';input.max='15';input.step='1';input.value='10';input.inputMode='numeric';}
 else{input.placeholder=placeholder;input.maxLength=80;input.required=true;}
 wrap.append(input);return {wrap,input};
}
function searchNotice(error){
 const panel=el('div','sales-ai-notice');
 panel.setAttribute('role','alert');
 const status=Number(error?.status),raw=String(error?.message||'');
 const approved=/^(Toimialaa ei tunnistettu|Toimialaluokituksen palvelu ei vastaa|PRH:n yrityshaku ei ole juuri nyt käytettävissä|Yrityshaku tai verkkosivujen varmennus epäonnistui|Haku on vanhentunut|Hakutuloksia ei tunnistettu|Valitse 1–15 yritystä|Toimiala ja sijainti ovat molemmat pakollisia)/;
 const text=approved.test(raw)?raw:status===429?'Liian monta hakua. Kokeile hetken kuluttua.':'Yrityshaun pyyntö epäonnistui. Yritä uudelleen.';
 panel.append(el('div','sales-ai-notice-title','Yrityshaku'),el('p','sales-ai-notice-hint',text));
 return panel;
}
function searchIcon(){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
 path.setAttribute('d','M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z');svg.append(path);return svg;
}
export function rankSalesLeads(leads){
 return [...leads].sort((a,b)=>{
  const score=x=>Number.isInteger(x.lead_score)&&x.lead_score>=0&&x.lead_score<=100?x.lead_score:-1;
  return score(b)-score(a);
 });
}
export function searchCount(value){const n=value===''||value==null?10:Number(value);return Number.isFinite(n)?Math.min(15,Math.max(1,Math.trunc(n))):10;}
export function createFindLeadsPage({container,header,legacy,api,getMe,notice,onImported}){
 let owner=null,epoch=0,searchId=null,results=[],selected=new Set(),busy=false,adding=false,searched=false,toastTimer=null;
 let ui=null;
 const current=t=>epoch===t&&owner!==null&&getMe()?.id===owner;
 function reset(){
  epoch++;owner=null;searchId=null;results=[];selected.clear();busy=false;adding=false;searched=false;
  clearTimeout(toastTimer);toastTimer=null;container.replaceChildren();ui=null;legacy.hidden=true;
 }
 function toast(message){
  if(!ui)return;
  ui.toast.textContent=message;ui.toast.hidden=false;clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{if(ui)ui.toast.hidden=true;},5000);
 }
 function status(){
  if(!ui)return;
  const disabled=busy||adding;
  ui.niche.disabled=disabled;ui.location.disabled=disabled;ui.count.disabled=disabled;
  ui.search.disabled=disabled||!ui.niche.value.trim()||!ui.location.value.trim();
  ui.search.replaceChildren(busy?el('span','sales-find-spinner'):searchIcon(),document.createTextNode(busy?'Searching…':'Search'));

 }
 function drawResults(){
  if(!ui)return;
  const area=ui.results;area.replaceChildren();area.hidden=!searched&&!results.length;
  if(!results.length){
   if(!busy&&searched)area.append(el('p','sf-muted sf-search-empty','No matching companies found.'));
   return;
  }
  const toolbar=el('div','sales-find-toolbar');
  const label=el('span','sales-find-muted');
  const add=btn('Add '+selected.size+' to Companies',()=>void addSelected(),'primary');
  function selectionChanged(){label.textContent=selected.size+' of '+results.length+' selected';add.textContent=adding?'Adding…':'Add '+selected.size+' to Companies';add.disabled=adding||busy||selected.size===0;}
  const top=btn('Select top 5',()=>{selected=new Set(visible.slice(0,5).map(r=>r.business_id));drawResults();});
  const all=btn('Select all',()=>{selected=new Set(results.map(r=>r.business_id));drawResults();});
  const clear=btn('Clear selection',()=>{selected.clear();drawResults();});
  for(const b of [top,all,clear])b.disabled=busy||adding;
  toolbar.append(label,top,all,clear,add);area.append(toolbar);
  const visible=rankSalesLeads(results);
  for(const lead of visible){
   const check=el('input');check.type='checkbox';check.checked=selected.has(lead.business_id);check.disabled=adding||busy;check.setAttribute('aria-label','Select '+lead.company);
   check.addEventListener('change',()=>{if(check.checked)selected.add(lead.business_id);else selected.delete(lead.business_id);selectionChanged();});
   const info=el('div','sales-find-company');
   info.append(el('h3','',lead.company));
   const details=el('p','sales-find-muted',[lead.address,lead.website||'no website found'].filter(Boolean).join(' · '));
   info.append(details);
   if(Number.isInteger(lead.lead_score)&&lead.lead_score>=0&&lead.lead_score<=100){
    info.append(el('strong','','Fit estimate: '+lead.lead_score+'/100'));
    const evidence=el('details','sales-find-muted');
    evidence.append(el('summary','','Scoring evidence'));
    for(const reason of Array.isArray(lead.score_reasons)?lead.score_reasons:[]){
     const p=el('p','',String(reason.points)+' — '+reason.note);
     for(const src of reason.sources||[]){try{const u=new URL(src);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)continue;const a=el('a','',' Source');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';p.append(a);}catch{}}
     evidence.append(p);
    }
    evidence.append(el('p','','Chat: '+(lead.chat_status==='detected'?'technical reference detected; capability unverified':'no known reference detected; absence unverified')));
    evidence.append(el('p','','Confidence: '+(lead.sales_fit_evidence?.confidence||'unknown')+' · Actual enquiry volume, affordability and buying interest: unverified.'));
    info.append(evidence);
   }
   const contact=el('p','sales-find-muted',lead.phone?[lead.contact_name,lead.contact_role,lead.phone].filter(Boolean).join(' · '):'No verified decision-maker number found');
   if(lead.phone_source){const source=el('a','secondary-link','Source');source.href=lead.phone_source;source.target='_blank';source.rel='noopener noreferrer';contact.append(document.createTextNode(' · '),source);}
   info.append(contact);
   const main=el('div','sales-find-result-main');main.append(check,info);
   const body=el('div','sales-find-result-body');body.append(main);
   if(lead.current_site_weaknesses)body.append(el('p','sales-find-weakness',lead.current_site_weaknesses));
   if(lead.suggested_first_action)body.append(el('p','sales-find-first','First move: '+lead.suggested_first_action));
   const prep=el('details','sales-find-muted');prep.append(el('summary','','Call preparation'));
   const script=[
    'Opener: '+(lead.contact_name?'Hello, is '+String(lead.contact_name).slice(0,120)+' the right person for website customer service?':'Hello, who handles website customer service and related purchases?'),
    'Ask: How do you currently handle recurring customer questions and quotation requests?',
    'Qualify: How often do they arrive, and how much time does answering take?',
    'Demonstrate: Respondo uses approved company information to answer questions and collect enquiry details for staff.',
    'Next step: Offer a website-specific demo. Do not promise savings, bookings or integrations that have not been verified.'
   ];
   for(const line of script)prep.append(el('p','',line));
   const demo=el('a','secondary-link','Open website-specific demo');
   try{const u=new URL(String(lead.website||''));if(['https:','http:'].includes(u.protocol)&&!u.username&&!u.password){const link=new URL('/?demo=1&takeover=1&lang=en',location.origin);link.searchParams.set('website',u.origin);demo.href=link.href;demo.target='_blank';demo.rel='noopener noreferrer';prep.append(demo);}}catch{}
   body.append(prep);
   area.append(Card({className:'sales-find-result',children:body}));
  }
  selectionChanged();
 }
 async function search(){
  if(!ui||busy||adding||!ui.niche.value.trim()||!ui.location.value.trim())return;
  const token=epoch,query={niche:ui.niche.value.trim(),location:ui.location.value.trim(),count:searchCount(ui.count.value)};
  ui.count.value=String(query.count);busy=true;searchId=null;results=[];selected.clear();searched=false;ui.error.replaceChildren();ui.message.textContent='';status();drawResults();
  try{
   const response=await api('/scrape-leads','POST',query);if(!current(token))return;
   if(!Array.isArray(response.leads)||!response.search_id)throw Error('Invalid search response.');
   searchId=response.search_id;results=response.leads;selected=new Set(results.map(r=>r.business_id));searched=true;
   ui.message.textContent=response.message||'';
  }catch(e){if(current(token)){ui.error.replaceChildren(searchNotice(e));searched=false;}}
  finally{if(current(token)){busy=false;status();drawResults();}}
 }
 async function addSelected(){
  if(!ui||busy||adding||!selected.size||!searchId)return;
  const token=epoch;adding=true;ui.error.replaceChildren();status();drawResults();
  try{
   const response=await api('/scrape-leads/import','POST',{search_id:searchId,selected:[...selected]});
   if(!current(token))return;
   results=[];selected.clear();searchId=null;searched=false;ui.message.textContent='';
   const message=response.added+' lead'+(response.added===1?'':'s')+' added to Companies.'+(response.skipped?' '+response.skipped+' already known or excluded.':'');
   toast(message);notice(message);if(response.added>0&&typeof onImported==='function')await onImported();
  }catch(e){if(current(token))ui.error.replaceChildren(searchNotice(e));}
  finally{if(current(token)){adding=false;status();drawResults();}}
 }
 function build(){
  const niche=control('Niche','e.g. Moving services'),location=control('City','Turku'),count=control('Amount','',{number:true});
  count.input.required=true;
  const form=el('form','sales-find-form sf-find-form'),searchButton=el('button','sf-button sf-primary sales-find-search');searchButton.type='submit';
  form.append(niche.wrap,location.wrap,count.wrap,searchButton);
  form.addEventListener('submit',e=>{e.preventDefault();if(form.reportValidity())void search();});
  const message=el('p','sales-find-muted sf-search-message');message.setAttribute('aria-live','polite');
  const error=el('div','sf-search-error'),resultArea=el('div','sales-find-results'),toastEl=el('div','sales-find-toast');resultArea.hidden=true;toastEl.hidden=true;toastEl.setAttribute('role','status');
  container.classList.add('sf-find-minimal');
  container.replaceChildren(form,message,error,resultArea,toastEl);
  ui={niche:niche.input,location:location.input,count:count.input,search:searchButton,message,error,results:resultArea,toast:toastEl};
  niche.input.addEventListener('input',status);location.input.addEventListener('input',status);status();drawResults();
 }
 function show(){
  const me=getMe();if(!me)return;
  if(owner!==me.id){reset();owner=me.id;}
  if(!ui)build();
  header.replaceChildren(el('h1','sf-page-title','Find leads'));
  container.hidden=false;legacy.hidden=true;
 }
 function hide(){container.hidden=true;legacy.hidden=true;}
 return {show,hide,reset};
}

export function createImportedLeadsView({container,api,getMe}){
 let seq=0;
 function hide(){seq++;container.hidden=true;container.replaceChildren();}
 async function show(){
  const token=++seq,user=getMe()?.id;if(!user)return;
  container.hidden=false;container.replaceChildren();
  const body=el('div','sales-find-controls'),list=el('div','sales-find-imported-list');
  const header=CardHeader({title:'Pipeline leads'});body.append(list);
  container.append(Card({children:[header,body]}));list.textContent='Loading leads…';
  let offset=0;
  async function load(){
   try{
    const response=await api('/leads?limit=100&offset='+offset);
    if(token!==seq||getMe()?.id!==user)return;
    const records=response.leads||[];
    list.replaceChildren();
    if(!records.length)list.append(EmptyState({title:'No leads yet',hint:'Use Find leads to add verified businesses to your pipeline.'}));
    for(const lead of records){
     const row=el('div','sales-find-imported-row'),info=el('div');
     info.append(el('strong','',lead.company),el('p','sales-find-muted',[lead.niche,lead.location,lead.next_action].filter(Boolean).join(' · ')));
     row.append(info,Pill({label:labelOf(PIPELINE_STAGES,lead.pipeline_stage)}));list.append(row);
    }
    const nav=el('div','sales-find-toolbar');
    const prev=btn('Previous',()=>{offset=Math.max(0,offset-100);void load();});
    const next=btn('Next',()=>{offset+=100;void load();});prev.disabled=offset===0;next.disabled=records.length<100;nav.append(prev,next);list.append(nav);
   }catch(e){if(token===seq&&getMe()?.id===user)list.replaceChildren(AiNotice({error:e.message,lang:'en'}));}
  }
  await load();
 }
 return {show,hide};
}
