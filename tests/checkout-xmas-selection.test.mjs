import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const server=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
test('XMAS26 supports both standard plans and retains annual pricing',()=>{
  const helper=app.match(/function xmasCheckoutNotice\(plan, code\) \{[\s\S]*?\n\}/)?.[0];
  assert.ok(helper);
  const notice=new Function('appText',helper+';return xmasCheckoutNotice;')((fi,sv,en)=>en);
  assert.match(notice('respondo_yearly',' xmas26 '),/€1,920 for the first year/);
  assert.match(notice('respondo_monthly','XMAS26'),/20% off the first three paid months/);
  assert.equal(notice('respondo_yearly','OTHER'),'');
  assert.match(server,/return \['respondo_monthly','respondo_yearly'\]\.includes\(plan\) && Date\.now\(\) < XMAS_CAMPAIGN_EXPIRES_AT/);
  assert.match(server,/const priceId = plan === 'respondo_yearly' \? stripePriceForPlan\(plan\) : XMAS_MONTHLY_PRICE_ID/);
  assert.match(server,/xmasCampaign \? await xmasCheckoutLineItem\(normalizedPlan\)/);
  assert.match(server,/xmasCampaign \? await xmasCheckoutLineItem\(plan\)/);
  assert.ok(app.includes("['respondo_monthly','respondo_yearly'].includes(signupPlan?.value)"));
});
test('checkout preserves known raw server errors for localization',()=>{
  assert.match(app,/error\.serverMessage = typeof data\.error/);
  assert.match(app,/err\?\.serverMessage \|\| err\?\.message/);
  assert.ok(app.includes('An account already exists for this email.'));
  assert.ok(app.includes('XMAS26 is valid for monthly and annual subscriptions until 31 December 2026.'));
});
