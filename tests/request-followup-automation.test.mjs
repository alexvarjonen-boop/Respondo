import test from 'node:test';
import assert from 'node:assert/strict';
import {validateFollowupSettings,saveFollowupSettings,enqueueDueRequestFollowups,followupSettings} from '../request-followup-automation.mjs';
const tenant='11111111-1111-4111-8111-111111111111';
test('followup requires explicit activation and bounded delay',()=>{
 assert.deepEqual(validateFollowupSettings({confirm:true,enabled:true,delayHours:48}),{enabled:true,delayHours:48});
 for(const input of [{enabled:true,delayHours:48},{confirm:true,enabled:'true',delayHours:48},{confirm:true,enabled:true,delayHours:0}])assert.throws(()=>validateFollowupSettings(input));
});
test('settings default to disabled and are saved for one workspace only',async()=>{
 const calls=[];const db={query:async(sql,params)=>{calls.push({sql,params});return {rows:[]}}};
 assert.deepEqual(await followupSettings(db,tenant),{enabled:false,delayHours:48,externalSendingEnabled:false});
 await saveFollowupSettings(db,tenant,{confirm:true,enabled:true,delayHours:72});
 assert.ok(calls.every(c=>c.params[0]===tenant));
 assert.match(calls[1].sql,/enabled_at/);
});
test('queue is bounded, idempotent and only creates internal reminders for outstanding recent requests',async()=>{
 const calls=[];const r=await enqueueDueRequestFollowups({query:async(sql)=>{calls.push(sql);return {rowCount:2}}});
 assert.deepEqual(r,{queued:2,externalMessagesSent:0});
 assert.equal(calls.length,1);
 for(const pattern of [/s\.enabled/,/l\.created_at>=s\.enabled_at/,/l\.status='new'/,/c\.tenant_id=l\.tenant_id/,/ON CONFLICT\(tenant_id,source_kind,source_id,task_key\) DO NOTHING/,/LIMIT 100/])assert.match(calls[0],pattern);
 assert.match(calls[0],/no marketing permission is implied/i);
});
