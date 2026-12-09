import test from 'node:test';
import assert from 'node:assert/strict';
import {QA_ITEMS,countQA,qaWorkflowPatch,ensureProjectQA,saveQAWorkflow,qaSql} from '../sales-delivery-qa.mjs';
import {createProject,updateProject} from '../sales-projects.mjs';
import {activeQAProjects,qaProgress,safeQAWebsite} from '../public/sales-qa.js';
const actor={id:'seller-a',admin:false},id='11111111-2222-4333-8444-555555555555',qaId='22222222-3333-4444-8555-666666666666',now=new Date('2026-12-08T22:30:00Z');
const all=Object.fromEntries(QA_ITEMS.map(k=>[k,true]));
const project={id,client_name:'Test',created_by:'seller-a',project_phase:'qa',revision_requests:'Fix'};
const record={id:qaId,project_id:id,qa_status:'in_progress',fixes_required:'Fix',...all};
test('unchecked and null checks fail, server date and automatic status',()=>{
 assert.deepEqual(countQA({}),{items_passed:0,items_failed:12});
 assert.equal(qaWorkflowPatch(record,{},now).qa_status,'passed');
 assert.deepEqual(qaWorkflowPatch(record,{[QA_ITEMS[0]]:false},now),{[QA_ITEMS[0]]:false,checked_date:'2026-12-09',qa_status:'failed_sent_back'});
 assert.equal(qaWorkflowPatch({...record,fixes_required:null},{[QA_ITEMS[0]]:false},now).qa_status,'in_progress');
 assert.equal(qaWorkflowPatch({...record,qa_status:'approved_for_handover'},{notes:'New'},now).qa_status,'approved_for_handover');
 assert.throws(()=>qaWorkflowPatch({...record,qa_status:'approved_for_handover'},{[QA_ITEMS[0]]:false},now),{status:409});
 assert.match(qaSql,/assistant_widget_loads IS NOT TRUE/);
});
function mock({row=record,fail=false}={}){
 const calls=[],pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});
  if(sql.startsWith('SELECT * FROM respondo_crm.client_projects'))return {rows:[project]};
  if(sql.startsWith('SELECT * FROM respondo_crm.delivery_qa'))return {rows:row?[row]:[]};
  if(sql.startsWith('INSERT INTO'))return {rows:[{id:qaId,project_id:id,qa_status:'in_progress'}]};
  if(sql.startsWith('UPDATE respondo_crm.delivery_qa'))return {rows:[{...row,qa_status:params.at(-1),fixes_required:'Fix'}]};
  if(sql.startsWith('UPDATE respondo_crm.client_projects')){if(fail)throw Error('DB failure');return {rows:[{...project,project_phase:params[3],revision_requests:params[4]}]};}
  return {rows:[]};
 },release(){}})};return {pool,calls};
}
test('ensure creates one checklist under project owner and lock',async()=>{
 const m=mock({row:null});assert.equal((await ensureProjectQA(m.pool,actor,id,now)).record.project_id,id);
 assert.match(m.calls[2].sql,/FOR UPDATE/);assert.equal(m.calls.find(c=>c.sql.startsWith('INSERT')).params[1],'seller-a');
});
test('approve and send fixes update project in the same transaction',async()=>{
 const m=mock(),r=await saveQAWorkflow(m.pool,actor,id,{action:'approve',patch:{}},now);assert.equal(r.project.project_phase,'handover');assert.equal(r.project.revision_requests,null);
 const failing=mock({row:{...record,[QA_ITEMS[0]]:false}});assert.equal((await saveQAWorkflow(failing.pool,actor,id,{action:'fixes',patch:{}},now)).project.project_phase,'revisions');
 await assert.rejects(saveQAWorkflow(failing.pool,actor,id,{action:'approve',patch:{}},now),{status:409});
 const failure=mock({fail:true});await assert.rejects(saveQAWorkflow(failure.pool,actor,id,{action:'approve',patch:{}},now));assert.equal(failure.calls.at(-1).sql,'ROLLBACK');
});
test('page active projects, progress and safe links',()=>{
 assert.deepEqual(activeQAProjects([project,{...project,project_phase:'complete'}]),[project]);
 assert.deepEqual(qaProgress(all),{passed:12,failed:0});assert.equal(safeQAWebsite('javascript:alert(1)'),null);assert.equal(safeQAWebsite('https://example.test'),'https://example.test/');
});

test('direct project editor cannot bypass activation approval',async()=>{
 const calls=[],pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});
  if(sql.startsWith('SELECT id FROM respondo_crm.client_projects'))return {rows:[{id}],rowCount:1};
  return {rows:[]};
 },release(){}})};
 await assert.rejects(createProject(pool,actor,{client_name:'Test',project_phase:'handover'}),{status:409});
 await assert.rejects(updateProject(pool,actor,id,{project_phase:'handover'}),{status:409});
 assert.ok(calls.some(c=>c.sql.includes("qa_status='approved_for_handover'")));
 assert.ok(!calls.some(c=>c.sql.startsWith('UPDATE ')));
 assert.equal(calls.at(-1).sql,'ROLLBACK');
});
