import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { demoFirstHero, appleHomeMarkup } from '../public/apple-home.js';
import { seoPricingMarkup } from '../public/seo-pricing-ssr.mjs';

for (const [lang, label, company] of [
  ['fi','Varaa ilmainen demo','Yrityksesi'],
  ['sv','Boka en gratis demo','Ditt företag'],
  ['en','Book a free demo','Your company']
]) {
  test('localized hero, product journeys and shared pricing link: '+lang,()=>{
    const t=(fi,sv,en)=>({fi,sv,en})[lang];
    const html=appleHomeMarkup(t,lang,0,'<section id="pricing">250 / 200</section>');
    assert.equal((html.match(/<h1\b/g)||[]).length,1);
    assert.ok(html.includes(label));
    assert.ok(html.includes('<strong>'+company+'</strong>'));
    assert.match(html,/class="rd-intro"/);
    assert.match(html,/data-respondo-hero-cta="signup"/);
    assert.match(html,/data-respondo-hero-cta="demo"/);
    assert.match(html,/rs-product-journeys/);
    assert.match(html,/rs-studio-orbit-art/);
    assert.ok(html.includes('/yhteystiedot?intent=demo&amp;lang='+lang));
    assert.ok(html.includes('/tilaus?plan=respondo_monthly&amp;lang='+lang));
    assert.doesNotMatch(html,/href="\/assistant/);
    assert.equal((html.match(/data-rs-card\b/g)||[]).length,10);
    assert.ok(html.includes('id="pricing"'));
    assert.ok(html.startsWith(demoFirstHero(t,lang)));
    const pricing=seoPricingMarkup(lang);
    assert.match(pricing,/250/);
    assert.match(pricing,/200/);
    assert.match(pricing,/\/tilaus\?plan=respondo_monthly/);
    assert.doesNotMatch(pricing,/Advanced|Premium|Enterprise/);
  });
}

test('homepage SSR, client and asset integration',()=>{
  const server=fs.readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
  const app=fs.readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
  const index=fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
  assert.ok(server.includes('demoFirstHero((fi, sv, en)'));
  assert.ok(app.includes('appleHomeMarkup(appText,currentLang(),FEATURE_COUNT,pricingSection())'));
  const nav=app.slice(app.indexOf('function nav()'),app.indexOf('function bindHomeHeroActions()'));
  assert.match(nav,/languageSwitch\(\)/);
  assert.match(nav,/public-header-login/);
  assert.match(nav,/rd-header-trial/);
  assert.match(index,/home-product-story\.css\?v=20261201-product-story/);
});
