import test from 'node:test';
import assert from 'node:assert/strict';
import {app} from '../server.mjs';
test('public homepage is English and prior language URLs preserve campaign parameters',async t=>{
 const listener=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
 t.after(()=>new Promise((resolve,reject)=>listener.close(e=>e?reject(e):resolve())));
 const base='http://127.0.0.1:'+listener.address().port;
 for(const lang of ['fi','sv']){
  const r=await fetch(base+'/?lang='+lang+'&demo=1&ref=TEST',{redirect:'manual'});
  assert.equal(r.status,301);assert.equal(r.headers.get('location'),'/?demo=1&ref=TEST');
 }
 const page=await(await fetch(base+'/')).text();assert.match(page,/<html lang="en">/);assert.match(page,/<meta name="robots" content="index,follow/);
 const llms=await(await fetch(base+'/llms.txt')).text();assert.match(llms,/Website language: English/);assert.match(llms,/Customer conversations support Finnish, Swedish and English/);
 const retired=await fetch(base+'/asiakaspalvelubotti?lang=fi',{redirect:'manual'});assert.equal(retired.status,301);assert.equal(retired.headers.get('location'),'/');
});
