import test from 'node:test';
import assert from 'node:assert/strict';
import {uniqueBriefingOwners,morningWork,morningLocation,freshMorningLeads,morningBriefingContent,morningBriefing,morningDue,nextMorningRun,startMorningBriefingSchedule,MORNING_BRIEFING_AUTOMATION} from '../sales-morning-briefing.mjs';
import {validateBriefing} from '../sales-daily.mjs';
const date='2026-12-09',owner={id:'a',niche:'Moving',agency_name:'Respondo',dream_client:'Moving firms'};
const id='11111111-2222-4333-8444-555555555555';
const leads=[{id,created_by:'a',company:'One Oy',pipeline_stage:'contacted',next_action_date:'2026-12-08',demo_status:'demo_promised',niche:'Moving',location:'Turku'},{id:'22222222-3333-4444-8555-666666666666',created_by:'a',company:'Two',pipeline_stage:'new',next_action_date:date},{created_by:'a',company:'Won',pipeline_stage:'closed_won',demo_status:'demo_promised',next_action_date:date},{created_by:'b',company:'Other',pipeline_stage:'new',next_action_date:date}];
const projects=[{created_by:'a',client_name:'Late',project_phase:'qa',deadline:'2026-12-08'},{created_by:'a',client_name:'Today',project_phase:'qa',deadline:date},{created_by:'b',client_name:'Other',project_phase:'qa',deadline:'2026-12-08'}];
test('owner isolation, date logic, overdue and open demos',()=>{
 const work=morningWork(owner,leads,projects,date);
 assert.equal(work.dueCount,2);assert.equal(work.overdue,1);assert.equal(work.follow_ups[0].next_action,'Follow up');assert.equal(work.follow_ups[1].overdue,false);assert.equal(work.demos,1);assert.equal(work.stuck.length,1);
 assert.equal(morningLocation(owner,leads),'Turku');assert.equal(morningLocation(owner,leads,'Helsinki'),'Helsinki');
 const result=morningBriefingContent({owner,work,fresh:[],date});assert.match(result.summary,/1 assistant demo is promised/);assert.match(result.summary,/1 customer setup is past deadline/);assert.equal(result.actions.length,3);assert.doesNotThrow(()=>validateBriefing(result));
});
test('fresh results require a site, deduplicate names and cap at five',()=>{
 const fresh=freshMorningLeads([{company:'One',website:'https://one.test'},{company:'No site'},...Array.from({length:7},(_,i)=>({company:'Fresh '+i,website:'https://example.test'}))],owner,leads);
 assert.equal(fresh.length,5);assert.equal(fresh[0].company,'Fresh 0');assert.equal(fresh[0].email,'');assert.equal(fresh[0].niche,'Moving');
});
test('owner dedup, early return, idempotent daily writer and failure reporting',async()=>{
 const profiles=[{created_by:'a',niche:'Moving'},{created_by:'a'},{created_by:'b'}];assert.equal(uniqueBriefingOwners(profiles).length,2);
 const empty=await morningBriefing({now:new Date(date+'T09:00:00Z'),load:async()=>({profiles:[]})});assert.equal(empty.note,'No brand profiles found.');
 let writes=0,searches=0;
 const result=await morningBriefing({now:new Date(date+'T09:00:00Z'),load:async()=>({profiles,leads,projects}),read:async(p,s)=>s.id==='b'?[{}]:[],search:async()=>{searches++;throw Error('offline');},write:async(p,o,input)=>{writes++;assert.equal(o,'a');assert.match(input.summary,/search failed/);return {created:true};}});
 assert.equal(writes,1);assert.equal(searches,1);assert.equal(result.created,1);assert.equal(result.skipped,1);assert.equal(result.search_failures,1);
});
test('weekday schedule is 07:00 Helsinki, including daylight saving time',()=>{
 assert.equal(morningDue(new Date('2026-12-09T04:59:00Z')),false);
 assert.equal(morningDue(new Date('2026-12-09T05:00:00Z')),true);
 assert.equal(morningDue(new Date('2026-12-09T05:01:00Z')),false);
 assert.equal(morningDue(new Date('2026-07-09T04:00:00Z')),true);
 assert.equal(morningDue(new Date('2026-12-12T05:00:00Z')),false);
 assert.equal(morningDue(new Date('2026-12-13T05:00:00Z')),false);
 assert.equal(nextMorningRun(new Date('2026-12-11T05:00:00Z')).toISOString(),'2026-12-14T05:00:00.000Z');
 assert.equal(nextMorningRun(new Date('2026-03-27T06:00:00Z')).toISOString(),'2026-03-30T04:00:00.000Z');
 assert.equal(nextMorningRun(new Date('2026-10-23T06:00:00Z')).toISOString(),'2026-10-26T05:00:00.000Z');
 assert.deepEqual(MORNING_BRIEFING_AUTOMATION.steps,[{function:'morningBriefing',args:[]}]);
});
test('scheduler invokes one zero-argument task, no immediate catch-up or retry',async()=>{
 let now=new Date('2026-12-09T04:59:00Z'),calls=0,armed,cleared=false;
 const pool={connect:async()=>({query:async()=>({rows:[{locked:true}]}),release(){}})};
 const schedule=startMorningBriefingSchedule({pool,clock:()=>now,run:async(...args)=>{assert.equal(args.length,0);calls++;return {failed:1,created:0,skipped:0};},logger:{info(){},error(){}},setTimer:(fn,delay)=>{armed={fn,delay};return 1;},clearTimer:()=>{cleared=true;}});
 assert.equal(calls,0);assert.equal(armed.delay,60000);
 await schedule.tick();assert.equal(calls,0);
 now=new Date('2026-12-09T05:00:00Z');await schedule.tick();await schedule.tick();assert.equal(calls,1);
 now=new Date('2026-12-12T05:00:00Z');await schedule.tick();assert.equal(calls,1);
 schedule.stop();assert.equal(cleared,true);
});
