import test from 'node:test';
import assert from 'node:assert/strict';
import {buildSalesDemo} from '../sales-demo-preview.mjs';
test('sales demo uses public metadata, linked contacts and explicit unknowns',()=>{
 const r=buildSalesDemo('<title>Example</title><meta name="description" content="Window cleaning">',{reachable:true,source:'https://example.com/',emails:[{value:'info@example.com',source:'https://example.com/contact'}]});
 assert.equal(r.fullWebsiteImported,false);assert.equal(r.actionsEnabled,false);
 assert.match(r.items.find(x=>x.id==='about').answer,/Window cleaning/);
 assert.equal(r.items.find(x=>x.id==='contact').source,'https://example.com/contact');
 assert.equal(r.items.find(x=>x.id==='price').source,null);
});
test('sales demo excludes redirected and off-domain contact evidence',()=>{
 assert.equal(buildSalesDemo('',{reachable:true,redirected:true,source:'https://example.com'}),null);
 const r=buildSalesDemo('',{reachable:true,source:'https://example.com',phones:[{value:'123456789',source:'https://other.example/'}]});
 assert.equal(r.items.find(x=>x.id==='contact').source,null);
 assert.equal(buildSalesDemo('',{reachable:true,source:'javascript:alert(1)'}),null);
});
