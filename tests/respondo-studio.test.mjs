import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {legacyYears} from '../public/respondo-studio.mjs';
test('Legacy anniversary is based on verified first payment dates, not arbitrary workspace age',()=>{
 assert.equal(legacyYears(null,new Date('2026-12-15')),0);
 assert.equal(legacyYears('2025-12-16',new Date('2026-12-15')),0);
 assert.equal(legacyYears('2025-12-15',new Date('2026-12-15')),1);
 assert.equal(legacyYears('2023-12-15',new Date('2026-12-15')),3);
});
test('Studio integrates with existing public brand, authenticated workspace, and genuine scan status',()=>{
 const read=p=>readFileSync(new URL('../public/'+p,import.meta.url),'utf8');
 const studio=read('respondo-studio.mjs'),app=read('app.js'),next=read('respondo-next-experiences.mjs'),demo=read('cinematic-demo.js');
 assert.match(next,/mountStudio\(main\)/);
 assert.match(next,/mountStudioCustomer\(report\)/);
 assert.match(app,/data-rs-identity=/);
 assert.match(app,/studioSignature\(appText/);
 assert.match(app,/guidedScan.state==='running'\)studioWorkshop/);
 assert.match(demo,/workshop\(load,/);
 assert.match(demo,/demoDNA\(s,/);
 assert.match(studio,/v.verified!==true/);
 assert.match(studio,/respondo-capsule-v1:/);
 assert.doesNotMatch(studio,/speechSynthesis|SpeechSynthesisUtterance/);
});
