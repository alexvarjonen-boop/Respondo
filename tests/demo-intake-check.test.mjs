import test from 'node:test';
import assert from 'node:assert/strict';
import {checkDemoIntake} from '../demo-intake-check.mjs';
import {importedFormTurn,websiteFormRows} from '../website-forms.mjs';
const url='https://company.example/quote';
const fields=[['Neliöt','number'],['Nimi','text'],['Ajankohta','date'],['Lisäpalvelut','checkbox',['Muuttolaatikot','Kalusteiden hävitys- tai kierrätyspalvelu']]];
const rows=websiteFormRows({url,websiteForms:[fields.map(([label,type,options=[]],index)=>({id:'1234567890abcdef',kind:'quote',label,type,index,total:fields.length,required:true,options}))]});
test('seller check completes a local conversation and reports missing forms',()=>{
 assert.deepEqual(checkDemoIntake(rows,url).ok,true);
 assert.equal(checkDemoIntake(rows,'https://different.example').ok,false);
});
test('date clarification and free text checkbox answers reach review',()=>{
 let state;
 const send=message=>{const r=importedFormTurn({state,message,rows,newId:'test',now:Date.UTC(2026,11,1)});state=r.state;return r;};
 send('Haluan tarjouksen');send('30');send('Testaaja');
 assert.match(send('15. päivä').answer,/Minkä kuun 15/);
 const choices=send('tammikuussa').formChoices;
 assert.equal(choices.multiple,true);
 assert.equal(state.values[2],'15.1.2027');
 assert.match(send('laatikot ja kierrätys').answer,/Muuttolaatikot; Kalusteiden/);
 assert.match(send('kyllä').lead.message,/vahvista toivottu ajankohta/);
});
