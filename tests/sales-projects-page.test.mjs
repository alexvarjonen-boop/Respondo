import test from 'node:test';
import assert from 'node:assert/strict';
import {groupProjects,projectPastDeadline,projectSubtitle,hasProjectBlocker,projectExportRows,PROJECT_EXPORT_FIELDS,NEW_PROJECT,fetchProjects} from '../public/sales-projects.js';
import {createProject,updateProject,validateProject} from '../sales-projects.mjs';
const actor={id:'seller-a',admin:false},id='11111111-2222-4333-8444-555555555555';
test('new project defaults and database-derived margin',()=>{
 assert.deepEqual(NEW_PROJECT,{client_name:'New client',project_phase:'onboarding',brief_status:'not_started',deal_value:0,developer_share:0});
 assert.deepEqual(validateProject(NEW_PROJECT,{creating:true}),{...NEW_PROJECT,deal_value:'0.00',developer_share:'0.00'});
});
test('groups, deadline and blockers use current phase',()=>{
 const p={id:'a',niche:'IT',assigned_developer:'Dev',deadline:'2026-12-08',project_phase:'onboarding'};
 const complete={...p,id:'b',project_phase:'complete'};
 assert.deepEqual(groupProjects([complete,p]),{active:[p],completed:[complete]});
 assert.equal(projectPastDeadline(p,'2026-12-09'),true);assert.equal(projectPastDeadline(p,'2026-12-08'),false);assert.equal(projectPastDeadline(complete,'2026-12-09'),false);
 assert.equal(projectSubtitle(p),'IT · Setup: Dev · Due 08.12.2026');assert.equal(hasProjectBlocker(p),true);assert.equal(hasProjectBlocker(complete),false);
});
test('CSV exact fields, amounts and dates',()=>{
 assert.deepEqual(PROJECT_EXPORT_FIELDS,['client_name','contact_name','contact_email','niche','project_phase','subscription_plan','quoted_monthly_price','unclassified_quote','assigned_developer','deadline','site_url','completed_date']);
 const [p]=projectExportRows([{deal_value:'250.00',developer_share:'300.00',margin:'-50.00',deadline:'2026-12-09',completed_date:null}]);
 assert.equal(p.quoted_monthly_price,null);assert.equal(p.unclassified_quote,250);assert.equal(p.completed_date,'');
});
test('QA required on completion, cannot create a complete project directly',async()=>{
 const calls=[];let passed=false;
 const pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});if(sql.startsWith('SELECT id FROM respondo_crm.client_projects'))return {rows:[{id}],rowCount:1};
  if(sql.includes('FROM respondo_crm.delivery_qa'))return {rows:passed?[{id}]:[]};
  if(sql.startsWith('UPDATE '))return {rows:[{id,project_phase:'complete'}]};
  return {rows:[]};
 },release(){}})};
 await assert.rejects(createProject(pool,actor,{client_name:'Test',project_phase:'complete'}),{status:409});
 await assert.rejects(updateProject(pool,actor,id,{project_phase:'complete'}),{status:409});
 assert.ok(!calls.some(c=>c.sql.startsWith('UPDATE ')));assert.equal(calls.at(-1).sql,'ROLLBACK');
 passed=true;assert.equal((await updateProject(pool,actor,id,{project_phase:'complete',completed_date:'2026-12-09'})).project_phase,'complete');
 assert.ok(calls.some(c=>c.sql.includes("qa_status IN ('passed','approved_for_handover')")&&c.params[3]===12));assert.equal(calls.at(-1).sql,'COMMIT');
});
test('fetch all project pages',async()=>{
 let n=0;const rows=Array.from({length:200},(_,i)=>({id:String(i)}));assert.equal((await fetchProjects(async()=>({projects:++n===1?rows:[{id:'last'}]}))).length,201);
});
