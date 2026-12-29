import {Card,CardHeader,PageHeader,Pill,EmptyState,LoadingSpinner} from './sales-ui.js';
import {exportCsv} from './sales-logic.js';

export const PROFILE_FIELDS=Object.freeze([
 ['agency_name','Brand name','What you call yourself when you introduce the business.',0,300],
 ['owner_name','Your name','Used to greet you and to sign your outreach.',0,200],
 ['niche','Niche you serve','One trade or industry beats everyone. It makes every message sharper.',0,300],
 ['main_offer','Main offer','In one line: what you offer and what it does for the customer.',0,1000],
 ['mission','Mission','Why this business exists, in plain words.',3,20000],
 ['dream_client','Dream client','The exact business you want more of - size, trade, attitude, budget.',3,20000],
 ['brand_enemy','Brand enemy','What you stand against: unreliable chatbots, complicated setup, poor customer service.',3,20000],
 ['tone_description','Tone','How you want to come across. Calm and direct? Warm and practical?',3,20000],
 ['voice_samples','Voice samples','Paste a few things you have actually written - messages, texts, notes. This is what the writing tools copy.',6,100000]
].map(Object.freeze));
export const splitStoryTags=value=>[...new Set(String(value).split(',').map(s=>s.trim()).filter(Boolean))];

// Serial, trailing-edge autosave. A failed patch is retained, with newer edits
// winning over older ones. No response ever overwrites fields being typed.
export function createProfileAutosave({save,onStatus=()=>{},delay=700,schedule=setTimeout,cancel=clearTimeout}){
 let pending={},timer=null,inFlight=null,disposed=false;
 const clear=()=>{if(timer!==null){cancel(timer);timer=null;}};
 const dirty=()=>!!inFlight||Object.keys(pending).length>0;
 const setStatus=s=>{if(!disposed)onStatus(s);};
 async function flush(){
  clear();
  if(disposed)return false;
  if(inFlight){
   const ok=await inFlight;
   if(!ok||disposed)return false;
   return flush();
  }
  if(!Object.keys(pending).length){setStatus('Saved');return true;}
  const patch=pending;pending={};
  setStatus('Saving');
  inFlight=(async()=>{
   try{await save(patch);return true;}
   catch(e){if(!disposed){pending={...patch,...pending};setStatus('Not saved');}return false;}
  })();
  const ok=await inFlight;inFlight=null;
  if(disposed)return false;
  if(ok)setStatus(Object.keys(pending).length?'Saving':'Saved');
  return ok;
 }
 function queue(key,value){
  if(disposed)return;
  pending[key]=value;clear();setStatus('Saving');
  timer=schedule(()=>{timer=null;void flush();},delay);
 }
 async function flushAll(){
  while(dirty()&&!disposed){if(!await flush())return false;}
  return !disposed;
 }
 return {queue,flush,flushAll,dirty,dispose(){disposed=true;clear();pending={};}};
}

