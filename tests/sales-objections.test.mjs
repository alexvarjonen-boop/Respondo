import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseMainOffer,loadObjectionOffers,makeObjectionPrompt,OBJECTION_TASK,validateObjectionContent,objectionContent} from '../sales-objection-content.mjs';
import {saveObjectionAnswer} from '../sales-offer-proof.mjs';
import {fetchObjections,OBJECTION_EXPORT_FIELDS} from '../public/sales-objections.js';
import {HOUSE_STYLE_RULES} from '../sales-brand-context.mjs';
const actor={id:'seller-a',admin:false},id='11111111-2222-4333-8444-555555555555';
const objection={id,objection:'Too expensive',source:'sales_call',answer:'Old'};
test('main offer selected from newest five',()=>{
 const rows=Array.from({length:6},(_,i)=>({name:String(i),is_main:i===3}));
 assert.equal(chooseMainOffer(rows).name,'3');assert.equal(chooseMainOffer(rows.map((r,i)=>({...r,is_main:i===5}))).name,'0');assert.equal(chooseMainOffer([]),null);
});
test('exact task, shared style and structured context',()=>{
 const p=makeObjectionPrompt({context:'Agency: Respondo AI',offer:{name:'Chatbot',price:250,promise:'Support'},objection});
 assert.ok(p.includes('AGENCY\n\nAgency: Respondo AI'));assert.ok(p.includes('MAIN OFFER\n\nName: Chatbot'));assert.ok(p.includes('[Sales call] "Too expensive"'));assert.ok(p.includes(OBJECTION_TASK)&&p.includes(HOUSE_STYLE_RULES));
 assert.throws(()=>validateObjectionContent({content:'word '.repeat(120)}),{status:502});
 assert.deepEqual(validateObjectionContent({content:' A useful answer. '}),{content:'A useful answer.'});
});
test('authorization and missing objection before generation',async()=>{
 const options={sales:actor,input:{objection_id:id},loadObjection:async(p,s,k,key)=>{assert.equal(s,actor);assert.equal(k,'objection');assert.equal(key,id);return objection;},loadContext:async()=>({context:'Brand'}),loadOffers:async()=>[],generate:async()=>({content:'Answer'})};
 assert.deepEqual(await objectionContent(options),{content:'Answer'});
 await assert.rejects(objectionContent({...options,sales:null}),{status:401});
 await assert.rejects(objectionContent({...options,loadObjection:async()=>null}),{status:404,message:'Objection not found.'});
});
test('offer query isolated to actor and five records',async()=>{
 const calls=[],pool={connect:async()=>({query:async(sql,params)=>{calls.push({sql,params});return {rows:[]};},release(){}})};
 await loadObjectionOffers(pool,{id:'admin',admin:true});assert.deepEqual(calls[2].params,['admin']);assert.match(calls[2].sql,/ORDER BY created_at DESC,id LIMIT 5/);
});
test('answer compare and set preserves other fields',async()=>{
 const calls=[],pool={connect:async()=>({query:async(sql,params)=>{calls.push({sql,params});return {rows:sql.startsWith('SELECT * FROM')?[objection]:sql.startsWith('UPDATE ')?[{...objection,answer:params[3]}]:[]};},release(){}})};
 const r=await saveObjectionAnswer(pool,actor,id,{content:'New\nAnswer',expected_content:'Old'});assert.equal(r.answer,'New\nAnswer');assert.equal(r.objection,objection.objection);assert.match(calls[2].sql,/FOR UPDATE/);
 await assert.rejects(saveObjectionAnswer(pool,actor,id,{content:'New',expected_content:'Stale'}),{status:409});assert.equal(calls.at(-1).sql,'ROLLBACK');
});
test('CSV fields and paginated newest first',async()=>{
 assert.deepEqual(OBJECTION_EXPORT_FIELDS,['objection','source','answer']);let n=0;const rows=Array.from({length:200},(_,i)=>({id:String(i),created_at:'2026-12-08'}));const r=await fetchObjections(async()=>({objections:++n===1?rows:[{id:'new',created_at:'2026-12-09'}]}));assert.equal(r.length,201);assert.equal(r[0].id,'new');
});
