import test from 'node:test';
import assert from 'node:assert/strict';
import {app} from '../server.mjs';
test('Finnish buyer content has strong visible language-matched entry points without hiding other locales',async t=>{
 const listener=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
 t.after(()=>new Promise((resolve,reject)=>listener.close(e=>e?reject(e):resolve())));
 const base='http://127.0.0.1:'+listener.address().port;
 const fi=await(await fetch(base+'/?lang=fi')).text();
 assert.match(fi,/<title>AI-chatbot yrityksille/);
 assert.match(fi,/AI-chatbot yrityksesi verkkosivuille/);
 assert.match(fi,/\/tietosuoja\?lang=fi/);
 for(const lang of ['sv','en']){
  const page=await(await fetch(base+'/?lang='+lang)).text();
  assert.match(page,/<meta name="robots" content="index,follow/);
  assert.match(page,new RegExp('<html lang="'+lang+'">'));
 }
 const llms=await(await fetch(base+'/llms.txt')).text();
 assert.ok(llms.indexOf('## Suomenkielinen palvelukuvaus')<llms.indexOf('## Core capabilities'));
 assert.doesNotMatch(llms,/\/asiakaspalvelubotti\?lang=fi/);
 const retired=await fetch(base+'/asiakaspalvelubotti?lang=fi',{redirect:'manual'});
 assert.equal(retired.status,301);
 assert.equal(retired.headers.get('location'),'/?lang=fi');
});
