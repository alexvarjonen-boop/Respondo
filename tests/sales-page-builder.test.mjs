import test from 'node:test';
import assert from 'node:assert/strict';
import {wholeSalesPage,sectionSaveInput,isWritten} from '../public/sales-page-builder.js';
import {describeEarlierSections,makeSalesSectionPrompt} from '../sales-write-section.mjs';
import {saveOfferSection} from '../sales-offer-proof.mjs';
const actor={id:'seller-a',admin:false},id='11111111-2222-4333-8444-555555555555';
test('copy whole page follows shared order and preserves line breaks',()=>{
 const page={cta:'Start here',headline:'First',problem:'A\n\nB',subheadline:'   ',unknown:'Ignored'};
 assert.equal(wholeSalesPage(page),'Headline\n\nFirst\n\nThe problem\n\nA\n\nB\n\nFinal call to action\n\nStart here');
 assert.equal(isWritten(page,'subheadline'),false);assert.equal(isWritten(page,'problem'),true);
 assert.deepEqual(sectionSaveInput(page,'problem','New\ntext'),{content:'New\ntext',expected_content:'A\n\nB'});
});
test('only earlier saved sections enter writing context',()=>{
 const offer={name:'Test',sales_page:{headline:'First',subheadline:'Second',problem:'Current',cta:'Later'}};
 assert.equal(describeEarlierSections(offer,'problem'),'Headline\nFirst\n\nSubheadline\nSecond');
 assert.equal(describeEarlierSections(offer,'headline'),'none yet');
 const prompt=makeSalesSectionPrompt({context:'Brand',offer,section:'problem'});
 assert.ok(prompt.includes('EARLIER WRITTEN SECTIONS\n\nHeadline\nFirst\n\nSubheadline\nSecond'));
 assert.ok(!prompt.includes('Final call to action\nLater'));
});
function mock({page={headline:'Old',cta:'Keep'},visible=true}={}){
 const calls=[],pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});
  if(sql.startsWith('SELECT * FROM respondo_crm.offers'))return {rows:visible?[{id,sales_page:page}]:[]};
  if(sql.startsWith('UPDATE respondo_crm.offers'))return {rows:[{id,sales_page:{...page,[params[3]]:params[4]}}]};
  return {rows:[]};
 },release(){}})};return {pool,calls};
}
test('section update is locked, scoped and preserves other keys',async()=>{
 const m=mock(),r=await saveOfferSection(m.pool,actor,id,'headline',{content:'New\ntext',expected_content:'Old'});
 assert.deepEqual(r.sales_page,{headline:'New\ntext',cta:'Keep'});
 assert.match(m.calls[2].sql,/FOR UPDATE/);
 const update=m.calls.find(c=>c.sql.startsWith('UPDATE '));assert.match(update.sql,/jsonb_set/);assert.deepEqual(update.params,['seller-a',false,id,'headline','New\ntext']);
 assert.equal(m.calls.at(-1).sql,'COMMIT');
});
test('stale same-key write rejected, inaccessible offer unchanged',async()=>{
 const m=mock();await assert.rejects(saveOfferSection(m.pool,actor,id,'headline',{content:'New',expected_content:'Stale'}),{status:409});
 assert.ok(!m.calls.some(c=>c.sql.startsWith('UPDATE ')));assert.equal(m.calls.at(-1).sql,'ROLLBACK');
 const no=mock({visible:false});assert.equal(await saveOfferSection(no.pool,actor,id,'headline',{content:'New',expected_content:''}),null);
 await assert.rejects(saveOfferSection(m.pool,actor,id,'unknown',{content:'New',expected_content:''}),{status:400});
});
