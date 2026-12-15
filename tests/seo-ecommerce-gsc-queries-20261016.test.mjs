import test from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../server.mjs';
import {
  ecommerceCustomerServiceMeta,
  ecommerceCustomerServiceMarkup,
} from '../public/ecommerce-customer-service.mjs';
import { customerServiceLandingMarkup } from '../public/customer-service-landing.mjs';
import { globalResourcesMarkup } from '../public/global-resources.mjs';

test('ecommerce buyer-intent content is substantial, factual and localized',()=>{
  for(const lang of ['fi','sv','en']){
    const [title,description]=ecommerceCustomerServiceMeta(lang);
    assert.ok(title.includes('Respondo AI'),lang+' title');
    assert.ok(title.length>=30 && title.length<=75,lang+' title length '+title.length);
    assert.ok(description.length>=90 && description.length<=180,lang+' description length '+description.length);
    const html=ecommerceCustomerServiceMarkup(lang);
    assert.equal((html.match(/<h1>/g)||[]).length,1,lang+' one h1');
    assert.ok((html.match(/<h2>/g)||[]).length>=6,lang+' must answer real shopping questions');
    assert.ok(html.length>2900,lang+' must be substantial');
    const suffix=lang==='en'?'':'?lang='+lang;
    assert.ok(html.includes('href="/yhteystiedot?intent=demo&amp;lang='+lang+'"'),lang+' localized demo request URL');
    for(const path of ['/shopify-chatbot','/monikielinen-chatbot','/hinnat']){
      assert.ok(html.includes('href="'+path+suffix+'"'),lang+' related URL '+path);
    }
    assert.ok(customerServiceLandingMarkup(lang).includes('href="/verkkokauppa-chatbot'+suffix+'"'));
    assert.ok(!globalResourcesMarkup('/guides',lang).includes('global-guide-topic-nav'));
  }
});

test("retired ecommerce route redirects GET and HEAD and is excluded from sitemap",async(t)=>{
  const {app}=await import('../server.mjs');
  const listener=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
  t.after(()=>new Promise((resolve,reject)=>listener.close(e=>e?reject(e):resolve())));
  const base='http://127.0.0.1:'+listener.address().port;
  const paths=['/verkkokauppa-chatbot'];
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
