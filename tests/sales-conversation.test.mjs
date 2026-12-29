import test from 'node:test';
import assert from 'node:assert/strict';
import {salesTurn,applyDynamicSalesFields,planLocalSalesFields,isNamedOnsiteOrder} from '../sales-conversation.mjs';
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

test('yard service request uses on-site qualification including optional photos',()=>{
 const turn=salesTurn({message:'Tarvitsen nurmikonleikkuuta',knowledge:['Nurmikonleikkuu ja pihahuolto'],newId:'test',now:1});
 assert.equal(turn.state.domain,'onsite');
 for(const field of ['address','size','timing','photos','name','contact'])assert.ok(turn.state.fields.includes(field));
});
test('early attachments are retained in the final confirmed lead even when the photo step is skipped',()=>{
 let state=flow(['Haluaisin remontoida kylpyhuoneen','kyllä'])[1].state;
 state.values.photos='2 kuvaa liitetty';
 let turn;
 for(const message of ['Kylpyhuone','Esimerkkikatu 1','6 m²','Helmikuussa','Ohita','Testi Asiakas','test@example.com','kyllä']){
   turn=salesTurn({state,message,newId:'test',now:1});state=turn.state;
 }
 assert.match(turn.lead.message,/2 kuvaa liitetty/);
});

test('specific window cleaning scope replaces unrelated yard and floor-area questions',()=>{
 const knowledge=['Pihahuolto, nurmikonleikkuu ja ikkunanpesu. Lattian siivous m².'];
 for(const [lang,request,yes,scope,address] of [
  ['fi','Haluaisin tarjouksen','kyllä','ikkunanpesu','Esimerkkikatu 1, Turku'],
  ['sv','Jag vill ha en offert','ja','fönsterputs','Exempelgatan 1, Åbo'],
  ['en','I would like a quote','yes','window cleaning','1 Example Street']
 ]){
  let state=null,turn;
  for(const message of [request,yes,scope,address]){
   turn=salesTurn({state,message,lang,knowledge,newId:'id',now:1});state=turn.state;
  }
  assert.equal(state.fields[state.index],'windowCount');
  assert.ok(state.fields.includes('windowSides'));
  assert.ok(state.fields.includes('windowAccess'));
  assert.ok(!state.fields.includes('size'));
  assert.equal(state.values.address,address);
  assert.match(turn.answer,/ikkunaa|fönster|windows/i);
 }
});
test('unknown on-site service asks relevant open details instead of assuming area',()=>{
 const turns=flow(['Haluaisin tarjouksen','kyllä','pensasaitojen leikkaus','Esimerkkikatu 1'],'fi','Pihahuolto');
 assert.equal(turns[3].state.fields[turns[3].state.index],'detail');
 assert.ok(!turns[3].state.fields.includes('size'));
});
test('local replanning preserves completed answers and can drop irrelevant pending fields',async()=>{
 const state={...salesTurn({message:'Tarvitsen painotuotteita',newId:'id',now:1}).state,phase:'collect',index:1,fields:['scope','quantity','specification','timing','name','contact'],values:{scope:'Painotuotteet'}};
 const planned=await planLocalSalesFields({state,knowledge:['Painotuotteet: painovärit, paperilaatu'],endpoint:'http://127.0.0.1:11434',model:'test',fetcher:async()=>({ok:true,json:async()=>({response:JSON.stringify({keep:['quantity'],fields:['Paperilaatu','Salasana']})})})});
 assert.equal(planned.index,1);
 assert.equal(planned.values.scope,'Painotuotteet');
 assert.equal(planned.fields[0],'scope');
 assert.ok(!planned.fields.includes('specification'));
 assert.equal(planned.fields.at(-1),'contact');
 assert.equal(planned.fields.at(-2),'name');
 assert.equal(planned.customFields.custom0,'Paperilaatu');
 assert.match(salesTurn({state:planned,preview:true,now:1}).answer,/määrän/);
});

test('short scheduling follow-up uses the prior grounded service and retains requested date',()=>{
 for(const [lang,question,answer,knowledge,message] of [
  ['fi','Saaks teil nurmikonleikkuun','Nurmikonleikkuu: 45 € / h sis. ALV',['Nurmikonleikkuu: 45 €/h'],'Huomiselle?'],
  ['sv','Erbjuder ni gräsklippning?','Gräsklippning kostar 45 euro',['Gräsklippning'],'Imorgon?'],
  ['en','Do you offer lawn mowing?','Lawn mowing is available',['Lawn mowing'],'Tomorrow?']
 ]){
  const turn=salesTurn({message,lang,knowledge,history:[{question,answer}],newId:'id',now:1});
  assert.equal(turn.state.phase,'collect');
  assert.equal(turn.state.fields[turn.state.index],'address');
  assert.equal(turn.state.values.timing,message.slice(0,-1));
  assert.equal(turn.lead,undefined);
  assert.match(turn.answer,/vahvistaa|bekräfta|confirm/);
  assert.equal(salesTurn({message,lang,knowledge,newId:'id',now:1}),null);
  assert.equal(salesTurn({message,lang,knowledge:[],history:[{question,answer}],newId:'id',now:1}),null);
 }
});
test('short scheduling follow-up does not use a previous order-support conversation',()=>{
 assert.equal(salesTurn({message:'Huomiselle?',knowledge:['Nurmikonleikkuu'],history:[{question:'Nurmikonleikkuu tilausnumero',answer:'Nurmikonleikkuu'}],newId:'id',now:1}),null);
});

