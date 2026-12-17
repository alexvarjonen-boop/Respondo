import test from 'node:test';
import assert from 'node:assert/strict';
import {AGENCY_ASSISTANT,assistantSql,normalizeAssistantAction,actionDescription,agency_assistant,researchAssistantLead,assistantReadIntent,localAssistantRead} from '../sales-assistant.mjs';
const id='11111111-2222-4333-8444-555555555555',lead={id,company:'Example Oy',pipeline_stage:'new',updated_at:'2026-12-09T05:00:00Z'};
test('exact CRM permissions, isolated memory and no anonymous access',()=>{
 assert.deepEqual(AGENCY_ASSISTANT.permissions,{DailyBriefing:['read'],Lead:['read','update'],CallLog:['read','create'],ClientProject:['read'],DeliveryQA:['read']});
 assert.equal(AGENCY_ASSISTANT.anonymous,false);assert.equal(AGENCY_ASSISTANT.memory_scope,'owner_and_thread');assert.match(assistantSql,/PRIMARY KEY\(owner_id,id\)/);assert.doesNotMatch(assistantSql,/FOR DELETE/);
});
test('only existing leads and narrow permitted mutations',()=>{
 const a=normalizeAssistantAction({type:'update_lead',lead_id:id,patch:{next_action:'Call',next_action_date:'2026-12-10'}},[lead]);
 assert.match(actionDescription(a),/Example Oy/);assert.throws(()=>normalizeAssistantAction({type:'create_lead',lead_id:id},[lead]));
 assert.throws(()=>normalizeAssistantAction({type:'update_lead',lead_id:id,patch:{pipeline_stage:'closed_won'}},[lead]));
 assert.throws(()=>normalizeAssistantAction({type:'update_lead',lead_id:id,patch:{email:'fake@example.test'}},[lead]));
 assert.throws(()=>normalizeAssistantAction({type:'update_lead',lead_id:id,patch:{pipeline_stage:'closed_lost'}},[lead]));
 assert.throws(()=>normalizeAssistantAction({type:'update_lead',lead_id:id,patch:{next_action:'Call'}},[]),{status:404});
});
test('signed in actor required before database or model',async()=>{
 await assert.rejects(agency_assistant({sales:null,input:{}}),{status:401});
});
test('research uses public stored URL and reports limits',async()=>{
 const r=await researchAssistantLead({...lead,website:'https://example.test'},async()=>({html:'<h1>Moving services</h1><a href="tel:+358401234567">Call</a>'}));
 assert.equal(r.source,'https://example.test/');assert.match(r.public_text,/Moving services/);assert.match(r.limitation,/not a general web search/);
 const unsafe=await researchAssistantLead({...lead,website:'file:///etc/passwd'},async()=>{throw Error('must not fetch');});assert.match(unsafe.status,/could not be verified/);
});

test('briefing, call priority and setup risks work without a language model',()=>{
 const context={leads:[{id:'a',company:'Demo Oy',pipeline_stage:'new',demo_status:'demo_promised'}],projects:[{id:'p',client_name:'Risk Oy',deadline:'2026-12-08',project_phase:'qa'}],qa:[],savedBriefing:false};
 const queue={due:[{id:'b',company:'Blocked Oy',phone:'123',contact_blocked:true},{id:'c',company:'Already called Oy',phone:'234',last_contacted:'2026-12-08'}],fresh:[{id:'d',company:'New Oy',phone:'345',contact_blocked:false}]};
 assert.equal(assistantReadIntent("Give me today's briefing"),'briefing');
 assert.equal(assistantReadIntent('Päivän katsaus'),'briefing');
 assert.equal(assistantReadIntent('Who should I call first?'),'calls');
 assert.equal(assistantReadIntent('Which projects are at risk?'),'risks');
 assert.equal(assistantReadIntent('mark Demo Oy lost'),null);
 const run=(intent,message)=>localAssistantRead({intent,context,queue,message,date:'2026-12-09'});
 const briefing=run('briefing','Päivän katsaus');assert.match(briefing.reply,/Demo Oy/);assert.match(briefing.reply,/ei ole tallennettua/);assert.equal(briefing.action,null);
 const calls=run('calls','Who should I call first?');assert.match(calls.reply,/New Oy/);assert.doesNotMatch(calls.reply,/Blocked Oy|Already called Oy/);
 const risks=run('risks','Which projects are at risk?');assert.match(risks.reply,/Risk Oy/);assert.equal(risks.action,null);
});
