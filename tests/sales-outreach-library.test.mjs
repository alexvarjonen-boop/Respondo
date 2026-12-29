import test from 'node:test';
import assert from 'node:assert/strict';
import {updateOutreachCall} from '../sales-outreach-call.mjs';
import {filterOutreach,exportOutreachRows,OUTREACH_EXPORT_FIELDS,fetchOutreach} from '../public/sales-outreach-library.js';
const actor={id:'seller-a',admin:false},id='11111111-2222-4333-8444-555555555555',lead='22222222-3333-4444-8555-666666666666';
function mock({previous='sent',linked=lead,accessible=true,fail=false}={}){
 const calls=[];const pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});
  if(sql.startsWith('SELECT * FROM respondo_crm.outreach'))return {rows:accessible?[{id,status:previous,lead_id:linked}]:[]};
  if(sql.startsWith('UPDATE respondo_crm.outreach'))return {rows:[{id,status:params[3],lead_id:linked}],rowCount:1};
  if(sql.startsWith('UPDATE respondo_crm.leads'))return {rows:fail?[]:[{id:lead}],rowCount:fail?0:1};
  return {rows:[],rowCount:0};
 },release(){}})};return {pool,calls};
}
test('reply transition increments linked lead in one locked transaction',async()=>{
 const m=mock(),r=await updateOutreachCall(m.pool,actor,'outreach',id,{status:'replied'});
 assert.equal(r.status,'replied');assert.match(m.calls[2].sql,/FOR UPDATE/);
 const bump=m.calls.filter(x=>x.sql.includes('SET replies=replies+1'));
 assert.equal(bump.length,1);assert.deepEqual(bump[0].params,['seller-a',false,lead]);assert.equal(m.calls.at(-1).sql,'COMMIT');
});
test('repeated reply saves, other statuses and unlinked messages do not increment',async()=>{
 for(const [options,status] of [[{previous:'replied'},'replied'],[{},'archived'],[{linked:null},'replied']]){
  const m=mock(options);await updateOutreachCall(m.pool,actor,'outreach',id,{status});
  assert.ok(!m.calls.some(x=>x.sql.includes('SET replies=replies+1')));
 }
});
test('inaccessible linked lead rolls back and inaccessible outreach never writes',async()=>{
 const m=mock({fail:true});await assert.rejects(updateOutreachCall(m.pool,actor,'outreach',id,{status:'replied'}),{status:404});assert.equal(m.calls.at(-1).sql,'ROLLBACK');
 const no=mock({accessible:false});assert.equal(await updateOutreachCall(no.pool,actor,'outreach',id,{status:'replied'}),null);assert.ok(!no.calls.some(x=>x.sql.startsWith('UPDATE ')));
});
test('filter and exact export columns, Helsinki creation date',()=>{
 const rows=[{id:'a',status:'draft',created_at:'2026-12-08T22:30:00Z'},{id:'b',status:'sent'}];
 assert.equal(filterOutreach(rows,'all').length,2);assert.deepEqual(filterOutreach(rows,'draft'),[rows[0]]);
 assert.deepEqual(OUTREACH_EXPORT_FIELDS,['title','format','status','lead_company','story_used','content','created_date']);
 assert.equal(exportOutreachRows(rows)[0].created_date,'2026-12-09');assert.equal(exportOutreachRows(rows)[1].created_date,'');
});
test('fetch all pages ordered by creation date',async()=>{
 const calls=[],first=Array.from({length:200},(_,i)=>({id:String(i),created_at:'2026-12-08T10:00:00Z'}));
 const result=await fetchOutreach(async path=>{calls.push(path);return {messages:calls.length===1?first:[{id:'new',created_at:'2026-12-09T10:00:00Z'}]};});
 assert.equal(result.length,201);assert.equal(result[0].id,'new');assert.equal(calls.length,2);
});
