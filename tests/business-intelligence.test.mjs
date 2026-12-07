import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyCustomerSignal,summarizeBusinessSignals,estimateTimeSavings,scoreBusinessFit} from '../business-intelligence.mjs';
test('purchase, price and comparison signals in FI SV EN',()=>{
  for(const s of ['Haluan ostaa tuotteen','Vad är pris för detta?','Can I compare these products?']) assert.equal(classifyCustomerSignal(s).salesSignal,true);
});
test('support, refund and negation do not trigger sales suggestions',()=>{
  for(const s of ['I do not want to buy','I want a refund','En halua ostaa','Jag vill inte köpa','I have a problem with the price']) assert.equal(classifyCustomerSignal(s).salesSignal,false);
  assert.equal(classifyCustomerSignal('Olen pettynyt').recoverySignal,true);
});
test('summary aggregates only supplied rows, never returns raw customer text',()=>{
  const question='What is the price? alice@example.com';
  const x=summarizeBusinessSignals({conversations:[{question,handoff:true},{question:'I want a refund',handoff:false}],stats:{total:10,answered:7},knowledgeStats:{total:4,approved:3,fresh:2}});
  assert.equal(x.sampleSize,2);assert.equal(x.salesHandoffsInSample,1);assert.equal(x.recoverySignals,1);
  assert.equal(x.nonHandoffRatePercent,70);assert.equal(x.approvedKnowledgePercent,75);
  assert.equal(JSON.stringify(x).includes('alice@example.com'),false);
});
test('empty samples have null rates and no manufactured recommendations',()=>{
  const x=summarizeBusinessSignals(); assert.equal(x.nonHandoffRatePercent,null);assert.deepEqual(x.recommendations,[]);
});
test('estimates are explicit and reject invalid assumptions',()=>{
  assert.deepEqual(estimateTimeSavings({automatedAnswers:120,minutesPerAnswer:5,hourlyCostEuros:30}),{hours:10,euros:300,estimated:true});
  assert.equal(estimateTimeSavings({automatedAnswers:-1,minutesPerAnswer:5,hourlyCostEuros:30}),null);
});
test('fit scoring preserves unknowns and rejects truthy strings',()=>{
  const x=scoreBusinessFit({verifiedWebsite:true,onlineStore:'yes',publicPricing:false});
  assert.equal(x.score,20);assert.ok(x.unknown.includes('onlineStore'));assert.equal(x.knownSignals,2);
});

import {weeklyBusinessReport,buildProspectBrief} from '../business-intelligence.mjs';
test('rolling week report uses full counts and does not invent changes',()=>{
  assert.deepEqual(weeklyBusinessReport({last7:20,previous7:10,answered7:15,handoffs7:5}),{periodDays:7,conversations:20,previousConversations:10,automated:15,handoffs:5,nonHandoffRatePercent:75,conversationChangePercent:100,actualRevenueVerified:false});
  assert.equal(weeklyBusinessReport().conversationChangePercent,null);
});
test('prospect briefing never creates unverified factual answers',()=>{
 const brief=buildProspectBrief({reachable:true,source:'https://example.com/',signals:['Mahdollinen verkkokauppa','Ajanvaraukseen liittyvää sisältöä']});
 assert.equal(brief.fullDemo,false);assert.equal(brief.fit.score,20);assert.equal(brief.observations.length,2);
 assert.equal(brief.illustrativeOnly,true);
 assert.equal(buildProspectBrief({reachable:true,redirected:true,source:'https://example.com/'}),null);
 assert.equal(buildProspectBrief({reachable:true,source:'javascript:alert(1)'}),null);
});
test('missing chat evidence never becomes a claim about missing chat',()=>{
 const b=buildProspectBrief({reachable:true,source:'https://example.com/',signals:[]});
 assert.equal(b.observations[0].code,'general');
 assert.ok(b.fit.unknown.includes('verifiedSupportGap'));
});

test('neutral Finnish status is not a purchase, while common price questions still count',()=>{
  for(const s of ['Mikä on tilanne?', 'Mikä tilanne?', 'Tilannepäivitys?']) {
    assert.equal(classifyCustomerSignal(s).salesSignal,false,s);
  }
  for(const s of ['Paljonko muuttolaatikot maksavat?', 'Vad kostar flyttlådorna?', 'Vad är priset för flyttlådorna?', 'How much are the moving boxes?']) {
    assert.equal(classifyCustomerSignal(s).tags.includes('pricing'),true,s);
    assert.equal(classifyCustomerSignal(s).salesSignal,true,s);
  }
  for(const s of ['Voinko tilata muuttolaatikoita?', 'Tilaisin muuttolaatikoita']) {
    assert.equal(classifyCustomerSignal(s).tags.includes('purchase'),true,s);
  }
  for(const s of ['How much time will it take?', 'Hur mycket tid tar det?']) {
    assert.equal(classifyCustomerSignal(s).salesSignal,false,s);
  }
  const cancellation = classifyCustomerSignal('Voinko peruuttaa tilauksen?');
  assert.equal(cancellation.salesSignal,false);
  assert.equal(cancellation.recoverySignal,true);
});

import {selectWeeklySignalSample} from '../business-intelligence.mjs';
test('rolling-week signals include the exact boundary, not older, future or undated messages',()=>{
  const window = {since:new Date('2026-11-30T08:00:00Z'),asOf:new Date('2026-12-07T08:00:00Z')};
  const rows = [
    {created_at:'2026-12-07T08:00:00.001Z',question:'I want to order'},
    {created_at:'2026-12-07T08:00:00Z',question:'Mikä on tilanne?'},
    {created_at:'2026-11-30T10:00:00+02:00',question:'Vad kostar flyttlådorna?'},
    {created_at:'2026-11-30T07:59:59.999Z',question:'I want to order'},
    {created_at:null,question:'I want to order'},
  ];
  const sample = selectWeeklySignalSample(rows,window);
  assert.deepEqual(sample,[rows[1],rows[2]]);
  const result = summarizeBusinessSignals({conversations:sample});
  assert.equal(result.sampleSize,2);
  assert.equal(result.salesSignals,1);
  assert.deepEqual(selectWeeklySignalSample(rows,{...window,since:null}),[]);
});
