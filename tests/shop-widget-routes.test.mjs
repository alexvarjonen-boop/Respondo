import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import pg from 'pg';
import jwt from 'jsonwebtoken';
import {nativeOrderEmailDigest} from '../respondo-free-commerce.mjs';

test('widget endpoints check order identity and acknowledge a repeated return once',async t=>{
 const tenant={id:'ab54aca1-1913-4996-a295-7c49931667d8',slug:'test-shop',website:'https://shop.example.com',subscription_plan:'monthly',action_webhook_secret:'fixture-webhook',channels_api_key:'fixture-channel'};
 process.env.DATABASE_URL||='postgresql://localhost/unused_fixture';
 process.env.JWT_SECRET='fixture-only-widget-signing-key-with-adequate-length';
 process.env.RESPONDO_ORDER_HMAC_KEY='fixture-only-order-snapshot-key-with-adequate-length';
 const digest=nativeOrderEmailDigest(tenant.id,'buyer@example.com',process.env.RESPONDO_ORDER_HMAC_KEY);
 let attempts=0,writes=0;
 t.mock.method(pg.Pool.prototype,'query',async(sql,args)=>{
  if(sql.includes('SELECT t.*')&&sql.includes('t.slug=$1'))return {rows:[tenant],rowCount:1};
  if(sql.includes('FROM respondo_native_order_snapshots')){
   const ok=args[0]===tenant.id&&args[1]==='ABC123'&&args[2]===digest;
   return {rows:ok?[{status:'shipped',updated_at:'2026-12-10',source:'manual'}]:[],rowCount:ok?1:0};
  }
  if(sql.includes('INSERT INTO action_requests')){
   attempts++;assert.equal(args[3],'return_request');assert.equal(JSON.parse(args[4]).fields.item,'Boots');
   assert.match(sql,/ON CONFLICT DO NOTHING/);if(writes)return {rowCount:0,rows:[]};
   writes++;return {rowCount:1,rows:[{id:args[0]}]};
  }
  if(writes)return {rows:[],rowCount:0};
  throw Error('Unexpected fixture query: '+sql.slice(0,100));
 });
 const {app}=await import('../server.mjs');
 const server=app.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(r=>server.close(r)));
 const token=jwt.sign({kind:'widget',slug:tenant.slug,host:'shop.example.com'},process.env.JWT_SECRET);
 const send=(path,body)=>fetch('http://127.0.0.1:'+server.address().port+'/api/public/test-shop/'+path,{method:'POST',headers:{origin:tenant.website,'content-type':'application/json'},body:JSON.stringify({widgetToken:token,visitorRef:'visitor-for-test',lang:'fi',...body})});
 let response=await send('order-status',{reference:'ABC123',email:'wrong@example.com'});assert.equal(response.status,404);
 response=await send('action-request',{type:'order_status',fields:{orderNumber:'ABC123',email:'buyer@example.com'}});const track=await response.json();assert.equal(response.status,200,JSON.stringify(track));assert.match(track.customerMessage,/shipped/);
 const request={type:'return_request',requestKey:'ab54aca1-1913-4996-a295-7c49931667d9',fields:{orderNumber:'ABC123',email:'buyer@example.com',item:'Boots'}};response=await send('action-request',request);const receipt=await response.json();assert.equal(response.status,200,JSON.stringify(receipt));assert.equal(receipt.ok,true);assert.equal(attempts,1);
 const duplicate=await send('action-request',request);assert.equal(duplicate.status,200);assert.equal(writes,1);assert.equal(attempts,2);
});
