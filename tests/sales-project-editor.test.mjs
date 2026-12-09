import test from 'node:test';
import assert from 'node:assert/strict';
import {PROJECT_EDITOR_GROUPS,PROJECT_EDIT_FIELDS,projectEditorPatch} from '../public/sales-projects.js';
import {PROJECT_PHASES,BRIEF_STATUSES,SUBSCRIPTION_PLANS,todayISO} from '../public/sales-logic.js';
import {updateProject} from '../sales-projects.mjs';
const actor={id:'seller-a',admin:false},id='11111111-2222-4333-8444-555555555555';
test('drawer fields support SaaS setup without agency economics',()=>{
 const field=k=>PROJECT_EDIT_FIELDS.find(f=>f[0]===k);
 assert.equal(field('project_phase')[3],PROJECT_PHASES);
 assert.equal(field('subscription_plan')[3],SUBSCRIPTION_PLANS);
 assert.equal(field('brief_status')[3],BRIEF_STATUSES);
 assert.equal(field('onboarding_answers')[4],4);
 assert.equal(field('developer_brief')[4],6);
 assert.equal(field('revision_requests')[4],3);
 assert.ok(!field('developer_share'));assert.ok(!field('margin'));
 assert.ok(PROJECT_EDITOR_GROUPS.onboarding.some(f=>f[0]==='onboarding_form_sent'));
});
test('only changed visible fields are patched and completion is server-managed',()=>{
 const initial={client_name:'Test',project_phase:'onboarding',notes:'Old'};
 const original={...initial,developer_share:20,onboarding_form:{intro:'Keep'}};
 assert.deepEqual(projectEditorPatch(original,initial,{...initial,notes:'New',developer_share:0,completed_date:'fake'}),{notes:'New'});
 assert.deepEqual(projectEditorPatch(original,initial,{...initial,project_phase:'complete'}),{project_phase:'complete'});
 assert.deepEqual(projectEditorPatch({project_phase:'complete',completed_date:null},{project_phase:'complete'},{project_phase:'complete'}),{project_phase:'complete'});
});
function mock({date=null,passed=true}={}){
 const calls=[],pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});
  if(sql.startsWith('SELECT id FROM respondo_crm.client_projects'))return {rows:[{id}],rowCount:1};
  if(sql.includes('FROM respondo_crm.delivery_qa'))return {rows:passed?[{id}]:[]};
  if(sql.startsWith('SELECT completed_date'))return {rows:[{completed_date:date}]};
  if(sql.startsWith('UPDATE '))return {rows:[{id,project_phase:'complete'}]};
  return {rows:[]};
 },release(){}})};return {pool,calls};
}
test('completion date written exactly once after passing assistant QA',async()=>{
 const m=mock();const before=todayISO();await updateProject(m.pool,actor,id,{project_phase:'complete',completed_date:null});
 const update=m.calls.find(c=>c.sql.startsWith('UPDATE '));
 assert.equal((update.sql.match(/completed_date=/g)||[]).length,1);assert.ok([before,todayISO()].includes(update.params[4]));assert.equal(m.calls.at(-1).sql,'COMMIT');
 const prior=mock({date:'2026-12-01'});await updateProject(prior.pool,actor,id,{project_phase:'complete',completed_date:null});
 assert.equal(prior.calls.find(c=>c.sql.startsWith('UPDATE ')).params[4],'2026-12-01');
 const no=mock({passed:false});await assert.rejects(updateProject(no.pool,actor,id,{project_phase:'complete'}),{status:409});
 assert.ok(!no.calls.some(c=>c.sql.startsWith('UPDATE ')));assert.equal(no.calls.at(-1).sql,'ROLLBACK');
});
