import test from 'node:test';
import assert from 'node:assert/strict';
import {websiteFormRows,importedFormTurn} from '../website-forms.mjs';
import {checkDemoIntake} from '../demo-intake-check.mjs';
import {demoFormReply} from '../demo-form-continuation.mjs';
const url='https://company.example';
const rows=['quote','booking','contact'].flatMap((kind,n)=>websiteFormRows({url:url+'/'+kind,websiteForms:[['Pinta-ala','Nimi'].map((label,index)=>({id:String(n).repeat(16),kind,index,total:2,label,type:index?'text':'number',required:true,options:[]}))]}));
test('route selection survives a demo continuation and opens the booking request',()=>{
 let token;
 const send=message=>{let r=demoFormReply({scope:url,secret:'test',rows,token,message});token=r.formToken;return r;};
 assert.equal(send('Tarvitsen pihatöitä').formChoices.labels.length,3);
 assert.match(send('Ajanvaraus').answer,/Pinta-ala/);
 assert.match(send('en tiedä').answer,/pituuden/);
 send('5 × 6 m');
 const review=send('Testaaja');
 assert.match(review.answer,/Pinta-ala: 30/);
 send(review.editChoices[0].value);send('en tiedä');const revised=send('en tiedä');
 assert.match(revised.answer,/Pinta-ala arvioitava/);
 assert.equal(checkDemoIntake(rows,url).forms.filter(r=>r.ok).length,3);
});
test('explicit booking alone selects booking and only confirmation creates a request',()=>{
 const turn=(message,state)=>importedFormTurn({message,state,rows,newId:'sample'});
 let r=turn('Haluan varata ajan');assert.equal(r.state.schema[0].kind,'booking');
 r=turn('30',r.state);r=turn('Testi',r.state);
 assert.equal(r.lead,undefined);assert.match(turn('kyllä',r.state).lead.message,/Varauspyyntö/);
});
