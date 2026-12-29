import test from 'node:test';
import assert from 'node:assert/strict';
import {groundedBudgetProductAnswer} from '../product-budget.mjs';
import {mediaCandidates} from '../web-document-import.mjs';

const item={name:'Trail 42',productType:'Kengät',price:79,currency:'EUR',colors:['Vihreä'],sizes:['42,5'],row:{id:'a',approved:true}};
const search=(message,patch={})=>groundedBudgetProductAnswer([{...item,...patch}],message).sourceIds;
test('exact size is required and a model number cannot prove a size',()=>{
 for(const msg of ['Vihreät kengät koko 42,5 alle 100€','Green shoes size 42.5 under €100','Gröna skor storlek 42,5 under 100€']){
  assert.deepEqual(search(msg),['a']);
  assert.deepEqual(search(msg,{colors:['Musta']}),[]);
  assert.deepEqual(search(msg,{sizes:['42']}),[]);
 }
 assert.deepEqual(search('Shoes size 42 under 100€'),[]);
 assert.deepEqual(search('Shoes size 42 under 100€',{sizes:[]}),[]);
 assert.deepEqual(search('Shoes size 42 under 100€',{sizes:['42']}),['a']);
});
test('letter sizes and explicit name markers are distinct from larger variants',()=>{
 const patch={productType:'Shirt',sizes:['XL']};
 assert.deepEqual(search('shirts size L under 100€',patch),[]);
 assert.deepEqual(search('shirts size XL under 100€',patch),['a']);
 assert.deepEqual(search('shirts size S under 100€',{...patch,name:'Top size S',sizes:[]}),['a']);
});
test('pending or broken evidence and unavailable inventory cannot create budget suggestions',()=>{
 for(const availability of ['https://schema.org/OutOfStock','sold_out','Loppuunmyyty','Utsåld','Ej i lager','Discontinued']){
  assert.deepEqual(search('shoes under €100',{availability}),[]);
 }
 for(const row of [{refresh_pending:true},{link_status:404},{approved:false}])assert.deepEqual(search('shoes under €100',{row}),[]);
});
test('do not compare mixed currencies on a unitless budget',()=>{
 const data=[item,{...item,currency:'USD',row:{id:'b'}}];
 const r=groundedBudgetProductAnswer(data,'shoes under 100','en');
 assert.match(r.answer,/currency/);
 assert.deepEqual(r.selected,[]);
 assert.deepEqual(groundedBudgetProductAnswer(data,'shoes under $100','en').sourceIds,['b']);
});
const base='https://example.test';
test('document discovery excludes inert examples and recognizes lazy price images',()=>{
 const html='<script>"<a href="/old.pdf">Old</a>"</script><!--<img src="/menu.png">-->'+
 '<a HREF = /prices.pdf>Prices</a><img src="/blank.png" data-src = "/real.webp" alt="Prislista">'+
 '<img srcset="/small.jpg 1x, /large.jpg 2x" alt="Öppettider">';
 assert.deepEqual(mediaCandidates(html,base).map(x=>x.url),['/prices.pdf','/real.webp','/small.jpg'].map(x=>base+x));
});
test('media remains origin bounded and obeys file counts',()=>{
 const html='<img alt="menu" src="https://example.test:444/menu.jpg"><a href="http://example.test/test.pdf">PDF</a>'+
 '<img src="/menu.png"><img src="/menu2.png"><a href="/prices.pdf">PDF</a>';
 assert.deepEqual(mediaCandidates(html,base,{pdfLimit:0,imageLimit:1}).map(x=>x.url),[base+'/menu.png']);
});
import {parseProductKnowledgeRow} from '../website-knowledge.mjs';
test('the actual knowledge parser retains both decimal separators and symbol currency',()=>{
 const row={title:'Tuote: Trail 42',category:'Tuotteet',source_url:'https://example.test/boots',id:'boots',approved:true,
  answer:'Tuote: Trail 42. Tuoteryhmä: Kengät. Hinta: 75 €. Koot: 41.5, 42,5, 43. Värit: Vihreä.'};
 const parsed=parseProductKnowledgeRow(row);
 assert.deepEqual(parsed.sizes,['41.5','42.5','43']);
 assert.equal(parsed.currency,'EUR');
 assert.deepEqual(groundedBudgetProductAnswer([parsed],'vihreät kengät koko 42,5 alle 100€').sourceIds,['boots']);
 assert.deepEqual(groundedBudgetProductAnswer([parsed],'vihreät kengät koko 42 alle 100€').sourceIds,[]);
});
