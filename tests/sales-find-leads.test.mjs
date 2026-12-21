import test from 'node:test';
import assert from 'node:assert/strict';
import {rememberLeadSearch,selectedSearchLeads,mapSearchLead,importSearchLeads} from '../sales-lead-import.mjs';
import {searchCount} from '../public/sales-find-leads.js';
const actor={id:'seller-a',admin:false};
const now=new Date('2026-12-09T12:00:00Z');
const query={niche:'Moving',location:'Turku',count:10};
const a={business_id:'1234567-8',company:'Test Oy',website:'https://example.test',phone:'123',email:'',address:'Turku',current_site_weaknesses:'Evidence',suggested_first_action:'Demo'};
const b={...a,business_id:'1234567-9',company:'Another Oy'};
const saved=()=>rememberLeadSearch(actor,query,{leads:[a,b]},now.getTime());
test('search count clamped and default',()=>{assert.equal(searchCount(''),10);assert.equal(searchCount(100),15);assert.equal(searchCount(-2),1);});
test('search snapshots are owner scoped, expire and reject forged ids',()=>{
 const s=saved(),input={search_id:s.search_id,selected:[a.business_id]};
 assert.equal(selectedSearchLeads(actor,input,now.getTime()).rows[0].company,a.company);
 assert.throws(()=>selectedSearchLeads({id:'seller-b',admin:false},input,now.getTime()),{status:409});
 assert.throws(()=>selectedSearchLeads(actor,input,now.getTime()+900001),{status:409});
 assert.throws(()=>selectedSearchLeads(actor,{...input,selected:['forged']},now.getTime()));
});
test('mapping uses source evidence and all requested defaults',()=>{
 const row=mapSearchLead(a,query,now);
 assert.equal(row.company,'Test Oy');assert.equal(row.email,null);assert.equal(row.location,'Turku');assert.equal(row.niche,'Moving');assert.equal(row.source,'AI search');assert.equal(row.next_action,'Demo');assert.equal(row.next_action_date,'2026-12-10');assert.equal(row.pipeline_stage,'new');assert.equal(row.demo_status,'not_offered');assert.equal(row.touch_count+row.replies+row.calls_booked,0);
});
function mock({excluded=[],existing=[],fail=false}={}){
 const calls=[];const pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});if(sql.startsWith('SELECT kind,key'))return {rows:excluded};
  if(sql.startsWith('SELECT source_business_id'))return {rows:existing};
  if(sql.startsWith('INSERT INTO')){if(fail)throw Error('DB');return {rowCount:params.length/(3+Object.keys(mapSearchLead(a,query,now)).length),rows:[]};}
  return {rows:[],rowCount:0};
 },release(){}})};return {pool,calls};
}
test('bulk insert in one transaction, exclusion and existing check before insert',async()=>{
 const s=saved(),m=mock({excluded:[{kind:'name',key:'test'}]});
 await importSearchLeads(m.pool,actor,{search_id:s.search_id,selected:[a.business_id,b.business_id]},now);
 const inserts=m.calls.filter(x=>x.sql.startsWith('INSERT INTO'));
 assert.equal(inserts.length,1);assert.ok(inserts[0].params.includes('Another Oy'));assert.ok(!inserts[0].params.includes('Test Oy'));assert.equal(m.calls.at(-1).sql,'COMMIT');
 const all=mock({existing:[{source_business_id:a.business_id,name_key:'test'},{source_business_id:b.business_id,name_key:'another'}]});
 assert.deepEqual(await importSearchLeads(all.pool,actor,{search_id:s.search_id,selected:[a.business_id,b.business_id]},now),{added:0,skipped:2});
});
test('bulk insert rolls back on failure',async()=>{
 const s=saved(),m=mock({fail:true});
 await assert.rejects(importSearchLeads(m.pool,actor,{search_id:s.search_id,selected:[a.business_id,b.business_id]},now));
 assert.equal(m.calls.at(-1).sql,'ROLLBACK');
});

test('stale search cannot import a company claimed in another pipeline',async()=>{
 const s=saved(),m=mock({excluded:[{kind:'business',key:a.business_id}]});
 const result=await importSearchLeads(m.pool,actor,{search_id:s.search_id,selected:[a.business_id]},now);
 assert.deepEqual(result,{added:0,skipped:1});
 assert.ok(m.calls.some(x=>x.sql.includes('FROM respondo_crm.pipeline_search_exclusions')));
 assert.ok(m.calls.some(x=>x.sql.includes('sales-business:')));
 assert.ok(!m.calls.some(x=>x.sql.startsWith('INSERT INTO')));
});
