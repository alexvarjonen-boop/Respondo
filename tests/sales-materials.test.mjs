import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../public/sales.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../public/sales.js',import.meta.url),'utf8');
test('sales playbook includes all six sections and navigable objections',()=>{
 const materials=html.split('<section id="materials"')[1].split('</section>')[0];
 for(const id of ['script','objections','product','prices','close','faq']){assert.ok(materials.includes('id="material-'+id+'"'));assert.ok(materials.includes('href="#material-'+id+'"'));}
 assert.ok((materials.match(/<details>/g)||[]).length>=15);
 for(const phrase of ['250 €/kk','200 €/kk','2 400 €','50 €','100 €','7 päivän ilmainen kokeilu','markkinointikielto'])assert.ok(materials.includes(phrase),phrase);
 assert.match(html,/<button data-tab="materials"/);
 assert.ok(js.includes("['discovery','companies','commissions','materials','training','sellers','settings']"));
});

test('training guide includes all six sections, voluntary self-check and correct payment guidance',()=>{
 const training=html.split('<section id="training"')[1].split('</section>')[0];
 for(const id of ['start','product','workflow','pay','ethics','practice']){assert.ok(training.includes('id="training-'+id+'"'));assert.ok(training.includes('href="#training-'+id+'"'));}
 for(const phrase of ['250 €/kk','2 400 €/vuosi','50 €','100 €','markkinointikielto','ei tallenneta eikä seurata'])assert.ok(training.includes(phrase),phrase);
 assert.equal((training.match(/<details>/g)||[]).length,6);
 assert.match(html,/<button data-tab="training"/);
});

test('account onboarding is only in the invitation form; seller settings are wired',()=>{
 const training=html.split('<section id="training"')[1].split('</section>')[0];
 const onboarding=html.split('<section id="onboarding"')[1].split('</section>')[0];
 const settings=html.split('<section id="settings"')[1].split('</section>')[0];
 assert.ok(!training.includes('Tunnukset ja sopimus'));
 assert.ok(onboarding.includes('Tunnukset ja sopimus')&&onboarding.includes('72 h'));
 for(const id of ['settingsName','settingsEmail','passwordChangeForm','terminationRequest','settingsLogout'])assert.ok(settings.includes('id="'+id+'"'));
 assert.ok(js.includes("api('/me/password','POST'")&&js.includes("api('/me/termination','POST'"));
});

test('current sales playbook uses modern lead workflow and accurate activation and payment guidance',()=>{
 const m=html.split('<section id="materials"')[1].split('</section>')[0];
 const t=html.split('<section id="training"')[1].split('</section>')[0];
 for(const phrase of ['Find leads','Pipeline','Call queue','Log call','henkilökohtaista tilauslinkkiä','200 €','yhteenvedon'])assert.ok(m.includes(phrase),phrase);
 for(const phrase of ['käyttäjätunnus','72 tunnin','Add to pipeline','Log call','markkinointikielto','Provisiot'])assert.ok(t.includes(phrase),phrase);
 assert.ok(!t.includes('Varaa ennen soittoa'));
 assert.ok(m.includes('Kokeilu')&&m.includes('kokeilun aikana perutusta tilauksesta'));
 assert.ok(t.includes('kokeilun aikana peruttu tilaus')||t.includes('Kokeilun aikana peruttu tilaus'));
});
