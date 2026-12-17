import test from 'node:test';
import assert from 'node:assert/strict';
import {businessKey,commissionCents,salesStripeEvent} from '../sales-crm.mjs';
test('Finnish business ID checksum and duplicate key',()=>{
 assert.equal(businessKey(' 1234567-1 '),'1234567-1');
 assert.equal(businessKey('1234567-0'),'');
 assert.equal(businessKey(''), '');
});
test('fixed commissions only for month and year',()=>{
 assert.equal(commissionCents('month'),5000);assert.equal(commissionCents('year'),10000);assert.equal(commissionCents('week'),0);
});
test('trial, failed, unpaid and test invoices never generate commission',async()=>{
 const original=process.env.SALES_CRM_ENABLED;process.env.SALES_CRM_ENABLED='1';
 try{
  const blocked={query(){throw new Error('unexpected DB query')},connect(){throw new Error('unexpected DB connection')}};
  const stripe={subscriptions:{retrieve(){throw new Error('unexpected Stripe query')}}};
  for(const [type,livemode,object] of [
   ['invoice.paid',true,{status:'paid',amount_paid:0,currency:'eur'}],
   ['invoice.payment_failed',true,{status:'open',amount_paid:0,currency:'eur'}],
   ['invoice.paid',false,{status:'paid',amount_paid:30000,currency:'eur'}],
   ['invoice.paid',true,{status:'paid',amount_paid:30000,currency:'eur',paid_out_of_band:true}]
  ])await salesStripeEvent(blocked,stripe,{type,livemode,data:{object}});
 }finally{if(original===undefined)delete process.env.SALES_CRM_ENABLED;else process.env.SALES_CRM_ENABLED=original;}
});
test('verified invoice yields correct one-time commission, refunds rejected',async()=>{
 const original=process.env.SALES_CRM_ENABLED;process.env.SALES_CRM_ENABLED='1';
 try{
  for(const [interval,expected,refunded] of [['month',5000,0],['year',10000,0],['year',0,1]]){
   const invoice={id:'in_1',subscription:'sub_1',status:'paid',amount_paid:30000,currency:'eur',created:1};
   let cents=0;
   const client={async query(sql,args){if(sql.includes('SELECT id,seller_id'))return {rowCount:1,rows:[{id:'company',seller_id:'seller'}]};if(sql.includes('INSERT INTO respondo_crm.commissions')){cents=args[5];return {rowCount:1,rows:[{company_id:'company'}]};}return {rowCount:1,rows:[]};},release(){}};
   const pool={async connect(){return client;}};
   const stripe={subscriptions:{async retrieve(){return {livemode:true,status:'active',metadata:{sales_company_id:'company',sales_seller_id:'seller',plan:interval==='year'?'respondo_yearly':'respondo_monthly'},items:{data:[{price:{id:'price_1',recurring:{interval,interval_count:1}}}]}};}},invoices:{async list(){return {data:[invoice],has_more:false};},async listLineItems(){return {has_more:false,data:[{price:{id:'price_1'},type:'subscription',amount:30000}]};}},invoicePayments:{async list(){return {has_more:false,data:[{status:'paid',amount_paid:30000,payment:{type:'payment_intent',payment_intent:'pi_1'}}]};}},paymentIntents:{async retrieve(){return {status:'succeeded',amount_received:30000,latest_charge:{id:'ch_1',paid:true,captured:true,disputed:false,amount_refunded:refunded,livemode:true}};}}};
   await salesStripeEvent(pool,stripe,{type:'invoice.paid',livemode:true,data:{object:invoice}});
   assert.equal(cents,expected);
  }
 }finally{if(original===undefined)delete process.env.SALES_CRM_ENABLED;else process.env.SALES_CRM_ENABLED=original;}
});
