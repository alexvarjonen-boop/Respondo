import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {SALES_GROUPS,SALES_ROUTES,salesHref,salesRoute} from '../public/sales-routes.js';
test('all 15 routes and exact navigation order',()=>{
 assert.deepEqual(SALES_GROUPS.map(g=>g.label),['Daily','Voice','Sell','Customer setup']);
 assert.deepEqual(SALES_ROUTES.map(r=>r.label),['Dashboard','Find leads','Pipeline','Call queue','Assistant','Brand & voice','Create','Outreach library','Sales','Offer hub','Objections','Testimonials','Customer setup','Assistant QA','Performance']);
 assert.equal(new Set(SALES_ROUTES.map(r=>r.path)).size,15);
});
test('route round trip stays inside Sales and never captures onboarding or referrals',()=>{
 for(const r of SALES_ROUTES){assert.equal(salesRoute(salesHref(r.path)),r);assert.equal(salesRoute(salesHref(r.path)+'/'),r);}
 assert.equal(salesRoute('/'),null);
 assert.equal(salesRoute('/sales/onboarding'),null);
 assert.equal(salesRoute('/sales/ref/token'),null);
 assert.throws(()=>salesHref('/unknown'));
});
test('legacy functionality remains connected to its original views',()=>{
 assert.deepEqual(SALES_ROUTES.filter(r=>r.view).map(r=>r.view),['overview','discovery','companies','growth']);
});
test('route registry, auth gate, and shell are connected',async()=>{
 const [html,js,server,css]=await Promise.all(['../public/sales.html','../public/sales.js','../sales-crm.mjs','../public/sales-design-system.css'].map(p=>readFile(new URL(p,import.meta.url),'utf8')));
 assert.match(html,/id="app" hidden><div id="salesShell"/);
 assert.match(js,/await api\('\/me'\)/);
 assert.match(js,/document\.body\.classList\.add\('sales-authenticated'\)/);
 assert.match(js,/window\.addEventListener\('popstate'/);
 assert.match(server,/router\.get\(SALES_ROUTES\.map\(route=>route\.path\),guard,/);
 assert.match(css,/width:256px/);
 assert.match(css,/max-width:899px/);
});
