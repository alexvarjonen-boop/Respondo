import test from 'node:test';
import assert from 'node:assert/strict';
import {demoStepPatch,normalizeDemoStep,saveDemoStep} from '../sales-demo-step.mjs';
import {DEMO_STEP_TITLES} from '../public/sales-demo-funnel.js';
const now=new Date('2026-12-09T12:00:00Z'),id='11111111-2222-4333-8444-555555555555',actor={id:'seller-a',admin:false};
const base={id,company:'Test Oy',pipeline_stage:'qualified',demo_status:'demo_promised',touch_count:2,notes:' Old note.  ',quoted_price:'250.00'};
const input=(action,lead,fields={})=>({action,expected_stage:lead.pipeline_stage,expected_demo_status:lead.demo_status,notes:'',...fields});
test('built records link and tomorrow without contact increment',()=>{
 assert.deepEqual(demoStepPatch(base,input('build',base,{demo_url:'https://example.test/demo'}),now),{demo_status:'demo_built',demo_url:'https://example.test/demo',next_action:'Present the demo',next_action_date:'2026-12-10'});
 assert.throws(()=>demoStepPatch(base,input('build',base,{demo_url:' '}),now),{status:400});
 assert.throws(()=>normalizeDemoStep(input('build',base,{demo_url:'javascript:alert(1)'})),{status:400});
});
test('pitch exact rules and append history; close clears next action',()=>{
 const built={...base,demo_status:'demo_built'};
 assert.deepEqual(demoStepPatch(built,input('pitch',built,{quoted_price:250,subscription_plan:'monthly',notes:'Reaction'}),now),{touch_count:3,last_contacted:'2026-12-09',notes:' Old note.  \n2026-12-09 — Reaction',demo_status:'demo_presented',pipeline_stage:'proposal_sent',quoted_price:250,subscription_plan:'monthly',next_action:'Follow up on the proposal',next_action_date:'2026-12-11'});
 const pitched={...base,demo_status:'demo_presented',pipeline_stage:'proposal_sent'};
 assert.deepEqual(demoStepPatch(pitched,input('close',pitched,{quoted_price:200,subscription_plan:'yearly'}),now),{touch_count:3,last_contacted:'2026-12-09',pipeline_stage:'closed_won',quoted_price:200,subscription_plan:'yearly',next_action:null,next_action_date:null});
});
test('decline closes lost with entered reason or default',()=>{
 const lead={...base,demo_status:'demo_built'};
 const p=demoStepPatch(lead,input('decline',lead,{notes:'No budget'}),now);
 assert.equal(p.loss_reason,'No budget');assert.equal(p.notes,' Old note.  \n2026-12-09 — No budget');assert.equal(p.pipeline_stage,'closed_lost');assert.equal(p.demo_status,'demo_declined');assert.equal(p.next_action,null);assert.equal(p.next_action_date,null);
 assert.equal(demoStepPatch(lead,input('decline',lead),now).loss_reason,'Declined after demo');
 assert.throws(()=>demoStepPatch(lead,input('build',base,{demo_url:'https://example.test'}),now),{status:409});
 assert.deepEqual(Object.values(DEMO_STEP_TITLES),['Demo is built','Log the pitch','Close the deal','Demo declined']);
});
function mock({fail=false}={}){
 const lead={...base,demo_status:'demo_presented',pipeline_stage:'proposal_sent'},calls=[];
 const pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});
  if(sql.startsWith('SELECT * FROM respondo_crm.leads'))return {rows:[lead]};
  if(sql.startsWith('UPDATE respondo_crm.leads'))return {rows:[{...lead,pipeline_stage:'closed_won',quoted_price:'200.00'}]};
  if(sql.startsWith('SELECT * FROM respondo_crm.client_projects'))return {rows:[]};
  if(sql.startsWith('INSERT INTO respondo_crm.client_projects')){if(fail)throw Error('DB');return {rows:[{client_name:'Test Oy'}]};}
  return {rows:[],rowCount:1};
 },release(){}})};
 return {pool,lead,calls};
}
test('close creates project under same transaction; notes preserved; failure rolls back',async()=>{
 const m=mock(),r=await saveDemoStep(m.pool,actor,id,input('close',m.lead,{quoted_price:200,subscription_plan:'yearly',notes:'Agreed'}),now);
 assert.equal(r.project_created,true);assert.match(m.calls[2].sql,/FOR UPDATE/);
 const update=m.calls.find(x=>x.sql.startsWith('UPDATE respondo_crm.leads'));
 assert.ok(update.params.includes(' Old note.  \n2026-12-09 — Agreed'));
 assert.equal(m.calls.at(-1).sql,'COMMIT');
 const failure=mock({fail:true});await assert.rejects(saveDemoStep(failure.pool,actor,id,input('close',failure.lead,{quoted_price:200,subscription_plan:'yearly'}),now));assert.equal(failure.calls.at(-1).sql,'ROLLBACK');
});
