import test from 'node:test';
import assert from 'node:assert/strict';
import {demoFirstHero} from '../public/apple-home.js';
import {extractBusinessDocument,essentialWebsiteCandidates} from '../website-knowledge.mjs';
const url='https://example.test';
for(const [i,lang] of ['fi','sv','en'].entries()){
 test('illustrative travel UI stays out of website evidence in '+lang,()=>{
  const html=demoFirstHero((...v)=>v[i],lang);
  const doc=extractBusinessDocument(html,url);
  const rows=essentialWebsiteCandidates({finalUrl:url,pageDocuments:[doc]});
  assert.ok(html.includes('aurora-tours.example'));
  assert.doesNotMatch(JSON.stringify([doc,rows]),/aurora-tours\.example|Explore Lapland|Smartercustomer/i);
  assert.ok(doc.blocks.some(x=>x.heading.includes(['Älykkäämpää asiakaspalvelua','Smartare kundservice','Smarter customer service'][i])));
 });
}
test('example descendants are discarded without hiding real adjacent services or figures',()=>{
 const html='<div role="img" aria-label="Fictional store preview"><div>Imaginary service 123 €</div><div>dummy@demo.test</div><form id="quote"><label>Example<input></label></form></div>'+
 '<div role="img" aria-label="Service price chart"><p>Window cleaning 95 €</p></div><p>Delivery 15 €</p>';
 const doc=extractBusinessDocument(html,url);
 assert.doesNotMatch(JSON.stringify(doc),/Imaginary|dummy@demo|Example"/);
 assert.match(doc.text,/Window cleaning 95 €/);
 assert.match(doc.text,/Delivery 15 €/);
 assert.deepEqual(doc.websiteForms,[]);
});
