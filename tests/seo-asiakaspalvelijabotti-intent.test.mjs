import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CUSTOMER_SERVICE_SEO_PATH, customerServiceLandingMarkup, customerServiceQuestions } from '../public/customer-service-landing.mjs';

const client=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const serverCode=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
const home=readFileSync(new URL('../public/apple-home.js',import.meta.url),'utf8');
const shell=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');

test('one substantial AI customer support landing page targets buyer intent across FI SV EN',()=>{
  assert.equal(CUSTOMER_SERVICE_SEO_PATH,'/asiakaspalvelubotti');
  const headings={fi:'Asiakaspalvelijabotti yrityksen verkkosivuille',sv:'AI-kundservicebot för företagets webbplats',en:'AI customer service chatbot for business websites'};
  for(const lang of ['fi','sv','en']){
    const html=customerServiceLandingMarkup(lang);
    assert.ok(html.startsWith('<main '));
    assert.ok(html.length>5200,lang+' page is too short');
    assert.ok(html.includes('<h1>'+headings[lang]+'</h1>'),lang+' wrong heading');
    assert.equal((html.match(/<details class="customer-bot-faq"/g)||[]).length,6);
    assert.equal(customerServiceQuestions(lang).length,6);
    assert.ok(html.includes('/hinnat'), 'missing pricing');
    assert.ok(html.includes('/yhteystiedot?intent=demo'), 'missing demo');
    assert.ok(html.includes('/kenelle-sopii'), 'missing internal links');
    assert.ok(html.includes('/guides/ai-customer-service-chatbot'),'missing helpful guide');
    if(lang!=='en') assert.ok(html.includes('lang='+lang),'CTA dropped lang');
    assert.ok(!/guaranteed leads|guaranteed first page|takuuvarma ykkössija/i.test(html));
  }
  const finnish=customerServiceLandingMarkup('fi').toLowerCase();
  for(const word of ['asiakaspalvelijabotti','ai-asiakaspalvelija','asiakaspalvelubotti','ihmiselle','hinnoista']){
    assert.ok(finnish.includes(word), 'missing legitimate semantic term '+word);
  }
});

test('both renderers use a single canonical content source and matching SEO titles',()=>{
  assert.ok(serverCode.includes('customerServiceLandingMarkup(seo.lang)'), 'initial HTML needs true semantic content');
  assert.ok(client.includes('customerServiceLandingMarkup(currentLang())'),'browser and server need same visible copy');
  assert.ok(serverCode.includes('customerServiceQuestions(seo.lang)'), 'FAQ structured data not from visible copy');
  assert.ok(serverCode.includes('Asiakaspalvelijabotti ja AI-asiakaspalvelija yritykselle | Respondo AI'));
  assert.ok(client.includes('Asiakaspalvelijabotti ja AI-asiakaspalvelija yritykselle | Respondo AI'));
  assert.ok(serverCode.includes("app.get('/asiakaspalvelijabotti'"), 'no keyword synonym redirect');
  // The minimal homepage no longer shows a lower CTA; the canonical topic is
  // reached through the footer's audience hub and its internal topic links.
  const footer=client.slice(client.indexOf('function footer()'),client.indexOf('function heroVisual()'));
  assert.doesNotMatch(footer,/\/kenelle-sopii|\/asiakaspalvelubotti/);
  assert.ok(client.includes("'/asiakaspalvelubotti'"), 'audience hub does not link to the primary topic');
  assert.ok(!home.includes('apple-bottom-cta'), 'removed trial CTA unexpectedly returned');
  assert.ok(client.includes('AI-asiakaspalvelija ja asiakaspalvelijabotti'), 'audience hub missing topic link');
  assert.ok(shell.includes('customer-buyer-20261013-v1'),'stale public styles or JS');
});

test("retired customer service page and synonym both redirect and are excluded from sitemap",async(t)=>{
  const {app}=await import('../server.mjs');
  const listener=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
  t.after(()=>new Promise((resolve,reject)=>listener.close(e=>e?reject(e):resolve())));
  const base='http://127.0.0.1:'+listener.address().port;
  const paths=['/asiakaspalvelubotti','/asiakaspalvelijabotti'];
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
  const invalid=await fetch(base+'/asiakaspalvelijabotti?lang=xx',{redirect:'manual'});
  assert.equal(invalid.status,301);
  assert.equal(invalid.headers.get('location'),'/?lang=en');
});
