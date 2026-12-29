import test from 'node:test';
import assert from 'node:assert/strict';
import {SALES_SECTION_RULES,SALES_SECTION_RESPONSE_SCHEMA,normalizeSalesSectionRequest,describeOffer,describeTestimonials,describeObjections,makeSalesSectionPrompt,loadSalesProof,validateSalesSectionResult,generateSalesSectionJson,writeSalesSection} from '../sales-write-section.mjs';
import {SALES_PAGE_SECTIONS,fmtMoney} from '../public/sales-logic.js';
import {HOUSE_STYLE_RULES} from '../sales-brand-context.mjs';
const actor={id:'seller-a',admin:false},id='11111111-2222-4333-8444-555555555555';
const offer={id,name:'Respondo AI',price:'250.00',promise:'Collect inquiries',transformation:'Less manual work',for_who:'Local companies',not_for:'Other users',included:[{name:'Chatbot',description:'Answers questions',value:100},{name:'Lead intake',description:'Collects details',value:50}]};
test('thirteen shared section IDs and request validation',()=>{
 assert.deepEqual(Object.keys(SALES_SECTION_RULES),SALES_PAGE_SECTIONS.map(s=>s.id));
 assert.deepEqual(normalizeSalesSectionRequest({offer_id:id,section:'headline'}),{offerId:id,section:'headline'});
 assert.throws(()=>normalizeSalesSectionRequest({offer_id:id,section:'bad'}),{message:'Unknown sales page section.'});
 assert.throws(()=>normalizeSalesSectionRequest({offer_id:'bad',section:'headline'}),{status:404});
});
test('offer, proof, objections and ordered prompt',()=>{
 const t=[{quote:'Actual words.',client_name:'Test',result:'Saved time'}],o=[{objection:'Too expensive?',answer:'Explain included items'}];
 assert.ok(describeOffer(offer).includes('Price: '+fmtMoney(250)));assert.ok(describeOffer(offer).includes('Total stated value: '+fmtMoney(150)));
 assert.equal(describeTestimonials(t),'"Actual words." — Test [Saved time]');assert.equal(describeObjections(o),'Too expensive? → Explain included items');
 assert.equal(describeTestimonials([]),'none yet');assert.equal(describeObjections([]),'none yet');
 const prompt=makeSalesSectionPrompt({context:'Agency: Respondo AI',offer,testimonials:t,objections:o,section:'faq'});
 const sections=['AGENCY','OFFER','TESTIMONIALS','LOGGED OBJECTIONS','SECTION TO WRITE:'].map(s=>prompt.indexOf('\n\n'+s+'\n\n'));
 assert.ok(sections.every((v,i)=>v>=0&&(i===0||v>sections[i-1])));
 assert.ok(prompt.includes(SALES_SECTION_RULES.faq)&&prompt.includes(HOUSE_STYLE_RULES));
});
test('proof queries scoped to writer, relevant offer, limits and newest first',async()=>{
 const calls=[],pool={connect:async()=>({query:async(sql,params)=>{calls.push({sql,params});return {rows:[]};},release(){}})};
 assert.deepEqual(await loadSalesProof(pool,{id:'admin',admin:true},id),{testimonials:[],objections:[]});
 assert.deepEqual(calls[2].params,['admin',id]);assert.match(calls[2].sql,/offer_id IS NULL OR offer_id=\$2::uuid/);assert.match(calls[2].sql,/ORDER BY created_at DESC,id LIMIT 10/);
 assert.deepEqual(calls[3].params,['admin']);assert.match(calls[3].sql,/ORDER BY created_at DESC,id LIMIT 15/);
 assert.equal(calls.at(-1).sql,'COMMIT');
});
test('structured response and basic format constraints',()=>{
 assert.deepEqual(validateSalesSectionResult({content:' A useful result. '},'headline'),{content:'A useful result.'});
 assert.throws(()=>validateSalesSectionResult({content:'word '.repeat(13)},'headline'),{status:502});
 assert.throws(()=>validateSalesSectionResult({content:'- One\n- Two'},'value_snapshot'),{status:502});
 assert.deepEqual(validateSalesSectionResult({content:'- One\n- Two\n- Three'},'value_snapshot'),{content:'- One\n- Two\n- Three'});
 assert.throws(()=>validateSalesSectionResult({content:' '},'faq'),{status:502});
});
test('authenticated offer lookup precedes model; returns only content',async()=>{
 const options={sales:actor,input:{offer_id:id,section:'headline'},loadOffer:async(p,s,kind,key)=>{assert.equal(s,actor);assert.equal(kind,'offer');assert.equal(key,id);return offer;},loadContext:async()=>({context:'Agency: Respondo AI'}),loadProof:async()=>({testimonials:[],objections:[]}),generate:async({prompt})=>{assert.ok(prompt.includes('Respondo AI'));return {content:'Less manual customer service work'};}};
 assert.deepEqual(await writeSalesSection(options),{content:'Less manual customer service work'});
 await assert.rejects(writeSalesSection({...options,sales:null}),{status:401});
 await assert.rejects(writeSalesSection({...options,loadOffer:async()=>null,generate:async()=>{throw Error('not called');}}),{status:404,message:'Offer not found.'});
 await assert.rejects(writeSalesSection({...options,generate:async()=>{throw Error('offline');}}),{status:502});
});
test('Ollama schema and clear configuration failures',async()=>{
 let body;
 const result=await generateSalesSectionJson({prompt:'Test',endpoint:'http://localhost:11434',model:'test',fetcher:async(url,options)=>{assert.equal(url.href,'http://localhost:11434/api/generate');body=JSON.parse(options.body);return {ok:true,json:async()=>({response:'{"content":"Hello"}'})};}});
 assert.deepEqual(body.format,SALES_SECTION_RESPONSE_SCHEMA);assert.deepEqual(result,{content:'Hello'});
 await assert.rejects(generateSalesSectionJson({prompt:'Test',endpoint:null,model:null}),{status:503});
 await assert.rejects(generateSalesSectionJson({prompt:'x'.repeat(32001),endpoint:'http://localhost:11434',model:'test'}),{status:413});
});
