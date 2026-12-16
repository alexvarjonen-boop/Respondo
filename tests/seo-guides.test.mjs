import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

// The product no longer exposes the legacy editorial guides. Test the actual
// HTTP routes and sitemap rather than expecting links in the retired footer.
test('retired guides redirect before static serving and are absent from sitemap', async () => {
  const {app}=await import('../server.mjs');
  const server=app.listen(0,'127.0.0.1');
  await new Promise(resolve=>server.once('listening',resolve));
  try {
    const origin='http://127.0.0.1:'+server.address().port;
    for(const route of ['/opas','/opas/asiakaspalvelun-automatisointi.html','/opas/chatbot-verkkokauppaan.html']){
      const response=await fetch(origin+route,{redirect:'manual'});
      assert.equal(response.status,301);
      assert.equal(response.headers.get('location'),'/');
    }
    const sitemap=await fetch(origin+'/sitemap.xml');
    assert.equal(sitemap.status,200);
    const xml=await sitemap.text();
    assert.doesNotMatch(xml,/\/opas\//);
    assert.match(xml,/<loc>https?:\/\/[^<]+\/<\/loc>/);
    assert.doesNotMatch(read('public/app.js'),/href="\/opas\//);
  } finally {await new Promise(resolve=>server.close(resolve));}
});

test('contact page has distinct Finnish, Swedish and English SEO metadata', () => {
  const server = read('server.mjs');
  assert.match(server, /Yhteystiedot \| Respondo AI/);
  assert.match(server, /Kontakt \| Respondo AI/);
  assert.match(server, /Contact (?:Respondo AI \| Support and Sales|\| Respondo AI)/);
});
