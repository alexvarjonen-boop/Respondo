import test from 'node:test';
import assert from 'node:assert/strict';
import {servicePriceReply,scopeChange,datedPreference,staffSummary} from '../quote-quality.mjs';
import {importedFormTurn,websiteFormRows} from '../website-forms.mjs';
import {salesTurn} from '../sales-conversation.mjs';
const date=Date.UTC(2026,11,20,10);
test('minimum charge conflicts omit amounts until confirmed and team review takes precedence',()=>{
 const rows=[90,120].map((n,i)=>({title:'Hinnasto',answer:'Minimiveloitus '+n+' €',source_url:'https://example.test/'+i,approved:true}));
 const ask='Mikä on minimiveloitus?';
 assert.doesNotMatch(servicePriceReply(ask,rows,{}).answer,/90|120/);
 assert.match(servicePriceReply(ask,rows,{minimum:90}).answer,/90/);
 assert.doesNotMatch(servicePriceReply(ask,rows,{minimum:90,prices:'review'}).answer,/90|120/);
});
test('dates and explicit service exceptions survive review',()=>{
 assert.equal(datedPreference('ensi tiistaina tai torstaina',date),'ensi tiistaina (22.12.2026) tai torstaina (24.12.2026)');
 assert.equal(scopeChange('jätetään öljyäminen sittenkin pois'),'öljyäminen');
 const s={phase:'confirm',id:'s',expires:date+1000,fields:['scope','timing'],values:{scope:'Pesu ja öljyäminen',timing:'ensi tiistaina tai torstaina'},addons:['öljytä'],initial:'pesu ja öljyäminen',lang:'fi'};
 const r=salesTurn({state:s,message:'jätetään öljyäminen sittenkin pois',now:date});
 assert.match(r.answer,/Rajattu pois: öljyäminen/);assert.equal(r.state.values.scope,'Pesu');assert.deepEqual(r.state.addons,[]);
 assert.match(staffSummary(r.state),/Excluded/);
});
test('two sites yield two separately confirmed leads with distinct IDs',()=>{
 const url='https://company.example/quote',rows=websiteFormRows({url,websiteForms:[['Palvelu','Sähköposti'].map((label,index)=>({id:'aaaaaaaaaaaaaaaa',kind:'quote',label,type:index?'email':'text',required:true,options:[],index,total:2}))]});
 let s,seq=0;const send=message=>{let r=importedFormTurn({rows,state:s,message,newId:'id'+(++seq)});s=r?.state;return r;};
 assert.match(send('Meille terassin pesu Turkuun ja mökille rännien puhdistus Paraisille').answer,/erilliset tarjoukset/);
 send('kyllä');if(s.index===0)send('Terassin pesu');send('test@example.test');let first=send('kyllä');
 assert.ok(first.lead);assert.doesNotMatch(first.lead.message,/rännien/);
 if(s.index===0)send('Rännien puhdistus');send('test@example.test');let second=send('kyllä');
 assert.ok(second.lead);assert.notEqual(first.lead.id,second.lead.id);assert.doesNotMatch(second.lead.message,/terassin/i);
});
