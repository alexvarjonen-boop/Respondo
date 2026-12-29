import test from 'node:test';
import assert from 'node:assert/strict';
import {offerProofSql,TESTIMONIAL_SOURCES,OBJECTION_SOURCES,validateOfferProof,listOfferProof,createOfferProof,updateOfferProof,deleteOfferProof} from '../sales-offer-proof.mjs';
const actor={id:'seller-a',admin:false},admin={id:'admin',admin:true};
const id='11111111-2222-4333-8444-555555555555';
function mock({visible=true}={}){
 const calls=[];const pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});if(sql.startsWith('SELECT id FROM'))return {rows:visible?[{id}]:[],rowCount:visible?1:0};
  return {rows:[{id}],rowCount:1};
 },release(){}})};return {pool,calls};
}
test('only requested required fields and exact source enums',()=>{
 for(const [kind,key] of [['offer','name'],['testimonial','client_name'],['objection','objection']]){
  assert.equal(validateOfferProof(kind,{[key]:'Test'},{creating:true})[key],'Test');
  assert.throws(()=>validateOfferProof(kind,{},{creating:true}));
  assert.throws(()=>validateOfferProof(kind,{[key]:' '},{creating:true}));
 }
 assert.deepEqual(TESTIMONIAL_SOURCES,['dm','comment','email','call','review']);
 assert.deepEqual(OBJECTION_SOURCES,['dm','comment','sales_call','email','checkout']);
 assert.throws(()=>validateOfferProof('testimonial',{source:'sales_call'}));
 assert.throws(()=>validateOfferProof('objection',{source:'review'}));
});
test('offer pricing, structured inclusions and named copy sections',()=>{
 const included=[{name:'Chatbot',description:'Integration',value:250}];
 const sales_page={hero:'Headline',benefits:'Text'};
 const data=validateOfferProof('offer',{price:250,included,sales_page,is_main:true});
 assert.equal(data.price,'250.00');assert.deepEqual(JSON.parse(data.included),included);assert.deepEqual(JSON.parse(data.sales_page),sales_page);
 for(const bad of [{price:-1},{price:1.001},{included:[{name:'X',description:'Y',value:'10'}]},{sales_page:[]},{sales_page:{hero:1}},{is_main:'true'}])assert.throws(()=>validateOfferProof('offer',bad));
});
test('actual testimonial and objection wording is preserved and protected',()=>{
 const quote='  A real quote.\nNo edits.  ';
 assert.equal(validateOfferProof('testimonial',{quote}).quote,quote);
 assert.equal(validateOfferProof('objection',{objection:quote}).objection,quote);
 for(const bad of [{project_id:'bad'},{favorite:1},{created_by:'other'},{admin:true}])assert.throws(()=>validateOfferProof('testimonial',bad));
});
test('schema has required defaults, safe foreign keys and all 12 RLS policies',()=>{
 assert.match(offerProofSql,/is_main boolean NOT NULL DEFAULT false/);
 assert.match(offerProofSql,/favorite boolean NOT NULL DEFAULT false/);
 assert.match(offerProofSql,/project_id uuid REFERENCES respondo_crm.client_projects\(id\) ON DELETE RESTRICT/);
 assert.match(offerProofSql,/offer_id uuid REFERENCES respondo_crm.offers\(id\) ON DELETE RESTRICT/);
 for(const [table,prefix] of [['offers','offer'],['testimonials','testimonial'],['objections','objection']]){
  assert.ok(offerProofSql.includes('ALTER TABLE respondo_crm.'+table+' FORCE ROW LEVEL SECURITY'));
  for(const op of ['read','insert','update','delete'])assert.ok(offerProofSql.includes('CREATE POLICY '+prefix+'_'+op));
 }
});
test('creator-scoped access and authenticated admin exception',async()=>{
 const m=mock();await listOfferProof(m.pool,actor,'offer');assert.deepEqual(m.calls[2].params,['seller-a',false,100,0]);
 const a=mock();await listOfferProof(a.pool,admin,'testimonial');assert.deepEqual(a.calls[2].params,['admin',true,100,0]);
 const c=mock();await createOfferProof(c.pool,actor,'objection',{objection:'Too expensive'});assert.equal(c.calls[2].params[1],'seller-a');
 const d=mock();await deleteOfferProof(d.pool,actor,'offer',id);assert.deepEqual(d.calls[2].params,['seller-a',false,id]);
 await assert.rejects(listOfferProof(m.pool,null,'offer'));
});
test('testimonial links require visible records and inaccessible targets cannot be changed',async()=>{
 const no=mock({visible:false});await assert.rejects(createOfferProof(no.pool,actor,'testimonial',{client_name:'Test',project_id:id}),{status:404});
 assert.ok(!no.calls.some(x=>x.sql.startsWith('INSERT INTO')));
 const ok=mock();await createOfferProof(ok.pool,actor,'testimonial',{client_name:'Test',project_id:id,offer_id:id});
 assert.deepEqual(ok.calls[2].params,['seller-a',false,id]);assert.deepEqual(ok.calls[3].params,['seller-a',false,id]);
 const hidden=mock({visible:false});assert.equal(await updateOfferProof(hidden.pool,actor,'testimonial',id,{offer_id:id}),null);
 assert.ok(!hidden.calls.some(x=>x.sql.startsWith('UPDATE ')));
});
