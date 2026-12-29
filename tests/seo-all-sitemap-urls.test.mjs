import test from 'node:test';
import assert from 'node:assert/strict';
import {industryPaths} from '../industry-guides.mjs';
import {app} from '../server.mjs';

test('every sitemap page returns 200, canonical self, indexable HTML and reciprocal sitemap alternates',async t=>{
 const listener=await new Promise(resolve=>{const x=app.listen(0,'127.0.0.1',()=>resolve(x));});
 t.after(()=>new Promise((resolve,reject)=>listener.close(e=>e?reject(e):resolve())));
 const base='http://127.0.0.1:'+listener.address().port;
 const sitemap=await fetch(base+'/sitemap.xml');assert.equal(sitemap.status,200);
 const xml=await sitemap.text();
 const unescape=s=>s.replace(/&amp;/g,'&');
 const pathOf=s=>{const url=new URL(unescape(s));return url.pathname+url.search;};
 const pages=[...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([,row])=>{
  const loc=pathOf(row.match(/<loc>([^<]+)<\/loc>/)[1]);
  const alt=Object.fromEntries([...row.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map(m=>[m[1],pathOf(m[2])]));
  return {loc,alt};
 });
 const allowed=new Set([...industryPaths,'/','/tietoturva','/kayttoehdot','/yritystiedot','/tietosuoja','/evasteet','/dpa','/tools/asiakaspalvelubotti-testi.html','/tools/ai-chatbot-evaluation.html']);
 assert.equal(pages.length,allowed.size,'public pages, industry guides and independent static assessment tools');
 for(const page of pages)assert.ok(allowed.has(new URL(page.loc,base).pathname),page.loc+' must not expose retired marketing pages');
 for(const path of allowed)assert.ok(pages.some(p=>new URL(p.loc,base).pathname===path),'missing '+path);
 const known=new Map(pages.map(p=>[p.loc,p]));
 assert.equal(known.size,pages.length);
 for(const p of pages){
  for(const [lang,loc] of Object.entries(p.alt)){
   assert.ok(known.has(loc),p.loc+' missing sitemap alternate '+lang);
   assert.deepEqual(known.get(loc).alt,p.alt,p.loc+' non-reciprocal alternate '+lang);
  }
 }
 for(let at=0;at<pages.length;at+=6){
  await Promise.all(pages.slice(at,at+6).map(async p=>{
   const res=await fetch(base+p.loc,{redirect:'manual'});
   assert.equal(res.status,200,p.loc);
   assert.doesNotMatch(res.headers.get('x-robots-tag')||'',/noindex/i,p.loc);
   const html=await res.text();
   const canonical=[...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
   assert.equal(canonical.length,1,p.loc+' canonical count');
   assert.equal(pathOf(canonical[0][1]),p.loc,p.loc+' canonical mismatch');
   assert.match(html,/<meta name="robots" content="index,follow/,p.loc);
   assert.match(html,/<h1(?:\s|>)/i,p.loc+' missing initial H1');
   const alternate=[...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
   assert.equal(alternate.length,Object.keys(p.alt).length,p.loc+' hreflang count');
   assert.deepEqual(Object.fromEntries(alternate.map(m=>[m[1],pathOf(m[2])])),p.alt,p.loc+' HTML/sitemap alternate mismatch');
  }));
 }
});
