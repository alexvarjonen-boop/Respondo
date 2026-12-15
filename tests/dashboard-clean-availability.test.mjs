import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {customerNavGroups} from '../public/workspace-customer-sidebar.js';
const read=p=>readFileSync(new URL('../public/'+p,import.meta.url),'utf8');
test('retired ecommerce connector is excluded from authenticated navigation and assistant',()=>{
 assert.ok(!customerNavGroups.flatMap(g=>g.keys).includes('commerce-integration'));
 const w=read('workspace-continuation-v24.js');
 for(const line of w.split('\n').filter(x=>/const ownerCore(Keys|Tabs)/.test(x)))assert.ok(!line.includes('commerce-integration'));
 assert.match(read('app.js'),/id="commerce-integration" hidden data-respondo-plan-locked="yes"/);
 assert.ok(!read('dashboard-help-assistant.js').includes("['commerce-integration',"));
});
test('feature finder and route entry exclude unavailable modules',()=>{
 const w=read('workspace-continuation-v24.js');
 assert.match(w,/catalog\.filter\(entry=>demo\|\|isAvailable\(entry\)\)/);
 assert.match(w,/entry&&\(demo\|\|isAvailable\(entry\)\)/);
});
