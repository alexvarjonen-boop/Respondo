import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {appleHomeMarkup} from '../public/apple-home.js';
import {spiralHeroMarkup} from '../public/spiral-hero.js';
for(const [i,lang] of ['fi','sv','en'].entries())test('complete premium homepage '+lang,()=>{
 const t=(...v)=>v[i];
 const pricing='<section class="pricing-section" id="pricing">Pricing</section>';
 const html=appleHomeMarkup(t,lang,10,pricing);
 const markers=['class="rd-hero"','class="rd-benefit-grid"','class="rd-process"','class="rd-lead-section"','data-rs-mode="grid"','id="pricing"'];
 const offsets=markers.map(m=>html.indexOf(m));
 assert.ok(offsets.every(x=>x>=0));assert.deepEqual(offsets,[...offsets].sort((a,b)=>a-b));
 assert.equal((html.match(/data-rs-card\b/g)||[]).length,10);
 assert.equal((html.match(/class="rd-step"/g)||[]).length,3);
 assert.equal((html.match(/<h1\b/g)||[]).length,1);
 assert.equal((html.match(/<dialog id="rd-dialog"/g)||[]).length,1);
 assert.doesNotMatch(html,/data-rs-mode="fullscreen"/);
 assert.ok(html.includes('/tilaus?plan=respondo_monthly&amp;lang='+lang));
 assert.ok(html.includes('/tietoturva?lang='+lang));
 assert.ok(html.includes('/yhteystiedot?intent=demo&amp;lang='+lang));
 assert.match(spiralHeroMarkup(t,lang),/data-rs-mode="fullscreen"/);
});
test('new homepage uses normal scrolling and existing checkout controls',()=>{
 const read=p=>readFileSync(new URL('../public/'+p,import.meta.url),'utf8');
 const css=read('homepage-premium.css'),motion=read('spiral-hero-motion.js'),app=read('app.js'),index=read('index.html');
 assert.match(motion,/next\.dataset\?\.rsMode === 'grid'/);
 assert.match(css,/rd-feature-grid\{display:grid/);
 assert.match(css,/@media\(max-width:700px\)/);
 assert.match(css,/pricing-period-option\.is-active/);
 assert.match(app,/bindPricingPeriodSwitch\(/);
 assert.match(index,/homepage-premium\.css\?v=20261213-full-home-v1/);
});

test('homepage motion ignores grid mode and safely handles older elements without dataset',()=>{
 const motion=readFileSync(new URL('../public/spiral-hero-motion.js',import.meta.url),'utf8');
 const start=motion.indexOf('  function setup() {'),end=motion.indexOf('  function updateStep(',start);
 assert.ok(start>=0&&end>start);
 const run=new Function('next','let pendingMount=true,section=null,cards=[],icons=[];const app={querySelector:()=>next};let draws=0;const safeStaticMode=()=>false;const teardown=()=>{section=null;cards=[];icons=[]};const draw=()=>draws++;'+motion.slice(start,end)+';setup();return draws;');
 const node=dataset=>({dataset,isConnected:true,classList:{contains:()=>false,add:()=>{}},querySelectorAll:()=>[{},{}]});
 assert.equal(run(null),0);
 assert.equal(run(node({rsMode:'grid'})),0);
 assert.equal(run(node(undefined)),1);
 assert.equal(run(node({rsMode:'fullscreen'})),1);
});
