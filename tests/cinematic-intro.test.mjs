import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {introRoute,questionLayout,introTiming,QUESTIONS,christmasHat,waitForEntry} from '../public/cinematic-intro.js';
test('intro replaces the homepage including legacy hash links but not independent routes',()=>{assert.equal(introRoute('/'),true);for(const path of ['/app','/kirjaudu','/tilaus','/demo','/hinnat','/assistant','/turvallisuus'])assert.equal(introRoute(path),false);assert.equal(introRoute('/','#features'),true)});
test('question grid covers mobile and desktop with localized questions',()=>{for(const width of [320,390,768,1440]){const grid=questionLayout(width,800);assert.equal(grid.count,grid.cols*grid.rows);assert.ok(grid.count>=20)}for(const lang of ['fi','sv','en'])assert.equal(QUESTIONS[lang].length,24);assert.deepEqual(QUESTIONS.fi.slice(0,3),['Milloin ootte auki?','Onnistuuko huomenna?','Mitä maksaa?'])});
test('sequence is finite and reduced motion retains every scene',()=>{const normal=introTiming(),reduced=introTiming(true);assert.deepEqual(Object.keys(normal),Object.keys(reduced));assert.ok(Object.values(normal).reduce((a,b)=>a+b,0)<18000);assert.ok(Object.values(reduced).every(x=>x>0))});
test('stylesheet and module are loaded without removing existing app entry',()=>{const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');assert.match(html,/cinematic-intro\.css/);assert.match(html,/cinematic-intro\.js/);assert.match(html,/id="app"/);assert.match(html,/src="\/app\.js/);});

test('original production trace and reveal assets are retained',()=>{const src=readFileSync(new URL('../public/cinematic-intro.js',import.meta.url),'utf8');const old=readFileSync(new URL('../public/logo-reveal.js',import.meta.url),'utf8');const trace=old.match(/var trace = '([^']+)'/)[1];assert.ok(src.includes(trace));assert.match(src,/rl-intro-solid/);assert.match(src,/watchdog=setTimeout\(enterDemo,25000\)/);});

test('homepage starts in English and requires Enter after the original entry animation',()=>{const src=readFileSync(new URL('../public/cinematic-intro.js',import.meta.url),'utf8');assert.match(src,/const lang="en"/);assert.match(src,/phase\("entry"\);await wait\(timing.entry\);await waitForEntry\(gate,phase\);watchdog/);assert.doesNotMatch(src,/chooseLanguage\(|ri-language-options/);assert.doesNotMatch(src,/localStorage.setItem\(['"]respondo_lang/);});

test('Log in, Legal and Brand links appear only on the entry welcome screen',()=>{const src=readFileSync(new URL('../public/cinematic-intro.js',import.meta.url),'utf8');const css=readFileSync(new URL('../public/cinematic-intro.css',import.meta.url),'utf8');const welcome=src.match(/<section class="ri-language ri-welcome"[^>]*>[\s\S]*?<\/section>/)?.[0]||'';for(const href of ['/kirjaudu?lang=en','/yritystiedot?lang=en','/brand?lang=en']){assert.ok(welcome.includes('href="'+href+'"'));assert.equal(src.split('href="'+href+'"').length,2);}assert.doesNotMatch(src,/ri-public-links|dialog\.append\(publicLinks\)/);assert.doesNotMatch(css,/ri-public-links/);assert.equal(introRoute('/kirjaudu'),false);assert.match(css,/\.ri-language-login:focus-visible/);});

test('Reno wears the Santa hat only during December 1–26 and the fallback also has a hat',()=>{for(const date of ['2026-12-01','2026-12-15','2026-12-26'])assert.equal(christmasHat(new Date(date)),true);for(const date of ['2026-11-30','2026-12-27','2027-01-01'])assert.equal(christmasHat(new Date(date)),false);const src=readFileSync(new URL('../public/cinematic-intro.js',import.meta.url),'utf8');assert.match(src,/const hat=festive\|\|season==='halloween'\?hatMesh\(\):null/);assert.match(src,/if\(festive\)\{put\(hat/);assert.match(src,/fallbackRobot\(\)/);});

import {withRenoHat,renoSeason} from '../public/reno-season.mjs';
import {EXPRESSIONS} from '../public/respondo-brand-experience.mjs';
test('all official Reno images share one seasonal hat without changing normal artwork',()=>{const winter=new Date('2026-12-15T00:00:00Z'),summer=new Date('2027-07-01T00:00:00Z');for(const file of ['respondo-mascot.svg',...EXPRESSIONS.map(x=>'brand-expressions/'+x+'.svg')]){const original=readFileSync(new URL('../public/'+file,import.meta.url),'utf8'),festive=withRenoHat(original,winter);assert.match(festive,/data-reno-santa="true"/);assert.match(festive,/viewBox="0 -27 240 267"/);assert.equal(withRenoHat(festive,winter),festive);assert.equal(withRenoHat(original,summer),original)}const server=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');assert.ok(server.indexOf("send(withRenoHat(svg))")<server.indexOf("app.use(createPublicAssetCompression"));assert.match(server,/send\(withRenoHat\(svg\)\)/);const css=readFileSync(new URL('../public/cinematic-demo.css',import.meta.url),'utf8');assert.ok(css.includes('[data-season=winter]::after{content:none}'));});

import {achievementFlags} from '../public/respondo-universe.mjs';
test('seasonal accessories cover the six holidays and normal dates',()=>{for(const [date,season] of [['2026-12-15','winter'],['2027-01-01','newYear'],['2027-02-14','valentine'],['2027-05-01','may'],['2027-06-26','summer'],['2027-10-31','halloween'],['2027-07-01','default']])assert.equal(renoSeason(new Date(date)),season);});
test('achievement milestones use actual counts, dates and separately estimated savings',()=>{assert.deepEqual(achievementFlags({questions:999,leads:0,created:'2026-12-15',estimatedHours:99},new Date('2027-12-14')),{firstLead:false,thousand:false,year:false,estimatedHours:false});assert.deepEqual(achievementFlags({questions:1000,leads:1,created:'2026-12-15',estimatedHours:100},new Date('2027-12-15')),{firstLead:true,thousand:true,year:true,estimatedHours:true});});

test('welcome gate shows Enter above Log in, never auto-advances, and advances only on activation',async()=>{
 const src=readFileSync(new URL('../public/cinematic-intro.js',import.meta.url),'utf8');
 assert.match(src,/<section class="ri-language ri-welcome" hidden[^>]*>[\s\S]*?<button type="button" class="ri-enter">Enter<\/button><a class="ri-language-login" href="\/kirjaudu\?lang=en" lang="en">Log in<\/a>/);
 assert.doesNotMatch(src,/Choose your language|🇫🇮|🇸🇪|🇬🇧/);
 assert.match(src,/get\('demo'\)==='1'\)\{document.documentElement.lang=lang;enterDemo\(\);\}else run\(\)/);
 let listener,focused=false,phaseName,advanced=false;
 const gate={hidden:true,querySelector(selector){assert.equal(selector,'.ri-enter');return {addEventListener(type,fn,opts){assert.equal(type,'click');assert.equal(opts.once,true);listener=fn;},focus(){focused=true;}}}};
 const pending=waitForEntry(gate,p=>phaseName=p).then(()=>{advanced=true;});
 await Promise.resolve();
 assert.equal(gate.hidden,false);assert.equal(phaseName,'welcome');assert.equal(focused,true);assert.equal(advanced,false);
 listener();await pending;assert.equal(gate.hidden,true);assert.equal(advanced,true);
});

test('welcome Cookie settings uses the real consent controls inside the active modal',()=>{
 const intro=readFileSync(new URL('../public/cinematic-intro.js',import.meta.url),'utf8');
 const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 const css=readFileSync(new URL('../public/cinematic-intro.css',import.meta.url),'utf8');
 assert.match(intro,/Brand &amp; trust<\/a><button type="button" class="ri-language-legal ri-cookie-settings">Cookie settings<\/button>/);
 assert.match(intro,/querySelector\("\.ri-cookie-settings"\)\.addEventListener\("click",\(\)=>window\.openRespondoCookieSettings\?\.\(\)\)/);
 assert.match(html,/const host=document\.querySelector\('#ri-intro\[open\]'\)\|\|document\.body/);
 assert.match(html,/host\.appendChild\(layer\)/);
 assert.match(intro,/document\.body\.appendChild\(consent\);disposeDemo=mountCinematicDemo[\s\S]{0,100}window\.syncRespondoCookieHost/);
 assert.match(css,/\.ri-cookie-settings:focus-visible/);
});
