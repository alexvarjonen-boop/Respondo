import test from 'node:test';
import assert from 'node:assert/strict';
import {openLeads,leadOptionLabel,outreachDraftInput,fetchOpenLeads} from '../public/sales-create.js';
import {validateOutreachCall} from '../sales-outreach-call.mjs';
const a={id:'11111111-2222-4333-8444-555555555555',company:'Example Oy',niche:'Moving',pipeline_stage:'new'};
test('only open leads, sorted and deduplicated',()=>{
 const rows=[{...a,id:'b',company:'Beta',pipeline_stage:'closed_won'},{...a,id:'c',company:'Alpha',pipeline_stage:'closed_lost'},{...a,id:'d',company:'Alpha',pipeline_stage:'qualified'},a,a];
 assert.deepEqual(openLeads(rows).map(l=>l.id),['d',a.id]);
 assert.equal(leadOptionLabel(a),'Example Oy · Moving');assert.equal(leadOptionLabel({...a,niche:null}),'Example Oy');
});
test('all pages loaded, closed leads excluded',async()=>{
 const paths=[];
 const rows=Array.from({length:200},(_,i)=>({...a,id:String(i)}));
 const result=await fetchOpenLeads(async path=>{paths.push(path);return {leads:paths.length===1?rows:[{...a,pipeline_stage:'closed_lost'}]};});
 assert.equal(result.length,200);assert.deepEqual(paths,['/leads?limit=200&offset=0','/leads?limit=200&offset=200']);
 await assert.rejects(fetchOpenLeads(async()=>({})));
});
test('draft payload has original lead, format and content with line breaks',()=>{
 const input=outreachDraftInput({lead:a,format:'cold_email',content:'Subject: Demo\n\nHello.',story_used:'Real story'});
 assert.deepEqual(input,{title:'Cold email — Example Oy',content:'Subject: Demo\n\nHello.',format:'cold_email',status:'draft',lead_id:a.id,lead_company:a.company,story_used:'Real story'});
 assert.doesNotThrow(()=>validateOutreachCall('outreach',input,{creating:true}));
 assert.doesNotThrow(()=>validateOutreachCall('outreach',outreachDraftInput({lead:{...a,company:'x'.repeat(300)},format:'call_opener',content:'Hello.',story_used:''}),{creating:true}));
});
