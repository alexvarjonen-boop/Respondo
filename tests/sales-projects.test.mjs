import test from 'node:test';
import assert from 'node:assert/strict';
import {projectSql,validateProject,PROJECT_CHOICES,listProjects,createProject,updateProject,deleteProject} from '../sales-projects.mjs';
const actor={id:'seller-a',admin:false},admin={id:'admin',admin:true};
const id='11111111-2222-4333-8444-555555555555';
function mock({visible=true}={}){
 const calls=[];const pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});if(sql.startsWith('SELECT id FROM'))return {rows:visible?[{id}]:[],rowCount:visible?1:0};
  return {rows:[{id}],rowCount:1};
 },release(){}})};return {pool,calls};
}
test('only client_name is required, margin is read-only',()=>{
 assert.deepEqual(validateProject({client_name:' Test Oy '},{creating:true}),{client_name:'Test Oy'});
 for(const data of [{},{client_name:' '},{client_name:'Test',margin:100},{client_name:'Test',created_by:'other'}])assert.throws(()=>validateProject(data,{creating:true}));
 assert.deepEqual(validateProject({deal_value:250,developer_share:20}),{deal_value:'250.00',developer_share:'20.00'});
});
test('choices, dates, numeric and boolean types',()=>{
 for(const [field,values] of Object.entries(PROJECT_CHOICES))for(const value of values)assert.equal(validateProject({[field]:value})[field],value);
 for(const data of [{project_phase:'unknown'},{brief_status:null},{deal_value:-1},{developer_share:1.001},{deadline:'2026-02-30'},{completed_date:'invalid'},{testimonial_captured:'true'},{lead_id:'bad'}])assert.throws(()=>validateProject(data));
 assert.equal(validateProject({deadline:'2026-12-08'}).deadline,'2026-12-08');
});
test('structured onboarding form',()=>{
 const form={intro:'Welcome',sections:[{title:'Company',why:'Context',questions:['What do you sell?']}],assets_needed:['Logo']};
 assert.deepEqual(JSON.parse(validateProject({onboarding_form:form}).onboarding_form),form);
 for(const bad of [{intro:'x',sections:[],assets_needed:[4]},{intro:'x',sections:[{title:'x',why:'x',questions:'x'}],assets_needed:[]},[],{intro:'x',sections:[]}])assert.throws(()=>validateProject({onboarding_form:bad}));
});
test('schema has generated margin, unique lead link, force RLS and immutable creator',()=>{
 assert.match(projectSql,/GENERATED ALWAYS AS \(deal_value-developer_share\) STORED/);
 assert.match(projectSql,/lead_id uuid UNIQUE REFERENCES respondo_crm.leads\(id\) ON DELETE SET NULL/);
 assert.match(projectSql,/FORCE ROW LEVEL SECURITY/);
 for(const op of ['read','insert','update','delete'])assert.match(projectSql,new RegExp('CREATE POLICY project_'+op));
 assert.match(projectSql,/NEW.created_by IS DISTINCT FROM OLD.created_by/);
});
test('explicit ownership filters and authenticated actor',async()=>{
 const m=mock();await listProjects(m.pool,actor);assert.deepEqual(m.calls[2].params,['seller-a',false,100,0]);
 const a=mock();await listProjects(a.pool,admin);assert.deepEqual(a.calls[2].params.slice(0,2),['admin',true]);
 const c=mock();await createProject(c.pool,actor,{client_name:'Test'});assert.equal(c.calls[2].params[1],'seller-a');
 const d=mock();await deleteProject(d.pool,actor,id);assert.deepEqual(d.calls[2].params,['seller-a',false,id]);
 await assert.rejects(listProjects(m.pool,null));
});
test('linked leads must be visible and inaccessible projects are not updated',async()=>{
 const m=mock({visible:false});await assert.rejects(createProject(m.pool,actor,{client_name:'Test',lead_id:id}),{status:404});
 assert.equal(m.calls.some(x=>x.sql.startsWith('INSERT INTO')),false);
 const p=mock({visible:false});assert.equal(await updateProject(p.pool,actor,id,{notes:'x'}),null);
 assert.equal(p.calls.some(x=>x.sql.startsWith('UPDATE ')),false);
 const ok=mock();await updateProject(ok.pool,actor,id,{lead_id:id});
 assert.deepEqual(ok.calls[3].params,['seller-a',false,id]);
});
