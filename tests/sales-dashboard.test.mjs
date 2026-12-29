import test from 'node:test';
import assert from 'node:assert/strict';
import {dashboardNumbers,greeting} from '../public/sales-dashboard.js';
import {mapMorningLead,importMorningBriefing,setTodayRoutineItem,ownTodayRoutine} from '../sales-daily.mjs';
const actor={id:'seller-a',admin:false},id='11111111-2222-4333-8444-555555555555',now=new Date('2026-12-09T05:00:00Z');
const fresh={company:'Test Oy',website:'https://example.test',business_id:'1234567-8'};
test('dashboard counts open leads and only known completed monthly quotes',()=>{
 const n=dashboardNumbers([{id:'1',pipeline_stage:'new',next_action_date:'2026-12-08',demo_status:'demo_promised'},{id:'2',pipeline_stage:'closed_won',next_action_date:'2026-12-08'}],[{project_phase:'complete',completed_date:'2026-12-01',subscription_plan:'yearly',deal_value:'200'},{project_phase:'complete',completed_date:'2026-12-02',deal_value:'250'},{project_phase:'qa'}],'2026-12-09');
 assert.equal(n.open,1);assert.equal(n.due.length,1);assert.equal(n.demos,1);assert.equal(n.active,1);assert.equal(n.monthly,200);assert.equal(n.unknown,1);assert.equal(greeting({name:'Anna Test'}),'Good to see you, Anna');
});
test('personal greeting preserves owner and ordinary seller greetings',()=>{
 assert.equal(greeting({id:'seller-a',name:'Markus Example',dashboardGreeting:'Good to see you, Mr. Myynti-isukki'}),'Good to see you, Mr. Myynti-isukki');
 assert.equal(greeting({id:'seller-b',name:'Markus Example'}),'Good to see you, Markus');
 assert.equal(greeting({id:'admin',admin:true,dashboardGreeting:'Other'}),'Good to see you, Mr CEO');
});
test('morning import defaults and verified website',()=>{
 const r=mapMorningLead(fresh,now);assert.equal(r.data.source,'Morning briefing');assert.equal(r.data.priority,'medium');assert.equal(r.data.touch_count,0);assert.equal(r.businessId,'1234567-8');assert.throws(()=>mapMorningLead({...fresh,website:'javascript:alert(1)'},now));
});
function mock({imported=false,excluded=false,fail=false}={}){
 const calls=[],briefing={id,owner_id:actor.id,fresh_leads:[fresh],leads_imported:imported};
 const pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});
  if(sql.startsWith('SELECT * FROM respondo_crm.daily_briefings'))return {rows:[briefing]};
  if(sql.startsWith('SELECT kind,key'))return {rows:excluded?[{kind:'business',key:fresh.business_id}]:[]};
  if(sql.startsWith('INSERT INTO respondo_crm.leads'))return {rows:[{id,company:fresh.company}]};
  if(sql.startsWith('UPDATE respondo_crm.daily_briefings')){if(fail)throw Error('failure');return {rows:[{...briefing,leads_imported:true}]};}
  if(sql.startsWith('INSERT INTO respondo_crm.daily_routines'))return {rows:[{done:['find']}]};
  return {rows:[]};
 },release(){}})};return {pool,calls};
}
test('import atomically skips duplicates, is idempotent and rolls back failure',async()=>{
 const m=mock(),r=await importMorningBriefing(m.pool,actor,id,now);assert.equal(r.added,1);assert.equal(r.briefing.leads_imported,true);assert.equal(m.calls.at(-1).sql,'COMMIT');
 const blocked=mock({excluded:true});assert.equal((await importMorningBriefing(blocked.pool,actor,id,now)).skipped,1);
 const replay=mock({imported:true});assert.equal((await importMorningBriefing(replay.pool,actor,id,now)).added,0);assert.ok(!replay.calls.some(c=>c.sql.startsWith('INSERT INTO')));
 const fail=mock({fail:true});await assert.rejects(importMorningBriefing(fail.pool,actor,id,now));assert.equal(fail.calls.at(-1).sql,'ROLLBACK');
});
test('routine item is owner and day scoped with atomic upsert',async()=>{
 const m=mock();assert.deepEqual((await setTodayRoutineItem(m.pool,actor,{item:'find',checked:true,date:'2026-12-09'},now)).done,['find']);
 assert.match(m.calls.find(c=>c.sql.startsWith('INSERT')).sql,/ON CONFLICT\(created_by,date\)/);
 await assert.rejects(setTodayRoutineItem(m.pool,actor,{item:'find',checked:true,date:'2026-12-08'},now),{status:409});
 assert.equal(await ownTodayRoutine(m.pool,actor,now),null);
});
