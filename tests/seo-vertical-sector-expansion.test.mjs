import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { VERTICAL_LANDING_PATHS, verticalLandingMarkup, verticalMetaForPath } from '../public/vertical-landing.mjs';

const server=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
const browser=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const shell=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../public/industry-directory.css',import.meta.url),'utf8');

test('salon and cleaning industry pages have distinct FI/SV/EN substance and conversions',()=>{
  assert.deepEqual(VERTICAL_LANDING_PATHS,['/kampaamo-chatbot','/siivousyritys-chatbot','/muuttopalvelu-chatbot','/remontti-chatbot','/sahkoliike-chatbot','/hotelli-chatbot','/rakennusliike-chatbot','/kiinteistonvalittaja-chatbot','/autoliike-chatbot','/kauneushoitola-chatbot','/matkailuyritys-chatbot','/ravintola-chatbot','/kuntosali-chatbot','/tilitoimisto-chatbot','/lakitoimisto-chatbot','/terveyspalvelut-chatbot','/palveluyritys-chatbot']);
  const headings={
    '/kampaamo-chatbot':['Chatbot kampaamolle ja parturille','Chatbot för frisörsalong och barberare','AI chatbot for hair salons and barbershops'],
    '/siivousyritys-chatbot':['Chatbot siivousyritykselle','AI-chatbot för städföretag','AI chatbot for cleaning companies']
  };
  for(const [path,names] of Object.entries(headings)){
    const titles=verticalMetaForPath(path);
    assert.ok(titles);
    for(const [i,lang] of ['fi','sv','en'].entries()){
      const content=verticalLandingMarkup(path,lang);
      assert.ok(content.length>1800,'too little content for '+path+' '+lang);
      assert.ok(content.startsWith('<main '),'missing semantic main');
      assert.ok(content.includes('<h1>'+names[i]+'</h1>'),'incorrect translated heading');
      assert.equal((content.match(/<article>/g)||[]).length,4,'expected four distinct service cases');
      assert.equal((content.match(/<details class="vertical-faq-item"/g)||[]).length,4,'expected four specific FAQs');
      assert.ok(content.includes('/yhteystiedot?intent=demo'),'missing demo CTA');
      assert.ok(content.includes('/hinnat'),'missing pricing CTA');
      assert.ok(content.includes('/kenelle-sopii'),'missing directory crosslink');
      assert.ok(content.includes('lang='+lang) || lang==='en','language lost from CTA');
      assert.ok(titles[lang][0].includes('Respondo AI'));
      assert.ok(titles[lang][1].length>=90);
      assert.ok(!/guaranteed roi|guaranteed leads|varmasti enemmän/i.test(content),'misleading promise');
    }
  }
  assert.equal(verticalLandingMarkup('/unknown','fi'),'');
  assert.equal(verticalMetaForPath('/unknown'),null);
});

test('new industries are linked from the audience hub and both SEO routers',()=>{
  for(const path of VERTICAL_LANDING_PATHS){
    assert.ok(server.includes("...VERTICAL_LANDING_PATHS"),'not added to server sitemap or indexability');
    assert.ok(browser.includes("'"+path+"'") || (browser.includes('VERTICAL_LANDING_PATHS.entries()') && browser.includes('industries.push([href')),'industry directory does not link '+path);
  }
  assert.ok(browser.includes('VERTICAL_LANDING_PATHS.includes(path)'),'browser route must render industries');
  assert.ok(browser.includes('verticalMetaForPath(metaPath)'),'browser SEO metadata fallback absent');
  assert.ok(server.includes('verticalMetaForPath(metaPath)'),'server SEO metadata fallback absent');
  assert.ok(server.includes('verticalLandingMarkup(routePath, seo.lang)'),'server initial content absent');
  assert.match(css,/vertical-faq-item/);
  assert.match(shell,/industry-directory\.css\?v=[^"]+-vertical-20261013-v1/);
  assert.match(shell,/app\.js\?v=[^"]+-vertical-20261013-v1/);
});

test('all retired industry routes redirect to English from all legacy languages and are excluded from sitemap',async(t)=>{
  const {app}=await import('../server.mjs');
  const listener=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
  t.after(()=>new Promise((resolve,reject)=>listener.close(e=>e?reject(e):resolve())));
  const root='http://127.0.0.1:'+listener.address().port;
  const xml=await(await fetch(root+'/sitemap.xml')).text();
  const locs=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1].replace(/&amp;/g,'&')).pathname);
  for(const path of [...VERTICAL_LANDING_PATHS,'/kenelle-sopii']){
    assert.ok(!locs.includes(path),path+' must be excluded from sitemap');
    for(const lang of ['fi','sv','en']){
      const response=await fetch(root+path+'?lang='+lang,{redirect:'manual'});
      assert.equal(response.status,301,path+' '+lang);
      assert.equal(response.headers.get('location'),'/');
      assert.match(response.headers.get('x-robots-tag')||'',/noindex/i);
    }
  }
});

test('new industry pages have distinct localized customer examples, assumptions and conversion actions',()=>{
  const titles=new Set();
  for(const path of VERTICAL_LANDING_PATHS.slice(2)) for(const lang of ['fi','sv','en']){
    const html=verticalLandingMarkup(path,lang), title=verticalMetaForPath(path)[lang][0];
    assert.ok(!titles.has(title),'duplicate localized title'); titles.add(title);
    assert.ok(html.length>1800,'thin content '+path+' '+lang);
    assert.match(html,/× \(/);
    assert.match(html,/\/(?:hinnat|yhteystiedot)/);
    assert.equal((html.match(/<details class="vertical-faq-item"/g)||[]).length, VERTICAL_LANDING_PATHS.indexOf(path)<6 ? 2 : 3);
    assert.match(html,lang==='fi'?/Oletus:/:lang==='sv'?/Antagande:/:/Assumption:/);
  }
});

 test('expanded industry pages include sector-specific customer dialogue and safe boundaries in every locale',()=>{
 for(const path of VERTICAL_LANDING_PATHS.slice(6)) for(const lang of ['fi','sv','en']){
 const html=verticalLandingMarkup(path,lang);
 assert.equal((html.match(/<article>/g)||[]).length,5);
 assert.match(html,lang==='fi'?/Asiakas:.*Botti:/:lang==='sv'?/Kund:.*Bot:/:/Customer:.*Bot:/);
 assert.match(html,lang==='fi'?/Laskennallinen ajansäästö/:lang==='sv'?/Beräknad tidsbesparing/:/Illustrative time savings/);
 assert.match(html,/\/yhteystiedot\?intent=demo/);
 }
 });
