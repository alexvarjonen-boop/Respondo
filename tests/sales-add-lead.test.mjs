import test from 'node:test';
import assert from 'node:assert/strict';
import {MANUAL_LEAD_FIELDS,canSaveManualLead,manualLeadPayload} from '../public/sales-add-lead.js';
import {manualLeadInput,createManualLead} from '../sales-pipeline.mjs';
import {CHANNELS} from '../public/sales-logic.js';
const now=new Date('2026-12-09T12:00:00Z');
test('manual fields and save eligibility',()=>{
 assert.deepEqual(MANUAL_LEAD_FIELDS.map(f=>f[0]),['company','name','phone','website','niche','location','address','outreach_channel']);
 assert.equal(MANUAL_LEAD_FIELDS.at(-1)[3],CHANNELS);
 assert.equal(canSaveManualLead('  '),false);assert.equal(canSaveManualLead(' Example Oy '),true);
 const controls=Object.fromEntries(MANUAL_LEAD_FIELDS.map(([key])=>[key,{value:key==='company'?' Example Oy ':''}]));
 assert.equal(manualLeadPayload(controls).company,'Example Oy');
 assert.equal(manualLeadPayload(controls).outreach_channel,null);
});
test('server sets exact defaults and tomorrow in Helsinki',()=>{
 assert.deepEqual(manualLeadInput({company:' Example Oy ',outreach_channel:'cold_call'},now),{company:'Example Oy',outreach_channel:'cold_call',source:'Added by hand',pipeline_stage:'new',demo_status:'not_offered',touch_count:0,replies:0,calls_booked:0,next_action:'Make first contact',next_action_date:'2026-12-10'});
 assert.throws(()=>manualLeadInput({company:' '},now));
 assert.throws(()=>manualLeadInput({company:'Test',pipeline_stage:'closed_won'},now));
 assert.throws(()=>manualLeadInput({company:'Test',created_by:'other'},now));
 assert.throws(()=>manualLeadInput({company:'Test',outreach_channel:'fake'},now));
});
test('creation runs under existing authenticated ownership and returns new record',async()=>{
 const calls=[],lead={id:'lead-id',company:'Test',pipeline_stage:'new'};
 const pool={connect:async()=>({query:async(sql,params)=>{calls.push({sql,params});return {rows:sql.startsWith('INSERT INTO')?[lead]:[],rowCount:1};},release(){}})};
 const result=await createManualLead(pool,{id:'seller-a',admin:false},{company:'Test'},now);
 const insert=calls.find(c=>c.sql.startsWith('INSERT INTO respondo_crm.leads'));
 assert.equal(insert.params[1],'seller-a');assert.ok(insert.params.includes('Added by hand'));assert.ok(insert.params.includes('2026-12-10'));
 assert.equal(result.lead,lead);assert.equal(result.project_created,false);assert.equal(calls.at(-1).sql,'COMMIT');
 await assert.rejects(createManualLead(pool,null,{company:'Test'},now));
});
