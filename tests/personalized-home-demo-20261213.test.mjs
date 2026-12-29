import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {appleHomeMarkup} from '../public/apple-home.js';
const source=readFileSync(new URL('../public/apple-home.js',import.meta.url),'utf8');
test('personalized public demo uses the website importer and grounded chat endpoint',()=>{
 assert.match(source,/post\('\/api\/public\/demo-import-website'/);
 assert.match(source,/post\('\/api\/public\/demo-chat'/);
 assert.match(source,/demoImportId:imported\.demoImportId/);
 assert.match(source,/publicDemo:true/);
 // Full form replay needs up to 80 fields plus consent and corrections; still bounded.
 assert.match(source,/history:history\.slice\(-90\)/);
 assert.match(source,/if\(history\.length>90\)history\.shift\(\)/);
 assert.match(source,/URL\.createObjectURL\(file\)/);
 assert.match(source,/URL\.revokeObjectURL\(logoUrl\)/);
 assert.match(source,/controller\?\.abort\(\)/);
 assert.match(source,/el\.textContent=message/);
 assert.doesNotMatch(source,/Varmennettu yrityksen tiedoista/);
});
for (const [lang,index] of [['fi',0],['sv',1],['en',2]]) test('homepage preserves orbit, pricing and isolated demo in '+lang,()=>{
 const html=appleHomeMarkup((...args)=>args[index],lang,145,'<section id="pricing">Pricing</section>');
 assert.equal((html.match(/<h1\b/g)||[]).length,1);
 assert.equal((html.match(/<dialog id="rd-dialog"/g)||[]).length,1);
 assert.ok(html.includes('Aurora Tours'));
 assert.ok(html.includes('/tilaus?plan=respondo_monthly&amp;lang='+lang));
 assert.ok(html.includes('data-rd-open'));
 assert.equal((html.match(/data-rs-card\b/g)||[]).length,10);
 assert.ok(html.includes('id="pricing"'));
 assert.doesNotMatch(html,/href=["']\/assistant(?:[?'/"]|$)/);
});
