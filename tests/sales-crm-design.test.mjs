import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../public/sales.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../public/sales.js',import.meta.url),'utf8');
const server=readFileSync(new URL('../sales-crm.mjs',import.meta.url),'utf8');
test('Sales CRM uses official logo and all frontend IDs exist exactly once',()=>{
 assert.match(html,/src="\/respondo-approved-arrow-20261012\.png"/);
 assert.doesNotMatch(html,/↗ RESPONDO/);
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
 assert.equal(new Set(ids).size,ids.length);
 for(const [,id] of js.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.includes(id),'missing '+id);
 assert.match(html,/sales\.js\?v=/);
});
test('Summary uses server-side totals and excludes other sellers financial figures',()=>{
 assert.match(js,/api\('\/summary'\)/);
 assert.match(server,/WHERE \(\$1 OR seller_id=\$2\) AND state='confirmed'/);
 assert.match(server,/\[req\.sales\.admin,req\.sales\.id\]/);
});
