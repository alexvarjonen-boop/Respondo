import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../public/'+p,import.meta.url),'utf8');
test('customer contrast loaded after legacy themes and isolated from public demo',()=>{
 const html=read('index.html'),css=read('workspace-customer-contrast.css');
 assert.ok(html.indexOf('workspace-customer-contrast.css')>html.indexOf('reliability-console.css'));
 assert.match(css,/#respondoWorkspace\.rs-customer-shell\[data-demo="false"\]/);
 for(const selector of ['.unanswered-item h3','.unanswered-meta small','.gap-jump span','.rs-growth-title','.mini-bar i','.unanswered-answer'])assert.ok(css.includes(selector),selector);
 assert.match(css,/--rs-client-readable: #f5f5f5/);
 assert.match(css,/--rs-client-subcard: #1c1c1f/);
});
