import test from 'node:test';
import assert from 'node:assert/strict';
import {generateGroundedAnswer,queryTopic,chatActions,verifiedProductCards} from '../server.mjs';

const product={id:'p',category:'Tuotteet',title:'Example Putter',answer:'Tuote: Example Putter. Hinta: 199 EUR. Linkki: https://shop.example/products/putter.',source_type:'website',source_url:'https://shop.example/products/putter',approved:true};
const policy={id:'r',category:'Palautukset',title:'Return policy',answer:'You can return the product within 30 days.',source_type:'website',source_url:'https://shop.example/pages/returns',approved:true};
const examples=[['mitä jos en tykkää tuotteesta','fi'],['Entä jos en ole tyytyväinen tuotteeseen?','fi'],["What if I don't like the product?",'en'],['Vad händer om jag inte gillar produkten?','sv']];
test('implicit dissatisfaction uses verified returns evidence, not product recommendations',async()=>{
 for(const [message,lang] of examples){
  assert.equal(queryTopic(message),'returns',message);
  const result=await generateGroundedAnswer({rows:[product,policy],message,lang});
  assert.equal(result.intent,'Palautukset',message);
  assert.equal(result.handoff,false,message);
  assert.match(result.answer,/30/,message);
  assert.deepEqual(result.sourceIds,['r'],message);
  assert.deepEqual(verifiedProductCards(result),[]);
  assert.ok(chatActions([product,policy],message,false,lang,result.selected).every(a=>a.type!=='product'&&a.type!=='catalog'));
 }
});
test('missing or unapproved policy cannot turn dissatisfaction into a catalog answer or invented return period',async()=>{
 for(const [message,lang] of examples){
  const result=await generateGroundedAnswer({rows:[product,{...policy,approved:false}],message,lang});
  assert.equal(result.intent,'Palautukset',message);
  assert.deepEqual(result.sourceIds,[]);
  assert.doesNotMatch(result.answer,/30|199|Example Putter/);
  assert.deepEqual(verifiedProductCards(result),[]);
 }
});
test('negative preferences in shopping recommendations do not imply returns',()=>{
 for(const message of ["I don't like black, show me blue","En tykkää mustasta, suosittele sinistä","Jag gillar inte svart, visa mig blått","Mitä tuotteita myytte?"]) assert.notEqual(queryTopic(message),'returns',message);
});
