import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { pathToFileURL } from 'node:url';

const dir=path.resolve(import.meta.dirname,'..','public');
const read=name=>fs.readFileSync(path.join(dir,name),'utf8');

test('cinematic script parses and leaves scroll, links and forms untouched',()=>{
  const source=read('home-cinema.js');
  assert.doesNotThrow(()=>new vm.Script(source));
  assert.match(source,/prefers-reduced-motion: reduce/);
  assert.match(source,/saveData/);
  assert.match(source,/requestAnimationFrame/);
  assert.match(source,/\.rg-growth-section/);
  assert.match(source,/\.pricing-section/);
  assert.doesNotMatch(source,/\bscrollTo\s*\(|scrollIntoView\s*\(|scroll-snap|preventDefault\s*\(|document\.body\.style\.overflow/);
});

test('homepage renders interactive orbit then pricing with no redundant lower CTA',async()=>{
  const {appleHomeMarkup}=await import(pathToFileURL(path.join(dir,'apple-home.js')).href);
  const pricing='<section class="pricing-section" id="pricing"><a href="/yhteystiedot?intent=demo">Plan</a></section>';
  for(const lang of ['fi','sv','en']){
    const translate=(fi,sv,en)=>({fi,sv,en})[lang];
    const html=appleHomeMarkup(translate,lang,100,pricing);
    const markers=['class="apple-hero rs-spiral-section"','class="pricing-section"'];
    const indices=markers.map(marker=>html.indexOf(marker));
    assert.ok(indices.every(v=>v>=0),lang+': missing hero or pricing');
    assert.doesNotMatch(html,/apple-bottom-cta|Valmis vastaamaan|Aloita ilmainen kokeilu/);
    assert.deepEqual(indices,[...indices].sort((a,b)=>a-b),lang+': sections out of sequence');
    assert.doesNotMatch(html,/apple-highlights|apple-lead-calculator|rg-growth-section/);
    assert.match(html,/rs-studio-orbit-art/);assert.match(html,/class="rd-demo-trigger" data-rd-open/);assert.match(html,/class="apple-pill apple-pill-primary" href="\/tilaus\?plan=respondo_monthly/);assert.doesNotMatch(html,/class="rs-first-order-link"|class="rs-product-jump"|class="rs-book-demo"/);
    assert.match(html,/href="\/yhteystiedot\?intent=demo/);
    assert.match(html,/name="|aria-label=/);
  }
});

test('cinematic overlay is disabled until mobile crash is resolved',()=>{
  const index=read('index.html');
  assert.ok(index.includes('/dark-growth-20261018.css'));
  assert.ok(index.includes('/original-theme-motion.css'));
  assert.ok(index.includes('/unified-motion.js'));
  assert.ok(index.includes('/spiral-hero-motion.js'));
  assert.ok(index.includes('/spiral-hero.css'));
  assert.ok(!index.includes('/home-cinema.css'));
  assert.ok(!index.includes('/home-cinema.js'));
});

test('cinematic styles preserve functional controls and motion preferences',()=>{
  const css=read('home-cinema.css');
  assert.match(css,/prefers-reduced-motion:reduce/);
  assert.match(css,/pointer-events:none/);
  assert.match(css,/\.apple-lead-slider::-webkit-slider-runnable-track/);
  assert.match(css,/\.pricing-section \.price-card/);
  assert.match(css,/\.rg-line/);
  assert.ok(css.includes('.rf-film-hud'));
  assert.doesNotMatch(css,/scroll-snap-type|overflow:hidden!important\s*;\s*height:100vh|position:sticky!important/);
});
