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
