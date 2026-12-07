import test from 'node:test';
import assert from 'node:assert/strict';
import {customerThreadMemory,setCustomerThreadLink,ensureCustomerMemorySchema} from '../customer-thread-memory.mjs';
const tenant='11111111-1111-4111-8111-111111111111',thread='22222222-2222-4222-8222-222222222222',contact='33333333-3333-4333-8333-333333333333';
test('identity links require explicit owner confirmation and tenant-scoped existing entities',async()=>{
 const calls=[];const db={query:async(sql,params)=>{calls.push({sql,params});return {rowCount:1,rows:[{contact_id:contact}]}}};
 await assert.rejects(setCustomerThreadLink(db,tenant,thread,'owner',{contactId:contact}),/confirmation/i);
 assert.equal(calls.length,0);
 assert.equal((await setCustomerThreadLink(db,tenant,thread,'owner',{contactId:contact,confirm:true})).linked,true);
 assert.match(calls[0].sql,/c\.tenant_id=t\.tenant_id/);
 assert.deepEqual(calls[0].params.slice(0,3),[tenant,thread,contact]);
 await setCustomerThreadLink(db,tenant,thread,'owner',{contactId:null,confirm:true});
 assert.match(calls[1].sql,/DELETE.*tenant_id=\$1 AND thread_id=\$2/);
});
test('unknown or other-workspace threads return no customer memory',async()=>{
 let calls=0;
 const db={query:async()=>{calls++;return {rowCount:0,rows:[]}}};
 assert.equal(await customerThreadMemory(db,tenant,thread),null);
 assert.equal(calls,1);
});
test('linked timeline stays tenant-scoped and is never enabled in public chat',async()=>{
 const calls=[];
 const db={query:async(sql,params)=>{calls.push({sql,params});return {rowCount:1,rows:sql.includes('SELECT m.id')?[{id:'m2'},{id:'m1'}]:[{id:contact}]}}};
 const memory=await customerThreadMemory(db,tenant,thread);
 assert.equal(memory.publicChatMemoryEnabled,false);
 assert.equal(memory.ownerVerifiedLinksOnly,true);
 assert.deepEqual(memory.messages.map(x=>x.id),['m1','m2']);
 assert.ok(calls.every(c=>c.params[0]===tenant));
 const sql=calls.find(c=>c.sql.includes('SELECT m.id')).sql;
 assert.match(sql,/other\.tenant_id=own\.tenant_id/);
 assert.match(sql,/m\.tenant_id=t\.tenant_id/);
});
test('memory table denies direct public data access',async()=>{
 const calls=[];await ensureCustomerMemorySchema({query:async(sql)=>{calls.push(sql);return {rows:[]}}});
 assert.ok(calls.some(s=>s.includes('ENABLE ROW LEVEL SECURITY')));
 assert.ok(calls.some(s=>s.includes('REVOKE ALL PRIVILEGES')&&s.includes('FROM PUBLIC')));
});
