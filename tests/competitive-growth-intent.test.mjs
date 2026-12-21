import test from 'node:test';
import assert from 'node:assert/strict';
import {customerIntentStage} from '../respondo-growth-ops.mjs';
test('explicit buying signals work in FI SV EN without treating Swedish article as negation',()=>{
 for(const message of ['Haluan ostaa tämän','Jag vill köpa en produkt','I want to buy this'])assert.equal(customerIntentStage(message).stage,'purchase_ready',message);
});
test('price inquiries are comparison, not a confirmed purchase',()=>{
 for(const message of ['Paljonko maksaa?','Hur mycket kostar det?','How much does this cost?'])assert.equal(customerIntentStage(message).stage,'comparing',message);
});
test('support, existing orders and negative intent never become a purchasing stage',()=>{
 for(const message of ['En tilaa','Jag vill inte köpa','I don’t want to buy','Where is my order?','Missä tilaukseni on?','Var är min beställning?','Haluan palautuksen'])assert.equal(customerIntentStage(message).stage,'researching',message);
});
