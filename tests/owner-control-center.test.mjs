import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('owner hub and capability endpoint require a validated owner session before private data or HTML',()=>{
 const s=read('server.mjs');
 assert.match(s,/app\.get\('\/owner',ownerCenterHeaders,[\s\S]{0,300}\},auth,ownerTrafficOnly,/);
 assert.match(s,/app\.get\('\/api\/owner\/control-center\/access',ownerCenterHeaders,auth,ownerTrafficOnly,/);
 assert.ok(s.indexOf("app.get('/owner'")<s.indexOf('app.use(express.static'));
 assert.equal(existsSync(new URL('../public/private-owner-center.html',import.meta.url)),false);
 assert.match(s,/Cache-Control':'private, no-store'/);
});
test('private hub gives direct navigation to all three existing platforms without changing their routes',()=>{
 const h=read('private-owner-center.html');
 for(const route of ['/app','/sales','/trafic'])assert.ok(h.includes('href="'+route+'"'));
 assert.match(h,/noindex,nofollow/);
 assert.doesNotMatch(h,/<iframe|<script/);
});
test('return links only appear after owner verification, and demos remain excluded',()=>{
 const w=read('public/workspace-continuation-v24.js');
 assert.match(w,/if\(!demo\)\{\s*fetch\('\/api\/owner\/control-center\/access'/);
 assert.match(w,/result\?\.authorized!==true/);
 const sales=read('public/sales-shell.js');
 assert.match(sales,/ownerCenter\.hidden=!me\?\.admin/);
 const traffic=read('public/traffic.html');
 assert.match(traffic,/id="ownerCenterLink" href="\/owner" hidden/);
 assert.match(traffic,/if\(!r\.ok\) throw new Error\(d\.error\|\|\('HTTP '\+r\.status\)\);\s*document\.getElementById\('ownerCenterLink'\)\.hidden=false/);
});