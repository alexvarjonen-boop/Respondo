import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {companyDemoPreviewLink} from '../public/sales-focus-ui.js';
const source=name=>readFileSync(new URL('../public/'+name,import.meta.url),'utf8');

test('company demo takes a single public website and keeps the launch on Respondo',()=>{
 const origin='https://respondoai.fi';
 const url=new URL(companyDemoPreviewLink('example.com/contact?token=example#test',origin));
 assert.equal(url.origin,origin);
 assert.deepEqual(Object.fromEntries(url.searchParams),{demo:'1',sales_preview:'1',website:'https://example.com'});
 for(const value of ['','javascript:alert(1)','127.0.0.1','https://user:pass@example.com','localhost','https://example.com:444'])assert.equal(companyDemoPreviewLink(value,origin),'');
});

test('seller preview uses existing import/chat and skips the setup and checkout stages',()=>{
 const demo=source('cinematic-demo.js'),ui=source('sales-focus-ui.js');
 assert.match(demo,/sales_preview/);
 assert.match(demo,/if\(autoStart&&website\)f\.requestSubmit\(\)/);
 assert.match(demo,/if\(salesPreview\)\{name=.*?showChat\(\);\}else showCount\(\)/);
 assert.match(demo,/if\(salesPreview\).*?focus\(input\);return;\}/);
 assert.match(demo,/\/api\/public\/demo-import-website/);
 assert.match(demo,/\/api\/public\/demo-chat/);
 assert.match(ui,/find\.href='\/sales\/find-leads'/);
 assert.match(ui,/\/focus\/companies\/[\s\S]*?\/outcome/);
 assert.match(ui,/call\.href='tel:'/);
});
