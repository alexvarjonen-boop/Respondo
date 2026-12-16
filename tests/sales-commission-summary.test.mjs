import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import express from 'express';import {mountSales} from '../sales-crm.mjs';
test('commission summary includes zero-commission active sellers, scopes seller access, and uses uncapped totals',async()=>{
 const original=process.env.SALES_CRM_ENABLED;process.env.SALES_CRM_ENABLED='1';const calls=[];
 const pool={query:async(sql,params)=>{calls.push({sql,params});if(sql.includes('FROM respondo_crm.sessions'))return {rowCount:1,rows:[{id:'seller-a',name:'A',role:'user',email:'a@example.com'}]};if(sql.includes('WITH scoped AS'))return {rows:[{seller_id:null,name:null,confirmed:'5000',paid:'0',review:'0'},{seller_id:'seller-a',name:'A',confirmed:'5000',paid:'0',review:'0'},...(params[0]?[{seller_id:'seller-b',name:'B',confirmed:'0',paid:'0',review:'0'}]:[])]};throw Error('Unexpected SQL');}};
 const app=express();app.use(express.json());mountSales(app,{pool,stripe:null,base:'https://respondoai.fi',ownerAuth:(req,res,next)=>req.headers['x-test-owner']==='yes'?next():res.sendStatus(401),ownerOnly:(req,res,next)=>next()});
 const server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
 const url='http://127.0.0.1:'+server.address().port+'/api/sales-crm/commissions/summary';
 try{assert.equal((await fetch(url)).status,401);const owner=await fetch(url,{headers:{'x-test-owner':'yes'}});assert.equal(owner.status,200);const all=await owner.json();assert.equal(all.sellers.length,2);assert.equal(all.sellers[1].confirmed,'0');const seller=await fetch(url,{headers:{cookie:'respondo_sales_session=seller'}});assert.equal(seller.status,200);assert.equal((await seller.json()).sellers.length,1);const queries=calls.filter(x=>x.sql.includes('WITH scoped AS'));assert.deepEqual(queries.map(x=>x.params),[[true,'admin'],[false,'seller-a']]);assert.match(queries[0].sql,/s.active AND s.password_hash IS NOT NULL/);assert.match(queries[0].sql,/LEFT JOIN scoped/);assert.doesNotMatch(queries[0].sql,/LIMIT/);
 }finally{await new Promise(resolve=>server.close(resolve));if(original===undefined)delete process.env.SALES_CRM_ENABLED;else process.env.SALES_CRM_ENABLED=original;}
});
test('commission main view has only totals and seller rows, with payout recording preserved',()=>{const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');const html=read('public/sales.html').split('<section id="commissions"')[1].split('</section>')[0];assert.match(html,/id="metrics"/);assert.match(html,/id="commissionRows"/);assert.doesNotMatch(html,/<table|<h2|Kokeilujakso/);const js=read('public/sales.js');assert.match(js,/api\('\/commissions\/summary'\)/);assert.match(js,/el\('h1','Provisiot','sf-page-title'\)/);assert.match(js,/paymentRecorded:true/);assert.match(read('sales-crm.mjs'),/api.get\('\/commissions\/seller\/:id',admin/);});

test('seller commission names are collapsed by default with totals and payment actions inside',()=>{const js=readFileSync(new URL('../public/sales.js',import.meta.url),'utf8'),css=readFileSync(new URL('../public/sales-focus.css',import.meta.url),'utf8');const view=js.split('async function loadCommissions(){')[1].split('async function loadOnboarding()')[0];assert.match(view,/card=el\('details',undefined,'sf-commission-seller'\),name=el\('summary',s.name,'sf-commission-name'\)/);assert.match(view,/content.append\(values\);card.append\(name,content\)/);assert.match(view,/content.append\(detail\)/);assert.doesNotMatch(view,/card.open\s*=|card.setAttribute\('open'/);assert.match(css,/\.sf-commission-seller:not\(\[open\]\)>\.sf-commission-content\{display:none!important\}/);});

test('commission page is owner-only, while seller dashboard and owner page render normally',async()=>{
 const original=process.env.SALES_CRM_ENABLED;process.env.SALES_CRM_ENABLED='1';
 const pool={query:async(sql)=>{assert.match(sql,/FROM respondo_crm.sessions/);return {rowCount:1,rows:[{id:'seller-a',name:'A',role:'user',email:'a@example.com'}]};}};
 const app=express();mountSales(app,{pool,stripe:null,base:'https://respondoai.fi',ownerAuth:(req,res,next)=>req.headers['x-test-owner']==='yes'?next():res.sendStatus(401),ownerOnly:(req,res,next)=>next()});
 const server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
 const url='http://127.0.0.1:'+server.address().port+'/sales';
 const seller={cookie:'respondo_sales_session=seller'};
 try{
  const blocked=await fetch(url+'/commissions',{headers:seller,redirect:'manual'});
  assert.equal(blocked.status,303);assert.equal(blocked.headers.get('location'),'/sales/no-access');
  const owner=await fetch(url+'/commissions',{headers:{'x-test-owner':'yes'}});
  assert.equal(owner.status,200);assert.match(await owner.text(),/id="commissionRows"/);
  const dashboard=await fetch(url,{headers:seller});assert.equal(dashboard.status,200);assert.match(await dashboard.text(),/id="salesDashboard"/);
 }finally{await new Promise(resolve=>server.close(resolve));if(original===undefined)delete process.env.SALES_CRM_ENABLED;else process.env.SALES_CRM_ENABLED=original;}
});
