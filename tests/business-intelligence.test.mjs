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
