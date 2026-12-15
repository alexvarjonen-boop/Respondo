import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { app } from '../server.mjs';

const client=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const serverCode=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');

test('guides route handles trailing slash and does not collide with the public/guides feed directory',async(t)=>{
  const listener=await new Promise(resolve=>{const srv=app.listen(0,'127.0.0.1',()=>resolve(srv));});
  t.after(()=>new Promise((resolve,reject)=>listener.close(err=>err?reject(err):resolve())));
  const origin='http://127.0.0.1:'+listener.address().port;

  for(const [pathname,lang,title] of [
    ['/guides?lang=fi','fi','AI-asiakaspalvelun oppaat'],
    ['/guides/?lang=fi','fi','AI-asiakaspalvelun oppaat'],
    ['/guides?lang=sv','sv','Guider till AI-kundservice'],
    ['/guides/?lang=en','en','Guides to AI customer support'],
    ['/guides/?lang=sv','sv','Guider till AI-kundservice'],
    ['/guides?lang=en','en','Guides to AI customer support'],
    ['/guides/ai-customer-service-chatbot?lang=fi','fi','AI-asiakaspalvelubotti']
  ]){
    const response=await fetch(origin+pathname,{redirect:'manual'});
    assert.equal(response.status,301,'Retired route must redirect: '+pathname);
    assert.equal(response.headers.get('location'),'/?lang='+lang);
    assert.match(response.headers.get('x-robots-tag')||'',/noindex/i);
  }

  const feed=await fetch(origin+'/guides/feed.xml',{redirect:'manual'});
  assert.equal(feed.status,410,'Retired RSS feed must not be discoverable');
  assert.equal(await feed.text(),'Gone');
});

test('browser handles trailing slash and metadata without falling into 404',()=>{
  assert.ok(client.includes("const path = location.pathname.replace(/\\/+$/, '') || '/';"));
  assert.ok(serverCode.includes('redirect:false,'));
  assert.match(client,/GLOBAL_GUIDE_PATHS\.includes\(path\)/);
});
