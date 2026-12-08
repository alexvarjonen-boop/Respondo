import test from 'node:test';
import assert from 'node:assert/strict';
import {outreachCallSql,OUTREACH_FORMATS,OUTREACH_STATUSES,CALL_OUTCOMES,validateOutreachCall,listOutreachCall,createOutreachCall,updateOutreachCall,deleteOutreachCall} from '../sales-outreach-call.mjs';
const actor={id:'seller-a',admin:false},admin={id:'admin',admin:true};
const id='11111111-2222-4333-8444-555555555555';
function mock({visible=true}={}){
 const calls=[];const pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});if(sql.startsWith('SELECT id,company,phone'))return {rows:visible?[{id,company:'Test Oy',phone:'123'}]:[],rowCount:visible?1:0};
  if(sql.startsWith('SELECT *')&&sql.includes('FOR UPDATE'))return {rows:visible?[{id}]:[],rowCount:visible?1:0};
  return {rows:[{id}],rowCount:1};
 },release(){}})};return {pool,calls};
}
test('required fields, exact choices and draft default',()=>{
 assert.deepEqual(validateOutreachCall('outreach',{title:'Test'},{creating:true}),{title:'Test'});
 assert.deepEqual(validateOutreachCall('call',{lead_id:id},{creating:true}),{lead_id:id});
 assert.throws(()=>validateOutreachCall('outreach',{},{creating:true}));
 assert.throws(()=>validateOutreachCall('call',{},{creating:true}));
 assert.deepEqual(OUTREACH_FORMATS,['cold_dm','cold_email','call_opener','follow_up']);
 assert.deepEqual(OUTREACH_STATUSES,['draft','sent','replied','archived']);
 assert.deepEqual(CALL_OUTCOMES,['no_answer','gatekeeper','not_interested','call_back','interested','meeting_booked','wrong_number']);
 assert.match(outreachCallSql,/status text NOT NULL DEFAULT 'draft'/);
});
test('types and original message content',()=>{
 const content='  Hei.\n\nOikea viesti.  ';
 assert.equal(validateOutreachCall('outreach',{content}).content,content);
 assert.equal(validateOutreachCall('call',{duration_minutes:1.5}).duration_minutes,'1.50');
 assert.equal(validateOutreachCall('call',{called_date:'2026-12-08'}).called_date,'2026-12-08');
 for(const bad of [{duration_minutes:-1},{duration_minutes:1.001},{called_date:'2026-02-30'},{outcome:'sale'},{spoke_to_decision_maker:'true'},{created_by:'other'},{lead_id:id}])assert.throws(()=>validateOutreachCall('call',bad));
 assert.throws(()=>validateOutreachCall('outreach',{format:'spam'}));
});
test('forced RLS and restricted lead references',()=>{
 for(const [table,prefix] of [['outreach','outreach'],['call_logs','call_log']]){
  assert.ok(outreachCallSql.includes('ALTER TABLE respondo_crm.'+table+' FORCE ROW LEVEL SECURITY'));
  for(const op of ['read','insert','update','delete'])assert.ok(outreachCallSql.includes('CREATE POLICY '+prefix+'_'+op));
 }
 assert.match(outreachCallSql,/lead_id uuid NOT NULL REFERENCES respondo_crm.leads\(id\) ON DELETE RESTRICT/);
});
test('creator-scoped access, admin exception, no identity spoofing',async()=>{
 const m=mock();await listOutreachCall(m.pool,actor,'outreach');assert.deepEqual(m.calls[2].params,['seller-a',false,100,0,null]);
 const a=mock();await listOutreachCall(a.pool,admin,'call');assert.deepEqual(a.calls[2].params.slice(0,2),['admin',true]);
 const d=mock();await deleteOutreachCall(d.pool,actor,'call',id);assert.deepEqual(d.calls[2].params,['seller-a',false,id]);
 assert.ok(!d.calls.some(x=>x.sql.includes('contact_exclusions')));
 await assert.rejects(listOutreachCall(m.pool,null,'outreach'));
});
test('linked leads must be visible; call log permanently excludes the real lead company',async()=>{
 const no=mock({visible:false});await assert.rejects(createOutreachCall(no.pool,actor,'call',{lead_id:id}),{status:404});
 assert.ok(!no.calls.some(x=>x.sql.startsWith('INSERT INTO')));
 const ok=mock();await createOutreachCall(ok.pool,actor,'call',{lead_id:id,company:'Other name'});
 assert.deepEqual(ok.calls[2].params,['seller-a',false,id]);
 const exclusion=ok.calls.find(x=>x.sql.startsWith('INSERT INTO respondo_crm.contact_exclusions'));
 assert.deepEqual(exclusion.params,['test']);assert.equal(ok.calls.at(-1).sql,'COMMIT');
 const draft=mock();await createOutreachCall(draft.pool,actor,'outreach',{title:'Test',lead_id:id});
 assert.ok(!draft.calls.some(x=>x.sql.includes('contact_exclusions')));
});
test('inaccessible updates do not write',async()=>{
 const no=mock({visible:false});assert.equal(await updateOutreachCall(no.pool,actor,'outreach',id,{status:'sent'}),null);
 assert.ok(!no.calls.some(x=>x.sql.startsWith('UPDATE ')));
});
