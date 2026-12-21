import test from 'node:test';
import assert from 'node:assert/strict';
import {projectCreateInput,quotedMonthlyAmount,monthlyQuoteLabel} from '../public/sales-logic.js';
import {validateLead} from '../sales-leads.mjs';
import {validateProject} from '../sales-projects.mjs';
import {demoFunnel} from '../public/sales-demo-funnel.js';
import {demoStepPatch} from '../sales-demo-step.mjs';
test('selected subscription flows into setup without a payment claim',()=>{
 const p=projectCreateInput({id:'11111111-2222-4333-8444-555555555555',company:'Test',website:'https://example.test',quoted_price:'200.00',subscription_plan:'yearly'});
 assert.equal(p.subscription_plan,'yearly');assert.equal(p.deal_value,200);
 assert.equal(validateProject(p,{creating:true}).subscription_plan,'yearly');
 assert.equal(validateLead({subscription_plan:'monthly'}).subscription_plan,'monthly');
 assert.throws(()=>validateLead({subscription_plan:'paid'}));
});
test('legacy quotes remain unclassified; unrelated wins do not inflate demos',()=>{
 assert.equal(quotedMonthlyAmount({quoted_price:250}),null);
 assert.match(monthlyQuoteLabel({quoted_price:250}),/unconfirmed/);
 const f=demoFunnel([{demo_status:'demo_presented',pipeline_stage:'closed_won',quoted_price:200,subscription_plan:'yearly'},{demo_status:'not_offered',pipeline_stage:'closed_won',quoted_price:250,subscription_plan:'monthly'},{demo_status:'demo_presented',pipeline_stage:'closed_won',quoted_price:250}]);
 assert.equal(f.won,2);assert.equal(f.pitched,2);assert.equal(f.revenue,200);assert.equal(f.unknown,1);assert.equal(f.columns.closed.length,2);
});
test('closing a demo requires explicit plan and monthly equivalent',()=>{
 const lead={pipeline_stage:'proposal_sent',demo_status:'demo_presented',touch_count:1};
 const input={action:'close',expected_stage:'proposal_sent',expected_demo_status:'demo_presented',quoted_price:200,notes:''};
 assert.throws(()=>demoStepPatch(lead,input),/subscription plan/);
 assert.equal(demoStepPatch(lead,{...input,subscription_plan:'yearly'}).subscription_plan,'yearly');
});
