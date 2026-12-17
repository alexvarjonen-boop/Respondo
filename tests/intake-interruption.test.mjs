import test from 'node:test';
import assert from 'node:assert/strict';
import {isIntakeSideQuestion,intakeCapabilityAnswer} from '../intake-interruption.mjs';
import {salesTurn} from '../sales-conversation.mjs';
import {importedFormTurn,extractWebsiteForms,websiteFormRows} from '../website-forms.mjs';
test('question prefixes in three languages, with or without punctuation',()=>{
 for(const q of ['voitteko myös öljytä pesun jälkeen','onnistuuko tämä','can you also oil it','kan ni också olja terrassen','paljonko tämä maksaa','Miten teette tämän?'])assert.ok(isIntakeSideQuestion(q),q);
 for(const a of ['50m2 terassi 3 porrasta','ensi viikolla','Testi Asiakas','Turku','omakotitalo','next week?','3','muuttolaatikot, kierrätyspalvelu'])assert.equal(isIntakeSideQuestion(a),false,a);
});
test('capability answer needs affirmative approved source evidence, not merely washing',()=>{
 const row={title:'Terassin pesut',answer:'Terassin pesut: Pesemme ja öljyämme terassit huolellisesti.',approved:true,source_type:'website'};
 const q='voitteko myös öljytä pesun jälkeen';
 assert.match(intakeCapabilityAnswer(q,[row]),/Kyllä!.*öljyämme/);
 assert.equal(intakeCapabilityAnswer(q,[{...row,answer:'Pesemme terassit huolellisesti.'}]),null);
 assert.equal(intakeCapabilityAnswer(q,[{...row,answer:'Emme öljyä terasseja.'}]),null);
 assert.equal(intakeCapabilityAnswer(q,[{...row,approved:false}]),null);
});
