import test from 'node:test';
import assert from 'node:assert/strict';
import {dailySql,SALES_USER_ROLES,validateBriefing,validateRoutine,listBriefings,listRoutines,writeDailyBriefing,createRoutine,mountDailyRoutes} from '../sales-daily.mjs';
const actor={id:'seller-a',admin:false},admin={id:'admin',admin:true};
const id='11111111-2222-4333-8444-555555555555';
const date='2026-12-08';
function mock({visible=true,inserted=true}={}){
 const calls=[];let released=false;
 const pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});
  if(sql.startsWith('SELECT email'))return {rows:visible?[{email:'seller@example.test'}]:[],rowCount:visible?1:0};
  if(sql.startsWith('SELECT id FROM respondo_crm.leads'))return {rows:visible?[{id}]:[],rowCount:visible?1:0};
  return {rows:[{id}],rowCount:inserted?1:0};
 },release(){released=true;}})};
 return {pool,calls,released:()=>released};
}
test('exact roles, date required and nested structured lists',()=>{
 assert.deepEqual(SALES_USER_ROLES,['admin','user']);
 assert.deepEqual(validateBriefing({date}),{date});
 assert.deepEqual(validateRoutine({date},{creating:true}),{date});
 assert.throws(()=>validateBriefing({}));assert.throws(()=>validateRoutine({},{creating:true}));
 assert.throws(()=>validateBriefing({date:'2026-02-30'}));
 assert.throws(()=>validateBriefing({date,owner_id:'other'}));
 const follow_ups=[{lead_id:id,company:'Test',phone:null,next_action:'Call',overdue:true}];
 const fresh_leads=[{company:'Test',website:null,phone:null,email:null,address:null,niche:null,current_site_weaknesses:null}];
 const data=validateBriefing({date,follow_ups,fresh_leads,actions:['Review']});
 assert.deepEqual(JSON.parse(data.follow_ups),follow_ups);assert.deepEqual(JSON.parse(data.fresh_leads),fresh_leads);
 assert.throws(()=>validateBriefing({date,follow_ups:[{lead_id:id}]}));
 assert.throws(()=>validateBriefing({date,leads_imported:'true'}));
 assert.deepEqual(validateRoutine({done:['a','a','b']}),{done:['a','b']});
});
test('schema has one per day, role choices and restricted briefing policies',()=>{
 assert.match(dailySql,/role text NOT NULL DEFAULT 'user' CHECK\(role IN \('admin','user'\)\)/);
 assert.match(dailySql,/UNIQUE\(owner_id,date\)/);assert.match(dailySql,/UNIQUE\(created_by,date\)/);
 assert.match(dailySql,/leads_imported boolean NOT NULL DEFAULT false/);
 assert.match(dailySql,/CREATE POLICY briefing_read.*owner_id=nullif/);
 assert.match(dailySql,/CREATE POLICY briefing_insert.*briefing_writer/);
 assert.doesNotMatch(dailySql,/CREATE POLICY briefing_(update|delete)/);
 for(const op of ['read','insert','update','delete'])assert.match(dailySql,new RegExp('CREATE POLICY routine_'+op));
 for(const table of ['daily_briefings','daily_routines'])assert.ok(dailySql.includes('ALTER TABLE respondo_crm.'+table+' FORCE ROW LEVEL SECURITY'));
});
test('briefing reads are own-only even for admin, routine reads retain admin exception',async()=>{
 const a=mock();await listBriefings(a.pool,admin);assert.deepEqual(a.calls[2].params,['admin',30,0,null]);
 assert.match(a.calls[2].sql,/WHERE owner_id=\$1/);
 const u=mock();await listBriefings(u.pool,actor);assert.deepEqual(u.calls[2].params,['seller-a',30,0,null]);
 const r=mock();await listRoutines(r.pool,admin);assert.deepEqual(r.calls[2].params,['admin',true,30,0,null]);
 const c=mock();await createRoutine(c.pool,actor,{date});assert.equal(c.calls[2].params[1],'seller-a');
});
test('internal writer resolves recipient, sets local capability, and ignores duplicate days',async()=>{
 const m=mock();assert.deepEqual(await writeDailyBriefing(m.pool,'seller-a',{date}),{created:true});
 const insert=m.calls.find(c=>c.sql.startsWith('INSERT INTO'));
 assert.deepEqual(insert.params.slice(1,4),['seller-a','seller@example.test',date]);
 assert.match(insert.sql,/ON CONFLICT\(owner_id,date\) DO NOTHING/);
 assert.ok(m.calls.some(c=>c.sql.includes("set_config('respondo.briefing_writer','true',true)")));
 assert.equal(m.calls.at(-1).sql,'COMMIT');assert.ok(m.released());
 const d=mock({inserted:false});assert.deepEqual(await writeDailyBriefing(d.pool,'seller-a',{date}),{created:false});
 const no=mock({visible:false});await assert.rejects(writeDailyBriefing(no.pool,'seller-a',{date}),{status:404});
 assert.equal(no.calls.at(-1).sql,'ROLLBACK');
});
test('briefing HTTP API only permits importing saved leads, not writing briefings',()=>{
 const routes=[];const api=Object.fromEntries(['get','post','patch','delete'].map(method=>[method,path=>routes.push({method,path})]));
 mountDailyRoutes(api,{});
 assert.deepEqual(routes.filter(x=>x.path.startsWith('/daily-briefings')), [{method:'get',path:'/daily-briefings'},{method:'get',path:'/daily-briefings/:id'},{method:'post',path:'/daily-briefings/:id/import'}]);
});
