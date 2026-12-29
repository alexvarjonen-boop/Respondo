import test from 'node:test';import assert from 'node:assert/strict';import {validGoal,validateFocusImport,focusSql} from '../sales-focus.mjs';import {parseCompanyRows} from '../public/sales-focus-ui.js';import {readFileSync} from 'node:fs';
test('daily goal validation and durable actor-scoped schema',()=>{for(const n of [0,5,50])assert.ok(validGoal(n));for(const n of [-1,1.5,'5',10001,null])assert.equal(validGoal(n),false);assert.match(focusSql,/PRIMARY KEY\(created_by,day\)/);assert.match(focusSql,/FORCE ROW LEVEL SECURITY/);});
test('50 company batch and four explicit outcomes',()=>{const rows=Array.from({length:50},(_,i)=>({company:'Company '+i,phone:'+358 40 1234567'}));assert.equal(validateFocusImport(rows).length,50);assert.throws(()=>validateFocusImport([...rows,rows[0]]));assert.throws(()=>validateFocusImport([{company:'X',phone:'invalid'}]));assert.deepEqual(parseCompanyRows('Company;Phone\nABC;+358401234567'),[{company:'ABC',phone:'+358401234567',businessId:''}]);assert.match(focusSql,/outcome IN \('monthly','yearly','lost','no_answer'\)/);});
test('new workspace mounts existing authenticated routes, with actual earned commissions',()=>{const server=readFileSync(new URL('../sales-focus.mjs',import.meta.url),'utf8'),crm=readFileSync(new URL('../sales-crm.mjs',import.meta.url),'utf8'),ui=readFileSync(new URL('../public/sales.js',import.meta.url),'utf8');assert.match(server,/state IN \('confirmed','paid'\)/);assert.match(server,/sales-contact:/);assert.match(server,/Europe\/Helsinki/);assert.match(crm,/mountFocusRoutes\(api,pool\)/);assert.match(ui,/await dailySalesIntro\(api,me\)/);});

test('dashboard shows earned commission without an estimate',()=>{
const ui=readFileSync(new URL('../public/sales-focus-ui.js',import.meta.url),'utf8');
assert.doesNotMatch(ui,/Commission estimator|Expected additional (?:monthly|annual) subscriptions/);
assert.match(ui,/Commission earned.*?commission_cents/);
assert.match(ui,/api\('\/focus\/metrics'\)/);
});
