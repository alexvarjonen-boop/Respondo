import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {seoPricingMarkup} from '../public/seo-pricing-ssr.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('new signup and added workspace checkout reject assisted setup before account or Stripe mutations',()=>{
 const s=read('server.mjs');
 for(const route of ['/api/auth/start-checkout','/api/app/workspaces/checkout']){
   const start=s.indexOf("app.post('"+route+"'");
   assert.ok(start>=0);
   const handler=s.slice(start,start+1800);
   assert.match(handler,/if\(setupService\)return res\.status\(410\)/);
   assert.ok(handler.indexOf('res.status(410)')<handler.indexOf('setupServiceWebsiteUrl('));
 }
});
test('checkout forms cannot render the retired add-on and public pricing does not advertise it',()=>{
 const a=read('public/app.js');
 assert.doesNotMatch(a,/\$\{[^\n]*setupServiceOption\(\)/);
 const pricing=a.slice(a.indexOf('function pricingSection()'),a.indexOf('function bindPricingPeriodSwitch()'));
 assert.doesNotMatch(pricing,/Optional assisted setup|Valinnainen käyttöönottopalvelu/);
 for(const lang of ['fi','sv','en'])assert.doesNotMatch(seoPricingMarkup(lang),/200 € kertamaksu|200 € engångsavgift|€200 one-time fee/);
});
test('self-service FAQ and existing setup fulfilment remain separate',()=>{
 const s=read('server.mjs');
 assert.match(s,/respondo-faq-self-service-setup/);
 assert.match(s,/Self-service setup has no separate fee/);
 assert.match(s,/await holdAssistedSetupBilling\(stripe, incomingSubscriptionId\)/);
 assert.match(s,/await releaseAssistedSetupBilling\(/);
});
