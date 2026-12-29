import test from 'node:test';
import assert from 'node:assert/strict';
import {validateOfferProof} from '../sales-offer-proof.mjs';
import {offerFormPayload} from '../public/sales-offers.js';
import {describeOffer} from '../sales-write-section.mjs';
import {makeObjectionPrompt} from '../sales-objection-content.mjs';
import {makeOutreachPrompt} from '../sales-write-outreach.mjs';
test('subscription plan is validated and preserved in offer forms',()=>{
 const p=offerFormPayload({name:'Respondo AI',price:'200',subscription_plan:'yearly',is_main:true,promise:'Support',transformation:'Less work',for_who:'Companies',not_for:'Other',included:[]});
 assert.equal(validateOfferProof('offer',p,{creating:true}).subscription_plan,'yearly');
 assert.throws(()=>validateOfferProof('offer',{subscription_plan:'one-off'}));
});
test('writers know the explicit billing basis and sell assistant benefits',()=>{
 const offer={name:'Respondo AI',price:200,subscription_plan:'yearly'};
 assert.match(describeOffer(offer),/\/mo · Annual subscription/);
 assert.match(describeOffer({...offer,subscription_plan:null}),/billing period unconfirmed/);
 assert.match(makeObjectionPrompt({context:'Brand',offer,objection:{objection:'Too expensive',source:'sales_call'}}),/\/mo · Annual subscription/);
 assert.match(makeOutreachPrompt({context:'Brand',lead:{company:'Test',website:'https://example.test'},format:'cold_dm'}),/gathering customer details into a readable summary/);
});
