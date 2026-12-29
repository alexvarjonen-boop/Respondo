import test from 'node:test';
import assert from 'node:assert/strict';
import {setCustomerThreadLink,customerThreadMemory} from '../customer-thread-memory.mjs';
import {validateFollowupSettings,saveFollowupSettings,enqueueDueRequestFollowups} from '../request-followup-automation.mjs';
const tenant='11111111-1111-4111-8111-111111111111',thread='22222222-2222-4222-8222-222222222222',contact='33333333-3333-4333-8333-333333333333';
test('identity links require explicit confirmation and tenant-scoped matching',async()=>{
 const calls=[];const db={query:async(sql,params)=>{calls.push({sql,params});return {rowCount:1,rows:[{contact_id:contact}]}}};
 await assert.rejects(setCustomerThreadLink(db,tenant,thread,'owner',{contactId:contact}),/confirmation/);
 assert.equal(calls.length,0);
 assert.equal((await setCustomerThreadLink(db,tenant,thread,'owner',{contactId:contact,confirm:true})).linked,true);
 assert.match(calls[0].sql,/c.tenant_id=t.tenant_id/);
 assert.deepEqual(calls[0].params.slice(0,3),[tenant,thread,contact]);
 await setCustomerThreadLink(db,tenant,thread,'owner',{contactId:null,confirm:true});
 assert.match(calls[1].sql,/WHERE tenant_id=\$1 AND thread_id=\$2/);
});
test('cross-tenant or absent contact cannot be linked; history joins remain private',async()=>{
 const denied={query:async()=>({rowCount:0,rows:[]})};
 await assert.rejects(setCustomerThreadLink(denied,tenant,thread,'owner',{contactId:contact,confirm:true}),/not found/);
 assert.equal(await customerThreadMemory(denied,tenant,thread),null);
 const queries=[];const db={query:async(sql,params)=>{queries.push({sql,params});return {rowCount:1,rows:sql.includes('SELECT id FROM chat_threads')?[{id:thread}]:[]}}};
 const history=await customerThreadMemory(db,tenant,thread);
 assert.equal(history.publicChatMemoryEnabled,false);
 assert.equal(history.ownerVerifiedLinksOnly,true);
 assert.ok(queries.every(q=>q.params[0]===tenant));
 assert.match(queries.at(-1).sql,/other.tenant_id=own.tenant_id/);
 assert.match(queries.at(-1).sql,/m.tenant_id=t.tenant_id/);
});
test('followup reminders are disabled unless explicitly enabled and delay validated',async()=>{
 assert.throws(()=>validateFollowupSettings({enabled:true,delayHours:24}),/Confirm/);
 assert.throws(()=>validateFollowupSettings({enabled:true,delayHours:1,confirm:true}),/delay/);
 assert.deepEqual(validateFollowupSettings({enabled:true,delayHours:48,confirm:true}),{enabled:true,delayHours:48});
 const calls=[];const db={query:async(sql,params)=>{calls.push({sql,params});return {rows:[{enabled:true,delay_hours:48}]}}};
 const saved=await saveFollowupSettings(db,tenant,{enabled:true,delayHours:48,confirm:true});
 assert.equal(saved.externalSendingEnabled,false);
 assert.equal(calls[0].params[0],tenant);
});
test('automatic followups require new recent leads and avoid duplicates and external messages',async()=>{
 let sql;const db={query:async(q)=>{sql=q;return {rowCount:2}}};
 assert.deepEqual(await enqueueDueRequestFollowups(db),{queued:2,externalMessagesSent:0});
 assert.match(sql,/l.status='new'/);
 assert.match(sql,/l.created_at>=s.enabled_at/);
 assert.match(sql,/t.subscription_status IN/);
 assert.match(sql,/c.tenant_id=l.tenant_id/);
 assert.match(sql,/ON CONFLICT\(tenant_id,source_kind,source_id,task_key\) DO NOTHING/);
});
