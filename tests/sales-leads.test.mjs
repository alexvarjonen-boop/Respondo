import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {outreachCallSql} from '../sales-outreach-call.mjs';
import {automaticOutreachSql} from '../sales-automatic-outreach-model.mjs';
import {projectSql} from '../sales-projects.mjs';
import {leadSql,validateLead,LEAD_CHOICES,withLeadActor,listLeads,createLead,updateLead,deleteLead} from '../sales-leads.mjs';
const actor={id:'seller-a',admin:false};
const admin={id:'admin',admin:true};
const id='11111111-2222-4333-8444-555555555555';
function mock(result={rows:[],rowCount:0}){
 const calls=[];let released=false;
 const pool={connect:async()=>({query:async(sql,params)=>{calls.push({sql,params});return result;},release:()=>{released=true;}})};
 return {pool,calls,released:()=>released};
}
test('company alone is valid, other inputs are optional',()=>{
 assert.deepEqual(validateLead({company:'  Test Oy '},{creating:true}),{company:'Test Oy'});
 assert.throws(()=>validateLead({},{creating:true}));
 assert.throws(()=>validateLead({company:' '},{creating:true}));
 assert.equal(validateLead({quoted_price:250}).quoted_price,'250.00');
});
test('all requested choice values and input boundaries are validated',()=>{
 for(const [field,values] of Object.entries(LEAD_CHOICES))for(const value of values)assert.equal(validateLead({[field]:value})[field],value);
 for(const input of [{pipeline_stage:'unknown'},{touch_count:-1},{replies:1.5},{calls_booked:null},{last_contacted:'2026-02-30'},{next_action_date:'bad'},{decision_maker:'true'},{quoted_price:-1},{quoted_price:1.001},{created_by:'other'},{admin:true},{registry_company_id:'other'}])assert.throws(()=>validateLead(input));
 assert.equal(validateLead({last_contacted:'2026-12-08'}).last_contacted,'2026-12-08');
});
test('schema has force RLS and all four policies, defaults and immutable owner',()=>{
 assert.match(leadSql,/FORCE ROW LEVEL SECURITY/);
 for(const [name,op] of [['read','SELECT'],['insert','INSERT'],['update','UPDATE'],['delete','DELETE']])assert.match(leadSql,new RegExp('CREATE POLICY lead_'+name+' ON respondo_crm.leads FOR '+op));
 assert.match(leadSql,/pipeline_stage text NOT NULL DEFAULT 'new'/);
 assert.match(leadSql,/demo_status text NOT NULL DEFAULT 'not_offered'/);
 assert.match(leadSql,/created_by IS DISTINCT FROM OLD.created_by/);
 assert.match(leadSql,/REVOKE ALL ON respondo_crm.leads FROM PUBLIC/);
});
test('actor variables are transaction-local and ownership is explicit for reads and mutations',async()=>{
 const m=mock({rows:[{id}],rowCount:1});
 await listLeads(m.pool,actor);
 assert.deepEqual(m.calls[1].params,['seller-a','false']);
 assert.deepEqual(m.calls[2].params,['seller-a',false,100,0]);
 assert.match(m.calls[2].sql,/created_by=\$1 OR \$2::boolean/);
 assert.equal(m.calls.at(-1).sql,'COMMIT');assert.ok(m.released());
 const a=mock();await listLeads(a.pool,admin);assert.deepEqual(a.calls[2].params.slice(0,2),['admin',true]);
 const u=mock();await updateLead(u.pool,actor,id,{notes:'test'});assert.deepEqual(u.calls[2].params,['seller-a',false,id,'test']);
 const d=mock();await deleteLead(d.pool,actor,id);assert.deepEqual(d.calls[2].params,['seller-a',false,id]);
});
test('creator is server-derived and absent or spoofed actor fails closed',async()=>{
 const m=mock();await createLead(m.pool,actor,{company:'Test Oy'});
 assert.equal(m.calls[2].params[1],'seller-a');
 await assert.rejects(listLeads(m.pool,null));
 await assert.rejects(listLeads(m.pool,{id:'seller-a',admin:true}));
 await assert.rejects(createLead(m.pool,actor,{company:'Test',created_by:'other'}));
});
test('rollback and release on operation failure',async()=>{
 const m=mock();await assert.rejects(withLeadActor(m.pool,actor,async()=>{throw Error('test');}));
 assert.equal(m.calls.at(-1).sql,'ROLLBACK');assert.ok(m.released());
});

test('lead deletion cascades lead-owned records but retains projects and contact exclusions',()=>{
 assert.equal((outreachCallSql.match(/REFERENCES respondo_crm\.leads\(id\) ON DELETE CASCADE/g)||[]).length,2);
 assert.match(automaticOutreachSql,/REFERENCES respondo_crm\.leads\(created_by,id\) ON DELETE CASCADE/);
 assert.match(projectSql,/REFERENCES respondo_crm\.leads\(id\) ON DELETE SET NULL/);
 const crm=readFileSync(new URL('../sales-crm.mjs',import.meta.url),'utf8');
 assert.match(crm,/DO \$lead_child_cascade\$/);
 for(const name of ['outreach_lead_id_fkey','call_logs_lead_id_fkey','outreach_emails_created_by_lead_id_fkey'])assert.ok(crm.includes(name));
 const leads=readFileSync(new URL('../sales-leads.mjs',import.meta.url),'utf8');
 assert.doesNotMatch(leads,/DELETE FROM respondo_crm\.contact_exclusions/);
});
