import test from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../server.mjs';
import { customerServiceLandingMarkup } from '../public/customer-service-landing.mjs';
import { globalResourcesMarkup } from '../public/global-resources.mjs';

const groups = [
  '/asiakaspalvelun-automatisointi',
  '/shopify-chatbot',
  '/liidien-keruu-chatbotilla',
  '/monikielinen-chatbot'
];

test('key topical hubs link to the new pages in all three languages', () => {
  for (const lang of ['fi','sv','en']) {
    const suffix=lang==='en'?'':'?lang='+lang;
    const guides=globalResourcesMarkup('/guides',lang);
    assert.ok(guides.includes('class="global-guide-grid"'),lang+' guide cards missing');
    assert.ok(!guides.includes('global-guide-topic-nav'),lang+' guide hub shows keyword strip');
    const bot=customerServiceLandingMarkup(lang);
    for (const path of groups.filter(p=>p!=='/shopify-chatbot')) {
      assert.ok(bot.includes('href="'+path+suffix+'"'),lang+' bot page missing '+path);
    }
  }
});

test("retired contextual topic links redirect without retaining indexable aliases",async(t)=>{
  const {app}=await import('../server.mjs');
  const listener=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
  t.after(()=>new Promise((resolve,reject)=>listener.close(e=>e?reject(e):resolve())));
  const base='http://127.0.0.1:'+listener.address().port;
  const paths=[...groups,'/kenelle-sopii','/verkkokauppa-chatbot'];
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

});
