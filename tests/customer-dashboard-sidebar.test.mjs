import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {customerNavGroups} from '../public/workspace-customer-sidebar.js';
const read=p=>readFileSync(new URL('../public/'+p,import.meta.url),'utf8');
test('customer sidebar exposes all core destinations without duplicate keys',()=>{const keys=customerNavGroups.flatMap(g=>g.keys);assert.equal(new Set(keys).size,keys.length);for(const k of ['overview','bot','knowledge','install','leads','live-inbox','billing','workspaces','account-security'])assert.ok(keys.includes(k));});
test('only authenticated workspace mounts sidebar; demo retains existing sphere',()=>{const js=read('workspace-continuation-v24.js');assert.match(js,/if\(demo\)orbit=createWorkspaceOrbit/);assert.match(js,/else customerSidebar=createCustomerSidebar/);assert.match(js,/if\(selected==='overview'\)\{renderDirectory\(\);if\(activeGroup==='all'\)showOverviewMetrics\(\);\}/);assert.match(js,/directory\.hidden=selected==='metrics'/);assert.match(js,/customerSidebar\?\.sync\(\)/);const css=read('workspace-customer-sidebar.css');assert.match(css,/@media\(max-width:899px\)/);assert.match(css,/\.rs-customer-shell/);assert.match(read('index.html'),/workspace-customer-sidebar\.css\?v=/);});
