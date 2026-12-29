import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {once} from 'node:events';
import express from 'express';
import pg from 'pg';
import {growthSchema,mountOwnerGrowth} from '../owner-growth.mjs';
import {home,modules} from '../owner-growth-view.mjs';
import {auditWebsite,auditText} from '../growth-audit.mjs';
import {returnRequest} from '../shop-support.mjs';

test('launcher exposes eight named destinations and only the specified cards',()=>{
 const html=home();assert.equal((html.match(/class="card"/g)||[]).length,8);
 assert.deepEqual(modules.map(m=>m[1]),['Find prospects','Website audit','Demo studio','Outreach','Content studio','Partners','Analytics','Conversion']);
 for(const [slug,title,caption] of modules){assert.ok(html.includes('href="/owner/growth/'+slug+'"'));assert.ok(html.includes(title));assert.ok(html.includes(caption));}
});
test('source coverage reports partial scans and redacts link queries',()=>{
 const r=auditWebsite({finalUrl:'https://example.test/guide',pageDocuments:[{unreadForm:true}],remainingQueuedPages:3,crawlFailures:1},[{title:'Sähköposti',sourceUrl:'https://example.test/contact?campaign=private'}]);
 assert.equal(r.partial,true);assert.match(auditText(r),/3 still queued/);assert.match(auditText(r),/Not found in the scanned pages/);assert.ok(!auditText(r).includes('campaign'));
 for(const msg of ['Haluan myös palauttaa tuotteen','I also want to return the item','Jag vill också returnera varan'])assert.equal(returnRequest(msg),true,msg);
});
const dbUrl=process.env.SALES_RLS_TEST_DATABASE_URL;
test('owner can persist and reload an audit, publish it explicitly, then revoke access', {skip:!dbUrl}, async t=>{
 const u=new URL(dbUrl);assert.ok(['localhost','127.0.0.1','[::1]'].includes(u.hostname)&&u.pathname.endsWith('_test'));
 const db=new pg.Pool({connectionString:dbUrl}),suffix=randomUUID().replaceAll('-',''),schema='growth_test_'+suffix;
 const sql=s=>s.replaceAll('public.owner_growth_documents',schema+'.owner_growth_documents').replace('REFERENCES users(id)','REFERENCES '+schema+'.users(id)');
 const pool={connect:async()=>{const c=await db.connect();return {query:(s,v)=>c.query(sql(s),v),release:()=>c.release()};}};
 await db.query('CREATE SCHEMA '+schema);t.after(async()=>{await db.query('DROP SCHEMA '+schema+' CASCADE');await db.end();});
 await db.query('CREATE TABLE '+schema+'.users(id uuid PRIMARY KEY)');
 const user=randomUUID();await db.query('INSERT INTO '+schema+'.users VALUES($1)',[user]);await db.query(sql(growthSchema));
 const app=express();app.use(express.urlencoded({extended:false}));
 mountOwnerGrowth(app,{pool,auth:(req,res,next)=>req.headers.authorization?(req.user={sub:user},next()):res.sendStatus(401),
 ownerOnly:(req,res,next)=>req.headers.authorization==='owner'?next():res.sendStatus(403),headers:(req,res,next)=>next(),
 fetchBundle:async()=>({finalUrl:'https://shop.example/',pageDocuments:[{}]}),candidates:()=>[]});
 const server=app.listen(0,'127.0.0.1');await once(server,'listening');t.after(()=>new Promise(r=>server.close(r)));
 const base='http://127.0.0.1:'+server.address().port;
 const get=(path,authorization)=>fetch(base+path,{headers:authorization?{authorization}:{}});
 const post=(path,body,origin=base)=>fetch(base+path,{method:'POST',redirect:'manual',headers:{authorization:'owner',origin},body:new URLSearchParams(body)});
 assert.equal((await get('/owner/growth')).status,401);assert.equal((await get('/owner/growth','seller')).status,403);
 assert.equal((await post('/owner/growth/audit',{website:'https://shop.example/'},'https://other.example')).status,403);
 const result=await post('/owner/growth/audit',{website:'https://shop.example/'});assert.equal(result.status,303);
 const path=result.headers.get('location');assert.match(await (await get(path,'owner')).text(),/Create shared link/);
 await post(path+'/share',{mode:'publish'});const html=await (await get(path,'owner')).text();
 const shared=html.match(/href="(\/growth-audit\/[a-f0-9-]+)"/)[1];assert.equal((await get(shared)).status,200);
 await post(path+'/share',{mode:'revoke'});assert.equal((await get(shared)).status,404);

 const searchId=randomUUID();
 const savedList={leads:[{business_id:'1234567-8',company:'=Sample',website:'https://shop.example/',niche:'Retail'}]};
 await db.query('INSERT INTO '+schema+".owner_growth_documents(id,owner_id,kind,title,body) VALUES($1,$2,'search','Search',$3)",[searchId,user,JSON.stringify(savedList)]);
 const list='/owner/growth/document/'+searchId;
 assert.match(await (await get(list,'owner')).text(),/Audit website/);
 assert.equal((await get(list+'/prospects.csv','seller')).status,403);
 assert.match(await (await get(list+'/prospects.csv','owner')).text(),/"'=Sample"/);
 const urls='https://one.example/\nhttps://two.example/\nhttps://one.example/';
 for(let i=0;i<2;i++)assert.equal((await post('/owner/growth/demos',{websites:urls})).status,303);
 const items=(await db.query('SELECT id FROM '+schema+".owner_growth_documents WHERE kind='demo'")).rows;
 assert.equal(items.length,2);
 assert.match(await (await get('/owner/growth/document/'+items[0].id,'owner')).text(),/sales_preview=1/);
 const demoAction='/owner/growth/demos/'+items[0].id;
 assert.equal((await post(demoAction+'/rename',{title:'Roof inspection'})).status,303);
 assert.match(await (await get('/owner/growth/document/'+items[0].id,'owner')).text(),/Roof inspection/);
 assert.equal((await post(demoAction+'/remove',{})).status,303);
 assert.equal((await get('/owner/growth/document/'+items[0].id,'owner')).status,404);
 assert.equal((await post('/owner/growth/demos/'+searchId+'/remove',{})).status,404);
 const content=await post('/owner/growth/content',{channel:'LinkedIn',title:'Initial',body:'Draft only',planned_date:'2099-01-03'});
 const draft=content.headers.get('location');
 assert.match(await (await get('/owner/growth/content','owner')).text(),/2099-01-03/);
 assert.equal((await post(draft+'/edit',{title:'Bad date',body:'Draft only',planned_date:'2027-02-31'})).status,422);
 assert.equal((await post(draft+'/edit',{title:'Updated',body:'Saved revision'})).status,303);
 assert.equal(await (await get(draft+'/export','owner')).text(),'Updated\n\nSaved revision');
 assert.equal((await post(draft+'/share',{mode:'publish'})).status,404);

});

