import test from 'node:test';
import assert from 'node:assert/strict';
import {automaticOutreachSql,outreachPipelineStage} from '../sales-automatic-outreach-model.mjs';
import {getOutreachSettings} from '../sales-automatic-outreach.mjs';
import {validateLead} from '../sales-leads.mjs';
test('outreach schema has protected owner-scoped tables and composite foreign keys',()=>{
 for(const t of ['bulk_jobs','bulk_leads','outreach_emails','outreach_settings']){assert.ok(automaticOutreachSql.includes('ALTER TABLE respondo_crm.'+t+' FORCE ROW LEVEL SECURITY'));assert.ok(automaticOutreachSql.includes('CREATE POLICY outreach_insert ON respondo_crm.'+t));}
 assert.match(automaticOutreachSql,/FOREIGN KEY\(created_by,lead_id\)/);
 assert.match(automaticOutreachSql,/FOREIGN KEY\(created_by,job_id\)/);
 assert.match(automaticOutreachSql,/website_missing":false/);
});
test('existing pipeline is projected without destroying detailed stages',()=>{
 assert.equal(outreachPipelineStage({pipeline_stage:'closed_won'}),'won');
 assert.equal(outreachPipelineStage({pipeline_stage:'proposal_sent'}),'replied');
 assert.equal(outreachPipelineStage({pipeline_stage:'closed_lost',sequence_status:'replied'}),'lost');
 assert.equal(outreachPipelineStage({pipeline_stage:'new',sequence_status:'sent'}),'contacted');
});
test('new lead fields validate and reject invalid review records',()=>{
 assert.deepEqual(validateLead({email_status:'found',sequence_status:'drafted',sequence_step:1,lead_score:80,demo_slug:'demo-1'}),{email_status:'found',sequence_status:'drafted',sequence_step:1,lead_score:80,demo_slug:'demo-1'});
 assert.throws(()=>validateLead({lead_score:101}));assert.throws(()=>validateLead({demo_slug:'../x'}));assert.throws(()=>validateLead({reviews:[{rating:9}]}));
 const reviews=[{author:'Example',rating:4,text:'Example review',relative_time:'1 month ago'}];assert.equal(validateLead({reviews}).reviews,JSON.stringify(reviews));
});
test('settings use authenticated actor and insert idempotently',async()=>{
 const calls=[];const pool={connect:async()=>({query:async(sql,params)=>{calls.push({sql,params});return {rows:[{created_by:'seller-a'}]};},release(){}})};
 assert.equal((await getOutreachSettings(pool,{id:'seller-a',admin:false,name:'Seller',email:'seller@example.com'})).created_by,'seller-a');
 assert.ok(calls.some(c=>c.sql.includes('ON CONFLICT(created_by) DO NOTHING')&&c.params[0]==='seller-a'));
 await assert.rejects(getOutreachSettings(pool,{id:'seller-a',admin:true}),/Authenticated Sales actor required/);
});