test('named hedge orders in Finnish, Swedish, and English use service-specific questions only when verified',async()=>{
 for(const [lang,message,localTitle,first,second] of [
  ['fi','Miten tilaan pensasaitojen leikkuun?','Pensasaitojen leikkuu',/pitkä/,/korkea/],
  ['sv','Hur kan jag boka häckklippning?','Häckklippning',/lång/,/hög/],
  ['en','Can I book hedge trimming?','Hedge trimming',/long/,/tall/],
 ]){
  const opts={lang,message,context:'Hedge trimming Oy',newId:'id',now:1};
  const mixed=[{title:localTitle,answer:'Tarjoamme palvelua.'},{title:'Siivous',answer:'Lattian pinta-ala, budjetti ja ikkunat'}];
  const turn=salesTurn({...opts,serviceKnowledge:mixed});
  assert.equal(turn.state.phase,'collect');
  assert.match(turn.answer,first);
  assert.equal(turn.append,undefined);
  assert.equal(turn.lead,undefined);
  assert.deepEqual(turn.state.fields,['hedgeLength','hedgeHeight','address','timing','photos','name','contact']);
  assert.match(salesTurn({...opts,state:turn.state,message:'20 m'}).answer,second);
  assert.equal(salesTurn({...opts,state:turn.state,message:'Onko teillä tänään auki?'}).state.index,0);
  assert.equal(salesTurn({...opts,state:turn.state,message:'kiitos'}).state.index,0);
  assert.equal(await planLocalSalesFields({state:turn.state,knowledge:['unrelated'],endpoint:'http://127.0.0.1:11434',model:'test',fetcher:()=>assert.fail('fixed service should not be replanned')}),turn.state);
  for(const rows of [[{title:'Lawn mowing',answer:'We offer this.'}], [{title:'Blog',answer:localTitle}], [{title:localTitle,answer:'We do not offer this.'}],[]]){
   const missing=salesTurn({...opts,serviceKnowledge:rows});
   assert.equal(missing.state,null);
   assert.equal(missing.lead,undefined);
   assert.match(missing.answer,/vahvistettua|bekräftad|verify/);
  }
 }
});
test('service questions are not turned into orders by accident',()=>{
 for(const message of ['Do you offer hedge trimming?','What is your address?','Where is my order for hedge trimming?','I do not want to order hedge trimming','Can I book an appointment?','Teettekö nurmikonleikkuuta?','What is the price for lawn mowing tomorrow?','Hur lång tid tar det att klippa en gräsmatta?','How long does it take to mow a lawn?']){
  assert.equal(isNamedOnsiteOrder(message),false, message);
 }
});
test('hedge summary never sends until an explicit yes and cannot send twice',()=>{
 const opts={serviceKnowledge:[{title:'Pensasaitojen leikkaus'}],lang:'fi',newId:'id',now:1};
 let turn=salesTurn({...opts,message:'Miten tilaan pensasaitojen leikkuun?'});
 for(const message of ['20 metriä','2 metriä','Esimerkkikatu 1, Turku','Huomenna','Ohita','Testi Asiakas','test@example.com']){
  assert.equal(turn.lead,undefined);
  turn=salesTurn({...opts,state:turn.state,message});
 }
 assert.match(turn.answer,/Pituus: 20 metriä/);
 assert.equal(turn.lead,undefined);
 for(const message of ['ei','Onko tämä jo varattu?'])assert.equal(salesTurn({...opts,state:turn.state,message}).lead,undefined);
 const confirmed=salesTurn({...opts,state:turn.state,message:'kyllä'});
 assert.equal(confirmed.lead.contact,'test@example.com');
 assert.equal(salesTurn({...opts,state:confirmed.state,message:'kyllä'}).lead,undefined);
});
test('named two-word timing follow-ups require same service in the prior answer and business knowledge',()=>{
 for(const [question,answer,knowledge,field] of [
  ['Do you offer window cleaning?','Window cleaning is offered',['Window cleaning'],'address'],
  ['Do you offer moving service?','We offer moving service',['Moving service'],'from']
 ]){
  const opts={message:'Tomorrow?',lang:'en',knowledge,history:[{question,answer}],now:1,newId:'id'};
  const turn=salesTurn(opts);
  assert.equal(turn.state.fields[turn.state.index],field);
  assert.equal(turn.state.values.timing,'Tomorrow');
  assert.equal(salesTurn({...opts,knowledge:['Lawn mowing']}),null);
 }
});
