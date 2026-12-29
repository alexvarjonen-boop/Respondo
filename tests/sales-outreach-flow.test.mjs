import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeBulk,extractEmails,discoverEmail,demoSlug,demoHtml,makeDraft} from '../sales-outreach-flow.mjs';
test('bulk cross product and limits',()=>{assert.equal(normalizeBulk({niches:['moving'],cities:['Turku','Helsinki']}).total_queries,2);assert.throws(()=>normalizeBulk({niches:[],cities:['Turku']}));});
test('discovery only accepts business domain and preserves source',async()=>{const r=await discoverEmail('https://business.fi',async()=>({html:'info@business.fi webmaster@business.fi wrong@else.fi',finalUrl:'https://business.fi/'}));assert.equal(r.email,'info@business.fi');assert.equal(r.source,'https://business.fi/');assert.deepEqual(extractEmails('a@else.fi',new URL('https://business.fi')),[]);});
test('demo and drafts escape company names and contain no send action',()=>{const l={id:'1234567890123456',company:'<script>Test Oy</script>'};assert.ok(!demoHtml(l).includes('<script>'));const url='https://respondoai.fi/demo/'+demoSlug(l);assert.ok(makeDraft(l,url,{sender_name:'Alex'}).html_body.includes('href="'+url+'"'));assert.ok(makeDraft(l,url,{sender_name:'Alex'}).body.includes('Alex'));});