const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const button=(text,fn,cls='')=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b;};
function field(label,hint,{value='',rows=0,max=300,onInput,required=false}={}){
 const wrap=el('label','sales-agency-field');
 wrap.append(el('span','sales-agency-label',label));
 const input=el(rows?'textarea':'input');if(rows)input.rows=rows;else input.type='text';
 input.value=value??'';input.maxLength=max;input.required=required;
 if(onInput)input.addEventListener('input',()=>onInput(input.value));
 wrap.append(input);if(hint)wrap.append(el('small','sales-agency-hint',hint));
 return {wrap,input};
}
function card(title,body,right){
 return Card({className:'sales-agency-card',children:[CardHeader({title,right}),body]});
}
export function createMyAgencyPage({container,header,api,getMe,notice}){
 let session=null,loadPromise=null,epoch=0,autosave=null,status=null,retry=null,storyRows=[],storyBusy=false,storyReady=false;
 const active=token=>token===epoch&&session!==null&&getMe()?.id===session;
 const setStatus=value=>{if(status){status.textContent=value;status.dataset.state=value==='Not saved'?'error':'';}if(retry)retry.hidden=value!=='Not saved';};
 function renderHeader(){
  status=el('span','sales-agency-save-status','Loading');
  status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  retry=button('Retry',()=>void autosave?.flushAll(),'sales-agency-quiet');retry.hidden=true;
  header.replaceChildren(PageHeader({title:'Brand & voice',subtitle:'Fill this in once and every writing tool here starts sounding like you.',buttons:[status,retry]}));
  if(autosave)setStatus(autosave.dirty()?'Saving':'Saved');
 }
 async function fetchStories(token){
  const all=[];
  for(let offset=0;offset<=100000;offset+=200){
   const response=await api('/stories/mine?limit=200&offset='+offset);
   if(!active(token))return null;
   const page=response.stories;
   if(!Array.isArray(page))throw Error('Could not load stories.');
   all.push(...page);
   if(page.length<200)return all;
  }
  throw Error('Too many stories to load at once.');
 }
 function build(profile,token){
  autosave=createProfileAutosave({
   save:async patch=>{
    if(!active(token))throw Error('Session changed.');
    await api('/brand-profiles/me','PATCH',patch);
   },onStatus:s=>{if(active(token))setStatus(s);}
  });
  const position=el('div','sales-agency-body sales-agency-position');
  const voice=el('div','sales-agency-body sales-agency-fields');
  for(const [key,label,hint,rows,max] of PROFILE_FIELDS){
   const f=field(label,hint,{value:profile[key],rows,max,onInput:value=>autosave.queue(key,value)});
   (rows?voice:position).append(f.wrap);
  }
  const pillars=Array.isArray(profile.pillars)?profile.pillars.map(p=>({name:p.name??'',description:p.description??''})):[];
  const pillarBody=el('div','sales-agency-body sales-agency-fields');
  const pillarRows=el('div','sales-agency-fields');
  const savePillars=()=>autosave.queue('pillars',pillars.map(p=>({...p})));
  function drawPillars(){
   pillarRows.replaceChildren();
   pillars.forEach((pillar,index)=>{
    const row=el('div','sales-agency-pillar');
    const name=field('Name','',{value:pillar.name,max:300,onInput:v=>{pillar.name=v;savePillars();}});
    const desc=field('Description','',{value:pillar.description,max:10000,onInput:v=>{pillar.description=v;savePillars();}});
    const remove=button('Remove',()=>{pillars.splice(index,1);drawPillars();savePillars();},'sales-agency-quiet sales-agency-danger');
    remove.setAttribute('aria-label','Remove pillar '+(index+1));
    row.append(name.wrap,desc.wrap,remove);pillarRows.append(row);
   });
   addPillar.disabled=pillars.length>=100;
  }
  const addPillar=button('Add pillar',()=>{if(pillars.length>=100)return;pillars.push({name:'',description:''});drawPillars();savePillars();pillarRows.lastElementChild?.querySelector('input')?.focus();},'sales-agency-quiet');
  pillarBody.append(pillarRows,addPillar);drawPillars();

  const storyBody=el('div','sales-agency-body sales-agency-fields');
  const list=el('div','sales-agency-story-list');
  const form=el('form','sales-agency-story-form sales-agency-fields');form.hidden=true;
  const title=field('Title','',{max:300,required:true});
  const content=field('Story','',{rows:5,max:100000});
  const tags=field('Tags','Separate tags with commas.',{max:20000});
  const error=el('p','sales-agency-error');error.setAttribute('role','alert');error.hidden=true;
  const submit=el('button','primary','Save story');submit.type='submit';
  const cancel=button('Cancel',()=>{form.hidden=true;},'sales-agency-quiet');
  const controls=el('div','sales-agency-actions');controls.append(submit,cancel);
  form.append(title.wrap,content.wrap,tags.wrap,error,controls);
  const addStory=button('Add story',()=>{form.hidden=false;title.input.focus();},'sales-agency-quiet');
  const exportStories=button('Export CSV',()=>{if(storyReady)exportCsv('respondo-story-bank.csv',storyRows,['title','text','tags','created_at']);},'sales-agency-quiet');
  exportStories.disabled=true;
  const top=el('div','sales-agency-actions');top.append(exportStories,addStory);
  function drawStories(){
   list.replaceChildren();exportStories.disabled=!storyReady||!storyRows.length||storyBusy;
   if(!storyReady){list.append(el('p','sales-agency-hint','Loading stories'));return;}
   if(!storyRows.length){list.append(EmptyState({title:'No stories yet',hint:'A true story in a cold message outperforms a clever line.'}));return;}
   for(const story of storyRows){
    const row=el('article','sales-agency-story');
    const head=el('div','sales-agency-story-head');head.append(el('h3','',story.title));
    const remove=button('Delete',async()=>{
     if(storyBusy||!active(token)||!confirm('Delete this story?'))return;
     storyBusy=true;drawStories();
     try{await api('/stories/'+encodeURIComponent(story.id),'DELETE',{});if(active(token))storyRows=storyRows.filter(x=>x.id!==story.id);}
     catch(e){if(active(token))notice(e.message,true);}
     finally{if(active(token)){storyBusy=false;drawStories();}}
    },'sales-agency-quiet sales-agency-danger');
    remove.disabled=storyBusy;remove.setAttribute('aria-label','Delete '+story.title);
    head.append(remove);row.append(head);
    if(story.text)row.append(el('p','sales-agency-story-text',story.text));
    const pills=el('div','sales-agency-tags');for(const tag of story.tags||[])pills.append(Pill({label:tag}));row.append(pills);list.append(row);
   }
  }
  form.addEventListener('submit',async e=>{
   e.preventDefault();if(storyBusy||!active(token)||!form.reportValidity())return;
   const payload={title:title.input.value.trim(),text:content.input.value,tags:splitStoryTags(tags.input.value)};
   if(!payload.title){error.textContent='Enter a title.';error.hidden=false;return;}
   if(payload.tags.length>100||payload.tags.some(t=>t.length>200)){error.textContent='Use up to 100 tags, each at most 200 characters.';error.hidden=false;return;}
   storyBusy=true;submit.disabled=true;error.hidden=true;
   try{
    const story=await api('/stories','POST',payload);
    if(!active(token))return;
    if(storyReady)storyRows=[story,...storyRows];
    else{storyRows=await fetchStories(token)||[];if(!active(token))return;storyReady=true;}
    form.reset();form.hidden=true;
   }catch(e){if(active(token)){error.textContent=e.message;error.hidden=false;}}
   finally{if(active(token)){storyBusy=false;submit.disabled=false;drawStories();}}
  });
  storyBody.append(form,list);
  container.replaceChildren(card('Positioning',position),card('Voice and beliefs',voice),card('Content pillars',pillarBody),card('Story bank',storyBody,top));
  setStatus('Saved');drawStories();
  // Keep the story list usable even if loading it fails; profile saves are independent.
  async function loadStories(){
   addStory.disabled=true;storyReady=false;drawStories();
   try{const rows=await fetchStories(token);if(active(token)&&rows){storyRows=rows;storyReady=true;drawStories();}}
   catch(e){if(active(token))list.replaceChildren(EmptyState({title:'Could not load stories',hint:e.message,button:button('Retry',()=>void loadStories())}));}
   finally{if(active(token))addStory.disabled=false;}
  }
  void loadStories();
 }
 function reset(){
  epoch++;autosave?.dispose();autosave=null;session=null;loadPromise=null;storyRows=[];storyReady=false;storyBusy=false;container.replaceChildren();status=null;retry=null;
 }
 async function show(){
  const user=getMe();if(!user)return;
  if(session!==user.id){reset();session=user.id;}
  container.hidden=false;renderHeader();
  if(autosave)return;
  if(loadPromise)return loadPromise;
  const token=epoch;
  container.replaceChildren(LoadingSpinner({label:'Loading profile'}));
  loadPromise=(async()=>{
   try{
    const {profile}=await api('/brand-profiles/me','POST',{});
    if(active(token))build(profile,token);
   }catch(e){if(active(token)){setStatus('Not loaded');container.replaceChildren(EmptyState({title:'Could not load profile',hint:e.message,button:button('Retry',()=>void show())}));}}
   finally{if(active(token))loadPromise=null;}
  })();
  return loadPromise;
 }
 function hide(){container.hidden=true;if(autosave?.dirty())void autosave.flushAll().then(ok=>{if(!ok&&session!==null)notice('Profile changes could not be saved. Return to Brand & voice to retry.',true);});}
 function beforeUnload(event){if(autosave?.dirty()){event.preventDefault();event.returnValue='';}}
 window.addEventListener('beforeunload',beforeUnload);
 return {show,hide,reset,flush:()=>autosave?.flushAll()??Promise.resolve(true)};
}
