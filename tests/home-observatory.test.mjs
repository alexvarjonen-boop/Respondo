import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spiralHeroMarkup} from '../public/spiral-hero.js';
import {appleHomeMarkup} from '../public/apple-home.js';

const read = (p) => readFileSync(new URL('../public/'+p,import.meta.url),'utf8');
const theme = read('home-observatory.css');
const motion = read('spiral-hero-motion.js');
const html = read('index.html');
const app = read('app.js');
const apple = read('apple-home.js');
const effects = read('effects.js');

for (const [lang,idx] of [['fi',0],['sv',1],['en',2]]) {
  test('Observatory hero stays clean without extra Ask Respondo button in '+lang,()=>{
    const t=(...args)=>args[idx];
    const hero=spiralHeroMarkup(t,lang);
    assert.match(hero,/RESPONDO AI <span aria-hidden="true">\/<\/span> 24\/7/);
    assert.doesNotMatch(hero,/AINA VALMIINA|ALLTID REDO|ALWAYS READY/);
    const page=appleHomeMarkup(t,lang,145,'<section id="pricing">REAL PRICES</section>');
    assert.equal((hero.match(/data-rs-card\b/g)||[]).length,10);
    assert.equal((hero.match(/data-rs-icon(?=\s)/g)||[]).length,10);
    assert.doesNotMatch(hero,/rs-hero-talk|data-open-site-assistant|Ask Respondo|Kysy Respondolta|Fråga Respondo/);
    assert.ok(hero.includes(t('Tekoälyasiakaspalvelu verkkosivuillesi. Respondo vastaa yrityksesi tiedoilla 24/7 ja ottaa yhteydenotot talteen.','AI-kundservice på din webbplats. Respondo svarar dygnet runt med företagets information och tar emot förfrågningar.','AI customer service for your website. Respondo answers with your business information, 24/7, and captures enquiries.')));
    assert.match(page,/<section id="pricing">REAL PRICES<\/section>/);
    assert.doesNotMatch(page,/respondo-search-overview|respondo-search-links/);
    assert.doesNotMatch(page,/apple-highlights|apple-lead-calculator|apple-bottom-cta/);
  });
}

test('Observatory styles load last and are homepage-scoped',()=>{
  assert.ok(html.indexOf('/home-observatory.css') > html.indexOf('/studio-home.css'));
  assert.match(html,/home-observatory\.css\?v=20261027-observatory-polish-v2/);
  assert.match(html,/spiral-hero-motion\.js\?v=20261026-orbit10-v1-observatory-v1/);
  assert.match(html,/app\.js\?v=[^"]+-observatory-v1/);
  assert.match(read('app.js'),/premium-home\.js\?v=20261203-production/);
  assert.match(read('apple-home.js'),/demoFirstHero/);
  assert.match(theme,/#app \.apple-home-page/);
  assert.match(theme,/max-width:600px/);
  assert.match(theme,/prefers-reduced-motion:reduce/);
  assert.match(theme,/--obs-blue:#a9cbff/);
  assert.doesNotMatch(theme,/#72f5bd|#a4ffdb|#8aefc2|#8deec1/i);
  assert.doesNotMatch(theme,/\.dashboard-page|\.signup-page|\.workspace-page/);
  assert.ok((theme.match(/{/g)||[]).length === (theme.match(/}/g)||[]).length);
});

test('ten icons remain in view during scroll and the intro button opens the actual first-party assistant',()=>{
  assert.match(motion,/const breathing = Math\.sin\(position/);
  assert.match(motion,/\+ \.09 \* orbitFlight \+ breathing/);
  assert.doesNotMatch(motion,/1 \+ \.95 \* orbitFlight/);
  assert.match(motion,/--rs-progress/);
  assert.match(motion,/icon\.classList\.toggle\('is-active', i === index\)/);
  assert.doesNotMatch(motion,/setInterval\(/);
  assert.match(effects,/\[data-open-site-assistant\]/);
  assert.match(html,/app\.js\?v=[^\"]+-no-hero-ask-v1/);
  assert.match(theme,/rs-spiral-bottom::after/);
});

test('existing production pricing and assistant infrastructure stay unchanged',()=>{
  assert.match(app,/premiumHomeSections\(appText,currentLang\(\),FEATURE_COUNT\)\}\$\{pricingSection\(\)\}/);
  const pricing=app.slice(app.indexOf('function pricingSection()'),app.indexOf('function bindPricingPeriodSwitch()'));
  assert.match(pricing,/250 €/);assert.match(pricing,/200 €/);assert.match(pricing,/intent=demo/);
  assert.match(html,/logo-reveal\.js/);
  assert.match(html,/effects\.js/);
});

test('final Observatory polish adds only restrained visual details, no new buttons or animations',()=>{
  const hero=spiralHeroMarkup((fi,sv,en)=>en,'en');
  assert.doesNotMatch(hero,/rs-hero-talk|data-open-site-assistant|Ask Respondo/);
  assert.doesNotMatch(theme,/rs-hero-talk/);
  assert.match(theme,/Observatory v2/);
  assert.match(theme,/repeating-conic-gradient/);
  assert.match(theme,/\.rs-studio-orbit-art::before/);
  assert.match(theme,/\.rs-studio-orbit-art::after/);
  assert.match(theme,/\.rs-spiral-card-kicker/);
  assert.match(theme,/max-width:600px/);
  assert.match(theme,/prefers-reduced-motion:reduce/);
  assert.doesNotMatch(theme,/@keyframes|animation:\s*[^n]/);
  assert.ok((theme.match(/{/g)||[]).length === (theme.match(/}/g)||[]).length);
});
