import test from 'node:test';
import assert from 'node:assert/strict';
import {callOutcomePatch} from '../public/sales-logic.js';
import {saveCallOutcome} from '../sales-call-queue.mjs';
const now=new Date('2026-12-09T12:00Z'),actor={id:'seller-a',admin:false},id='11111111-2222-4333-8444-555555555555',req='22222222-3333-4444-8555-666666666666';
const lead={id,company:'Test Oy',phone:'0401234567',pipeline_stage:'new',touch_count:2,calls_booked:1,decision_maker:false,loss_reason:'old',source_business_id:'1234567-8'};
const expected=[
 ['no_answer','contacted','2026-12-10','Call again',1],
 ['gatekeeper','contacted','2026-12-11','Call again',1],
 ['call_back','contacted','2026-12-11','Call back as agreed',1],
 ['interested','contacted','2026-12-10','Send follow-up and demo',1],
 ['meeting_booked','qualified','2026-12-10','Prepare for meeting',2],
 ['not_interested','closed_lost',null,'',1,'Not interested'],
 ['wrong_number','closed_lost',null,'',1,'Wrong number']
];
test('all seven outcomes exactly implement stage and follow-up rules',()=>{
 for(const [outcome,stage,date,action,count,reason] of expected){
  const p=callOutcomePatch(lead,outcome,true,now);
  assert.deepEqual([p.pipeline_stage,p.next_action_date,p.next_action,p.calls_booked,p.loss_reason],[stage,date,action,count,reason]);
  assert.equal(p.touch_count,3);assert.equal(p.last_contacted,'2026-12-09');assert.equal(p.decision_maker,true);
 }
});
test('existing stage and sticky decision maker and loss reason',()=>{
 const p=callOutcomePatch({...lead,pipeline_stage:'negotiation',decision_maker:true},'no_answer',false,now);
 assert.equal(p.pipeline_stage,'negotiation');assert.equal(p.decision_maker,true);assert.ok(!Object.hasOwn(p,'loss_reason'));
 assert.ok(!Object.hasOwn(callOutcomePatch({...lead,pipeline_stage:'closed_lost'},'wrong_number',false,now),'loss_reason'));
 assert.throws(()=>callOutcomePatch(lead,'invalid'));
});
function mock({record=lead,prior=null,fail=false}={}){
 const calls=[];const pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});
  if(sql.startsWith('SELECT * FROM respondo_crm.leads'))return {rows:record?[record]:[]};
  if(sql.startsWith('SELECT * FROM respondo_crm.call_logs'))return {rows:prior?[prior]:[]};
  if(sql.startsWith('INSERT INTO respondo_crm.call_logs'))return {rows:[{id:req,lead_id:id,outcome:params[6]}]};
  if(sql.startsWith('UPDATE respondo_crm.leads')){if(fail)throw Error('DB');return {rows:[{...record,pipeline_stage:'qualified'}]};}
  return {rows:[],rowCount:1};
 },release(){}})};return {pool,calls};
}
const input={request_id:req,outcome:'meeting_booked',duration_minutes:2,spoke_to_decision_maker:true,notes:'Agreed'};
test('log and lead update commit together; verified company and date are server derived',async()=>{
 const m=mock(),r=await saveCallOutcome(m.pool,actor,id,input,now);
 assert.equal(r.lead.pipeline_stage,'qualified');assert.equal(r.call.id,req);
 assert.match(m.calls[2].sql,/FOR UPDATE/);
 const insert=m.calls.find(c=>c.sql.startsWith('INSERT INTO respondo_crm.call_logs'));
 assert.deepEqual(insert.params,[req,'seller-a',id,'Test Oy','0401234567','2026-12-09','meeting_booked','2.00',true,'Agreed']);
 assert.ok(m.calls.some(c=>c.sql.includes("VALUES('business',$1)")));
 assert.equal(m.calls.at(-1).sql,'COMMIT');
});
test('rollback, duplicate request and unauthorized lead',async()=>{
 const m=mock({fail:true});await assert.rejects(saveCallOutcome(m.pool,actor,id,input,now));assert.equal(m.calls.at(-1).sql,'ROLLBACK');
 const retry=mock({prior:{id:req,lead_id:id,outcome:'meeting_booked'}});assert.equal((await saveCallOutcome(retry.pool,actor,id,input,now)).replayed,true);assert.ok(!retry.calls.some(c=>c.sql.startsWith('INSERT INTO')||c.sql.startsWith('UPDATE ')));
 const no=mock({record:null});await assert.rejects(saveCallOutcome(no.pool,actor,id,input,now),{status:404});
 await assert.rejects(saveCallOutcome(m.pool,actor,id,{...input,company:'fake'},now),{status:400});
 await assert.rejects(saveCallOutcome(m.pool,actor,id,{...input,outcome:null},now),{status:400});
});
