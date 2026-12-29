import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LEGAL_20261008,LEGAL_UPDATE_DATE} from '../public/legal-content.js';
import {FEATURE_COUNT,FEATURE_GROUPS,FEATURE_HIGHLIGHTS} from '../public/features-data.js';

const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const server=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');

test('all five public policy pages have complete human-written FI SV EN headings and bodies',()=>{
  assert.equal(LEGAL_UPDATE_DATE,'2026-12-14');
  const expected={yritystiedot:3,kayttoehdot:18,tietosuoja:24,evasteet:9,dpa:18,tietoturva:9};
  for(const [page,count] of Object.entries(expected)){
    const document=LEGAL_20261008[page];
    assert.ok(document,'missing '+page);
    assert.equal(document.sections.length,count,page);
    for(const item of [document.label,document.title,document.intro]){
      assert.equal(item.length,3,page);
      item.forEach((value,i)=>assert.ok(value.trim().length>=5,page+' locale '+i));
    }
    for(const [i,section] of document.sections.entries()){
      assert.equal(section.heading.length,3,page+' section '+i);
      assert.equal(section.body.length,3,page+' section '+i);
      for(let lang=0;lang<3;lang++){
        assert.ok(section.heading[lang].trim().length>4,page+' heading '+i+' lang '+lang);
        assert.ok(section.body[lang].trim().length>(page==='yritystiedot'?20:40),page+' body '+i+' lang '+lang);
      }
    }
  }
  assert.match(app,/const revised=LEGAL_20261008\[type\]/);
  assert.match(app,/const updated=new Date\(\(revised\.updated\|\|LEGAL_UPDATE_DATE\)/);
  assert.match(app,/never send binding legal text through the automatic translator/i);
  assert.match(app,/select\(body\)/);
  assert.match(html,/app\.js\?v=[^"]+-legal-feature-sync-v1/);
});

test('privacy explains chat leads website import translation and controller roles across all locales',()=>{
  const privacy=LEGAL_20261008.tietosuoja.sections.map(x=>x.body);
  for(const lang of [0,1,2]){
    const text=privacy.map(x=>x[lang]).join('\n').toLowerCase();
    assert.match(text,/google/);
    assert.match(text,/stripe/);
    assert.match(text,/chat|chatt|keskustelu/);
    assert.match(text,/https|webbplats|verkkosiv|website/);
    assert.match(text,/controller|personuppgiftsansvarig|rekisterinpitäjä/);
    assert.match(text,/kontakt|contact|yhteys/);
  }
});

test('plans and features are synchronized to the server access gates',()=>{
  assert.ok(FEATURE_COUNT>0 && FEATURE_COUNT<140);
  assert.equal(FEATURE_HIGHLIGHTS.length,10);
  const allFeatures=FEATURE_GROUPS.flatMap(group=>group.items);
  assert.equal(allFeatures.length,FEATURE_COUNT);
  assert.ok(allFeatures.some(x=>/Botin värin/.test(x[0])));
  assert.ok(allFeatures.some(x=>/WC-asennus/.test(x[0])));
  assert.doesNotMatch(FEATURE_GROUPS.find(group=>group.key==='live').intro[2],/multiple channels|across multiple channels/);
  const pricing=app.slice(app.indexOf('function pricingSection()'),app.indexOf('function bindPricingPeriodSwitch()'));
  assert.match(pricing,/99 €/);assert.match(pricing,/79 €/);assert.match(pricing,/Tiimikäyttö/);
  assert.match(server,/basic_monthly:\{[^}]*agentSeats:2,websiteImport:true,googleCalendar:false/);
  assert.match(server,/advanced_monthly:\{[^}]*agentSeats:10,websiteImport:true,googleCalendar:true/);
  assert.match(server,/business_monthly:\{[^}]*agentSeats:20,websiteImport:true,googleCalendar:true/);
});

test('terms specify billing and avoid unsupported guarantees',()=>{
  const terms=LEGAL_20261008.kayttoehdot.sections.map(x=>x.body[0]).join(' ');
  for(const token of ['99 €/kk','948 €/vuosi','hinta sisältää ALV:n 25,5 %','Seitsemän päivän','Stripe','Google Calendar']){
    assert.ok(terms.includes(token),'missing '+token);
  }
  assert.match(terms,/kaikkien tuotteiden|kaikkien.*tietojen/);
  assert.match(terms,/peruta|peruu|peruminen/);
  assert.ok(!/WhatsApp.*toimii|Instagram.*toimii/i.test(terms));
});

test('DPA page does not masquerade as an executed GDPR processing agreement',()=>{
  const dpa=LEGAL_20261008.dpa;
  assert.match(dpa.intro[0],/ei yksin korvaa/);
  assert.match(dpa.intro[1],/ersätter inte/);
  assert.match(dpa.intro[2],/does not replace/);
});


test('legal update retires new assisted setup while preserving legacy billing obligations in FI SV EN',()=>{
  const policy=LEGAL_20261008;
  for (const index of [0,1,2]){
    const terms=policy.kayttoehdot.sections.map(x=>x.body[index]).join(' ');
    const privacy=policy.tietosuoja.sections.map(x=>x.body[index]).join(' ');
    const cookies=policy.evasteet.sections.map(x=>x.body[index]).join(' ');
    const dpa=policy.dpa.sections.map(x=>x.body[index]).join(' ');
    const security=policy.tietoturva.sections.map(x=>x.body[index]).join(' ');
    assert.match(terms,/200/,'historical setup fee language '+index);
    assert.match(terms,/16\.12\.2026|16 December 2026/,'retirement date '+index);
    assert.match(terms,/Stripe/,'Stripe processing language '+index);
    assert.match(terms,/365/,'technical Stripe hold language '+index);
    assert.match(terms,/info@respondoai\.fi/,'refund contact language '+index);
    assert.match(terms,/seitsemän päivän|sju dagar|seven-day/i,'trial after handover language '+index);
    assert.match(privacy,/kirjautumistunnuk|inloggnings-ID|login ID/,'manual credential processing language '+index);
    assert.match(privacy,/tiiviste|envägshash|one-way password hash/,'password handling language '+index);
    assert.match(cookies,/Käyttöönottopalvelun|installationstjänst|assisted setup/,'cookie settings language '+index);
    assert.match(dpa,/käyttöönottopalvelun|installation|assisted setup/,'processor roles language '+index);
    assert.match(security,/aloitussalasan|startlösenord|initial password/,'password delivery language '+index);
  }
  const fi=policy.kayttoehdot.sections.map(x=>x.heading[0]);
  assert.deepEqual(fi.map(x=>Number(x.match(/^\d+/)?.[0])).filter(Boolean),Array.from({length:18},(_,i)=>i+1));
  const privacy=policy.tietosuoja.sections.map(x=>x.heading[0]);
  assert.deepEqual(privacy.map(x=>Number(x.match(/^\d+/)?.[0])).filter(Boolean),Array.from({length:23},(_,i)=>i+1));
});

test('public feature directory and pricing do not advertise unverified third-party connections',()=>{
  const catalog=FEATURE_GROUPS.map(group=>[...group.title,...group.intro,...group.items.flat()]).flat().join('\n');
  assert.doesNotMatch(catalog,/Google Calendar|Google Kalender|Outlook|Gmail|WhatsApp|Instagram|Zendesk|SharePoint/i);
  const pricing=app.slice(app.indexOf('function pricingSection()'),app.indexOf('function bindPricingPeriodSwitch()'));
  assert.doesNotMatch(pricing,/Google Calendar|Google Kalender|broader integrations|fler integrationer|laajemmat integraatiot|Shopify- ja WooCommerce-tilaushaku/);
  assert.match(pricing,/Tiimikäyttö/);
  assert.match(pricing,/Tarjouspyyntöjen käsittely/);
  assert.ok(FEATURE_COUNT>0 && FEATURE_COUNT<140);
});

test('sales privacy disclosures exist in all locales and have their own revision date',()=>{
 assert.equal(LEGAL_20261008.tietosuoja.updated,'2026-12-14');
 const sections=LEGAL_20261008.tietosuoja.sections.filter(s=>/^1[9]|^2[01]/.test(s.heading[0]));
 for(let lang=0;lang<3;lang++){const text=sections.map(x=>x.body[lang]).join(' ');assert.match(text,/Bink Technologies Oy/);assert.match(text,/info@respondoai\.fi/);assert.match(text,/GDPR/);}
});
