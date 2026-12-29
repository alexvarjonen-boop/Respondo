import test from 'node:test';
import assert from 'node:assert/strict';
import {generateGroundedAnswer,chatActions,splitIndependentCustomerQuestions} from '../server.mjs';

test('ordinary answer entry point handles a published entrance and a missing pet policy',async()=>{
 const rows=[{id:'door',approved:true,category:'Yhteystiedot',title:'Sisäänkäynti',answer:'Sisäänkäynti on sisäpihan puolella.',source_url:'https://example.fi/kaynti',source_type:'website'}];
 const ask=message=>generateGroundedAnswer({rows,message,lang:'fi',history:[],disableAIFallback:true});
 const location=await ask('Mistä ovesta?');
 assert.equal(location.answer,rows[0].answer);assert.deepEqual(location.sourceIds,['door']);
 const pets=await ask('Voiko koiran ottaa mukaan?');
 assert.equal(pets.handoff,true);assert.match(pets.answer,/vahvistettua tietoa/);
});

test('existing booking support does not offer a fresh booking and multi-question Finnish splits naturally',()=>{
 const rows=[{title:'Ajanvarauslinkki',answer:'https://example.fi/ajanvaraus',source_type:'profile',approved:true}];
 const actions=chatActions(rows,'Haluan siirtää huomisen ajan',false,'fi');
 assert.ok(actions.some(a=>a.type==='contact'));assert.ok(actions.every(a=>a.type!=='booking'));
 assert.equal(splitIndependentCustomerQuestions('Missä te ootte, pääseekö autolla ja tarviiko varata aika?').length,3);
});
