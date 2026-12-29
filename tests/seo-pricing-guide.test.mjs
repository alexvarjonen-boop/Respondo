import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GLOBAL_GUIDE_PATHS, globalGuideData, globalResourcesMarkup } from '../public/global-resources.mjs';

const path = '/guides/ai-chatbot-pricing';
const serverSource = readFileSync(new URL('../server.mjs', import.meta.url), 'utf8');
const browserSource = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');

test('transparent pricing guide has substantial, non-promissory Finnish, Swedish and English content', () => {
  assert.ok(GLOBAL_GUIDE_PATHS.includes(path));
  for (const lang of ['fi','sv','en']) {
    const data = globalGuideData(path, lang);
    assert.ok(data, 'missing pricing guide for ' + lang);
    assert.ok(data.sections.length >= 7, 'too few useful buyer sections in ' + lang);
    assert.ok(data.faq.length >= 4, 'missing buyer FAQs for ' + lang);
    const html = globalResourcesMarkup(path, lang);
    assert.match(html, /<main/);
    assert.match(html, /<h1>/);
    assert.ok(html.length > 4000, 'thin pricing content for ' + lang);
    for (const [plan,amount] of [['Respondo AI','99'],['Annual','948']]) {
      const localizedPrice = lang === 'en' ? '€'+amount : amount+' €';
      assert.ok(html.includes(localizedPrice), lang + ' missing monthly price ' + plan + ' '+localizedPrice);
    }
    assert.ok(!/guaranteed savings|säästät varmasti|garanterad besparing/i.test(html), 'unsubstantiated savings claim');
    assert.ok(globalResourcesMarkup('/guides', lang).includes(path), 'guide directory missing ' + lang + ' link');
    assert.ok(html.includes('href="/hinnat' + (lang === 'en' ? '' : '?lang=' + lang) + '"'), 'localized pricing page CTA missing for ' + lang);
  }
});

test('pricing page is indexable with matching metadata and an RSS feed entry', () => {
  const indexable = serverSource.match(/const SEO_INDEXABLE_PATHS = new Set\(\[([\s\S]+?)\]\)/)?.[1] || '';
  assert.ok(indexable.includes("'"+path+"'"), 'server must index pricing guide');
  assert.ok(serverSource.includes('...GLOBAL_GUIDE_PATHS'), 'sitemap must dynamically include all guide URLs');
  assert.ok(browserSource.includes("'"+path+"'"), 'browser metadata missing');
  const rss = readFileSync(new URL('../public/guides/feed.xml', import.meta.url), 'utf8');
  assert.ok(rss.includes(path + '</link>'));
  const shell = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  assert.ok(shell.includes('-comparison-v1-pricing-v1'), 'cache-busted bundle not loaded');
  assert.ok(browserSource.includes('-comparison-v1-pricing-v1'), 'browser is still importing stale resource data');
});

test("retired pricing guide and price landing page redirect to English from all three legacy languages",async(t)=>{
  const {app}=await import('../server.mjs');
  const listener=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
  t.after(()=>new Promise((resolve,reject)=>listener.close(e=>e?reject(e):resolve())));
  const base='http://127.0.0.1:'+listener.address().port;
  const paths=[path,'/hinnat'];
  const sitemap=await(await fetch(base+'/sitemap.xml')).text();
  const locs=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1].replace(/&amp;/g,'&')).pathname);
  for(const path of paths){
    assert.ok(!locs.includes(path),path+' must not be indexed');
    for(const lang of ['fi','sv','en']){
      const response=await fetch(base+path+'?lang='+lang,{redirect:'manual'});
      assert.equal(response.status,301,path+' '+lang);
      assert.equal(response.headers.get('location'),'/');
      assert.match(response.headers.get('x-robots-tag')||'',/noindex/i);
    }
  }

});
