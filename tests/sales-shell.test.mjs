import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {SALES_GROUPS,SALES_ROUTES,salesHref,salesRoute,canAccessSalesRoute} from '../public/sales-routes.js';
test('all 21 routes and exact navigation order',()=>{
 assert.deepEqual(SALES_GROUPS.map(g=>g.label),['Daily','Voice','Sell','Myyntitiimi','Customer setup']);
 assert.deepEqual(SALES_ROUTES.map(r=>r.label),['Dashboard','Find leads','Pipeline','Call queue','Assistant','Brand & voice','Create','Outreach library','Sales','Offer hub','Objections','Testimonials','Myyjät','Myyntimateriaalit','Perehdytys','Provisiot','Myynnin työkalut','Omat asetukset','Customer setup','Assistant QA','Performance']);
 assert.equal(new Set(SALES_ROUTES.map(r=>r.path)).size,21);
});
test('route round trip stays inside Sales and never captures onboarding or referrals',()=>{
 for(const r of SALES_ROUTES){assert.equal(salesRoute(salesHref(r.path)),r);assert.equal(salesRoute(salesHref(r.path)+'/'),r);}
 assert.equal(salesRoute('/'),null);
 assert.equal(salesRoute('/sales/onboarding'),null);
 assert.equal(salesRoute('/sales/ref/token'),null);
 assert.throws(()=>salesHref('/unknown'));
});
test('legacy functionality remains connected to its original views',()=>{
 assert.deepEqual(SALES_ROUTES.filter(r=>r.view).map(r=>r.view),['overview','discovery','companies','growth','sellers','materials','training','commissions','growth','settings']);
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

test('restored seller views are reachable with correct access roles',()=>{
 const owner={admin:true},seller={admin:false};
 for(const path of ['/materials','/training','/tools']){
   const route=salesRoute('/sales'+path);
   assert.ok(canAccessSalesRoute(route,owner));
   assert.ok(canAccessSalesRoute(route,seller));
   assert.equal(canAccessSalesRoute(route,null),false);
 }
 const commissions=salesRoute('/sales/commissions');
 assert.ok(canAccessSalesRoute(commissions,owner));
 assert.equal(canAccessSalesRoute(commissions,seller),false);
 assert.equal(canAccessSalesRoute(commissions,null),false);
 assert.ok(canAccessSalesRoute(salesRoute('/sales'),seller));
 const sellers=salesRoute('/sales/sellers'),settings=salesRoute('/sales/settings');
 assert.ok(canAccessSalesRoute(sellers,owner));
 assert.equal(canAccessSalesRoute(sellers,seller),false);
 assert.ok(canAccessSalesRoute(settings,seller));
 assert.equal(canAccessSalesRoute(settings,owner),false);
});
test('restored navigation connects existing real seller actions and materials',async()=>{
 const [html,js,shell,server]=await Promise.all(['../public/sales.html','../public/sales.js','../public/sales-shell.js','../sales-crm.mjs'].map(p=>readFile(new URL(p,import.meta.url),'utf8')));
 for(const id of ['sellers','materials','training','commissions','growth','settings'])assert.ok(html.includes('id="'+id+'"'));
 assert.match(js,/if\(view==='sellers'\)\s*\{[^}]*await loadSellers\(\);?\}/);
 assert.ok(js.includes("api('/sellers','POST'"));
 assert.ok(js.includes('salesNavigation.setRole(me)'));
 assert.ok(shell.includes('canAccessSalesRoute(route,me)'));
 assert.ok(server.includes('canAccessSalesRoute(route,req.sales)'));
});
