import test from 'node:test';
import assert from 'node:assert/strict';
import { demoFirstHero } from '../public/apple-home.js';
import { verticalLandingMarkup } from '../public/vertical-landing.mjs';

for (const [lang,index] of [['fi',0],['sv',1],['en',2]]) {
  test('homepage preserves demo, trial and annual billing disclosure: '+lang,()=>{
    const html=demoFirstHero((...values)=>values[index],lang);
    assert.match(html,/250/);
    assert.match(html,/200/);
    assert.match(html,/2[ ,]400/);
    assert.match(html,/\/yhteystiedot\?intent=demo&amp;lang=/);
    assert.match(html,/\/tilaus\?plan=respondo_monthly&amp;lang=/);
    assert.match(html,/df-phone-screen df-imessage/);
    assert.equal((html.match(/<h1\b/g)||[]).length,1);
  });
  for (const route of ['/muuttopalvelu-chatbot','/remontti-chatbot','/siivousyritys-chatbot']) {
    test('industry content has actionable demo and trial destinations: '+route+' '+lang,()=>{
      const html=verticalLandingMarkup(route,lang);
      assert.match(html,/\/yhteystiedot\?intent=demo&amp;lang=/);
      assert.match(html,/\/tilaus\?plan=respondo_monthly&amp;lang=/);
      assert.match(html,/<h1>/);
    });
  }
}
