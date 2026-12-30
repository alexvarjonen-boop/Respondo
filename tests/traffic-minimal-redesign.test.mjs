import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../public/traffic.html',import.meta.url),'utf8');
test('Traffic is a monochrome owner workspace without archive or roadmap clutter',()=>{
 assert.match(html,/Respondo Traffic/);
 assert.match(html,/background:#080808;color:#f5f5f5/);
 assert.match(html,/id="primaryNav"[^>]*hidden/);
 assert.match(html,/data-primary-view="traffic"/);
 assert.match(html,/data-primary-view="companies"/);
 assert.doesNotMatch(html,/vaultEntry\(|vault-entry|href="\/arkisto"|brandRoadmapShell\(|loadBrandRoadmap\(/);
});
test('retired setup is hidden by default and only outstanding legacy jobs expose it',()=>{
 assert.match(html,/id="trafficNavSetup" hidden/);
 assert.match(html,/setupOrders\.some\(job=>job\.status!=='ready'\)/);
 assert.match(html,/legacyNav\.hidden=!pending/);
 assert.match(html,/if\(!pending&&activeTrafficView==='setup'\)setActiveTrafficView\('companies'/);
});
test('statistics and company controls remain behind owner authorization',()=>{
 const load=html.slice(html.indexOf('async function load(){'));
 assert.ok(load.indexOf('if(!r.ok)')<load.indexOf("document.getElementById('primaryNav').hidden=false"));
 assert.match(load,/cards\(d\.summary\|\|\{\}\)/);
 assert.match(load,/bindCompanyControls\(\)/);
 assert.match(load,/bindManagedAccount\(\)/);
});