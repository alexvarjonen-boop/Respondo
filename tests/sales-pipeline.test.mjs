import test from 'node:test';
import assert from 'node:assert/strict';
import {savePipelineLead} from '../sales-pipeline.mjs';
import {PIPELINE_EXPORT_FIELDS,groupLeads,isOverdue} from '../public/sales-pipeline.js';
const actor={id:'seller-a',admin:false},id='11111111-2222-4333-8444-555555555555';
const old={id,company:'Test Oy',pipeline_stage:'new',quoted_price:'250.00'};
function mock({before=old,existing=null,fail=false}={}){
 const calls=[];const pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});
  if(sql.startsWith('SELECT * FROM respondo_crm.leads'))return {rows:before?[before]:[]};
  if(sql.startsWith('UPDATE respondo_crm.leads'))return {rows:[{...before,pipeline_stage:params[3]}]};
  if(sql.startsWith('SELECT * FROM respondo_crm.client_projects'))return {rows:existing?[existing]:[]};
  if(sql.startsWith('INSERT INTO respondo_crm.client_projects')){if(fail)throw Error('DB');return {rows:[{client_name:'Test Oy'}]};}
  return {rows:[],rowCount:0};
 },release(){}})};return {pool,calls};
}
test('stage order and CSV columns',()=>{
 assert.deepEqual(groupLeads([old]).map(x=>x.id),['new','contacted','qualified','proposal_sent','negotiation','closed_won','closed_lost']);
 assert.equal(groupLeads([old])[0].leads.length,1);
 assert.deepEqual(PIPELINE_EXPORT_FIELDS,['company','name','email','phone','website','niche','location','pipeline_stage','demo_status','touch_count','replies','calls_booked','subscription_plan','quoted_price','next_action','next_action_date','loss_reason']);
 assert.equal(isOverdue({next_action_date:'2026-12-08'},new Date('2026-12-09T12:00Z')),true);
 assert.equal(isOverdue({next_action_date:'2026-12-09'},new Date('2026-12-09T12:00Z')),false);
});
test('won transition locks lead, creates project atomically',async()=>{
 const m=mock(),r=await savePipelineLead(m.pool,actor,id,{pipeline_stage:'closed_won',expected_stage:'new'});
 assert.equal(r.project_created,true);assert.match(m.calls[2].sql,/FOR UPDATE/);
 const insert=m.calls.find(x=>x.sql.startsWith('INSERT INTO respondo_crm.client_projects'));
 assert.ok(insert.params.includes('250.00'));assert.ok(!insert.sql.includes('margin'));
 assert.equal(m.calls.at(-1).sql,'COMMIT');
});
test('failed conversion rolls back stage and conflict blocks stale writes',async()=>{
 const m=mock({fail:true});await assert.rejects(savePipelineLead(m.pool,actor,id,{pipeline_stage:'closed_won'}));
 assert.equal(m.calls.at(-1).sql,'ROLLBACK');
 const stale=mock();await assert.rejects(savePipelineLead(stale.pool,actor,id,{pipeline_stage:'closed_lost',expected_stage:'qualified'}),{status:409});
 assert.ok(!stale.calls.some(x=>x.sql.startsWith('UPDATE ')));
});
test('existing project reused; loss does not create project',async()=>{
 const m=mock({existing:{id:'project'}});const r=await savePipelineLead(m.pool,actor,id,{pipeline_stage:'closed_won'});assert.equal(r.project_created,false);assert.equal(r.project.id,'project');
 const l=mock();await savePipelineLead(l.pool,actor,id,{pipeline_stage:'closed_lost'});assert.ok(!l.calls.some(x=>x.sql.includes('client_projects')));
});
test('inaccessible leads cannot be modified',async()=>{
 const m=mock({before:null});assert.equal(await savePipelineLead(m.pool,actor,id,{pipeline_stage:'closed_won'}),null);
 assert.ok(!m.calls.some(x=>x.sql.startsWith('UPDATE ')));
});
