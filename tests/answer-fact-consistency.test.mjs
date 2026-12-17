import test from 'node:test';
import assert from 'node:assert/strict';
import {checkCitedNumericalClaims} from '../answer-fact-consistency.mjs';
import {gradeBotAnswer} from '../answer-smoke-tests.mjs';

const row=(id,category,answer)=>({id,title:category,category,answer});
test('flags fabricated euro price even with a valid tenant source id',()=>{
 const rows=[row('mine','Hinnat','Ikkunanpesu maksaa 49 € / tunti.')];
 const verdict=gradeBotAnswer({expectedEvidence:'available',topic:'pricing'},
   {answer:'Ikkunanpesu maksaa 99 € / tunti.',handoff:false,sourceIds:['mine']},
   new Set(['mine']),rows);
 assert.equal(verdict.status,'review');
 assert.equal(verdict.reason,'numeric_value_not_in_cited_sources');
});
test('accepts matching numeric values only as grounded candidate, not verified truth',()=>{
 const rows=[row('a','Hinnat','Ikkunanpesu maksaa 49,90 € tunnilta')];
 const verdict=gradeBotAnswer({expectedEvidence:'available',topic:'pricing'},
   {answer:'Ikkunanpesu maksaa 49.90 € tunnilta.',handoff:false,sourceIds:['a']},
   new Set(['a']),rows);
 assert.equal(verdict.status,'grounded_candidate');
 assert.equal(verdict.reason,'numeric_values_match_cited_sources');
});
test('ignores numbers from unrelated sources or tenants',()=>{
 const rows=[row('price','Hinnat','Hinta 49 €'),row('unrelated','Hinnat','Hinta 99 €')];
 const verdict=gradeBotAnswer({expectedEvidence:'available',topic:'pricing'},
   {answer:'Hinta on 99 €',handoff:false,sourceIds:['price']},
   new Set(['price','unrelated']),rows);
 assert.equal(verdict.status,'review');
});
test('checks delivery duration and clock times independently',()=>{
 assert.equal(checkCitedNumericalClaims({
  topic:'delivery',answer:'Delivery takes 5 days.',sourceRows:[row('d','Toimitus','Delivery takes 3 days.')],
 }).status,'review');
 assert.equal(checkCitedNumericalClaims({
  topic:'hours',answer:'Auki 09:00–17:00.',sourceRows:[row('h','Aukioloajat','Auki 09:00–17:00.')],
 }).status,'no_numeric_conflict_found');
 assert.equal(checkCitedNumericalClaims({
  topic:'hours',answer:'Auki 10:00–17:00.',sourceRows:[row('h','Aukioloajat','Auki 09:00–17:00.')],
 }).status,'review');
});
test('never invents confidence when answer contains no comparable numeric claims',()=>{
 assert.equal(checkCitedNumericalClaims({
  topic:'pricing',answer:'Pyydä tarjous yritykseltä.',sourceRows:[row('p','Hinnat','Hinta pyynnöstä')],
 }).status,'not_checked');
});

test('recognizes Finnish and Swedish currency words, not just currency symbols',()=>{
  const source=[row('p','Hinnat','Palvelu maksaa 49 euroa.')];
  assert.equal(checkCitedNumericalClaims({
    topic:'pricing',answer:'Palvelun hinta on 59 €.',sourceRows:source,
  }).status,'review');
  assert.equal(checkCitedNumericalClaims({
    topic:'pricing',answer:'Palvelun hinta on 49 €.',sourceRows:source,
  }).status,'no_numeric_conflict_found');
  assert.equal(checkCitedNumericalClaims({
    topic:'pricing',answer:'Det kostar 90 kronor.',sourceRows:[row('s','Priser','Pris 80 kr')],
  }).status,'review');
});

test('normalizes conversational Finnish opening-hour ranges and 24h time notation',()=>{
  const rows=[row('h','Aukioloajat','Ma-pe 09:00–17:00')];
  assert.equal(checkCitedNumericalClaims({
    topic:'hours',answer:'Olemme auki klo 9–17.',sourceRows:rows,
  }).status,'no_numeric_conflict_found');
  assert.equal(checkCitedNumericalClaims({
    topic:'hours',answer:'Auki 10–18.',sourceRows:rows,
  }).status,'review');
  assert.equal(checkCitedNumericalClaims({
    topic:'hours',answer:'Öppet kl. 9.00–17.00.',sourceRows:rows,
  }).status,'no_numeric_conflict_found');
});

