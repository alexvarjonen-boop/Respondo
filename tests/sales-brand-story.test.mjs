import test from 'node:test';
import assert from 'node:assert/strict';
import {brandStorySql,validateBrandStory,listBrandStory,getOwnBrandProfile,createBrandStory,updateBrandStory,deleteBrandStory} from '../sales-brand-story.mjs';
const actor={id:'seller-a',admin:false},admin={id:'admin',admin:true};
const id='11111111-2222-4333-8444-555555555555';
function mock(){
 const calls=[];const pool={connect:async()=>({query:async(sql,params)=>{calls.push({sql,params});return {rows:[{id}],rowCount:1};},release(){}})};
 return {pool,calls};
}
test('brand profile can be empty, story requires title',()=>{
 assert.deepEqual(validateBrandStory('brand',{},{creating:true}),{});
 assert.deepEqual(validateBrandStory('story',{title:' First story '},{creating:true}),{title:'First story'});
 assert.throws(()=>validateBrandStory('story',{},{creating:true}));
 assert.throws(()=>validateBrandStory('story',{title:' '},{creating:true}));
});
test('voice samples and story wording are preserved verbatim',()=>{
 const sample='  Real words.\n\nNo edits.  ';
 assert.equal(validateBrandStory('brand',{voice_samples:sample}).voice_samples,sample);
 assert.equal(validateBrandStory('story',{text:sample}).text,sample);
});
test('structured pillars and tags validate types and limits',()=>{
 const pillars=[{name:'Clarity',description:'Use clear language'}];
 assert.deepEqual(JSON.parse(validateBrandStory('brand',{pillars}).pillars),pillars);
 assert.deepEqual(validateBrandStory('story',{tags:['sales','demo']}).tags,['sales','demo']);
 for(const [kind,input] of [['brand',{pillars:[{name:'x'}]}],['brand',{pillars:[{name:1,description:'x'}]}],['story',{tags:[1]}],['story',{tags:[' ']}],['story',{created_by:'other'}],['brand',{admin:true}]])assert.throws(()=>validateBrandStory(kind,input));
});
test('one profile per creator, story title required and forced RLS',()=>{
 assert.match(brandStorySql,/brand_profiles \(\s*id uuid PRIMARY KEY,\s*created_by text NOT NULL UNIQUE/);
 assert.match(brandStorySql,/title text NOT NULL CHECK\(btrim\(title\)<>''\)/);
 for(const [table,prefix] of [['brand_profiles','brand'],['stories','story']]){
  assert.ok(brandStorySql.includes('ALTER TABLE respondo_crm.'+table+' FORCE ROW LEVEL SECURITY'));
  for(const op of ['read','insert','update','delete'])assert.ok(brandStorySql.includes('CREATE POLICY '+prefix+'_'+op));
 }
 assert.match(brandStorySql,/NEW.created_by IS DISTINCT FROM OLD.created_by/);
});
test('creator-scoped access and authenticated admin exception',async()=>{
 const m=mock();await listBrandStory(m.pool,actor,'story');assert.deepEqual(m.calls[2].params,['seller-a',false,100,0]);
 const a=mock();await listBrandStory(a.pool,admin,'brand');assert.deepEqual(a.calls[2].params,['admin',true,100,0]);
 const own=mock();await getOwnBrandProfile(own.pool,admin);assert.deepEqual(own.calls[2].params,['admin']);
 const create=mock();await createBrandStory(create.pool,actor,'brand',{});assert.equal(create.calls[2].params[1],'seller-a');
 const update=mock();await updateBrandStory(update.pool,actor,'story',id,{text:'original'});assert.deepEqual(update.calls[2].params,['seller-a',false,id,'original']);
 const del=mock();await deleteBrandStory(del.pool,actor,'brand',id);assert.deepEqual(del.calls[2].params,['seller-a',false,id]);
 await assert.rejects(listBrandStory(m.pool,null,'brand'));
});
