import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {assistedSetupCheckoutTrial} from '../assisted-setup-billing.mjs';

const server=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
const range=(from,to)=>server.slice(server.indexOf(from),server.indexOf(to,server.indexOf(from)));
const source=[
 range('const RESPONDO_STRIPE_PRODUCT_ID','// New checkouts'),
 range('async function stripeCheckoutLineItem','// The server-configured OWNER_FREE_CODE'),
 range('function planFromStripePriceId','async function activeTenantPlan'),
 range('const XMAS_CAMPAIGN_CODE','const FREE_REFERRAL_CODE'),
 '({stripeCheckoutLineItem,xmasCheckoutLineItem,xmasCheckoutDiscounts,planFromStripePriceId})'
].join('\n');
const product='prod_Vixqv8qI258b8k';
const current=[
 ['respondo_monthly','price_1UnZW2V05brJ7mTPPIF5w8jH','month',9900,'price_1UhVvHV05brJ7mTPfJOWc624',7920],
 ['respondo_yearly','price_1UnZW2V05brJ7mTPR6UjdJYv','year',94800,'price_1UibU9V05brJ7mTPJ8XNt6Me',75840],
];
const plain=x=>JSON.parse(JSON.stringify(x));
function fixture({env={},override={}}={}) {
 const stripe={
  prices:{retrieve:async id=>{
   const row=current.find(r=>r[1]===id); if(!row) throw Error('unrecognized catalog price');
   return {active:true,currency:'eur',type:'recurring',unit_amount:row[3],recurring:{interval:row[2],interval_count:1},product,tax_behavior:'inclusive',livemode:true,...override};
  }},
  products:{retrieve:async id=>{assert.equal(id,product);return {active:true,name:'Respondo AI'};}},
 };
 return runInNewContext(source,{stripe,process:{env},normalizeCheckoutPlan:x=>x});
}

test('standard and legacy campaign URLs select the same new catalog Prices, with 7 days and prior Price compatibility',async()=>{
 const api=fixture({env:{STRIPE_RESPONDO_MONTHLY_PRICE_ID:current[0][4],STRIPE_RESPONDO_YEARLY_PRICE_ID:current[1][4]}});
 for(const [plan,id,_interval,amount,old,discounted] of current){
   assert.deepEqual(plain(await api.stripeCheckoutLineItem(plan)),{price:id,quantity:1});
   assert.deepEqual(plain(await api.xmasCheckoutLineItem(plan)),{price:id,quantity:1});
   assert.equal(api.planFromStripePriceId(id),plan);
   assert.equal(api.planFromStripePriceId(old),plan);
   assert.equal(Math.round(amount*0.8),discounted);
 }
 assert.equal(assistedSetupCheckoutTrial(false).trial_period_days,7);
 assert.deepEqual(plain(api.xmasCheckoutDiscounts(true)),{discounts:[{promotion_code:'promo_1UiZoCV05brJ7mTP3Sq8vwHU'}]});
 assert.deepEqual(plain(api.xmasCheckoutDiscounts(false)),{});
});

test('both checkout paths fail closed for bad amount, interval, tax, inactive price or wrong product',async()=>{
 for(const override of [{unit_amount:25000},{recurring:{interval:'year',interval_count:1}},{tax_behavior:'exclusive'},{active:false},{product:'prod_other'}]){
   const api=fixture({override});
   await assert.rejects(api.stripeCheckoutLineItem('respondo_monthly'),{publicStatus:503});
   await assert.rejects(api.xmasCheckoutLineItem('respondo_monthly'),{publicStatus:503});
 }
});
