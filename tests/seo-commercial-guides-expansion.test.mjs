import test from 'node:test';
import assert from 'node:assert/strict';
import { GLOBAL_GUIDE_PATHS, globalGuideData, globalResourcesMarkup } from '../public/global-resources.mjs';

const paths=['/guides/chatbot-takaisinmaksuaika','/guides/chatbot-pienyritykselle','/guides/chatbot-tarjouspyynnot'];
test('commercial guides are discoverable and contain unique, substantial localized content',()=>{
  const titles=new Set();
  for(const lang of ['fi','sv','en']){
    const hub=globalResourcesMarkup('/guides',lang);
    for(const path of paths){
      assert.ok(GLOBAL_GUIDE_PATHS.includes(path));
      assert.ok(hub.includes(path));
      const data=globalGuideData(path,lang);
      assert.ok(data && data.sections.length===5 && data.faq.length===3);
      assert.ok(!titles.has(data.title)); titles.add(data.title);
      const html=globalResourcesMarkup(path,lang);
      assert.ok(html.includes('<h1>'));
      assert.ok(html.length>1800);
      assert.ok(html.includes('/yhteystiedot?intent=demo&lang='+lang));
    }
  }
});
test("retired commercial guides redirect and no longer appear in feeds, sitemap or llms.txt",async(t)=>{
  const {app}=await import('../server.mjs');
  const listener=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
  t.after(()=>new Promise((resolve,reject)=>listener.close(e=>e?reject(e):resolve())));
  const base='http://127.0.0.1:'+listener.address().port;
  const paths=paths;
  const sitemap=await(await fetch(base+'/sitemap.xml')).text();
  const locs=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1].replace(/&amp;/g,'&')).pathname);
  for(const path of paths){
    assert.ok(!locs.includes(path),path+' must not be indexed');
    for(const lang of ['fi','sv','en']){
      for(const method of ['GET','HEAD']){
        const response=await fetch(base+path+'?lang='+lang,{method,redirect:'manual'});
        assert.equal(response.status,301,path+' '+method+' '+lang);
        assert.equal(response.headers.get('location'),'/?lang='+lang);
        assert.match(response.headers.get('x-robots-tag')||'',/noindex/i);
        if(method==='HEAD')assert.equal(await response.text(),'');
      }
    }
  }
  const llms=await(await fetch(base+'/llms.txt')).text();
  for(const path of paths)assert.ok(!llms.includes(path),path+' must not be advertised to AI crawlers');
  for(const lang of ['fi','sv','en']){
    const feed=await fetch(base+'/guides/feed.xml?lang='+lang,{redirect:'manual'});
    assert.equal(feed.status,410);
  }
});
