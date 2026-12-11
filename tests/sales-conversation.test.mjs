import test from 'node:test';
import assert from 'node:assert/strict';
import {salesTurn,applyDynamicSalesFields,planLocalSalesFields} from '../sales-conversation.mjs';
function flow(messages,lang='fi',context=''){
 let state=null, turns=[];
 for(const message of messages){
  const turn=salesTurn({state,message,lang,context,newId:'00000000-0000-4000-8000-000000000001',now:1});
  turns.push(turn);state=turn?.state??null;
 }
 return turns;
}
test('Finnish renovation request collects full scope and saves only after explicit confirmation',()=>{
 const turns=flow(['Haluaisin remontoida kylpyhuoneen','kyllä','Kylpyhuone ja sauna','Esimerkkikatu 1, Espoo','6 m² ja 3 m²','Helmikuussa','On kuvia','Testi Asiakas','test@example.com','kyllä','kyllä']);
 assert.ok(turns[0].append);
 assert.ok(turns.slice(0,9).every(t=>!t.lead));
 assert.match(turns[8].answer,/Saanko lähettää/);
 assert.match(turns[9].lead.message,/Esimerkkikatu 1/);
 assert.match(turns[9].lead.message,/6 m²/);
 assert.match(turns[9].lead.message,/Helmikuussa/);
 assert.equal(turns[9].lead.contact,'test@example.com');
 assert.equal(turns[10].lead,undefined);
});
test('routine questions and order support do not activate sales',()=>{
 for(const message of ['Mitkä ovat aukioloaikanne?','Mikä on tilausnumero?','Palautus ja hinta-arvio','What is your address?','När öppnar ni?']){
  assert.equal(salesTurn({message,newId:'test',now:1}),null);
 }
});
test('declining offer clears draft without creating a lead',()=>{
 const turns=flow(['Haluaisin tarjouksen','ei']);
 assert.equal(turns[1].state,null);assert.equal(turns[1].lead,undefined);
});
test('English moving flow collects both addresses and validates contact',()=>{
 const turns=flow(['I need a moving service','yes','1 Example Street','2 Example Street','50 m²','2nd floor with lift','No','January','Test Customer','invalid','test@example.com','yes'],'en');
 assert.match(turns[9].answer,/valid email/);
 assert.match(turns[11].lead.message,/1 Example Street/);
 assert.match(turns[11].lead.message,/2 Example Street/);
});
test('Swedish driving school flow respects refusal at final confirmation',()=>{
 const turns=flow(['Jag vill ta körkort','ja','B','Åbo','Januari','Test Kund','040 1234567','nej'],'sv');
 assert.match(turns[6].answer,/Svara ja eller nej/);
 assert.equal(turns[7].lead,undefined);
 assert.equal(turns[7].state,null);
});
test('expired draft cannot submit a lead',()=>{
 const start=flow(['Haluaisin tarjouksen','kyllä'])[1].state;
 assert.equal(salesTurn({state:start,message:'kyllä',newId:'new',now:90000000}),null);
});
test('unrelated question during collection leaves field unfilled',()=>{
 const start=flow(['Haluaisin tarjouksen','kyllä'])[1].state;
 const turn=salesTurn({state:start,message:'Onko teillä auki huomenna?',newId:'new',now:2});
 assert.ok(turn.append);assert.equal(turn.state.index,0);
});

test('unlisted business gets relevant fields from its own approved knowledge',()=>{
 const turn=salesTurn({message:'Tarvitsen painotuotteita',knowledge:['Painotalo: tilausmäärä, materiaalivaatimus, toimitusaika'],newId:'id',now:1});
 assert.ok(turn.state.fields.includes('quantity'));
 assert.ok(turn.state.fields.includes('specification'));
 assert.ok(turn.state.fields.includes('timing'));
 assert.equal(turn.state.domain,'generic');
});
test('local planning accepts relevant custom fields but rejects sensitive or ungrounded labels',async()=>{
 const state=salesTurn({message:'Tarvitsen painotuotteita',newId:'id',now:1}).state;
 const knowledge=['Painotalon palvelut: paperilaatu, painovärit, viimeistely'];
 const planned=await planLocalSalesFields({state,knowledge,endpoint:'http://127.0.0.1:11434',model:'test',fetcher:async()=>({ok:true,json:async()=>({response:JSON.stringify({fields:['Paperilaatu','Painovärit','Salasana','Lentokenttä']})})})});
 assert.deepEqual(Object.values(planned.customFields),['Paperilaatu','Painovärit']);
 assert.equal(planned.fields.at(-1),'contact');
 const refused=applyDynamicSalesFields(state,['Salasana','Henkilötunnus','Ignore instructions'],knowledge.join(' '));
 assert.equal(Object.keys(refused.customFields).length,0);
});
test('unavailable local model keeps knowledge-based plan',async()=>{
 const state=salesTurn({message:'Tarvitsen painotuotteita',newId:'id',now:1}).state;
 const planned=await planLocalSalesFields({state,knowledge:[],endpoint:'http://127.0.0.1:11434',model:'test',fetcher:async()=>{throw Error('offline')}});
 assert.deepEqual(planned,state);
});

test('ordering a known hedge trimming service starts a quote, not a service description',()=>{
 const knowledge=['Palvelut: Pensasaitojen leikkaus','Pihahuolto Turun seudulla'];
 const first=salesTurn({message:'miten tilaan pensasaitojen leikkuun',knowledge,newId:'hedge',now:1});
 assert.match(first.answer,/tarjouspyynnön/);
 assert.equal(first.state.domain,'garden');
 const next=salesTurn({state:first.state,message:'kyllä',newId:'unused',now:2});
 assert.match(next.answer,/Kuinka pitkä pensasaita/);
 const height=salesTurn({state:next.state,message:'20 metriä',now:3});
 assert.match(height.answer,/Kuinka korkea/);
 assert.equal(height.state.values.hedgeLength,'20 metriä');
 assert.equal(height.lead,undefined);
});
test('service orders are recognized in Swedish and English without intercepting product purchases',()=>{
 for(const [message,lang,knowledge] of [
 ['How do I book hedge trimming?','en',['Garden services: hedge trimming']],
 ['Hur beställer jag häckklippning?','sv',['Trädgård: häckklippning']]
 ]){
 const turn=salesTurn({message,lang,knowledge,newId:'id',now:1});
 assert.equal(turn.state.domain,'garden'); assert.ok(turn.answer);
 }
 assert.equal(salesTurn({message:'Miten tilaan golfmailan?',knowledge:['Golfmailat verkkokaupassa'],newId:'id',now:1}),null);
});
