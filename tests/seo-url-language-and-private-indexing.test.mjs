import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {app} from '../server.mjs';

test('SEO public locale is fixed by URL and crawler output is internally consistent',async t=>{
 const listener=await new Promise(resolve=>{const x=app.listen(0,'127.0.0.1',()=>resolve(x));});
 t.after(()=>new Promise((resolve,reject)=>listener.close(e=>e?reject(e):resolve())));
 const base='http://127.0.0.1:'+listener.address().port;
 for(const [route,lang] of [['/features/','en'],['/funktioner/','sv'],['/ominaisuudet/','fi'],['/hinnat?lang=SV','sv']]){
  const redirect=await fetch(base+route,{redirect:'manual'});
  assert.equal(redirect.status,301,route);
  assert.equal(redirect.headers.get('location'),'/?lang='+lang,route);
  assert.match(redirect.headers.get('x-robots-tag')||'',/noindex/i,route);
 }
 for(const [route,lang,canonicalPath] of [['/','en','/'],['/?lang=fi','fi','/?lang=fi'],['/?lang=sv','sv','/?lang=sv'],['/?lang=en','en','/']]){
  const res=await fetch(base+route);assert.equal(res.status,200,route);const html=await res.text();
  assert.equal(res.headers.get('content-language'),lang,route);
  assert.ok(html.includes('<meta name="respondo-indexable-language" content="'+lang+'">'),route);
  const canonical=html.match(/<link rel="canonical" href="([^"]+)">/)[1];
  const u=new URL(canonical);assert.equal(u.pathname+u.search,canonicalPath,route);
  const graph=JSON.parse(html.match(/<script type="application\/ld\+json" id="respondo-seo-schema">([\s\S]*?)<\/script>/)[1])['@graph'];
  assert.equal(graph.find(x=>x['@type']==='WebPage').url,canonical,route);
  assert.equal(graph.find(x=>x['@type']==='WebPage').inLanguage,lang,route);
  assert.equal((html.match(/name="google-site-verification"/g)||[]).length,1,route);
 }
 for(const route of ['/sales.html','/sales-auth.html','/traffic.html','/aseta-salasana.html','/window-measure.html','/app']){
  const res=await fetch(base+route,{redirect:'manual'});assert.match(res.headers.get('x-robots-tag')||'',/noindex/i,route);
 }
 const llms=await (await fetch(base+'/llms.txt')).text();
 assert.match(llms,/## Swedish-language product information/);
 assert.match(llms,/## Product and buyer guides/);
});
test('public browser hydration preserves server SEO and URL locale',()=>{
 const app=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
 const i18n=readFileSync(new URL('../public/i18n.js',import.meta.url),'utf8');
 assert.match(app,/serverLanguage===lang && document\.head\.querySelector\('#respondo-seo-schema'\)/);
 assert.match(i18n,/normalize\(publicLocale \|\| remembered/);
 assert.match(app,/if \(document\.querySelector\('meta\[name="respondo-indexable-language"\]'\) && lang!==currentLang\(\)\)/);
});
