import test from 'node:test';
import assert from 'node:assert/strict';
import {supportPurpose,durationFollowup,publishedSupportInstruction,asksPetPolicy} from '../support-routing.mjs';
import {salesTurn} from '../sales-conversation.mjs';
import {intakeCapabilityAnswer} from '../intake-interruption.mjs';
test('general service and post-sale requests do not start an intake',()=>{
 for(const q of ['Tarvitsen sateeseen sopivat kengät alle 100 eurolla','Haluan siirtää huomisen ajan','Työn jälki jäi epätasaiseksi']){
  assert.ok(supportPurpose(q));assert.equal(salesTurn({message:q,knowledge:[],newId:'test'}),null);
 }
});
test('oiling question is answered from a verified service; another merchant cannot imply availability',()=>{
 const row={title:'Terassin öljyäminen',answer:'Öljyämme myös terasseja.',approved:true,source_type:'website'};
 assert.match(intakeCapabilityAnswer('Öljyättekö myös terasseja?',[row]),/Öljyämme/);
 assert.equal(intakeCapabilityAnswer('Öljyättekö myös terasseja?',[]),null);
});
test('duration refers to the previous service, instructions keep branch scope',()=>{
 const r={id:'a',title:'Terassin pesu',answer:'Pesu kestää noin 2 tuntia.'};
 assert.equal(durationFollowup('Kauanko siinä menee?',[{question:'Terassin pesu',answer:'Kyllä.'}],[r]).answer,r.answer);
 assert.equal(durationFollowup('Kauanko siinä menee?',[],[r]),null);
 const door={id:'b',title:'Sisäänkäynti Turku',answer:'Sisäänkäynti on sisäpihalla.'};
 assert.equal(publishedSupportInstruction('Mistä ovesta?',[door],'fi'),null);
 assert.equal(publishedSupportInstruction('Turku, mistä ovesta?',[door],'fi').answer,door.answer);
 assert.equal(asksPetPolicy('Voiko koiran ottaa mukaan?'),true);
});
import {serviceAdvice} from '../support-routing.mjs';
import {servicePriceReply} from '../quote-quality.mjs';
import {saveConversationFeedback} from '../conversation-feedback.mjs';
test('comparison, problem description, published starting price and aftermarket care',()=>{
 const rows=[{id:'a',title:'Peruspesu',answer:'Pesemme pinnan.'},{id:'b',title:'Tehopesu',answer:'Puhdistamme myös saumat.'}];
 assert.deepEqual(serviceAdvice('Mitä eroa on peruspesulla ja tehopesulla?',rows,'fi').sourceIds,['a','b']);
 const wash={id:'wash',title:'Terassin pesu',answer:'Pesemme liukkaat ja vihreät terassit.'};
 assert.equal(serviceAdvice('Terassi on vihreä ja liukas',[wash],'fi').answer,wash.answer);
 assert.equal(servicePriceReply('Paljonko pesu maksaa?',[{title:'Palvelut: Pesu',answer:'Pesu alkaen 89 €',approved:true}]).answer,'Pesu alkaen 89 €');
 assert.equal(publishedSupportInstruction('Milloin voin laittaa kalusteet takaisin?',[{title:'Hoito-ohje',answer:'Noudata öljypakkauksen kuivumisaikaa.'}],'fi').answer,'Noudata öljypakkauksen kuivumisaikaa.');
});
test('resolution votes stay distinct from helpfulness, scoped and idempotent',async()=>{
 const id='00000000-0000-4000-8000-000000000001';
 const db={query:async(sql,params)=>{
  assert.match(sql,/UPDATE conversations/);assert.match(sql,/tenant_id=\$1 AND id=\$2 AND visitor_ref=\$3 AND customer_resolved IS NULL/);
  assert.deepEqual(params,[id,id,'visitor-123',false]);return {rowCount:1};
 }};
 assert.deepEqual(await saveConversationFeedback(db,id,'visitor-123',{conversationId:id,resolved:false}),{recorded:true});
 await assert.rejects(saveConversationFeedback(db,id,'visitor-123',{conversationId:id,resolved:'yes'}),TypeError);
});
import {groundedBudgetProductAnswer} from '../product-budget.mjs';
test('rain shoes under a hundred require published waterproofing and an in-budget price',()=>{
 const shoe=(name,price)=>({name,price,productType:'kengät',currency:'EUR',row:{id:name,approved:true}});
 const reply=groundedBudgetProductAnswer([shoe('Sandaali',60),shoe('Vedenpitävä kenkä',89),shoe('Sadekenkä',110)],'Tarvitsen sateeseen sopivat kengät alle satasella','fi');
 assert.deepEqual(reply.sourceIds,['Vedenpitävä kenkä']);
});
