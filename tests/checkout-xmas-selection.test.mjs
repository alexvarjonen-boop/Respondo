import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const server=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
test('XMAS26 annual mismatch is blocked before verification and checkout',()=>{
  const helper=app.match(/function xmasCheckoutNotice\(plan, code\) \{[\s\S]*?\n\}/)?.[0];
  assert.ok(helper);
  const notice=new Function('appText',helper+';return xmasCheckoutNotice;')((fi,sv,en)=>en);
  assert.match(notice('respondo_yearly',' xmas26 '),/monthly billing only/);
  assert.match(notice('respondo_monthly','XMAS26'),/20% off/);
  assert.equal(notice('respondo_yearly','OTHER'),'');
  assert.match(app,/const startSignupCheckout = async \(\) => \{\s*if\(!validateSignupPromotion\(\)\) return;/);
  assert.match(app,/signupLanguage = currentLang\(\);\s*\$\('#msg'\)\.innerHTML = '';\s*if\(!validateSignupPromotion\(\)\) return;/);
  assert.match(app,/target\.searchParams\.set\('ref','XMAS26'\)/);
  assert.match(server,/return plan === 'respondo_monthly' && Date\.now\(\) < XMAS_CAMPAIGN_EXPIRES_AT/);
});
test('checkout preserves known raw server errors for localization',()=>{
  assert.match(app,/error\.serverMessage = typeof data\.error/);
  assert.match(app,/err\?\.serverMessage \|\| err\?\.message/);
  assert.ok(app.includes('An account already exists for this email.'));
  assert.ok(app.includes('XMAS26 is valid only for monthly billing until 31 December 2026.'));
});
