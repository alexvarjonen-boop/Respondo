import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {introRoute,questionLayout,introTiming,QUESTIONS} from '../public/cinematic-intro.js';
test('intro replaces the homepage including legacy hash links but not independent routes',()=>{assert.equal(introRoute('/'),true);for(const path of ['/app','/kirjaudu','/tilaus','/demo','/hinnat','/assistant','/turvallisuus'])assert.equal(introRoute(path),false);assert.equal(introRoute('/','#features'),true)});
test('question grid covers mobile and desktop with localized questions',()=>{for(const width of [320,390,768,1440]){const grid=questionLayout(width,800);assert.equal(grid.count,grid.cols*grid.rows);assert.ok(grid.count>=20)}for(const lang of ['fi','sv','en'])assert.equal(QUESTIONS[lang].length,24);assert.deepEqual(QUESTIONS.fi.slice(0,3),['Milloin ootte auki?','Onnistuuko huomenna?','Mitä maksaa?'])});
test('sequence is finite and reduced motion retains every scene',()=>{const normal=introTiming(),reduced=introTiming(true);assert.deepEqual(Object.keys(normal),Object.keys(reduced));assert.ok(Object.values(normal).reduce((a,b)=>a+b,0)<18000);assert.ok(Object.values(reduced).every(x=>x>0))});
test('stylesheet and module are loaded without removing existing app entry',()=>{const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');assert.match(html,/cinematic-intro\.css/);assert.match(html,/cinematic-intro\.js/);assert.match(html,/id="app"/);assert.match(html,/src="\/app\.js/);});

test('original production trace and reveal assets are retained',()=>{const src=readFileSync(new URL('../public/cinematic-intro.js',import.meta.url),'utf8');const old=readFileSync(new URL('../public/logo-reveal.js',import.meta.url),'utf8');const trace=old.match(/var trace = '([^']+)'/)[1];assert.ok(src.includes(trace));assert.match(src,/rl-intro-solid/);assert.match(src,/watchdog=setTimeout\(enterDemo,25000\)/);});
