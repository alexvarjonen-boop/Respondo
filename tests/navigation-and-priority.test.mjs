import test from 'node:test';
import assert from 'node:assert/strict';
import {crawlPageLinks} from '../website-crawl-discovery.mjs';
import {classifyRequestPriority} from '../lead-priority.mjs';
const links=html=>crawlPageLinks(html,'https://example.test/items?page=2').map(x=>x.url);
test('head pagination respects URL policy, preserves filters and deduplicates anchors',()=>{
 const html='<link REL=next href="?page=3&amp;size=L"><link href="?page=1" rel="prev">'+
 '<a href="?page=3&amp;size=L&amp;utm_source=test">Next</a><link rel="canonical" href="/other">'+
 '<link rel="next" href="https://external.test/page"><link rel="next" href="/cart">'+
 '<template><link rel=prev href="/hidden"></template>';
 assert.deepEqual(links(html),['https://example.test/items?page=3&size=L','https://example.test/items?page=1']);
});
test('only explicit navigation option URLs, no script execution, forms or arbitrary values',()=>{
 const nav='<select onchange="window.location.href = this.value"><option value="/pricing">Hinnasto</option>'+
 '<option value="/checkout">Buy</option><option disabled value="/old">Old</option>'+
 '<option value="javascript:void(0)">More</option><option value="//other.test">Third party</option></select>';
 assert.deepEqual(links(nav),['https://example.test/pricing']);
 assert.deepEqual(links('<form>'+nav+'</form><select><option value="/red">red</option></select>'),[]);
});
test('large catalogs bound candidates and retain distinct pages',()=>{
 const urls=links(Array.from({length:12500},(_,i)=>'<a href="?page='+i+'">Page</a>').join(''));
 assert.equal(urls.length,12000);
 assert.equal(new Set(urls).size,12000);
});
const priority=message=>classifyRequestPriority({type:'quote',message});
test('negated urgency and numeric euro amounts are evaluated separately',()=>{
 for(const msg of ['Ei ole kiireellinen','Ei heti','Inte brådskande','Not today','Not immediately']){
  const p=priority(msg+', 250 €.');
  assert.equal(p.tier,'normal');
  assert.deepEqual(p.signals,['explicit_amount']);
 }
 assert.equal(priority('Tarvitaan heti, 250€').tier,'urgent');
 assert.deepEqual(priority('250€abc').signals,[]);
});
