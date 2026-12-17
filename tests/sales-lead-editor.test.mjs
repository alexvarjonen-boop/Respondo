import test from 'node:test';
import assert from 'node:assert/strict';
import {LEAD_EDITOR_GROUPS,LEAD_EDITOR_FIELDS,leadEditorPayload} from '../public/sales-lead-editor.js';
import {validateLead} from '../sales-leads.mjs';
function controls(stage='new'){
 return Object.fromEntries(LEAD_EDITOR_FIELDS.map(([key,,type])=>[key,{value:key==='company'?'Example Oy':key==='pipeline_stage'?stage:key==='demo_status'?'not_offered':key==='loss_reason'?'Lost on price':key==='quoted_price'?'250.00':type==='number'?'0':'',checked:key==='decision_maker'}]));
}
test('requested groups, order and shared stage labels',()=>{
 assert.deepEqual(LEAD_EDITOR_GROUPS.map(g=>g.length),[9,8,5]);
 assert.deepEqual(LEAD_EDITOR_GROUPS[0].map(x=>x[0]),['company','name','email','phone','website','niche','location','quoted_price','subscription_plan']);
 assert.equal(LEAD_EDITOR_GROUPS[1][0][3][5].id,'closed_won');
});
test('all displayed fields written and server-managed fields retained',()=>{
 const data=leadEditorPayload(controls(),{pipeline_stage:'new',loss_reason:'Previous loss'});
 assert.equal(data.expected_stage,'new');assert.equal(data.quoted_price,250);assert.equal(data.loss_reason,'Previous loss');assert.equal(data.decision_maker,true);
 assert.equal(Object.keys(data).length,LEAD_EDITOR_FIELDS.length+1);
 for(const key of ['touch_count','last_contacted','address','source','created_by'])assert.ok(!Object.hasOwn(data,key));
 const {expected_stage,...input}=data;assert.doesNotThrow(()=>validateLead(input));
});
test('lost reason can be saved, optional priority and channel unset',()=>{
 const data=leadEditorPayload(controls('closed_lost'),{pipeline_stage:'qualified'});
 assert.equal(data.loss_reason,'Lost on price');assert.equal(data.priority,null);assert.equal(data.outreach_channel,null);
 const {expected_stage,...input}=data;assert.doesNotThrow(()=>validateLead(input));
});
