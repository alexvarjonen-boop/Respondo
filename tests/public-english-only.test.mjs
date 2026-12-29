import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {app} from '../server.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('public English routes preserve checkout, recovery, demo and campaign parameters',async t=>{
 const listener=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
 t.after(()=>new Promise(resolve=>listener.close(resolve)));
 const base='http://127.0.0.1:'+listener.address().port;
 for(const path of ['/','/tilaus','/kirjaudu','/tietosuoja','/brand','/status','/trust']){
  for(const lang of ['fi','sv']){
   const query='plan=respondo_yearly&ref=TEST&reset=token&demo=1';
   const r=await fetch(base+path+'?lang='+lang+'&'+query,{redirect:'manual'});
   assert.equal(r.status,301,path);assert.equal(r.headers.get('location'),path+'?'+query,path);
  }
 }
 const sitemap=await(await fetch(base+'/sitemap.xml')).text();
 assert.doesNotMatch(sitemap,/<loc>[^<]*[?&]lang=(?:fi|sv)/);
 const html=await(await fetch(base+'/')).text();
 assert.match(html,/<html lang="en">/);assert.doesNotMatch(html,/<link rel="alternate" hreflang="(?:fi|sv)"/);
});
test('public controls cannot select Finnish or Swedish, while private settings are retained',()=>{
 const app=read('public/app.js'),brand=read('public/respondo-brand.html'),login=read('public/standalone-login.mjs'),intro=read('public/cinematic-intro.js');
 assert.ok(app.includes("if (pathname !== '/app') return 'en';"));
 assert.ok(app.includes("if (location.pathname.replace(/\\/+$/, '') !== '/app') return '';"));
 assert.doesNotMatch(brand,/class="rb-lang"/);assert.match(login,/function currentLang\(\)\{return 'en';\}/);
 assert.doesNotMatch(intro,/chooseLanguage\(/);
});
