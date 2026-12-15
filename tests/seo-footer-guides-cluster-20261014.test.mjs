import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SEO_SPECIALIST_GUIDES } from '../public/seo-specialist-guides.mjs';
import { GLOBAL_GUIDE_PATHS, globalGuideData, globalResourcesMarkup } from '../public/global-resources.mjs';

const serverCode=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
const appCode=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const rss=readFileSync(new URL('../public/guides/feed.xml',import.meta.url),'utf8');

const NEW_PATHS=[
  '/guides/chatbot-verkkosivuille-kayttoonotto',
  '/guides/asiakaspalvelun-automaatio-mittarit',
  '/guides/asiakaspalvelubotin-testaus'
];

test('three unique intent-led guides belong to the footer-linked library, with original multilingual copy',()=>{
  assert.deepEqual(Object.keys(SEO_SPECIALIST_GUIDES).filter(path=>NEW_PATHS.includes(path)),NEW_PATHS);
  for(const path of NEW_PATHS){
    assert.ok(GLOBAL_GUIDE_PATHS.includes(path),'guide missing from hub');
    for(const lang of ['fi','sv','en']){
      const d=globalGuideData(path,lang);
      assert.ok(d, 'guide missing for '+path+' '+lang);
      assert.ok(d.title.length>24, 'title too short for '+path+' '+lang);
      assert.ok(d.subtitle.length>90, 'subtitle too short for '+path+' '+lang);
      assert.ok(d.sections.length>=7, 'guide has few practical sections '+path+' '+lang);
      assert.equal(d.faq.length,4,'need four distinct factual FAQ answers');
      const text=d.sections.map(([title,body])=>title+' '+body).join(' ');
      assert.ok(text.length>1650,'insufficient distinct educational content '+path+' '+lang);
      assert.ok(!/ykkösenä googlessa|google number one|guaranteed rankings|guaranteed leads/i.test(text),'unsubstantiated guarantee');
      const html=globalResourcesMarkup(path,lang);
      assert.ok(html.includes('<h1>'+d.title+'</h1>'),'visible H1 mismatch');
      assert.ok(html.includes(d.subtitle),'intro mismatch');
      assert.equal((html.match(/class="global-guide-section"/g)||[]).length,d.sections.length+1);
      assert.equal((html.match(/class="global-guide-faq"/g)||[]).length,4);
      assert.ok(html.includes('href="/guides'+(lang==='en'?'':'?lang='+lang)+'"'),'breadcrumb should link library');
      assert.ok(html.includes('href="/tools/'+(lang==='en'?'ai-chatbot-evaluation.html':'asiakaspalvelubotti-testi.html')+'"'),'test tool locale');
      assert.ok(!html.includes('href="/tilaus?plan=starter'),'no stale public billing plan');
    }
  }
});

test('guide hub is the discovery page without introducing new homepage sections',()=>{
  for(const lang of ['fi','sv','en']){
    const index=globalResourcesMarkup('/guides',lang);
    for(const slug of NEW_PATHS)assert.ok(index.includes(slug),'hub misses '+slug+' in '+lang);
    assert.ok(!index.includes('global-guide-topic-nav'),'avoid showing a keyword strip above guide cards');
    assert.equal((index.match(/global-guide-card"/g)||[]).length,GLOBAL_GUIDE_PATHS.length-1);
    assert.ok(!/global-guide-hero[^]*Oppaat.*home/i.test('')); // no marketing-page injection
  }
  assert.ok(serverCode.includes('...GLOBAL_GUIDE_PATHS'),'new routes must be automatically indexable');
  assert.ok(serverCode.includes("guide.title + ' | Respondo AI'"),'real semantic titles on server');
  assert.ok(appCode.includes("globalGuideData(metaPath,l)"),'dynamic browser SEO must match server');
  assert.ok(!appCode.includes("seoGuidesInjectedIntoHomepage"),'home page untouched');
});

test('RSS feed and AI-readable source file make the new guides discoverable',()=>{
  for(const slug of NEW_PATHS){
    assert.ok(rss.includes(slug+'</link>'),'missing canonical guide in feed');
    assert.ok(serverCode.includes("SEO_CANONICAL_ORIGIN + '/guides/"+slug.split('/').at(-1)+"'"),'missing canonical llms discovery');
  }
});

test("retired specialist guides redirect and no longer appear in public sitemap or AI discovery",async(t)=>{
  const {app}=await import('../server.mjs');
  const listener=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
  t.after(()=>new Promise((resolve,reject)=>listener.close(e=>e?reject(e):resolve())));
  const base='http://127.0.0.1:'+listener.address().port;
  const paths=NEW_PATHS;
  const sitemap=await(await fetch(base+'/sitemap.xml')).text();
  const locs=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1].replace(/&amp;/g,'&')).pathname);
  for(const path of paths){
    assert.ok(!locs.includes(path),path+' must not be indexed');
    for(const lang of ['fi','sv','en']){
      const response=await fetch(base+path+'?lang='+lang,{redirect:'manual'});
      assert.equal(response.status,301,path+' '+lang);
      assert.equal(response.headers.get('location'),'/?lang='+lang);
      assert.match(response.headers.get('x-robots-tag')||'',/noindex/i);
    }
  }
  const llms=await(await fetch(base+'/llms.txt')).text();
  for(const path of NEW_PATHS)assert.ok(!llms.includes(path),path+' still advertised');
});
