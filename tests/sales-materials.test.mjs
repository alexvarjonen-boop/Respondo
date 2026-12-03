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
 assert.ok(js.includes("['companies','commissions','materials','training','sellers']"));
});

test('training guide includes all six sections, voluntary self-check and correct payment guidance',()=>{
 const training=html.split('<section id="training"')[1].split('</section>')[0];
 for(const id of ['start','product','workflow','pay','ethics','practice']){assert.ok(training.includes('id="training-'+id+'"'));assert.ok(training.includes('href="#training-'+id+'"'));}
 for(const phrase of ['250 €/kk','2 400 €/vuosi','50 €','100 €','markkinointikielto','ei tallenneta eikä seurata','72 h'])assert.ok(training.includes(phrase),phrase);
 assert.equal((training.match(/<details>/g)||[]).length,6);
 assert.match(html,/<button data-tab="training"/);
});
