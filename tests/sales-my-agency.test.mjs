import test from 'node:test';
import assert from 'node:assert/strict';
import {createProfileAutosave,splitStoryTags,PROFILE_FIELDS} from '../public/sales-my-agency.js';
import express from 'express';
import {ensureOwnBrandProfile,patchOwnBrandProfile,listOwnStories,mountBrandStoryRoutes} from '../sales-brand-story.mjs';
function clock(){
 let next=0;const tasks=new Map();
 return {schedule(fn,delay){assert.equal(delay,700);tasks.set(++next,fn);return next;},cancel(id){tasks.delete(id);},size:()=>tasks.size,fire(){for(const [id,fn] of [...tasks]){tasks.delete(id);fn();}}};
}
test('profile field counts and story tag normalization',()=>{
 assert.equal(PROFILE_FIELDS.length,9);assert.equal(PROFILE_FIELDS.filter(f=>!f[3]).length,4);
 assert.equal(PROFILE_FIELDS.find(f=>f[0]==='voice_samples')[3],6);
 assert.deepEqual(splitStoryTags(' demo, sales, ,demo '),['demo','sales']);
});
test('debounces writes and batches only changed fields',async()=>{
 const c=clock(),writes=[],statuses=[];
 const a=createProfileAutosave({save:async p=>{writes.push(p);},onStatus:s=>statuses.push(s),schedule:c.schedule,cancel:c.cancel});
 a.queue('agency_name','R');a.queue('agency_name','Respondo');a.queue('niche','IT');
 assert.equal(c.size(),1);assert.equal(writes.length,0);
 c.fire();assert.equal(await a.flushAll(),true);
 assert.deepEqual(writes,[{agency_name:'Respondo',niche:'IT'}]);assert.equal(statuses.at(-1),'Saved');
});
test('serial saves preserve edits made while request is in flight',async()=>{
 const c=clock(),writes=[];let release;
 const a=createProfileAutosave({save:async p=>{writes.push(p);if(writes.length===1)await new Promise(r=>release=r);},schedule:c.schedule,cancel:c.cancel});
 a.queue('mission','old');c.fire();a.queue('mission','new');
 const done=a.flushAll();assert.equal(writes.length,1);release();
 assert.equal(await done,true);assert.deepEqual(writes,[{mission:'old'},{mission:'new'}]);assert.equal(a.dirty(),false);
});
test('failed save keeps pending changes and retry writes newest version',async()=>{
 const c=clock(),writes=[],status=[];
 const a=createProfileAutosave({save:async p=>{writes.push(p);if(writes.length===1)throw Error('offline');},onStatus:s=>status.push(s),schedule:c.schedule,cancel:c.cancel});
 a.queue('mission','old');assert.equal(await a.flushAll(),false);assert.equal(a.dirty(),true);assert.equal(status.at(-1),'Not saved');
 a.queue('mission','new');assert.equal(await a.flushAll(),true);assert.deepEqual(writes,[{mission:'old'},{mission:'new'}]);
 a.queue('mission','not sent');a.dispose();assert.equal(c.size(),0);
});
function mock(){
 const calls=[];const pool={connect:async()=>({query:async(sql,params)=>{calls.push({sql,params});return {rows:[{id:'profile'}],rowCount:1};},release(){}})};return {pool,calls};
}
test('own profile creation is idempotent and admin page never lists other stories',async()=>{
 const admin={id:'admin',admin:true},m=mock();
 await ensureOwnBrandProfile(m.pool,admin);
 assert.match(m.calls[2].sql,/ON CONFLICT\(created_by\) DO NOTHING/);assert.deepEqual(m.calls[3].params,['admin']);
 const p=mock();await patchOwnBrandProfile(p.pool,admin,{mission:'Test'});assert.match(p.calls[3].sql,/WHERE created_by=\$1/);assert.deepEqual(p.calls[3].params,['admin','Test']);
 const s=mock();await listOwnStories(s.pool,admin);assert.match(s.calls[2].sql,/WHERE created_by=\$1 ORDER BY created_at DESC/);assert.deepEqual(s.calls[2].params,['admin',200,0]);
});

test('Brand & voice HTTP endpoints load, autosave and list only the current actor stories',async()=>{
 const app=express(),m=mock();
 app.use(express.json(),(req,res,next)=>{req.sales={id:'admin',admin:true};next();});
 mountBrandStoryRoutes(app,m.pool);
 const server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
 const url='http://127.0.0.1:'+server.address().port;
 const request=(path,method='GET',body)=>fetch(url+path,{method,...(body===undefined?{}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})});
 try{
  let res=await request('/brand-profiles/me','POST',{});
  assert.equal(res.status,200);assert.deepEqual(await res.json(),{profile:{id:'profile'}});
  res=await request('/brand-profiles/me','PATCH',{mission:'Respondo'});
  assert.equal(res.status,200);assert.deepEqual(await res.json(),{profile:{id:'profile'}});
  const update=m.calls.find(x=>x.sql.startsWith('UPDATE respondo_crm.brand_profiles'));
  assert.deepEqual(update.params,['admin','Respondo']);
  res=await request('/stories/mine?limit=200&offset=0');
  assert.equal(res.status,200);assert.deepEqual(await res.json(),{stories:[{id:'profile'}]});
  const stories=m.calls.find(x=>x.sql.startsWith('SELECT * FROM respondo_crm.stories'));
  assert.deepEqual(stories.params,['admin',200,0]);assert.match(stories.sql,/WHERE created_by=\$1/);
  res=await request('/brand-profiles/me','PATCH',{created_by:'other'});
  assert.equal(res.status,400);
  res=await request('/stories/mine?limit=201');assert.equal(res.status,400);
 }finally{await new Promise(resolve=>server.close(resolve));}
});
