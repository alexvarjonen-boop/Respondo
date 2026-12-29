import test from 'node:test';
import assert from 'node:assert/strict';
import {ASSISTANT_SUGGESTIONS,newerAssistantThread} from '../public/sales-assistant.js';
import {ensureAssistantThread,streamAssistantThread} from '../sales-assistant.mjs';
import {EventEmitter} from 'node:events';
const id='11111111-2222-4333-8444-555555555555',actor={id:'seller-a',admin:false};
function mock(existing){
 const calls=[],pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});
  if(sql.startsWith('SELECT id,messages'))return {rows:existing?[existing]:[]};
  if(sql.startsWith('INSERT INTO respondo_crm.assistant_threads'))return {rows:[{messages:[],pending:null,version:0}]};
  if(sql.startsWith('SELECT messages,pending,version'))return {rows:existing?[existing]:[]};
  return {rows:[]};
 },release(){}})};return {pool,calls};
}
test('suggestions are exact and versioned updates cannot cross threads',()=>{
 assert.deepEqual(ASSISTANT_SUGGESTIONS,["Give me today's briefing","Who should I call first?","Which projects are at risk?"]);
 const t={thread_id:id,messages:[],version:2};
 assert.equal(newerAssistantThread(t,{...t,version:3},id),true);
 assert.equal(newerAssistantThread(t,{...t,version:1},id),false);
 assert.equal(newerAssistantThread(t,{...t,version:3,thread_id:'other'},id),false);
});
test('ensure returns latest own conversation or persists one with a lock',async()=>{
 const existing={id,messages:[],pending:null,version:2},a=mock(existing);
 assert.equal((await ensureAssistantThread(a.pool,actor)).thread_id,id);
 assert.ok(!a.calls.some(c=>c.sql.startsWith('INSERT INTO')));
 const b=mock(null),created=await ensureAssistantThread(b.pool,actor);
 assert.equal(created.version,0);assert.ok(created.thread_id);
 assert.ok(b.calls.some(c=>c.sql.includes('pg_advisory_xact_lock')));
 assert.equal(b.calls.find(c=>c.sql.startsWith('INSERT INTO')).params[0],actor.id);
 await assert.rejects(ensureAssistantThread(b.pool,null),{status:401});
});
test('authenticated stream publishes only scoped committed thread and closes',async()=>{
 const m=mock({id,messages:[{role:'assistant',content:'Hello'}],pending:null,version:1});
 class Res extends EventEmitter{
  constructor(){super();this.headers={};this.output='';this.writableEnded=false;}
  setHeader(k,v){this.headers[k]=v;}flushHeaders(){}
  write(v){this.output+=v;return true;}end(){this.writableEnded=true;this.emit('close');}
 }
 const res=new Res();const stop=streamAssistantThread(m.pool,actor,id,res,{interval:1000,lifetime:5000});
 await new Promise(resolve=>setImmediate(resolve));stop();
 assert.match(res.output,/event: thread/);assert.match(res.output,/"version":1/);assert.equal(res.writableEnded,true);
 assert.deepEqual(m.calls.find(c=>c.sql.startsWith('SELECT messages,pending,version')).params,[actor.id,id]);
 assert.throws(()=>streamAssistantThread(m.pool,null,id,new Res()),{status:401});
});
