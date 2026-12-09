import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeScrapeInput,scrapeLeads,rankWithLocalAI} from '../sales-scrape-leads.mjs';
const actor={id:'seller-a',admin:false};
const candidate={id:'1234567-8',name:'Test Oy',website:'https://example.test',verified:true,city:'Turku',phones:[{value:'+358401234567',source:'https://example.test'}],emails:[],signals:['Tarjouspyyntöihin liittyvää sisältöä']};
test('input trims and clamps',()=>{
 assert.deepEqual(normalizeScrapeInput({niche:' x ',location:' Turku '}),{niche:'x',location:'Turku',count:10});
 assert.equal(normalizeScrapeInput({niche:'a'.repeat(100),location:'x',count:99}).niche.length,80);
 assert.equal(normalizeScrapeInput({niche:'x',location:'y',count:99}).count,15);
 assert.equal(normalizeScrapeInput({niche:'x',location:'y',count:0}).count,1);
 assert.throws(()=>normalizeScrapeInput({niche:'x'}),{status:400});
});
test('anonymous calls fail before any network request',async()=>{
 await assert.rejects(scrapeLeads({sales:null,input:{niche:'x',location:'y'},discover:()=>{throw Error('network');}}),{status:401});
});
function opts(extra={}){
 return {sales:actor,input:{niche:'Moving',location:'Turku',count:10},pool:{query:async()=>({rows:[]})},discover:async()=>({results:[candidate,{...candidate,id:'1234567-9',verified:false},{...candidate,id:'1234567-0',website:''}],nextOffset:null}),rank:async()=>[{id:candidate.id,observation_id:'quote',email:'fake@example.test'},{id:'invented',observation_id:'quote'}],...extra};
}
test('only verified candidates and source contacts, no AI inventions',async()=>{
 const r=await scrapeLeads(opts());
 assert.equal(r.leads.length,1);assert.equal(r.leads[0].company,'Test Oy');assert.equal(r.leads[0].email,'');assert.equal(r.leads[0].phone,'+358401234567');assert.equal(r.leads[0].niche,'Moving');assert.ok(r.partial);
});
test('exclusion is rechecked and AI failure returns evidence-based fallback',async()=>{
 const r=await scrapeLeads(opts({pool:{query:async()=>({rows:[{kind:'name',key:'test'}]})}}));assert.equal(r.leads.length,0);
 const f=await scrapeLeads(opts({rank:async()=>{throw Error('offline');}}));assert.equal(f.leads.length,1);assert.equal(f.ai_used,false);assert.ok(f.message);
});
test('upstream failure is reported clearly',async()=>{
 await assert.rejects(scrapeLeads(opts({discover:async()=>{throw Error('upstream');}})),{status:502});
});
test('unconfigured model is not called',async()=>{
 assert.equal(await rankWithLocalAI({endpoint:null,model:null}),null);
});
