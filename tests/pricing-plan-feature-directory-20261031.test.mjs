import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  FEATURE_COUNT, FEATURE_GROUPS, publicPlanFeatureCount,
  featureAvailableForPublicPlan,
} from '../public/features-data.js';

const app = readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const css = readFileSync(new URL('../public/styles.css',import.meta.url),'utf8');

test('legacy plan names do not advertise parked features in the current public catalogue',()=>{
  for(const plan of ['advanced','premium','enterprise']) assert.equal(publicPlanFeatureCount(plan),FEATURE_COUNT);
  assert.ok(FEATURE_GROUPS.find(g=>g.key==='booking').items.every(x=>!x.join(' ').includes('Google Calendar')));
  assert.ok(!featureAvailableForPublicPlan('enterprise','quotes',15));
  assert.ok(featureAvailableForPublicPlan('advanced','booking',3));
  assert.ok(featureAvailableForPublicPlan('advanced','chat',0));
  assert.equal(featureAvailableForPublicPlan('unknown','chat',0),false);
});

test('pricing links to complete feature directory while legacy access gates remain',()=>{
  assert.match(app,/class="pricing-feature-link" href="\/ominaisuudet\?lang=/);
  assert.match(app,/Katso ominaisuudet','Se funktioner','See features'/);
  assert.match(app,/const plan = '';/);
  assert.match(app,/featureAvailableForPublicPlan\(plan,group\.key,index\)/);
  assert.match(app,/const displayCount = plan \? publicPlanFeatureCount\(plan\) : FEATURE_COUNT/);
  assert.match(app,/const signupTier = \{advanced:'basic',premium:'advanced',enterprise:'business'\}/);
  assert.match(app,/href="\$\{signupHref\}"/);
  assert.match(css,/pricing-feature-link:focus-visible/);
});