import {activePaidCustomers} from '../growth-paid-goals.mjs';
import {industryPaths,industryPage} from '../industry-guides.mjs';
test('paying-customer goals deduplicate active customers and exclude zero-value and unmatched subscriptions',async()=>{
 const sub=(id,amount)=>({id,customer:'a',status:'active',livemode:true,latest_invoice:{status:'paid',amount_paid:amount}});
 const batches=[{data:[sub('s1',10)],has_more:true},{data:[sub('s2',15),sub('s3',0),{...sub('s4',10),customer:'b'}],has_more:false}];
 const count=await activePaidCustomers({subscriptions:{list:async()=>batches.shift()}},async()=>new Map([['a',{paidSubscriptions:new Map([['a:s1',1],['a:s2',1]])}]]));
 assert.equal(count,1);
});
test('industry guides have distinct titles, canonical URLs, real demo links and structured data',()=>{
 const titles=new Set();
 for(const path of industryPaths){const html=industryPage(path,'https://respondoai.fi');assert.ok(html.includes('href="https://respondoai.fi'+path+'"'));assert.ok(html.includes('href="/?demo=1"'));
  const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);titles.add(schema.name);}
 assert.equal(titles.size,13);assert.equal(industryPage('/industries/unknown','https://example.test'),null);
});
