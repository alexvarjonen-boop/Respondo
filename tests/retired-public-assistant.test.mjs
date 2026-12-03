import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {demoFirstHero} from '../public/apple-home.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('homepage benefit cards never link to retired public assistant in any language',()=>{
 for(const lang of ['fi','sv','en']){
  const t=(fi,sv,en)=>({fi,sv,en})[lang];
  const html=demoFirstHero(t,lang);
  assert.doesNotMatch(html,/href=["']\/assistant(?:[?"'/]|$)/);
  assert.match(html,new RegExp('class="df-benefit" href="/ominaisuudet\\?lang='+lang+'"'));
  assert.match(html,new RegExp('class="df-phone-link" href="/yhteystiedot\\?intent=demo&amp;lang='+lang+'"'));
 }
});
test('retired public assistant redirects while signed-in dashboard preview remains',()=>{
 const server=read('server.mjs'),app=read('public/app.js');
 assert.match(server,/app\.get\('\/assistant',/);
 assert.ok(server.includes("res.redirect(302,'/yhteystiedot?intent=demo&lang='+lang)"));
 assert.doesNotMatch(app,/else if \(path === '\/assistant'\) html = await dashboard/);
 assert.match(app,/else if \(path === '\/app'\)/);
 assert.ok(app.includes('live-preview'));
});
