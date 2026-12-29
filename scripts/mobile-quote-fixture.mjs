import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

// Only HTTP replies are fixtures. The page uses the shipped demo and CSS.
export async function mobileFixture(req,res){
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(pathname==='/mobile'){
  res.setHeader('content-type','text/html');
  return res.end('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/cinematic-demo.css"><main id="demo"></main><script type="module">import {mountCinematicDemo} from "/cinematic-demo.js"; mountCinematicDemo(document.querySelector("main"),{lang:"fi"});</script>');
 }
 if(/^\/[a-z][a-z0-9-]+\.(?:mjs|js|css)$/.test(pathname)){
  try{const data=await readFile(new URL('../public'+pathname,import.meta.url));res.setHeader('content-type',pathname.endsWith('.css')?'text/css':'text/javascript');return res.end(data);}catch{}
 }
 res.setHeader('content-type','application/json');
 if(pathname==='/api/public/demo-import-website')return res.end(JSON.stringify({ok:true,demoImportId:'fixture',candidates:[{title:'fixture'}],pagesScanned:1,factsFound:1}));
 if(pathname==='/api/public/demo-chat'){
  let data='';for await(const chunk of req)data+=chunk;const {message}=JSON.parse(data);
  const responses={
   Aloita:{answer:'Valitse palvelut',formChoices:{labels:['Laatikot','Kierrätys'],multiple:true}},
   'Laatikot; Kierrätys':{answer:'Liitä kuva',requestPhotos:true},
   '1 kuvaa liitetty':{answer:'Tarkista 30 m²',editChoices:[{label:'Pinta-ala',value:'edit 1'}]},
   'edit 1':{answer:'Anna uusi pinta-ala'},
   '50':{answer:'Vahvistetaanko 50 m²?'},
   'kyllä':{answer:'Demo valmis',teamPreview:'Laatikot, kierrätys · 50 m²'}
  };
  return res.end(JSON.stringify({formToken:'fixture',language:'fi',...responses[message]}));
 }
 res.writeHead(404).end();
}

export async function mobileTurns(send,sessionId){
 const cdp=(method,params)=>send(method,params,sessionId);
 async function evaluate(expression){
  const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||'Browser error');
  return r.result.value;
 }
 async function wait(expression){
  for(let i=0;i<100;i++){if(await evaluate(expression))return;await new Promise(r=>setTimeout(r,60));}
  throw Error('Mobile check timed out: '+expression+' · '+await evaluate('JSON.stringify({body:document.body.innerText.slice(-600),input:document.querySelector(".ri-demo-chat-input")?.value,events:window.fixtureEvents})'));
 }
 async function tap(label){
  const query='[...document.querySelectorAll("button,summary")].find(b=>b.textContent.trim()==='+JSON.stringify(label)+' && b.getClientRects().length)';
  await wait('Boolean('+query+')');
  await evaluate(query+'.scrollIntoView({block:"center",behavior:"instant"})');
  await evaluate("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))");
  const pt=await evaluate('(()=>{const b='+query+';const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;const v=visualViewport;return b.contains(document.elementFromPoint(x,y))?{x:(x-v.offsetLeft)*v.scale,y:(y-v.offsetTop)*v.scale}:null;})()');
  assert.ok(pt,label+' must be reachable by touch');
  await evaluate('window.fixtureEvents.push('+JSON.stringify([label,pt])+')');
  await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]});
  await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }
 async function submit(value=''){
  await evaluate('(()=>{const input=document.querySelector(".ri-demo-chat-input"); input.value='+JSON.stringify(value)+';input.form.requestSubmit(input.form.querySelector("[type=submit]"));})()');
 }
 await cdp('Page.bringToFront');
 await wait('!!document.querySelector(".ri-demo-chat-input")');
 await evaluate(`(()=>{window.fixtureEvents=[];for(const ev of ['click','submit','touchstart','touchend','invalid'])document.addEventListener(ev,e=>window.fixtureEvents.push([ev,e.target.tagName,e.target.className,e.touches?.[0]?.clientX,e.touches?.[0]?.clientY,visualViewport.scale,visualViewport.offsetTop]),true);})()`);
 await submit('Aloita');await tap('Laatikot');await tap('Kierrätys');await tap('Valmis');
 await wait('document.body.innerText.includes("Liitä kuva")');
 await evaluate(`(async()=>{const canvas=document.createElement('canvas');canvas.width=canvas.height=300;
  const blob=await new Promise(r=>canvas.toBlob(r));const transfer=new DataTransfer();transfer.items.add(new File([blob],'test.png',{type:'image/png'}));
  const picker=document.querySelector('input[type=file][multiple]');picker.files=transfer.files;picker.dispatchEvent(new Event('change'));})()`);
 await submit();await tap('Muokkaa tietoa');await tap('Pinta-ala');await wait('document.body.innerText.includes("Anna uusi pinta-ala")');
 await submit('50');await wait('document.body.innerText.includes("Vahvistetaanko 50 m²?")');await submit('kyllä');
 await tap('Näytä mitä tiimini saisi');
 await wait('Array.from(document.querySelectorAll("details[open]")).some(d=>d.textContent.includes("50 m²")&&d.querySelector("img"))');
 console.log('Mobile quote controls, photo attachment, summary correction and team preview passed.');
}
