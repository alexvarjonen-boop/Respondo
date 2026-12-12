import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import {readFileSync} from 'node:fs';
import {mountSales} from '../sales-crm.mjs';
test('owner can correct and delete unlinked companies; sellers and protected records cannot',async()=>{
 const original=process.env.SALES_CRM_ENABLED;process.env.SALES_CRM_ENABLED='1';
 const records=new Map([
 ['free',{id:'free',name:'Test company',status:'no_sale',business_id:null,seller_id:'seller'}],
 ['paid',{id:'paid',status:'sale',commissioned:true}],
 ['trial',{id:'trial',status:'trial',attributed:true}],
 ['blocked',{id:'blocked',status:'do_not_call'}],
 ['pending',{id:'pending',status:'callback',business_id:'1234567-1'}],
 ['linked',{id:'linked',status:'callback',attributed:true}],
 ]);
 const statements=[];
 const query=async(sql,args=[])=>{
  statements.push(sql);
  if(['BEGIN','COMMIT','ROLLBACK'].includes(sql)||sql.includes('pg_advisory_xact_lock'))return {rows:[],rowCount:0};
  if(sql.includes('FROM respondo_crm.sessions'))return {rowCount:1,rows:[{id:'seller',name:'Seller',email:'seller@example.com'}]};
  if(sql.includes('FOR UPDATE OF c')){const r=records.get(args[0]);return {rowCount:r?1:0,rows:r?[r]:[]};}
  if(sql.includes('WHERE company_name_key=$1 AND id<>$2'))return {rowCount:0,rows:[]};
  if(sql.includes('SELECT id FROM respondo_crm.sellers WHERE id=$1 FOR KEY SHARE'))return {rowCount:1,rows:[{id:'seller'}]};
  if(sql.includes('UPDATE respondo_crm.companies SET name=')){const r=records.get(args[6]);r.name=args[0];r.seller_id=args[2];r.call_outcome=args[3];return {rowCount:1,rows:[]};}
  if(sql.includes('UPDATE respondo_crm.companies SET registry_archived_at=')){const r=records.get(args[0]);if(!r||r.status!=='do_not_call')return {rowCount:0,rows:[]};r.registry_archived_at=args[1]?'2026-12-04':null;return {rowCount:1,rows:[{id:r.id}]};}
  if(sql.includes('DELETE FROM respondo_crm.history')||sql.includes('INSERT INTO respondo_crm.history'))return {rowCount:1,rows:[]};
  if(sql.includes('DELETE FROM respondo_crm.companies'))return {rowCount:records.delete(args[0])?1:0,rows:[]};
  throw new Error('Unexpected query');
 };
 const pool={query,connect:async()=>({query,release(){}})};
 const app=express();app.use(express.json());
 mountSales(app,{pool,stripe:null,base:'https://respondoai.fi',ownerAuth:(req,res,next)=>req.headers['x-test-owner']==='yes'?next():res.sendStatus(401),ownerOnly:(req,res,next)=>next()});
 const server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
 const url='http://127.0.0.1:'+server.address().port;
 const call=(path,method,body,headers={})=>fetch(url+'/api/sales-crm'+path,{method,headers:{origin:'https://respondoai.fi','content-type':'application/json',...headers},body:JSON.stringify(body)});
 const owner={'x-test-owner':'yes'},seller={cookie:'respondo_sales_session=seller'};
 const edit={name:'Corrected',sellerId:'seller',date:'2026-12-03',outcome:'lost'};
 try{
  assert.equal((await call('/companies/free','DELETE',{confirmed:true})).status,401);
  assert.equal((await call('/companies/free','DELETE',{confirmed:true},seller)).status,403);
  assert.equal((await call('/owner/companies/free','PATCH',edit,seller)).status,403);
  assert.equal((await call('/owner/sellers/seller','PATCH',{name:'X',email:'x@example.com'},seller)).status,403);
  assert.equal((await call('/sellers/seller','DELETE',{confirmed:true},seller)).status,403);
  assert.equal((await call('/companies/free','DELETE',{},owner)).status,400);
  assert.equal((await call('/owner/companies/free','PATCH',{...edit,date:'2026-02-31'},owner)).status,400);
  for(const id of ['paid','trial','blocked','pending','linked']){
   assert.equal((await call('/companies/'+id,'DELETE',{confirmed:true},owner)).status,409);
   assert.equal((await call('/owner/companies/'+id,'PATCH',edit,owner)).status,409);
  }
  assert.equal((await call('/owner/companies/blocked/archive','POST',{archived:true,confirmed:true},seller)).status,403);
  assert.equal((await call('/owner/companies/blocked/archive','POST',{archived:true},owner)).status,400);
  assert.equal((await call('/owner/companies/free/archive','POST',{archived:true,confirmed:true},owner)).status,409);
  assert.equal((await call('/owner/companies/blocked/archive','POST',{archived:true,confirmed:true},owner)).status,200);
  assert.ok(records.get('blocked').registry_archived_at);
  assert.equal(records.get('blocked').status,'do_not_call');
  assert.equal((await call('/companies/blocked','DELETE',{confirmed:true},owner)).status,409);
  assert.equal((await call('/owner/companies/blocked/archive','POST',{archived:false,confirmed:true},owner)).status,200);
  assert.equal(records.get('blocked').registry_archived_at,null);
  assert.equal(records.get('blocked').status,'do_not_call');
  assert.equal((await call('/owner/companies/free','PATCH',edit,owner)).status,200);
  assert.equal(records.get('free').name,'Corrected');
  assert.equal((await call('/companies/free','DELETE',{confirmed:true},owner)).status,200);
  assert.equal(records.has('free'),false);
  assert.equal(records.size,5);
  assert.ok(statements.some(s=>s.includes('DELETE FROM respondo_crm.history')));
  assert.ok(!statements.some(s=>s.includes('DELETE FROM respondo_crm.commissions')||s.includes('DELETE FROM respondo_crm.attributions')));
 }finally{await new Promise(resolve=>server.close(resolve));if(original===undefined)delete process.env.SALES_CRM_ENABLED;else process.env.SALES_CRM_ENABLED=original;}
});
test('owner administration dialogs are wired and hidden from seller actions',()=>{
 const html=readFileSync(new URL('../public/sales.html',import.meta.url),'utf8');
 const js=readFileSync(new URL('../public/sales.js',import.meta.url),'utf8');
 assert.match(html,/id="ownerEditDialog"/);assert.match(html,/id="sellerEditDialog"/);
 assert.match(js,/if\(me\.admin&&c\.owner_editable\)/);
 assert.ok(js.includes("'DELETE',{confirmed:true}"));
 assert.ok(js.includes('Poista listalta'));
 assert.match(js,/if\(me\.admin&&c\.status==='do_not_call'\)/);
 const source=readFileSync(new URL('../sales-crm.mjs',import.meta.url),'utf8');
 assert.ok(source.includes("$1<>'' OR NOT $3 OR c.registry_archived_at IS NULL"));
});
