import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import {createHash} from 'node:crypto';
import {mountSales} from '../sales-crm.mjs';
test('onboarding is owner-only, single-use, and never creates an account',async()=>{
 const original=process.env.SALES_CRM_ENABLED;process.env.SALES_CRM_ENABLED='1';
 const records=new Map(), statements=[];
 const pool={async query(sql,args=[]){
  statements.push(sql);
  if(sql.includes('DELETE FROM respondo_crm.onboarding WHERE submitted_at'))return {rowCount:0,rows:[]};
  if(sql.includes('INSERT INTO respondo_crm.onboarding')){records.set(args[0],{id:args[0],token_hash:args[1],expires_at:Date.now()+1000*60});return {rowCount:1,rows:[]};}
  if(sql.includes('UPDATE respondo_crm.onboarding')){const r=[...records.values()].find(x=>x.token_hash===args[5]&&x.expires_at>Date.now());if(!r)return {rowCount:0,rows:[]};Object.assign(r,{token_hash:null,name:args[0],email:args[1],address:args[2],business_id:args[3],billing_method:args[4],submitted_at:new Date().toISOString()});return {rowCount:1,rows:[{id:r.id}]};}
  if(sql.includes('SELECT id,created_at,expires_at,submitted_at'))return {rows:[...records.values()].map(({token_hash,...r})=>r)};
  if(sql.includes('DELETE FROM respondo_crm.onboarding WHERE id='))return {rowCount:records.delete(args[0])?1:0,rows:[]};
  if(sql.includes('FROM respondo_crm.sessions'))return {rowCount:1,rows:[{id:'seller',name:'Seller',email:'seller@example.com'}]};
  throw new Error('Unexpected query');
 }};
 const app=express();app.use(express.json());
 mountSales(app,{pool,stripe:null,base:'https://respondoai.fi',ownerAuth:(req,res,next)=>req.headers['x-test-owner']==='yes'?next():res.sendStatus(401),ownerOnly:(req,res,next)=>next()});
 const server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
 const url='http://127.0.0.1:'+server.address().port;
 const call=(path,method='GET',body,headers={})=>fetch(url+'/api/sales-crm'+path,{method,headers:{origin:'https://respondoai.fi','content-type':'application/json',...headers},...(body===undefined?{}:{body:JSON.stringify(body)})});
 const owner={'x-test-owner':'yes'};
 try{
  assert.equal((await call('/onboarding/invites','POST',{})).status,401);
  assert.equal((await call('/onboarding/requests','GET',undefined,{cookie:'respondo_sales_session=seller'})).status,403);
  const x=await (await call('/onboarding/invites','POST',{},owner)).json();
  const token=x.invite.split('#invite=')[1];assert.match(token,/^[a-f0-9]{64}$/);
  assert.equal(records.get(x.id).token_hash,createHash('sha256').update(token).digest('hex'));
  const b={token,name:'Test Person',email:'test@example.com',address:'Example 1\n00100 Helsinki',businessId:'',billingMethod:'invoicing_service',privacyRead:true};
  assert.equal((await call('/onboarding/submit','POST',{...b,privacyRead:false})).status,400);
  assert.equal((await call('/onboarding/submit','POST',{...b,billingMethod:'company'})).status,400);
  assert.equal((await call('/onboarding/submit','POST',b,{origin:'https://other.invalid'})).status,403);
  assert.equal((await call('/onboarding/submit','POST',b)).status,200);
  assert.equal((await call('/onboarding/submit','POST',b)).status,410);
  assert.equal((await call('/onboarding/requests')).status,401);
  const list=await (await call('/onboarding/requests','GET',undefined,owner)).json();assert.equal(list[0].name,b.name);assert.equal(list[0].address,b.address);assert.equal(list[0].token_hash,undefined);
  assert.equal((await call('/onboarding/requests/'+x.id,'DELETE',{},owner)).status,200);
  assert.equal(records.size,0);
  assert.ok(!statements.some(s=>s.includes('INSERT INTO respondo_crm.sellers')));
 }finally{await new Promise(resolve=>server.close(resolve));if(original===undefined)delete process.env.SALES_CRM_ENABLED;else process.env.SALES_CRM_ENABLED=original;}
});