test('checks multilingual shipping durations and ignores phone numbers and plain identifiers',()=>{
  assert.equal(checkCitedNumericalClaims({
    topic:'delivery',answer:'Toimitus kestää 5 päivää.',sourceRows:[row('d','Toimitus','Toimitus kestää 3 päivää.')],
  }).status,'review');
  assert.equal(checkCitedNumericalClaims({
    topic:'pricing',answer:'Puhelin 040 123 4567, kysy hintaa.',sourceRows:[row('c','Yhteystiedot','040 123 4567')],
  }).status,'not_checked');
});

test('checks both endpoints of euro price and delivery duration ranges',()=>{
  assert.equal(checkCitedNumericalClaims({
    topic:'pricing',answer:'49–79 €',sourceRows:[row('p','Hinnat','49–69 €')],
  }).status,'review');
  assert.equal(checkCitedNumericalClaims({
    topic:'pricing',answer:'49–79 €',sourceRows:[row('p','Hinnat','49–79 €')],
  }).status,'no_numeric_conflict_found');
  assert.equal(checkCitedNumericalClaims({
    topic:'delivery',answer:'3–4 päivää',sourceRows:[row('d','Toimitus','2–4 päivää')],
  }).status,'review');
});

test('validates sterling prices and both range endpoints',()=>{
  const check=(answer,original)=>checkCitedNumericalClaims({topic:'pricing',answer,sourceRows:[row('p','Hinnat',original)]}).status;
  assert.equal(check('£49','49 GBP'),'no_numeric_conflict_found');
  assert.equal(check('£59','49 GBP'),'review');
  assert.equal(check('59–79 GBP','49–79 GBP'),'review');
  assert.equal(check('49–79 £','49–69 GBP'),'review');
});
test('international grouped prices preserve numeric values without accepting changed amounts',()=>{
  const check=(answer,original)=>checkCitedNumericalClaims({topic:'pricing',answer,sourceRows:[row('p','Hinnat',original)]}).status;
  assert.equal(check('$1,299.90','1299.90 USD'),'no_numeric_conflict_found');
  assert.equal(check('$1,399.90','1299.90 USD'),'review');
  assert.equal(check('1.299,90 €','1299.90 EUR'),'no_numeric_conflict_found');
  assert.equal(check('49,90 €','49.90 EUR'),'no_numeric_conflict_found');
  assert.equal(check('https://example.com/49-eur','19 EUR'),'not_checked');
});

test('compares Swedish durations with Finnish and English evidence',()=>{
 const sourceRows=[row('a','Toimitus','Toimitusaika 3 viikkoa.'),row('b','Takuu','Warranty is 24 months.')];
 assert.equal(checkCitedNumericalClaims({topic:'delivery',answer:'Leveransen tar 3 veckor.',sourceRows}).status,'no_numeric_conflict_found');
 assert.equal(checkCitedNumericalClaims({topic:'warranty',answer:'Garantin gäller 12 månader.',sourceRows}).status,'review');
});

test('accepts equivalent clock formatting and leaves model numbers unchecked',()=>{
 const sourceRows=[row('a','Aukioloajat','Auki 09:00–17:00.')];
 assert.equal(checkCitedNumericalClaims({topic:'hours',answer:'Open from 9:00 to 17:00.',sourceRows}).status,'no_numeric_conflict_found');
 assert.equal(checkCitedNumericalClaims({topic:'pricing',answer:'Hinta tuotteelle M400 on pyynnöstä.',sourceRows}).status,'not_checked');
});

test('billing period is part of an explicit price claim in all supported languages',()=>{
 const sourceRows=[{id:'p',answer:'Kuukausihinta 29,90 €/kk. Vuositilaus 358,80 €/vuosi.'}];
 for(const answer of ['29,90 €/kk','€29.90 per month','29,90 € per månad','358,80 €/år']){
   assert.equal(checkCitedNumericalClaims({topic:'pricing',answer,sourceRows}).status,'no_numeric_conflict_found',answer);
 }
 for(const answer of ['358,80 €/kk','€29.90 per year','29,90 € per år']){
   const claim=checkCitedNumericalClaims({topic:'pricing',answer,sourceRows});
   assert.equal(claim.status,'review',answer);
   assert.ok(claim.values[0].cadence);
 }
});

test('billing period applies to both endpoints of a price range',()=>{
 const sourceRows=[{id:'p',answer:'Kuukausihinta 29–49 €/kk.'}];
 const check=answer=>checkCitedNumericalClaims({topic:'pricing',answer,sourceRows});
 assert.equal(check('29–49 € per month').status,'no_numeric_conflict_found');
 assert.equal(check('29–49 € per år').status,'review');
 assert.equal(check('29 € per year').values[0].cadence,'year');
});
