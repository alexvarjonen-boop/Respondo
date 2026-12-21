import test from 'node:test';
import assert from 'node:assert/strict';
import {offerProofSql,createOfferProof,updateOfferProof,validateOfferProof} from '../sales-offer-proof.mjs';
import {includedTotal,offerFormPayload,fetchOffers} from '../public/sales-offers.js';
const actor={id:'seller-a',admin:false},id='11111111-2222-4333-8444-555555555555';
function mock({owner='seller-a',fail=false,visible=true}={}){
 const calls=[];const pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});
  if(sql.startsWith('SELECT created_by'))return {rows:visible?[{created_by:owner}]:[]};
  if(sql.startsWith('SELECT id FROM'))return {rows:visible?[{id}]:[],rowCount:visible?1:0};
  if(sql.startsWith('INSERT INTO')||sql.startsWith('UPDATE respondo_crm.offers SET is_main=$')){if(fail)throw Error('DB');return {rows:[{id,created_by:owner,is_main:true}],rowCount:1};}
  return {rows:[],rowCount:1};
 },release(){}})};return {pool,calls};
}
test('main offer is unique per creator, migration preserves newest',()=>{
 assert.match(offerProofSql,/PARTITION BY created_by ORDER BY updated_at DESC,id/);
 assert.match(offerProofSql,/CREATE UNIQUE INDEX IF NOT EXISTS sales_one_main_offer_idx ON respondo_crm.offers\(created_by\) WHERE is_main/);
});
test('creating a main offer locks owner and clears others before insert',async()=>{
 const m=mock();await createOfferProof(m.pool,actor,'offer',{name:'Test',is_main:true});
 const lock=m.calls.findIndex(x=>x.sql.includes('sales-main-offer:')),clear=m.calls.findIndex(x=>x.sql.includes('SET is_main=false')),insert=m.calls.findIndex(x=>x.sql.startsWith('INSERT INTO'));
 assert.ok(lock<clear&&clear<insert);assert.deepEqual(m.calls[clear].params,['seller-a',null]);assert.equal(m.calls.at(-1).sql,'COMMIT');
 const normal=mock();await createOfferProof(normal.pool,actor,'offer',{name:'Test',is_main:false});assert.ok(!normal.calls.some(x=>x.sql.includes('SET is_main=false')));
});
test('admin edits clear only target owner; inaccessible and failed updates are safe',async()=>{
 const m=mock({owner:'seller-b'});await updateOfferProof(m.pool,{id:'admin',admin:true},'offer',id,{is_main:true});
 assert.deepEqual(m.calls.find(x=>x.sql.includes('SET is_main=false')).params,['seller-b',id]);
 assert.ok(m.calls.findIndex(x=>x.sql.includes('sales-main-offer:'))<m.calls.findIndex(x=>x.sql.includes('FOR UPDATE')));
 const no=mock({visible:false});assert.equal(await updateOfferProof(no.pool,actor,'offer',id,{is_main:true}),null);assert.ok(!no.calls.some(x=>x.sql.startsWith('UPDATE ')));
 const failed=mock({fail:true});await assert.rejects(createOfferProof(failed.pool,actor,'offer',{name:'Test',is_main:true}));assert.equal(failed.calls.at(-1).sql,'ROLLBACK');
});
test('form values and cents total, no sales page overwrite',()=>{
 const payload=offerFormPayload({name:' Test ',price:'250',is_main:true,promise:'A',transformation:'B',for_who:'C',not_for:'D',included:[{name:'One',description:'Desc',value:'0.1'},{name:'Two',description:'',value:'0.2'}]});
 assert.equal(includedTotal(payload.included),0.3);assert.equal(payload.price,250);assert.equal(payload.name,'Test');assert.ok(!Object.hasOwn(payload,'sales_page'));
 assert.doesNotThrow(()=>validateOfferProof('offer',payload,{creating:true}));
});
test('offers paginated and deduplicated',async()=>{
 let pages=0;const items=Array.from({length:200},(_,i)=>({id:String(i)}));
 assert.equal((await fetchOffers(async()=>({offers:++pages===1?items:[{id:'200'}]}))).length,201);
});
