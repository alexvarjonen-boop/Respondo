import test from 'node:test';
import assert from 'node:assert/strict';
import {importedFormTurn,websiteFormRows} from '../website-forms.mjs';
import {unreadForm,changedFormFields} from '../form-review.mjs';
import {customerNotes,conflictingArea,scopedMove} from '../intake-details.mjs';
const url='https://demo.test/muutto';
const rows=labels=>websiteFormRows({url,websiteForms:[labels.map((label,index)=>({id:'aaaaaaaaaaaaaaaa',index,total:labels.length,label,kind:'quote',options:[],required:true,type:'text'}))]});
test('moving facts are scoped to each address; owner question precedes confirmation',()=>{
 const form=rows(['Mistä – Kerros','Mistä – Hissi','Mihin – Hissi','Mihin – Kerros']);
 let state;const send=message=>{let r=importedFormTurn({rows:form,state,message,newId:'fixture',ownerRule:{service:'muutto',question:'Kuinka pitkä kantomatka on?'}});state=r.state;return r;};
 send('Haluan tarjouksen muuttopalvelusta');
 let r=send('Lähtö on kolmannessa kerroksessa ilman hissiä, uudessa talossa on hissi.');
 assert.deepEqual(state.values,{0:'3',1:'Ei',2:'Kyllä'});assert.equal(state.index,3);
 assert.equal(send('2').answer,'Kuinka pitkä kantomatka on?');
 r=send('15 metriä');assert.match(r.answer,/15 metriä/);assert.match(send('kyllä').lead.message,/kantomatka on\? 15 metriä/);
});
test('customer role, preference, discrepancy, unread and changed fields',()=>{
 assert.equal(scopedMove('Uudessa talossa 3. kerros')['mihin floor'],'3');
 assert.ok(customerNotes('Öljyn ostan itse').supplied);assert.ok(customerNotes('laittakaa mieluummin tekstari neljän jälkeen').contact);
 assert.deepEqual(conflictingArea('Mitat ovat 5 × 8 m','30 m²'),['30','40']);
 assert.equal(unreadForm('<iframe src="https://tally.so/embed/example"></iframe>',url,[]).url,url);
 assert.deepEqual(changedFormFields(rows(['Nimi']),rows(['Nimi','Kantomatka']),new Set([url])).map(x=>x.field),['Kantomatka']);
});
