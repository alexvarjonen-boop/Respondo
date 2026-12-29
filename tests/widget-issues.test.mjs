import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateWidgetIssue,saveWidgetIssue} from '../widget-issues.mjs';
test('report is bounded and does not store transcripts or client-supplied tenant identifiers',async()=>{
 const writes=[];
 const db={query:async(sql,params)=>{writes.push({sql,params});}};
 const r=await saveWidgetIssue(db,'trusted-tenant',{category:'incorrect',description:' Wrong opening hours ',lang:'sv',tenantId:'untrusted',transcript:'private'});
 assert.ok(r.id);
 assert.deepEqual(writes[0].params.slice(1),['trusted-tenant','incorrect','Wrong opening hours','sv']);
 for(const payload of [{category:'fake',description:'x'},{category:'technical',description:' '},{category:'technical',description:'x'.repeat(1001)}])assert.throws(()=>validateWidgetIssue(payload),TypeError);
});
test('public widget provides iMessage back and info buttons, opt-in report with real server persistence and preview isolation',()=>{
 const w=readFileSync(new URL('../public/widget.js',import.meta.url),'utf8'),s=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
 assert.match(w,/id="panelClose"[^>]+><svg/);
 assert.match(w,/id="panelInfo"[^>]+aria-controls="issueSheet"/);
 assert.match(w,/if\(endpoint==='\/issue-report'\)return reply\(\{recorded:true,preview:true\}\)/);
 assert.match(w,/issueForm\.addEventListener\('submit'/);
 assert.match(w,/result\.recorded!==true/);
 assert.match(s,/app\.post\('\/api\/public\/:slug\/issue-report',publicContactLimiter/);
 assert.match(s,/saveWidgetIssue\(pool,tenant\.id,body\)/);
 assert.match(s,/app\.get\('\/api\/owner\/widget-issues',auth,ownerTrafficOnly/);
});
