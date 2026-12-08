import test from 'node:test';
import assert from 'node:assert/strict';
import {QA_ITEMS,QA_STATUSES,qaSql,validateQA,countQA,listQA,createQA,updateQA,deleteQA} from '../sales-delivery-qa.mjs';
const actor={id:'seller-a',admin:false},admin={id:'admin',admin:true};
const id='11111111-2222-4333-8444-555555555555';
function mock({visible=true,row={id,qa_status:'in_progress'}}={}){
 const calls=[];const pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});if(sql.startsWith('SELECT id,client_name'))return {rows:visible?[{id,client_name:'Test Oy'}]:[],rowCount:visible?1:0};
  if(sql.startsWith('SELECT *')&&sql.includes('FOR UPDATE'))return {rows:visible?[row]:[],rowCount:visible?1:0};
  return {rows:[row],rowCount:1};
 },release(){}})};return {pool,calls};
}
test('exact ordered checklist and status values',()=>{
 assert.deepEqual(QA_ITEMS,['assistant_widget_loads','assistant_mobile_usable','assistant_knowledge_ready','assistant_answers_grounded','assistant_uncertainty_handled','assistant_languages_work','assistant_lead_intake','assistant_lead_delivery','assistant_human_handoff','assistant_privacy_checked','assistant_embed_verified','assistant_client_acceptance']);
 assert.deepEqual(QA_STATUSES,['in_progress','failed_sent_back','passed','approved_for_handover']);
 for(const k of QA_ITEMS)assert.equal(validateQA({[k]:false})[k],false);
});
test('only project id is required; derived counters and owner cannot be written',()=>{
 assert.deepEqual(validateQA({project_id:id},{creating:true}),{project_id:id});
 for(const data of [{},{project_id:'bad'},{project_id:id,items_passed:12},{project_id:id,created_by:'other'},{project_id:id,assistant_widget_loads:'true'}])assert.throws(()=>validateQA(data,{creating:true}));
 assert.throws(()=>validateQA({project_id:id}));assert.throws(()=>validateQA({checked_date:'2026-02-30'}));
 assert.equal(validateQA({checked_date:'2026-12-08'}).checked_date,'2026-12-08');
});
test('unchecked is neither passed nor failed',()=>{
 assert.deepEqual(countQA({assistant_widget_loads:true,assistant_mobile_usable:false,assistant_knowledge_ready:null}),{items_passed:1,items_failed:11});
 assert.deepEqual(countQA(Object.fromEntries(QA_ITEMS.map(k=>[k,true]))),{items_passed:12,items_failed:0});
});
test('schema has unique project, generated counters, force RLS and approval gate',()=>{
 assert.match(qaSql,/project_id uuid NOT NULL UNIQUE REFERENCES respondo_crm.client_projects\(id\) ON DELETE RESTRICT/);
 assert.match(qaSql,/FORCE ROW LEVEL SECURITY/);
 assert.match(qaSql,/items_passed integer GENERATED ALWAYS/);
 assert.match(qaSql,/items_failed integer GENERATED ALWAYS/);
 assert.match(qaSql,/OR items_passed=12/);
 for(const op of ['read','insert','update','delete'])assert.match(qaSql,new RegExp('CREATE POLICY qa_'+op));
});
test('creator-scoped reads and deletes, admin exception, project visibility',async()=>{
 const m=mock();await listQA(m.pool,actor);assert.deepEqual(m.calls[2].params,['seller-a',false,100,0,null]);
 const a=mock();await listQA(a.pool,admin);assert.deepEqual(a.calls[2].params.slice(0,2),['admin',true]);
 const d=mock();await deleteQA(d.pool,actor,id);assert.deepEqual(d.calls[2].params,['seller-a',false,id]);
 const no=mock({visible:false});await assert.rejects(createQA(no.pool,actor,{project_id:id}),{status:404});
 const ok=mock();await createQA(ok.pool,actor,{project_id:id});assert.equal(ok.calls[3].params[1],'seller-a');assert.ok(ok.calls[3].params.includes('Test Oy'));
 await assert.rejects(listQA(m.pool,null));
});
test('approval requires twelve passed checks, unauthorized updates do not write',async()=>{
 const m=mock();await assert.rejects(createQA(m.pool,actor,{project_id:id,qa_status:'passed'}),{status:409});
 await assert.rejects(updateQA(m.pool,actor,id,{qa_status:'approved_for_handover'}),{status:409});
 const ok=mock({row:{id,qa_status:'in_progress',...Object.fromEntries(QA_ITEMS.map(k=>[k,true]))}});
 await updateQA(ok.pool,actor,id,{qa_status:'approved_for_handover'});
 assert.ok(ok.calls.some(x=>x.sql.startsWith('UPDATE ')));
 const no=mock({visible:false});assert.equal(await updateQA(no.pool,actor,id,{notes:'test'}),null);
 assert.ok(!no.calls.some(x=>x.sql.startsWith('UPDATE ')));
});
