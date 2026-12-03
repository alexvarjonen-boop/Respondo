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
 assert.ok(js.includes("['companies','commissions','materials','sellers']"));
});
