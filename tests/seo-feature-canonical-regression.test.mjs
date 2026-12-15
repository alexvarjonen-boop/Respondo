import test from 'node:test';
import assert from 'node:assert/strict';

test("dedicated retired feature URLs preserve their implicit or explicit language",async(t)=>{
  const {app}=await import('../server.mjs');
  const listener=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
  t.after(()=>new Promise((resolve,reject)=>listener.close(e=>e?reject(e):resolve())));
  const base='http://127.0.0.1:'+listener.address().port;
  const paths=['/ominaisuudet','/funktioner','/features'];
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
  for(const [path,lang] of [['/ominaisuudet','fi'],['/funktioner','sv'],['/features','en']]){
    const response=await fetch(base+path,{redirect:'manual'});
    assert.equal(response.status,301);
    assert.equal(response.headers.get('location'),'/?lang='+lang);
  }
});
