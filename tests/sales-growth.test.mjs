import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import express from 'express';
import {readFileSync} from 'node:fs';
import {mountGrowth,validMonth,csvCell,prhCompanies,seal,unseal,safeWebsite,growthSql} from '../sales-growth.mjs';
test('report inputs, CSV protection and archive integrity',()=>{
 assert.equal(validMonth('2026-12'),true);
 for(const x of ['2026-13','2026-00','2026-2','2026-12-01',null])assert.equal(validMonth(x),false);
 assert.equal(csvCell('=2+2'),"\"'=2+2\"");
 assert.equal(csvCell('a"b'),'"a""b"');
 const k=crypto.randomBytes(32),b=Buffer.from('%PDF-1.7\nsynthetic test');
 const cipher=seal(b,k);
 assert.deepEqual(unseal(cipher,k),b);
 assert.throws(()=>unseal(cipher,crypto.randomBytes(32)));
 assert.notEqual(seal(b,k),cipher);
 assert.ok(growthSql.includes('ENABLE ROW LEVEL SECURITY'));
});
test('PRH search excludes ended entities and uses current names, safe site URLs',()=>{
 const rows=prhCompanies({companies:[
 {businessId:{value:'1234567-1'},names:[{name:'Previous',version:2,type:'1'},{name:'Example Oy',version:1,type:'1'},{name:'Example Alias',version:1,type:'3'}],website:{url:'www.example.com'},mainBusinessLine:{type:'45'},tradeRegisterStatus:'1'},
 {businessId:{value:'1234567-2'},names:[{name:'Ended Oy',version:1,type:'1'}],endDate:'2025-01-01'},
 {businessId:{value:'invalid'},names:[{name:'Broken',version:1,type:'1'}]}
 ]},x=>x.toLowerCase());
 assert.equal(rows.length,1);assert.equal(rows[0].name,'Example Oy');
 assert.deepEqual(rows[0].keys,['example oy','example alias']);
 assert.equal(rows[0].website,'https://www.example.com/');
 assert.equal(safeWebsite('javascript:alert(1)'),'');
 assert.equal(safeWebsite('https://user:pass@example.com'),'');
});
test('growth endpoints scope seller records, protect owner data and produce monthly CSV',async()=>{
 const sql=[];
 const row={name:'Example Oy',seller:'Seller',cents:5000,state:'confirmed',confirmed_at:'2026-12-01T10:00:00Z',paid_at:null};
 const pool={async query(q,args=[]){sql.push({q,args});if(q.includes('p.confirmed_at >='))return {rows:[row],rowCount:1};
 if(q.includes('INSERT INTO respondo_crm.support'))return {rows:[],rowCount:1};
 if(q.includes('FROM respondo_crm.support t'))return {rows:[],rowCount:0};
 if(q.includes('FROM respondo_crm.history h'))return {rows:[],rowCount:0};
 if(q.includes('LEFT JOIN LATERAL'))return {rows:[],rowCount:0};
 if(q.includes('FROM respondo_crm.contracts c'))return {rows:[],rowCount:0};
 if(q.includes('DELETE FROM respondo_crm.support'))return {rows:[],rowCount:0};
 throw Error('Unexpected query');
 }};
 const app=express();app.use(express.json());const router=express.Router();
 router.use((req,res,next)=>{const role=req.headers['x-role'];if(!role)return res.sendStatus(401);req.sales={id:role,admin:role==='owner'};next();});
 mountGrowth(router,{pool,admin:(req,res,next)=>req.sales.admin?next():res.sendStatus(403),nameKey:x=>x.toLowerCase()});
 app.use(router);
 const server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
 const url='http://127.0.0.1:'+server.address().port;
 const call=(path,role,method='GET',body)=>fetch(url+path,{method,headers:{...(role?{'x-role':role}:{}),'content-type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
 try{
  assert.equal((await call('/growth/overview','seller')).status,403);
  assert.equal((await call('/growth/contracts','seller')).status,403);
  assert.equal((await call('/growth/contracts/one/download','seller')).status,403);
  assert.equal((await call('/growth/contracts','seller','POST',{})).status,403);
  assert.equal((await call('/growth/contracts/one','seller','DELETE',{confirmed:true})).status,403);
  assert.equal((await call('/growth/support/one','seller','PATCH',{reply:'x',closed:true})).status,403);
  assert.equal((await call('/growth/support/one','seller','DELETE',{confirmed:true})).status,403);
  assert.equal((await call('/growth/statement?month=2026-12')).status,401);
  assert.equal((await call('/growth/statement?month=2026-99','seller')).status,400);
  const statement=await (await call('/growth/statement?month=2026-12','seller')).json();
  assert.equal(statement.totals.confirmed,5000);
  assert.deepEqual(sql.at(-1).args,[false,'seller','2026-12-01']);
  const response=await call('/growth/statement?month=2026-12&format=csv','owner');
  assert.equal(response.status,200);assert.match(await response.text(),/50,00/);
  assert.deepEqual(sql.at(-1).args,[true,'owner','2026-12-01']);
  assert.equal((await call('/growth/subscriptions','seller')).status,200);
  assert.deepEqual(sql.at(-1).args,[false,'seller']);
  assert.equal((await call('/growth/notifications','seller')).status,200);
  assert.deepEqual(sql.at(-1).args,[false,'seller']);
  assert.equal((await call('/growth/support','seller','POST',{subject:'Test',message:'Question'})).status,201);
  assert.equal(sql.at(-1).args[1],'seller');
  assert.equal((await call('/growth/support','seller')).status,200);
  assert.deepEqual(sql.at(-1).args,[false,'seller']);
  assert.equal((await call('/growth/search','seller')).status,400);
 }finally{await new Promise(resolve=>server.close(resolve));}
});
test('growth UI is wired to all seven sections and avoids HTML injection',()=>{
 const html=readFileSync(new URL('../public/sales.html',import.meta.url),'utf8');
 const js=readFileSync(new URL('../public/sales.js',import.meta.url),'utf8');
 const ui=readFileSync(new URL('../public/sales-growth.js',import.meta.url),'utf8');
 assert.match(html,/<button data-tab="growth"/);
 for(const id of ['growthOverview','growthDiscovery','growthTracking','growthStatement','growthEvents','growthSupport','growthArchive'])assert.ok(html.includes('id="'+id+'"'));
 assert.match(js,/growthUI\.load\(\)/);assert.match(js,/growthUI\.events\(\)/);
 assert.ok(!/\.innerHTML\s*=/.test(ui));
 const backup=readFileSync(new URL('../scripts/sales-backup.sh',import.meta.url),'utf8');
 assert.match(backup,/--schema=respondo_crm/);assert.match(backup,/--exclude-table-data=respondo_crm.sessions/);assert.match(backup,/listen_addresses=''/);assert.match(backup,/pg_restore --exit-on-error/);
});
