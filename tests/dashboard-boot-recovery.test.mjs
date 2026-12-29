import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const read=p=>readFileSync(new URL('../public/'+p,import.meta.url),'utf8');
test('dashboard boot cannot be blocked by optional Reno module and has visible loading recovery',()=>{const workspace=read('workspace-continuation-v24.js'),app=read('app.js'),index=read('index.html');assert.doesNotMatch(workspace,/^import.*mountReno/m);assert.match(workspace,/import\('\.?\/dashboard-reno\.js\?[^']*dashboard-boot-recovery/);assert.match(workspace,/Optional Reno module failed/);assert.match(app,/workspace-continuation-v24\.js\?[^']*dashboard-boot-recovery/);assert.match(index,/respondo-dashboard-boot/);assert.match(index,/app\.js\?[^"]*dashboard-boot-recovery/);for(const file of ['app.js','workspace-continuation-v24.js','dashboard-reno.js']){const result=spawnSync(process.execPath,['--check',new URL('../public/'+file,import.meta.url).pathname],{encoding:'utf8'});assert.equal(result.status,0,result.stderr)}});
