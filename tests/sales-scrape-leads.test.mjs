import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeScrapeInput,scrapeLeads,rankWithLocalAI,scoreSalesEvidence} from '../sales-scrape-leads.mjs';
const actor={id:'seller-a',admin:false};
const candidate={id:'1234567-8',name:'Test Oy',website:'https://example.test',verified:true,city:'Turku',phones:[{value:'+358401234567',source:'https://example.test'}],decisionMakers:[{value:'+358401234567',source:'https://example.test',role:'Owner / yrittäjä',score:95,name:'Test Person'}],emails:[],signals:['Tarjouspyyntöihin liittyvää sisältöä']};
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

test('later source failure preserves verified businesses instead of discarding search results',async()=>{
 let pages=0;
 const r=await scrapeLeads(opts({discover:async()=>{if(pages++)throw Object.assign(Error('PRH:n yrityshaku ei ole juuri nyt käytettävissä.'),{upstream:true});return {results:[candidate],nextOffset:1};}}));
 assert.equal(r.leads.length,1);assert.equal(r.partial,true);
});
test('industry errors are not mistaken for AI errors',async()=>{
 await assert.rejects(scrapeLeads(opts({discover:async()=>{throw Object.assign(Error('Toimialaa ei tunnistettu. Kokeile tarkempaa toimialan nimeä.'),{invalidIndustry:true});}})),{status:400,message:/Toimialaa ei tunnistettu/});
 await assert.rejects(scrapeLeads(opts({discover:async()=>{throw Object.assign(Error('Toimialaluokituksen palvelu ei vastaa.'),{upstream:true});}})),{status:502,message:/Toimialaluokituksen palvelu ei vastaa/});
});

test('global pipeline identities are checked after slow search and ranking',async()=>{
 for(const claimed of [{kind:'business',key:candidate.id},{kind:'name',key:'test'}]){
  const r=await scrapeLeads(opts({pool:{query:async(sql)=>{assert.match(sql,/FROM respondo_crm.pipeline_search_exclusions/);return {rows:[claimed]};}}}));
  assert.deepEqual(r.leads,[]);
 }
});

test('generic customer service number is never used as decision-maker contact',async()=>{const r=await scrapeLeads(opts({discover:async()=>({results:[{...candidate,decisionMakers:[],phones:[{value:'+35821234567',source:'https://example.test'}]}],nextOffset:null})}));assert.equal(r.leads[0].phone,'');assert.equal(r.leads[0].phone_source,'');});

test('fit scoring is bounded, explainable and does not invent affordability',()=>{
 const fit=scoreSalesEvidence({...candidate,industry:'43',signals:['Tarjouspyyntöihin liittyvää sisältöä','Mahdollinen verkkokauppa','Ajanvaraukseen liittyvää sisältöä','Tunnetun chat-palvelun tekninen viite','Tarjouspyyntöihin liittyvää sisältöä']});
 assert.equal(fit.score,90);
 assert.equal(fit.reasons.reduce((sum,r)=>sum+r.points,0),90);
 assert.equal(fit.chat_status,'detected');
 assert.equal(fit.pricing_fit,'unknown');
 assert.equal(fit.demand,'unverified');
 assert.equal(scoreSalesEvidence({}).score,0);
});
test('commercial evidence determines ranking rather than AI order or contact availability',async()=>{
 const stronger={...candidate,id:'1234567-9',name:'Strong Oy',decisionMakers:[],industry:'43',signals:['Tarjouspyyntöihin liittyvää sisältöä','Mahdollinen verkkokauppa']};
 const r=await scrapeLeads(opts({discover:async()=>({results:[candidate,stronger],nextOffset:null})}));
 assert.equal(r.leads[0].business_id,stronger.id);
 assert.ok(r.leads[0].lead_score>r.leads[1].lead_score);
 assert.equal(r.leads[0].pricing_fit,'unknown');
});

test('registry and website alone do not imply high commercial fit',()=>{
 const fit=scoreSalesEvidence({...candidate,industry:'43',signals:[]});
 assert.equal(fit.score,15);assert.equal(fit.benefit,'unknown');assert.equal(fit.interest,'unknown');
});
test('source-specific evidence and unknown chatbot capability remain distinct',()=>{
 const key='Tarjouspyyntöihin liittyvää sisältöä';
 const fit=scoreSalesEvidence({...candidate,signalSources:{[key]:['https://example.test/quote','javascript:alert(1)']}});
 assert.equal(fit.confidence,'sourced_signals');
 assert.deepEqual(fit.reasons.find(r=>r.id==='quote').sources,['https://example.test/quote']);
 assert.equal(fit.chat_capabilities,'unknown');
});

test('already reserved candidates are never sent to ranking',async()=>{
 let ranked=false;
 const r=await scrapeLeads(opts({pool:{query:async()=>({rows:[{kind:'business',key:candidate.id}]})},rank:async()=>{ranked=true;return []}}));
 assert.equal(ranked,false);
 assert.deepEqual(r.leads,[]);
 assert.equal(r.ai_used,false);
});

test('reservation made while ranking is running is excluded from returned results',async()=>{
 let queries=0,ranked=false;
 const r=await scrapeLeads(opts({pool:{query:async()=>({rows:++queries===1?[]:[{kind:'business',key:candidate.id}]})},rank:async({candidates})=>{ranked=true;assert.equal(candidates[0].id,candidate.id);return []}}));
 assert.equal(ranked,true);
 assert.equal(queries,2);
 assert.deepEqual(r.leads,[]);
});
