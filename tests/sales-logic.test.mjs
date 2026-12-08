import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../public/sales-logic.js';
import {LEAD_CHOICES,recordLeadTouch} from '../sales-leads.mjs';
import {PROJECT_CHOICES,convertClosedLead,validateProject} from '../sales-projects.mjs';
import {QA_ITEMS,validateQA} from '../sales-delivery-qa.mjs';
import {CALL_OUTCOMES} from '../sales-outreach-call.mjs';
const actor={id:'seller-a',admin:false};
const id='11111111-2222-4333-8444-555555555555';
const now=new Date('2026-12-08T22:30:00Z');
test('shared labels, ordering and database validator IDs agree',()=>{
 assert.deepEqual(L.ids(L.PIPELINE_STAGES),LEAD_CHOICES.pipeline_stage);
 assert.deepEqual(L.ids(L.PROJECT_PHASES),PROJECT_CHOICES.project_phase);
 assert.deepEqual(L.ids(L.QA_ITEMS),QA_ITEMS);
 assert.deepEqual(L.ids(L.CALL_OUTCOMES),CALL_OUTCOMES);
 assert.equal(L.labelOf(L.DEMO_STATUSES,'demo_built'),'Ready to present');
 assert.equal(L.labelOf(L.DEMO_STATUSES,null),'—');
 assert.equal(L.SALES_PAGE_SECTIONS.length,13);
 assert.equal(L.ROUTINE_ITEMS.length,3);
});
test('dates respect Helsinki midnight and calendar days, including DST',()=>{
 assert.equal(L.todayISO(now),'2026-12-09');
 assert.equal(L.datePlusDays(3,now),'2026-12-12');
 assert.equal(L.datePlusDays(1,new Date('2026-03-28T22:30:00Z')),'2026-03-30');
 assert.equal(L.datePlusDays(1,new Date('2026-12-31T12:00:00Z')),'2027-01-01');
 assert.equal(L.isClosed('closed_won'),true);assert.equal(L.isClosed('qualified'),false);
 assert.equal(L.fmtMoney(null),L.fmtMoney(0));
 assert.match(L.fmtMoney(1234.5),/1\s234,50\s€/);
});
test('touch changes exactly the intended fields without mutating input',()=>{
 const lead={id,company:'Test',touch_count:2,pipeline_stage:'new',notes:'unchanged'};
 const next=L.logTouch(lead,now);
 assert.deepEqual(next,{...lead,touch_count:3,pipeline_stage:'contacted',last_contacted:'2026-12-09',next_action_date:'2026-12-12'});
 assert.equal(lead.touch_count,2);
 assert.equal(L.logTouch({...lead,pipeline_stage:'closed_won'},now).pipeline_stage,'closed_won');
});
test('conversion copies actual values and leaves calculated margin to DB',()=>{
 const lead={id,company:'Test',name:'Contact',email:'a@example.test',phone:'123',niche:'IT',quoted_price:'250.00'};
 const p=L.convertLeadToProject(lead);
 assert.equal(p.margin,250);assert.equal(p.deal_value,250);assert.equal(p.developer_share,0);assert.equal(p.client_name,'Test');assert.equal(p.contact_email,lead.email);
 assert.equal(L.convertLeadToProject({...lead,company:'',quoted_price:null}).client_name,'Contact');
 assert.equal(L.convertLeadToProject({...lead,quoted_price:null}).margin,null);
 assert.doesNotThrow(()=>validateProject(L.projectCreateInput(lead),{creating:true}));
 assert.ok(!Object.hasOwn(L.projectCreateInput(lead),'margin'));
});
test('blockers and fresh QA record',()=>{
 assert.equal(L.projectBlockers({project_phase:'complete'}),'Complete');
 assert.equal(L.projectBlockers({project_phase:'qa',onboarding_form_sent:false,brief_status:'drafted',assigned_developer:' ',revision_requests:'Fix'}),'onboarding form not sent · brief not sent · no developer assigned · revisions open');
 assert.equal(L.projectBlockers({onboarding_form_sent:true,brief_status:'sent',assigned_developer:'Dev',revision_requests:''}),'Nothing blocking');
 const record=L.emptyQaRecord({id,client_name:'Test'},now);
 assert.equal(record.items_failed,12);assert.equal(record.items_passed,0);assert.equal(record.checked_date,'2026-12-09');
 assert.ok(QA_ITEMS.every(k=>record[k]===false));
 assert.doesNotThrow(()=>validateQA(L.qaCreateInput({id,client_name:'Test'},now),{creating:true}));
});
function mock({lead={id,company:'Test',touch_count:2,pipeline_stage:'closed_won',quoted_price:'250.00'},existing=null}={}){
 const calls=[];const pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});
  if(sql.startsWith('SELECT * FROM respondo_crm.leads'))return {rows:lead?[lead]:[],rowCount:lead?1:0};
  if(sql.startsWith('SELECT * FROM respondo_crm.client_projects'))return {rows:existing?[existing]:[],rowCount:existing?1:0};
  return {rows:[{id}],rowCount:1};
 },release(){}})};return {pool,calls};
}
test('touch locks owned lead and updates only four business fields',async()=>{
 const m=mock();await recordLeadTouch(m.pool,actor,id,now);
 assert.match(m.calls[2].sql,/FOR UPDATE/);
 assert.deepEqual(m.calls[3].params,['seller-a',false,id,3,'2026-12-09','2026-12-12','closed_won']);
 const no=mock({lead:null});assert.equal(await recordLeadTouch(no.pool,actor,id),null);
 assert.ok(!no.calls.some(x=>x.sql.startsWith('UPDATE ')));
});
test('conversion requires closed won, is ownership scoped and repeat safe',async()=>{
 const no=mock({lead:{id,company:'Test',pipeline_stage:'new'}});
 await assert.rejects(convertClosedLead(no.pool,actor,id),{status:409});
 const m=mock();assert.equal((await convertClosedLead(m.pool,actor,id)).created,true);
 assert.match(m.calls[2].sql,/FOR UPDATE/);
 assert.deepEqual(m.calls[2].params,['seller-a',false,id]);
 const insert=m.calls.find(x=>x.sql.startsWith('INSERT INTO'));
 assert.ok(!insert.sql.includes('margin'));assert.equal(insert.params[1],'seller-a');
 const repeat=mock({existing:{id}});assert.equal((await convertClosedLead(repeat.pool,actor,id)).created,false);
 assert.ok(!repeat.calls.some(x=>x.sql.startsWith('INSERT INTO')));
});
