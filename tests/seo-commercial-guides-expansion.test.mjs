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
test('new commercial guides have correct HTTP status, server-rendered content, JSON-LD and sitemap entries',async(t)=>{
  const {app}=await import('../server.mjs');
  const listener=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
  t.after(()=>new Promise((resolve,reject)=>listener.close(e=>e?reject(e):resolve())));
  const root='http://127.0.0.1:'+listener.address().port;
  const sitemap=await(await fetch(root+'/sitemap.xml')).text();
  const llms=await(await fetch(root+'/llms.txt')).text();
  for(const lang of ['fi','sv','en']){
    const feed=await fetch(root+'/guides/feed.xml?lang='+lang);
    assert.equal(feed.status,200);
    assert.match(feed.headers.get('content-type'),/application\/rss\+xml/);
    const xml=await feed.text();
    assert.ok(xml.includes('<language>'+lang+'</language>'));
    for(const path of paths){
      const url=path+(lang==='en'?'':'?lang='+lang);
      assert.ok(xml.includes(url+'</link>'),url);
      if(lang!=='sv') assert.ok(llms.includes(url+')'),url);
    }
  }
  for(const path of paths) for(const lang of ['fi','sv','en']){
    const url=path+(lang==='en'?'':'?lang='+lang);
    const response=await fetch(root+url);
    assert.equal(response.status,200,url);
    const html=await response.text();
    assert.ok(html.includes('<html lang="'+lang+'">'));
    assert.ok(html.includes('<meta name="robots" content="index,follow'));
    assert.ok(html.includes(globalResourcesMarkup(path,lang).slice(0,100)));
    assert.ok(html.includes('hreflang="fi"')&&html.includes('hreflang="sv"')&&html.includes('hreflang="en"'));
    const schema=html.match(/<script type="application\/ld\+json" id="respondo-seo-schema">([\s\S]*?)<\/script>/);
    assert.ok(schema,url);
    const graph=JSON.parse(schema[1])['@graph'];
    assert.ok(graph.some(x=>x['@type']==='Article'&&x.inLanguage===lang));
    assert.ok(sitemap.includes(url+'</loc>'),url);
  }
});
