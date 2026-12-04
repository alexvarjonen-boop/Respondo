import test from 'node:test';
import assert from 'node:assert/strict';
import {LOCAL_AI_CONSENT_VERSION,tenantLocalAiEnabled,localAiConsentRequest,publicTenantLocalAiRows,tenantLocalAiQuestionSafe,tenantLocalAiHistory,makeTenantLocalAiGate} from '../tenant-local-ai-policy.mjs';
test('tenant consent defaults off, must be current and is revocable',()=>{
 const id='a';assert.equal(tenantLocalAiEnabled({id}),false);
 assert.equal(tenantLocalAiEnabled({id,local_ai_consent_version:LOCAL_AI_CONSENT_VERSION,local_ai_accepted_at:'now'}),true);
 assert.equal(tenantLocalAiEnabled({id,local_ai_consent_version:'old',local_ai_accepted_at:'now'}),false);
 assert.equal(localAiConsentRequest({tenantId:id,enabled:true}),null);
 assert.equal(localAiConsentRequest({tenantId:id,enabled:'true',version:LOCAL_AI_CONSENT_VERSION}),null);
 assert.deepEqual(localAiConsentRequest({tenantId:id,enabled:false}),{tenantId:id,enabled:false,version:null});
 assert.deepEqual(localAiConsentRequest({tenantId:id,enabled:true,version:LOCAL_AI_CONSENT_VERSION}),{tenantId:id,enabled:true,version:LOCAL_AI_CONSENT_VERSION});
});
test('only approved public website rows belonging to the current tenant are eligible',()=>{
 const row={tenant_id:'a',approved:true,source_type:'website',source_url:'https://example.com/public'};
 const rows=[row,{...row,tenant_id:'b'},{...row,approved:false},{...row,approved:undefined},{...row,source_type:'manual'},{...row,source_url:'http://example.com'},{...row,tenant_id:undefined}];
 assert.deepEqual(publicTenantLocalAiRows(rows,'a'),[row]);assert.deepEqual(publicTenantLocalAiRows(rows,''),[]);
});
test('sensitive inputs and unfiltered conversation history are excluded',()=>{
 for(const q of ['My name is John','Mikä on tilausnumero 123','test@example.com','Mitt namn är Anna','Osoitteeni on Testikatu','Please see https://example.com'])assert.equal(tenantLocalAiQuestionSafe(q),false);
 assert.equal(tenantLocalAiQuestionSafe('Miten ikkunanpesu käytännössä toimii?'),true);
 assert.deepEqual(tenantLocalAiHistory([{question:'My name is John',answer:'Private reply'},{question:'Miten palvelu toimii?',answer:'Do not send me'}]),[{question:'Miten palvelu toimii?'}]);
});
test('tenant admission is bounded, nonqueued and isolated across tenants',()=>{
 let time=0;const reserve=makeTenantLocalAiGate({now:()=>time,maxCalls:2,maxTenants:2,windowMs:100});
 assert.equal(reserve('a'),true);assert.equal(reserve('a'),true);assert.equal(reserve('a'),false);
 assert.equal(reserve('b'),true);assert.equal(reserve('c'),false);
 time=101;assert.equal(reserve('c'),true);assert.equal(reserve('a'),true);
});
