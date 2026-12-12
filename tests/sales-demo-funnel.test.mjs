import test from 'node:test';
import assert from 'node:assert/strict';
import {demoFunnel,stepAge,funnelRate,demoActionPatch,DEMO_COLUMNS,fetchDemoLeads} from '../public/sales-demo-funnel.js';
import {leadSql} from '../sales-leads.mjs';
import {savePipelineLead} from '../sales-pipeline.mjs';
const a=(demo_status,pipeline_stage='new',quoted_price=null)=>({demo_status,pipeline_stage,quoted_price,subscription_plan:quoted_price===null?null:'monthly'});
test('demo-only funnel counts and known subscription quote sum',()=>{
 const f=demoFunnel([a('demo_promised'),a('demo_promised','closed_lost'),a('demo_built'),a('demo_presented'),a('demo_presented','closed_won','250.00'),a('demo_built','closed_won','200.00'),a('not_offered','closed_won','999'),a('demo_declined')]);
 assert.deepEqual([f.promised,f.outstanding,f.built,f.pitched,f.won,f.revenue,f.average],[7,1,4,2,2,450,225]);
 assert.deepEqual(DEMO_COLUMNS.map(c=>f.columns[c.id].length),[1,1,1,2]);
 assert.equal(funnelRate(2,4),'50%');assert.equal(funnelRate(0,0),'—');
 assert.equal(demoFunnel([]).average,null);
});
test('48 hours exact, legacy unknown, closed uses won timestamp',()=>{
 const lead={...a('demo_promised'),demo_status_changed_at:'2026-12-07T10:00:00Z'};
 assert.deepEqual(stepAge(lead,new Date('2026-12-09T10:00:00Z')),{days:2,overdue:false});
 assert.equal(stepAge(lead,new Date('2026-12-09T10:00:01Z')).overdue,true);
 assert.deepEqual(stepAge(a('demo_promised')),{days:null,overdue:false});
 assert.deepEqual(stepAge({...lead,pipeline_stage:'closed_won',won_at:'2026-12-08T10:00:00Z'},new Date('2026-12-09T10:00:00Z')),{days:1,overdue:false});
 assert.match(leadSql,/BEFORE INSERT OR UPDATE ON respondo_crm.leads/);
 assert.match(leadSql,/NEW.demo_status_changed_at=OLD.demo_status_changed_at/);
});
test('actions guard current stage and demo status',()=>{
 assert.deepEqual(demoActionPatch(a('demo_promised'),'build'),{expected_stage:'new',expected_demo_status:'demo_promised',demo_status:'demo_built'});
 assert.equal(demoActionPatch(a('demo_built'),'pitch').demo_status,'demo_presented');
 assert.equal(demoActionPatch(a('demo_presented'),'decline').demo_status,'demo_declined');
 assert.equal(demoActionPatch(a('demo_presented'),'close').pipeline_stage,'closed_won');
 assert.throws(()=>demoActionPatch(a('demo_promised'),'close'));
 assert.throws(()=>demoActionPatch(a('demo_presented','closed_lost'),'close'));
});
test('stale demo transition fails under row lock',async()=>{
 const calls=[],pool={connect:async()=>({query:async(sql,params)=>{calls.push(sql);return {rows:sql.startsWith('SELECT * FROM respondo_crm.leads')?[a('demo_built')]:[]};},release(){}})};
 await assert.rejects(savePipelineLead(pool,{id:'seller-a',admin:false},'11111111-2222-4333-8444-555555555555',{demo_status:'demo_built',expected_demo_status:'demo_promised'}),{status:409});
 assert.ok(calls.some(s=>s.includes('FOR UPDATE')));assert.ok(!calls.some(s=>s.startsWith('UPDATE ')));assert.equal(calls.at(-1),'ROLLBACK');
});
test('full lead pagination',async()=>{
 let pages=0;const rows=Array.from({length:200},(_,i)=>({id:String(i)}));
 assert.equal((await fetchDemoLeads(async()=>({leads:++pages===1?rows:[{id:'last'}]}))).length,201);
 await assert.rejects(fetchDemoLeads(async()=>({})));
});
