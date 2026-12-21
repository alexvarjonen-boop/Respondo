// Isolated Chrome run against the real widget, public demo route and FAQ.
// No external website import, production credentials or customer writes.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {mobileFixture,mobileTurns} from './mobile-quote-fixture.mjs';
const live=process.argv.includes('--live'),mobile=process.argv.includes('--mobile');

if(!live&&process.env.NODE_ENV!=='test')throw Error('Requires test mode');
const app=live||mobile?null:(await import('../server.mjs')).app;
const widget=await readFile(new URL('../public/widget.js',import.meta.url));
const page='<!doctype html><html lang="en"><meta charset="utf-8"><body><div id="preview"></div>'+
 '<script>const historyRows=[];document.querySelector("#preview").respondoPreviewChat=async({message,lang})=>{'+
 'const response=await fetch("/api/public/demo-chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message,lang,profile:{companyName:"Demo company",website:"https://respondoai.fi"},publicDemo:true,history:historyRows})});'+
 'const reply=await response.json();historyRows.push({question:message,answer:reply.answer});return reply}</script>'+
 '<script src="/widget.js" data-company="fixture" data-preview-target="preview" data-lang="en"></script>';
const server=createServer((req,res)=>{
 if(mobile){void mobileFixture(req,res);return;}
 if(req.url==='/app'){res.setHeader('content-type','text/html');return res.end(page);}
 if(req.url==='/widget.js'){res.setHeader('content-type','text/javascript');return res.end(widget);}
 if(req.url.startsWith('/api/app/widget-preview/fixture/widget-token'))return res.end('{"token":"fixture"}');
 if(req.url==='/api/public/demo-chat')return app(req,res);
 res.writeHead(404).end();
});
if(!live){server.listen(0,'127.0.0.1');await once(server,'listening');}
const dir=await mkdtemp(join(tmpdir(),'respondo-chrome-'));
const chrome=spawn(process.env.CHROME_BIN||'google-chrome',[
 '--headless','--disable-background-networking','--no-first-run','--disable-dev-shm-usage',
 '--user-data-dir='+dir,'--remote-debugging-pipe','about:blank'
],{stdio:['ignore','ignore','inherit','pipe','pipe']});
try{
 await once(chrome,'spawn');
 let onPageEvent;
 const waiting=new Map();
 let buffer='',id=0;
 chrome.stdio[4].setEncoding('utf8').on('data',data=>{
  const frames=(buffer+data).split('\0');buffer=frames.pop();
  for(const frame of frames){
   const event=JSON.parse(frame);
   if(event.method)onPageEvent?.(event);
   waiting.get(event.id)?.(event);
  }
 });
 const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{
  const key=++id;
  const timer=setTimeout(()=>reject(Error(method+' timeout')),live?120000:20000);
  waiting.set(key,msg=>{
   clearTimeout(timer);waiting.delete(key);
   if(msg.error)reject(Error(msg.error.message));else resolve(msg.result);
  });
  chrome.stdio[3].write(JSON.stringify({id:key,method,params,sessionId})+'\0');
 });
 const {targetId}=await send('Target.createTarget',{url:'about:blank'});
 const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
 await send('Page.enable',{},sessionId);
 await send('Runtime.enable',{},sessionId);
 const pageUrl=live?'https://respondoai.fi/':'http://127.0.0.1:'+server.address().port+(mobile?'/mobile?sales_preview=1&website=https://example.test':'/app');
 async function navigate(){
  const loaded=Promise.withResolvers();
  onPageEvent=event=>{
   if(event.sessionId!==sessionId)return;
   if(event.method==='Page.loadEventFired')loaded.resolve();
   if(event.method==='Runtime.exceptionThrown'){
    const details=event.params.exceptionDetails;
    console.error('Page exception',String(details.url||'').split('?')[0],details.lineNumber,details.text);
   }
  };
  const nav=await send('Page.navigate',{url:pageUrl},sessionId);
  if(nav.errorText)throw Error(nav.errorText);
  const deadline=setTimeout(()=>loaded.reject(Error('Chrome page did not load in 15s')),15000);
  try{await loaded.promise;}finally{clearTimeout(deadline);}
 }
 if(mobile)await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true},sessionId);
 await navigate();
 if(mobile){await send('Emulation.setTouchEmulationEnabled',{enabled:true},sessionId);await mobileTurns(send,sessionId);}else{
 async function productionTurns(){
  async function until(fn){
   for(let i=0;i<600;i++){if(fn())return;await new Promise(r=>setTimeout(r,50));}
   throw Error('Public assistant timeout '+JSON.stringify([location.pathname,document.title,document.readyState,document.scripts.length,!!document.querySelector('#app .apple-home'),!!document.querySelector('.fx-firstparty-launch'),document.querySelectorAll('.fx-chat-bubble.bot').length]));
  }
  await until(()=>document.querySelector('.fx-firstparty-launch'));
  document.querySelector('.fx-firstparty-launch').click();
  const form=document.querySelector('.fx-assistant-form');
  const input=form.querySelector('input[name=message]');
  const replies=[];
  for(const question of ['Mitä te myytte?','Miten se toimii?','Mitä toi maksaa?','How much does it cost?','Vad kostar det?',
   'mitä teette','miksi','Vad gör ni?','Varför?','What do you do?','Why?']){
   const count=document.querySelectorAll('.fx-chat-bubble.bot').length;
   const started=performance.now();
   input.value=question;input.dispatchEvent(new Event('input',{bubbles:true}));
   form.requestSubmit();
   await until(()=>!input.disabled&&document.querySelectorAll('.fx-chat-bubble.bot').length>count);
   const bubble=Array.from(document.querySelectorAll('.fx-chat-bubble.bot')).at(-1);
   replies.push([bubble.firstChild.textContent,bubble.querySelector('.fx-assistant-copy')?.textContent,Math.round(performance.now()-started),Array.from(bubble.querySelectorAll("a,button"),el=>el.textContent)]);
  }
  return replies;
 }
 async function turns(){
  async function until(fn){
   for(let i=0;i<200;i++){if(fn())return;await new Promise(r=>setTimeout(r,40));}
   throw Error('Widget did not become ready');
  }
  await until(()=>document.querySelector('#respondo-ai-widget-preview')?.shadowRoot?.querySelector('.is-ready'));
  const root=document.querySelector('#respondo-ai-widget-preview').shadowRoot;
  const answers=[];
  for(const q of ['Mitä te myytte?','Miten se toimii?','Mitä toi maksaa?','How much does it cost?','Vad kostar det?',
   'mitä teette','miksi','Vad gör ni?','Varför?','What do you do?','Why?']){
   const started=performance.now();
   const input=root.querySelector('#input');
   input.value=q;root.querySelector('#form').requestSubmit();
   await until(()=>!input.disabled);
   answers.push([root.querySelectorAll('.msg.bot')[root.querySelectorAll('.msg.bot').length-1].textContent,root.querySelector('#humanHelp').textContent,Math.round(performance.now()-started)]);
  }
  return answers;
 }
 let response;
 for(let retry=0;retry<3;retry++){
  try{
   response=await send('Runtime.evaluate',{expression:'('+(live?productionTurns:turns).toString()+')()',awaitPromise:true,returnByValue:true},sessionId);
   const detail=response?.exceptionDetails?.exception?.description||'';
   if(!live&&retry===0&&detail.includes('Widget did not become ready')){
    const state=await send('Runtime.evaluate',{expression:'JSON.stringify([location.pathname,document.readyState,!!document.querySelector("#preview"),!!document.querySelector("#respondo-ai-widget-preview")])',returnByValue:true},sessionId);
    console.warn('Widget fixture not ready on first navigation; reloading fixture once',state.result.value);
    await navigate();
    continue;
   }
   break;
  }catch(e){if(!/context/i.test(e.message)||retry===2)throw e;}
 }
 if(response?.exceptionDetails)throw Error(response.exceptionDetails.exception?.description);
 const answers=response.result.value;
 console.log(JSON.stringify(answers));
 for(const [index,pattern] of [/asiakaspalvelubotin/i,/hyväksymiesi/i,/99 €\/kk/,/€99\/month/,/99 €\/mån/].entries())assert.match(answers[index][0],pattern);
 const topics=[/asiakaspalvelubot/i,/samoihin|iltaisin|viikonloppui|vähemmän/i,
    /kundtjänstbot/i,/samma|mindre tid|kvällar|helger/i,/chatbot/i,/less time|same questions|evenings|weekends|repetitive/i];
 assert.equal(answers.length,5+topics.length);
 for(const [index,pattern] of topics.entries()){
  const [answer,,ms,buttons]=answers[5+index];
  assert.match(answer,pattern);
  assert.ok(answer.length<=210&&ms<20000);
  assert.doesNotMatch([answer,...(buttons||[])].join(' '),/katso tuote|view product|visa produkt|kirjoita verkkosivustosi|enter your website|ange din webbplats/i);
 }
 assert.match(answers[2][1],live?/kopioi/i:/asiakaspalvelijaa/i);
 assert.match(answers[3][1],live?/copy/i:/person/i);
 assert.match(answers[4][1],live?/kopiera/i:/kundtjänsten/i);
 }
}finally{
 if(chrome.pid&&chrome.exitCode===null){chrome.kill();await once(chrome,'exit');}
 if(!live){server.close();server.closeAllConnections();}
 await rm(dir,{recursive:true,force:true,maxRetries:3});
}
