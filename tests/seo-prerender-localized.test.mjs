import test from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../server.mjs';

test('localized landing content and homepage cinematic hero are present without JavaScript', async (t) => {
  const server = await new Promise(resolve => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  t.after(() => new Promise((resolve, reject) =>
    server.close(err => err ? reject(err) : resolve())));
  const origin = 'http://127.0.0.1:' + server.address().port;

  // On slow phones, first paint must match the new homepage—not show the
  // older, full-page SEO explainer until client hydration completes.
  for (const [url, heading, lang] of [
    ['/', 'Smarter', 'en'],
    ['/?lang=fi', 'Älykkäämpää', 'fi'],
    ['/?lang=sv', 'Smartare', 'sv'],
    ['/?lang=en', 'Smarter', 'en']
  ]) {
    const response = await fetch(origin + url);
    assert.equal(response.status, 200, url);
    const html = await response.text();
    assert.match(html, new RegExp('<html lang="' + lang + '"'), url);
    assert.match(html, /<div id="app"><div class="home-page apple-home-page">/);
    assert.match(html, /<main class="immersive-home apple-home">/);
    assert.ok(html.includes('<h1 id="rd-home-title">' + heading), 'missing localized cinematic hero for ' + url);
    assert.match(html, /class="rs-studio-orbit-art"/);
    assert.match(html, /intent=demo/);
    assert.match(html, /class="rd-demo-trigger" data-rd-open/);
    assert.match(html, /<dialog id="rd-dialog"/);
    assert.match(html, /class="rd-phone"/);
    assert.match(html, /class="rd-benefit-grid"/);
    assert.ok(html.includes('/yhteystiedot?intent=demo&amp;lang=' + lang));
    assert.ok(html.includes('/tilaus?plan=respondo_monthly&amp;lang=' + lang));
    assert.doesNotMatch(html, /class="respondo-search-overview"/);
    assert.match(response.headers.get('cache-control') || '', /no-store/);
    assert.equal(response.headers.get('x-respondo-homepage'), 'restore-orbit-20261125-v1');
    assert.match(html, /rel="alternate" hreflang="en"/);
    assert.match(html, /rel="alternate" hreflang="sv"/);
    assert.match(html, /rel="canonical"/);
  }

  for (const path of ['/kenelle-sopii','/autokorjaamo-chatbot','/lvi-chatbot','/verkkokauppa-chatbot','/asiakaspalvelubotti','/ajanvaraus-chatbot']) {
    for(const lang of ['fi','sv','en']){
      const response=await fetch(origin+path+'?lang='+lang,{redirect:'manual'});
      assert.equal(response.status,301,path);
      assert.equal(response.headers.get('location'),'/?lang='+lang);
      assert.match(response.headers.get('x-robots-tag')||'',/noindex/i);
    }
  }
});
