import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import bcrypt from 'bcryptjs';
import {mountSales} from '../sales-crm.mjs';
test('sales settings require a seller session, preserve termination timestamp and revoke sessions after password change',async()=>{
 const original=process.env.SALES_CRM_ENABLED;process.env.SALES_CRM_ENABLED='1';
 let hash=await bcrypt.hash('original-password',4),termination=null,revoked=false;
 const query=async(sql,args=[])=>{
  if(['BEGIN','COMMIT','ROLLBACK'].includes(sql))return {rows:[],rowCount:0};
  if(sql.includes('FROM respondo_crm.sessions x'))return revoked?{rows:[],rowCount:0}:{rowCount:1,rows:[{id:'seller',role:'user',name:'Seller',email:'seller@example.com',termination_requested_at:termination}]};
  if(sql.includes('SELECT password_hash FROM respondo_crm.sellers')){assert.equal(args[0],'seller');return {rowCount:1,rows:[{password_hash:hash}]};}
  if(sql.includes('SET password_hash=$1 WHERE id=$2')){assert.equal(args[1],'seller');hash=args[0];return {rowCount:1,rows:[]};}
  if(sql.includes('DELETE FROM respondo_crm.sessions WHERE seller_id=$1')){assert.equal(args[0],'seller');revoked=true;return {rowCount:1,rows:[]};}
  if(sql.includes('DELETE FROM respondo_crm.seller_password_resets WHERE seller_id=$1')){assert.equal(args[0],'seller');return {rowCount:1,rows:[]};}
  if(sql.includes('SET termination_requested_at=coalesce')){assert.equal(args[0],'seller');termination??='2026-12-03T19:00:00Z';return {rowCount:1,rows:[{termination_requested_at:termination}]};}
  throw new Error('Unexpected query');
 };
 const pool={query,connect:async()=>({query,release(){}})};
 const app=express();app.use(express.json());
 mountSales(app,{pool,stripe:null,base:'https://respondoai.fi',ownerAuth:(req,res,next)=>req.headers['x-test-owner']==='yes'?next():res.sendStatus(401),ownerOnly:(req,res,next)=>next()});
 const server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
 const url='http://127.0.0.1:'+server.address().port+'/api/sales-crm';
 const post=(path,body,headers={})=>fetch(url+path,{method:'POST',headers:{origin:'https://respondoai.fi','content-type':'application/json',...headers},body:JSON.stringify(body)});
 const owner={'x-test-owner':'yes'},seller={cookie:'respondo_sales_session=seller'};
 try{
  assert.equal((await post('/me/termination',{confirmed:true})).status,401);
  assert.equal((await post('/me/termination',{confirmed:true},owner)).status,403);
  assert.equal((await post('/me/password',{currentPassword:'original-password',newPassword:'replacement-password'},owner)).status,403);
  assert.equal((await post('/me/termination',{},seller)).status,400);
  const a=await (await post('/me/termination',{confirmed:true,id:'another-seller'},seller)).json();
  const b=await (await post('/me/termination',{confirmed:true},seller)).json();
  assert.equal(a.termination_requested_at,b.termination_requested_at);
  assert.equal((await post('/me/password',{currentPassword:'wrong-password',newPassword:'replacement-password'},seller)).status,403);
  assert.equal(revoked,false);
  assert.equal((await post('/me/password',{currentPassword:'original-password',newPassword:'short'},seller)).status,400);
  assert.equal((await post('/me/password',{currentPassword:'original-password',newPassword:'replacement-password'},seller)).status,200);
  assert.ok(await bcrypt.compare('replacement-password',hash));
  assert.equal(revoked,true);
  assert.equal((await fetch(url+'/me',{headers:seller})).status,401);
 }finally{await new Promise(resolve=>server.close(resolve));if(original===undefined)delete process.env.SALES_CRM_ENABLED;else process.env.SALES_CRM_ENABLED=original;}
});
