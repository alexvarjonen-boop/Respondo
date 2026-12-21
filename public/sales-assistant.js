import {PageHeader,Card,AiNotice,LoadingSpinner} from './sales-ui.js';
export const ASSISTANT_SUGGESTIONS=Object.freeze(["Give me today's briefing","Who should I call first?","Which projects are at risk?"]);
export function newerAssistantThread(current,incoming,id){
 return incoming?.thread_id===id&&Array.isArray(incoming.messages)&&Number.isInteger(incoming.version)&&incoming.version>=0&&(!current||incoming.version>(current.version??-1));
}
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
const btn=(label,fn,cls='sales-agency-quiet')=>{const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;};
function icon(kind){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
 p.setAttribute('d',kind==='chat'?'M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z':'M22 2 7 22l-2-9-3-3L22 2ZM22 2 5 13');svg.append(p);return svg;
}
export function createAssistantPage({container,header,api,getMe,notice,onChanged=()=>{},subscribe=url=>new EventSource(url)}){
 let owner=null,epoch=0,seq=0,visible=false,busy=false,loading=false,threads=[],threadId=null,thread=null,ui=null,error=null,draft='',research=false,sent=null,stream=null,connection=null;
 const current=t=>epoch===t&&owner!==null&&getMe()?.id===owner;
 function unsubscribe(){if(stream){stream.close();stream=null;}}
 function reset(){unsubscribe();epoch++;seq++;owner=null;visible=busy=loading=false;threads=[];threadId=thread=ui=error=sent=connection=null;draft='';research=false;container.replaceChildren();container.hidden=true;}
 function hide(){visible=false;unsubscribe();container.hidden=true;}
 function sync(){
  if(!ui)return;
  ui.newThread.disabled=busy||loading;ui.select.disabled=busy||loading;
  const blocked=busy||loading||!thread||!!thread.pending;
  ui.input.disabled=blocked;ui.research.disabled=blocked;ui.send.disabled=blocked||!draft.trim();
  ui.send.replaceChildren(icon('send'),document.createTextNode(busy?'Sending…':'Send'));
  ui.connect.disabled=true;ui.connect.title=connection?.message??'WhatsApp connection is not configured.';
  ui.connectStatus.textContent=connection?.message??'WhatsApp is not connected.';
 }
 function bubble(message){
  const n=el('div','sales-assistant-message '+(message.role==='user'?'is-user':'is-assistant'));
  n.append(el('span','sales-create-muted',message.role==='user'?'You':'Assistant'),el('p','',message.content));return n;
 }
 function remember(){
  if(!thread)return;
  threads=[{id:threadId,title:thread.messages.find(m=>m.role==='user')?.content?.slice(0,100)??'Conversation'},...threads.filter(t=>t.id!==threadId)].slice(0,50);
 }
 function draw({scroll=true}={}){
  if(!ui)return;
  ui.select.replaceChildren();
  for(const item of threads){const o=el('option','',item.title||'Conversation');o.value=item.id;ui.select.append(o);}
  if(threadId&&!threads.some(t=>t.id===threadId)){const o=el('option','','Conversation');o.value=threadId;ui.select.append(o);}
  ui.select.value=threadId??'';ui.messages.replaceChildren();ui.errors.replaceChildren();ui.pending.replaceChildren();
  if(loading)ui.messages.append(LoadingSpinner({label:'Loading conversation'}));
  else if(thread&&!thread.messages?.length&&!sent){
   const empty=el('div','sales-assistant-empty');empty.append(el('h3','','How can I help?'));
   for(const suggestion of ASSISTANT_SUGGESTIONS){const button=btn(suggestion,()=>void send(suggestion));button.disabled=busy||!!thread.pending;empty.append(button);}ui.messages.append(empty);
  }
  for(const message of thread?.messages??[])if(['user','assistant'].includes(message.role))ui.messages.append(bubble(message));
  if(sent)ui.messages.append(bubble({role:'user',content:sent.message}));
  if(thread?.pending){
   const proposal=el('div','sales-assistant-proposal');proposal.append(el('strong','','Confirm record change'),el('p','',thread.pending.description));
   const actions=el('div','sales-assistant-actions'),accept=btn('Confirm',()=>void confirmAction(true),'primary'),discard=btn('Discard',()=>void confirmAction(false));accept.disabled=discard.disabled=busy;actions.append(discard,accept);proposal.append(actions);ui.pending.append(proposal);
  }
  if(error){
   const panel=el('div','sales-ai-notice');
   panel.setAttribute('role','alert');
   panel.append(el('div','sales-ai-notice-title','Request could not be completed.'),el('p','sales-ai-notice-hint','Check the connection and try again. Your saved sales data remains available.'));
   ui.errors.append(panel);
  }
  if(!thread&&!loading)ui.errors.append(btn('Retry loading conversation',()=>void refresh()));
  if(busy)ui.messages.append(LoadingSpinner({label:'Working'}));
  ui.input.value=draft;ui.research.checked=research;sync();
  if(scroll&&visible){const behavior=window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';ui.messages.scrollTo({top:ui.messages.scrollHeight,behavior});}
 }
 function connectStream(){
  unsubscribe();if(!visible||!threadId||!thread||busy||loading)return;
  const token=epoch,id=threadId;
  try{
   const source=subscribe('/api/sales-crm/assistant/threads/'+encodeURIComponent(id)+'/events');stream=source;
   source.addEventListener('open',()=>{if(current(token)&&stream===source)ui.live.textContent='Live';});
   source.addEventListener('error',()=>{if(current(token)&&stream===source)ui.live.textContent='Reconnecting…';});
   source.addEventListener('thread',event=>{
    if(!current(token)||stream!==source||!visible||busy||loading||threadId!==id)return;
    try{const data=JSON.parse(event.data);if(newerAssistantThread(thread,data,id)){thread=data;remember();draw();}}catch{/* Ignore malformed events. */}
   });
  }catch{if(ui)ui.live.textContent='Live updates unavailable';}
 }
 function adopt(data){
  if(!data||typeof data.thread_id!=='string'||!Array.isArray(data.messages)||!Number.isInteger(data.version))throw Error('Invalid conversation response.');
  threadId=data.thread_id;thread=data;remember();
 }
 async function load(id){
  if(busy||loading||!id)return;unsubscribe();
  const token=epoch,request=++seq;threadId=id;thread=null;draft='';research=false;loading=true;error=null;draw();
  try{const data=await api('/assistant/threads/'+encodeURIComponent(id));if(current(token)&&request===seq){if(data.thread_id!==id)throw Error('Invalid conversation response.');adopt(data);}}
  catch(e){if(current(token)&&request===seq)error=e;}
  finally{if(current(token)&&request===seq){loading=false;draw();connectStream();}}
 }
 async function ensure(newThread=false){
  if(busy||loading)return;unsubscribe();const token=epoch;loading=true;error=null;draw();
  try{const data=await api('/assistant/threads','POST',{new_thread:newThread});if(!current(token))return;adopt(data);draft='';research=false;}
  catch(e){if(current(token))error=e;}
  finally{if(current(token)){loading=false;draw();connectStream();}}
 }
 async function refresh(){
  if(busy||loading)return;unsubscribe();
  const token=epoch;loading=true;error=null;draw();
  try{
   const rows=await api('/assistant/threads');if(!current(token))return;
   if(!Array.isArray(rows))throw Error('Invalid conversation list.');threads=rows;
   loading=false;
   if(!threadId||!rows.some(r=>r.id===threadId)){await ensure();return;}
   await load(threadId);
  }catch(e){if(current(token))error=e;}
  finally{if(current(token)){loading=false;draw();connectStream();}}
 }
 async function send(suggestion=null){
  if(busy||loading||!threadId||!thread||thread.pending)return;
  const message=(suggestion??draft).trim();if(!message)return;
  const token=epoch,id=threadId,wasResearch=suggestion===null&&research;
  unsubscribe();sent={message};draft='';research=false;busy=true;error=null;draw();
  try{
   const result=await api('/assistant/message','POST',{thread_id:id,message,research:wasResearch});
   if(!current(token))return;
   if(result?.thread_id!==id)throw Error('Invalid assistant response.');
   adopt(result);
  }catch(e){
   if(current(token)){
    error=e;
    // A disconnected request may already have committed. Re-read before
    // offering a retry rather than blindly resending the message.
    try{
     const prior=thread.version,data=await api('/assistant/threads/'+encodeURIComponent(id));
     if(!current(token))return;
     if(newerAssistantThread(thread,data,id)){adopt(data);if(data.version===prior+1&&data.messages.at(-2)?.role==='user'&&data.messages.at(-2)?.content===message)error=null;else{draft=message;research=wasResearch;}}
     else{draft=message;research=wasResearch;}
    }catch{if(current(token)){draft=message;research=wasResearch;error=Error('Message delivery could not be verified. Reload the conversation before retrying.');}}
   }
  }finally{if(current(token)){sent=null;busy=false;draw();connectStream();}}
 }
 async function confirmAction(approve){
  if(busy||!thread?.pending)return;
  const token=epoch;unsubscribe();busy=true;error=null;draw();
  try{
   const result=await api('/assistant/confirm','POST',{thread_id:threadId,pending_id:thread.pending.id,approve});
   if(!current(token))return;if(result?.thread_id!==threadId)throw Error('Invalid confirmation response.');
   adopt(result);if(result.lead)onChanged(result.lead);
  }catch(e){if(current(token))error=e;}
  finally{if(current(token)){busy=false;draw();connectStream();}}
 }
 function show(){
  const user=getMe();if(!user)return;if(owner!==user.id){reset();owner=user.id;}
  visible=true;container.hidden=false;
  if(!ui){
   const newButton=btn('New conversation',()=>void ensure(true)),select=el('select');select.setAttribute('aria-label','Conversation');select.addEventListener('change',()=>void load(select.value));
   const live=el('span','sales-create-muted','Connecting…'),toolbar=el('div','sales-assistant-toolbar');toolbar.append(select,newButton,live);
   const messages=el('div','sales-assistant-messages');messages.setAttribute('role','log');messages.setAttribute('aria-live','polite');
   const pending=el('div'),errors=el('div'),form=el('form','sales-assistant-form'),input=el('textarea');input.rows=2;input.maxLength=4000;input.placeholder='Ask about your sales day…';input.setAttribute('aria-label','Message');
   input.addEventListener('input',()=>{draft=input.value;sync();});
   input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();void send();}});
   const check=el('input');check.type='checkbox';check.addEventListener('change',()=>{research=check.checked;});
   const label=el('label','sales-lead-check sales-assistant-research');label.append(check,el('span','','Inspect the stored website of the named company'));
   const sendButton=el('button','primary sales-assistant-icon-button','Send');sendButton.type='submit';const composer=el('div','sales-assistant-composer');composer.append(input,sendButton);form.append(label,composer);form.addEventListener('submit',e=>{e.preventDefault();void send();});
   const connect=btn('Connect WhatsApp',()=>{},'sales-agency-quiet sales-assistant-icon-button');connect.prepend(icon('chat'));connect.disabled=true;
   const connectStatus=el('p','sales-create-muted','WhatsApp is not connected.');
   const panel=Card({children:[toolbar,messages,pending,errors,form],className:'sales-assistant-card'});
   container.replaceChildren(connectStatus,panel);ui={newThread:newButton,select,live,messages,pending,errors,input,research:check,send:sendButton,connect,connectStatus};
   const token=epoch;void api('/assistant/connection').then(result=>{if(current(token)){connection=result;sync();}}).catch(()=>{});
  }
  header.replaceChildren(PageHeader({title:'Assistant',subtitle:'Your briefing, your pipeline and quick research. WhatsApp connection is not yet available.',buttons:ui.connect}));
  draw();if(!thread&&!busy&&!loading)void refresh();else connectStream();
 }
 return {show,hide,reset,isBusy:()=>busy};
}
