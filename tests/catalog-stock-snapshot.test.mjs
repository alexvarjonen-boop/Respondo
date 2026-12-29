import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogStockAnswer} from '../store-availability.mjs';
import {readFileSync} from 'node:fs';

test('catalog stock replies disclose snapshot provenance in FI SV EN',()=>{
 for(const [lang,marker,inStock,outStock,preorder] of [
  ['fi',/ei ole reaaliaikainen/,/on varastossa/,/ei ole varastossa/,/ennakkotilattavissa/],
  ['sv',/inte en lagerkontroll i realtid/,/finns i lager/,/finns inte i lager/,/förbeställas/],
  ['en',/not a real-time stock check/,/is in stock/,/is out of stock/,/available for preorder/]
 ]){
  for(const [availability,expected] of [['varastossa',inStock],['ei varastossa',outStock],['ennakkotilaus',preorder]]){
   const answer=catalogStockAnswer({name:'Test product',availability},lang);
   assert.match(answer,expected);
   assert.match(answer,marker);
   assert.match(answer,/Test product/);
  }
  for(const availability of ['',undefined,'unknown','mixed','limited'])assert.equal(catalogStockAnswer({name:'Test product',availability},lang),null);
 }
});
test('both direct and contextual retail availability responses use the snapshot guard',()=>{
 const server=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
 assert.equal([...server.matchAll(/catalogStockAnswer\(best,lang\)/g)].length,2);
});
