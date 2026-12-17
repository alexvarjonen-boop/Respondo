import test from 'node:test';
import assert from 'node:assert/strict';
import {performanceStats,performanceInsightInput,channelAxis} from '../public/sales-performance.js';
import {demoFunnel,demoStatTiles} from '../public/sales-demo-funnel.js';
import {flattenPerformanceStats} from '../sales-performance-insight.mjs';
const leads=[
 {id:'a',pipeline_stage:'closed_won',touch_count:5,replies:2,calls_booked:1,outreach_channel:'cold_call',quoted_price:'250.00',subscription_plan:'monthly',demo_status:'demo_presented'},
 {id:'b',pipeline_stage:'closed_won',touch_count:2,replies:1,calls_booked:0,outreach_channel:'email',quoted_price:'200',demo_status:'not_offered'},
 {id:'c',pipeline_stage:'closed_lost',touch_count:3,replies:1,calls_booked:1,loss_reason:'Too expensive',outreach_channel:'cold_call',demo_status:'demo_declined'},
 {id:'d',pipeline_stage:'closed_lost',loss_reason:'too expensive',demo_status:'not_offered'},
 {id:'e',pipeline_stage:'closed_lost',loss_reason:null,demo_status:'not_offered'}
];
const projects=[{project_phase:'complete',deal_value:'250',subscription_plan:'monthly'},{project_phase:'complete',deal_value:'200'},{project_phase:'onboarding',deal_value:'200',subscription_plan:'yearly'}];
test('funnel ratios and agreed monthly prices exclude unknown billing basis',()=>{
 const s=performanceStats(leads,projects,[{status:'draft'},{status:'replied'}]);
 assert.equal(s.touches,10);assert.equal(s.replies,4);assert.equal(s.calls,2);assert.equal(s.replyRate,40);assert.equal(s.bookingRate,50);assert.equal(s.closeRate,40);
 assert.equal(s.averageMonthly,250);assert.equal(s.agreedMonthly,250);assert.equal(s.unknownQuotes,1);
 assert.equal(s.completedCount,2);assert.equal(s.completedMonthly,250);assert.equal(s.completedUnknown,1);assert.equal(s.activeCount,1);
 assert.deepEqual(s.losses,[{label:'Too expensive',count:2}]);assert.equal(s.unlogged,1);
 assert.equal(s.channels.find(c=>c.id==='unclassified').count,2);assert.equal(s.stages.length,7);
 assert.equal(s.outreachCount,2);assert.equal(s.outreach.find(o=>o.id==='replied').count,1);
});
test('empty rates and averages are unknown, not zero percent or price',()=>{
 const s=performanceStats([],[],[]);assert.equal(s.replyRate,null);assert.equal(s.bookingRate,null);assert.equal(s.closeRate,null);assert.equal(s.averageMonthly,null);
 assert.equal(s.agreedMonthly,0);assert.equal(s.channels.length,7);assert.equal(s.stages.length,7);
});
test('review receives the same aggregated numbers with all demo rates and no raw lead records',()=>{
 const s=performanceStats(leads,projects,[]),payload=performanceInsightInput(s);
 assert.equal(payload.demo_funnel.promised,demoFunnel(leads).promised);assert.equal(payload.demo_funnel.agreed_subscriptions,1);
 assert.equal(payload.agreed_monthly_quote_total_eur,250);assert.equal(payload.completed_setup_monthly_quote_total_eur,250);
 assert.ok(Object.keys(payload).length<=40);assert.match(flattenPerformanceStats(payload).text,/closed_won_agreements: 2/);
 assert.equal(demoStatTiles(s.demo).length,5);assert.ok(!JSON.stringify(payload).includes('quoted_price'));
});
test('chart has a finite integer axis even for all-zero data',()=>{
 assert.deepEqual(channelAxis(0),{limit:1,ticks:[0,1]});const a=channelAxis(73);assert.ok(a.limit>=73);assert.ok(a.ticks.every(Number.isInteger));assert.equal(a.ticks.at(-1),a.limit);
});
