import test from 'node:test';
import assert from 'node:assert/strict';
import {liveInventoryTarget,readLiveInventory,normalizeShopifyStock,normalizeWooStock} from '../live-inventory.mjs';
const product={name:'Alpine Jacket',url:'https://shop.example/products/alpine-jacket'};
const row={id:'a',approved:true,product};
const options={provider:'shopify',rows:[row],message:'Is Alpine Jacket in stock?',parseProduct:r=>r.product};
const target=liveInventoryTarget(options);
test('only approved unambiguous product targets can trigger live inventory',()=>{
 assert.equal(target.slug,'alpine-jacket');
 for(const opt of [{rows:[{...row,approved:false}]},{message:'Is Alpine Jacket in stock in a physical store?'},{message:'Is Alpine Jacket in stock in size M?'},{message:'What is the price?'},{message:'Is https://other.example/products/alpine-jacket in stock?'},{rows:[row,{id:'b',approved:true,product:{...product,url:'https://shop.example/products/other'}}]}])assert.equal(liveInventoryTarget({...options,...opt}),null);
});
const p={title:product.name,handle:target.slug,status:'ACTIVE',onlineStoreUrl:product.url,variants:{nodes:[{availableForSale:true,inventoryQuantity:3}],pageInfo:{hasNextPage:false}}};
test('Shopify distinguishes available, unavailable, mixed and unverified quantity',()=>{
 assert.equal(normalizeShopifyStock({product:p},target),'in');
 for(const [nodes,state] of [[[{availableForSale:false,inventoryQuantity:0}],'unavailable'],[[{availableForSale:true,inventoryQuantity:0}],'orderable'],[[{availableForSale:true,inventoryQuantity:4},{availableForSale:false,inventoryQuantity:0}],'mixed']]){
 assert.equal(normalizeShopifyStock({product:{...p,variants:{nodes,pageInfo:{hasNextPage:false}}}},target),state);
 }
 assert.equal(normalizeShopifyStock({product:{...p,status:'DRAFT'}},target),null);
 assert.equal(normalizeShopifyStock({product:{...p,variants:{...p.variants,pageInfo:{hasNextPage:true}}}},target),null);
});
test('WooCommerce stock requires exact published simple product and matching permalink',()=>{
 const woo={name:product.name,slug:target.slug,permalink:product.url,status:'publish',type:'simple',purchasable:true,stock_status:'instock'};
 assert.equal(normalizeWooStock([woo],target),'in');
 assert.equal(normalizeWooStock([{...woo,stock_status:'onbackorder'}],target),'orderable');
 assert.equal(normalizeWooStock([{...woo,type:'variable'}],target),null);
 assert.equal(normalizeWooStock([{...woo,permalink:'https://foreign.example/products/alpine-jacket'}],target),null);
});
test('live provider lookup uses fixed query and falls back safely on failure',async()=>{
 const tenant={ecommerce_provider:'shopify'};
 const result=await readLiveInventory({target,tenant,lang:'sv',shopify:async(t,q,v)=>{assert.equal(t,tenant);assert.deepEqual(v,{identifier:{handle:'alpine-jacket'}});return {product:p};}});
 assert.match(result.answer,/finns i lager/);
 assert.equal(result.liveInventory.state,'in');
 assert.deepEqual(result.sourceIds,['a']);
 assert.equal(await readLiveInventory({target,tenant,shopify:async()=>{throw Error('offline')}}),null);
});
