import {PageHeader,Card,AiNotice,LoadingSpinner} from './sales-ui.js';
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
const btn=(label,fn,cls='sales-agency-quiet')=>{const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;};
export function createAssistantPage({container,header,api,getMe,notice,onChanged=()=>{}}){
 let owner=null,epoch=0,seq=0,visible=false,busy=false,loading=false,threads=[],threadId=null,thread=null,ui=null,error=null,draft='',research=false;
 const current=t=>epoch===t&&owner!==null&&getMe()?.id===owner;
 function reset(){epoch++;seq++;owner=null;visible=busy=loading=false;threads=[];threadId=thread=ui=error=null;draft='';research=false;container.replaceChildren();container.hidden=true;}
 function hide(){visible=false;container.hidden=true;}
 function sync(){if(!ui)return;ui.newThread.disabled=busy||loading;ui.select.disabled=busy||loading;ui.input.disabled=busy||loading||!!thread?.pending;ui.research.disabled=busy||loading||!!thread?.pending;ui.send.disabled=busy||loading||!!thread?.pending||!draft.trim();ui.send.textContent=busy?'Working…':'Send';}
 function draw(){
  if(!ui)return;
  ui.select.replaceChildren();
  for(const item of threads){const o=el('option','',item.title||'Conversation');o.value=item.id;ui.select.append(o);}
  if(threadId&&!threads.some(t=>t.id===threadId)){const o=el('option','','New conversation');o.value=threadId;ui.select.append(o);}
  ui.select.value=threadId??'';ui.messages.replaceChildren();ui.errors.replaceChildren();ui.pending.replaceChildren();
  if(loading)ui.messages.append(LoadingSpinner({label:'Loading conversation'}));
  else if(!thread?.messages?.length)ui.messages.append(el('p','sales-create-muted','Ask for your briefing, report a call, or ask about a customer setup. Conversations are private to your sales account.'));
  for(const message of thread?.messages??[]){
   if(!['user','assistant'].includes(message.role))continue;
   const bubble=el('div','sales-assistant-message '+(message.role==='user'?'is-user':'is-assistant'));
   bubble.append(el('span','sales-create-muted',message.role==='user'?'You':'Assistant'),el('p','',message.content));ui.messages.append(bubble);
  }
  if(thread?.pending){
   const proposal=el('div','sales-assistant-proposal');proposal.append(el('strong','','Confirm record change'),el('p','',thread.pending.description));
   const actions=el('div','sales-assistant-actions'),accept=btn('Confirm',()=>void confirmAction(true),'primary'),discard=btn('Discard',()=>void confirmAction(false));accept.disabled=discard.disabled=busy;actions.append(discard,accept);proposal.append(actions);ui.pending.append(proposal);
  }
  if(error)ui.errors.append(AiNotice({error,lang:'en'}));
  if(busy)ui.messages.append(LoadingSpinner({label:'Working'}));
  ui.input.value=draft;ui.research.checked=research;sync();ui.messages.scrollTop=ui.messages.scrollHeight;
 }
 async function load(id){
  if(busy||loading)return;
  const token=epoch,request=++seq;threadId=id;thread=null;draft='';research=false;loading=true;error=null;draw();
  try{const data=await api('/assistant/threads/'+encodeURIComponent(id));if(current(token)&&request===seq)thread=data;}
  catch(e){if(current(token)&&request===seq)error=e;}
  finally{if(current(token)&&request===seq){loading=false;draw();}}
 }
 function newThread(){
  if(busy||loading)return;threadId=crypto.randomUUID();thread={thread_id:threadId,messages:[],pending:null};draft='';research=false;error=null;draw();ui.input.focus();
 }
 async function refresh(){
  if(busy||loading)return;
  const token=epoch;loading=true;error=null;draw();
  try{const rows=await api('/assistant/threads');if(!current(token))return;if(!Array.isArray(rows))throw Error('Invalid conversation list.');threads=rows;loading=false;if(!threadId){if(rows.length){await load(rows[0].id);return;}newThread();}}
  catch(e){if(current(token))error=e;}
  finally{if(current(token)){loading=false;draw();}}
 }
 async function send(){
  if(busy||loading||!threadId||thread?.pending||!draft.trim())return;
  const token=epoch,message=draft.trim();busy=true;error=null;draw();
  try{
   const result=await api('/assistant/message','POST',{thread_id:threadId,message,research});
   if(!current(token))return;
   if(result?.thread_id!==threadId||!Array.isArray(result.messages))throw Error('Invalid assistant response.');
   thread=result;draft='';research=false;
   threads=[{id:threadId,title:result.messages.find(m=>m.role==='user')?.content?.slice(0,100)??'Conversation'},...threads.filter(t=>t.id!==threadId)].slice(0,50);
  }catch(e){if(current(token))error=e;}
  finally{if(current(token)){busy=false;draw();}}
 }
 async function confirmAction(approve){
  if(busy||!thread?.pending)return;
  const token=epoch;busy=true;error=null;draw();
  try{
   const result=await api('/assistant/confirm','POST',{thread_id:threadId,pending_id:thread.pending.id,approve});
   if(!current(token))return;if(result?.thread_id!==threadId)throw Error('Invalid confirmation response.');
   thread=result;if(result.lead)onChanged(result.lead);
  }catch(e){if(current(token))error=e;}
  finally{if(current(token)){busy=false;draw();}}
 }
 function show(){
  const user=getMe();if(!user)return;if(owner!==user.id){reset();owner=user.id;}
  visible=true;container.hidden=false;
  if(!ui){
   const newButton=btn('New conversation',newThread),select=el('select');select.setAttribute('aria-label','Conversation');select.addEventListener('change',()=>void load(select.value));
   const toolbar=el('div','sales-assistant-toolbar');toolbar.append(select,newButton);
   const messages=el('div','sales-assistant-messages');messages.setAttribute('role','log');messages.setAttribute('aria-live','polite');
   const pending=el('div'),errors=el('div'),form=el('form','sales-assistant-form'),input=el('textarea');input.rows=3;input.maxLength=4000;input.placeholder='Ask about your sales day…';input.setAttribute('aria-label','Message');
   input.addEventListener('input',()=>{draft=input.value;sync();});const check=el('input');check.type='checkbox';check.addEventListener('change',()=>{research=check.checked;});
   const label=el('label','sales-lead-check sales-assistant-research');label.append(check,el('span','','Inspect the stored website of the named company'));
   const sendButton=el('button','primary','Send');sendButton.type='submit';form.append(input,label,sendButton);form.addEventListener('submit',e=>{e.preventDefault();void send();});
   container.replaceChildren(Card({children:[toolbar,messages,pending,errors,form],className:'sales-assistant-card'}));ui={newThread:newButton,select,messages,pending,errors,input,research:check,send:sendButton};
  }
  header.replaceChildren(PageHeader({title:'Assistant',subtitle:'Your sales briefing, customer research and confirmed lead updates.'}));
  draw();if(!threadId&&!busy&&!loading)void refresh();
 }
 return {show,hide,reset,isBusy:()=>busy};
}
