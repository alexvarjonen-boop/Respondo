import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import jwt from 'jsonwebtoken';

test('installed widget route uses a verified service, holds the draft, and only saves after explicit consent',async t=>{
 const oldDatabase=process.env.DATABASE_URL,oldSecret=process.env.JWT_SECRET;
 const secret='widget-order-test-secret-test-only';
 process.env.DATABASE_URL='postgresql://test:test@127.0.0.1:1/test';
 process.env.JWT_SECRET=secret;
 t.after(()=>{if(oldDatabase===undefined)delete process.env.DATABASE_URL;else process.env.DATABASE_URL=oldDatabase;
  if(oldSecret===undefined)delete process.env.JWT_SECRET;else process.env.JWT_SECRET=oldSecret;});
 const {app}=await import('../server.mjs');
 const origin='https://fixture.example';
 const tenant={id:'fixture-tenant',slug:'hedge-fixture',name:'Fixture',website:origin};
 const thread={id:'fixture-thread',mode:'ai',sales_flow:null,language:'fi'};
 const token=jwt.sign({kind:'widget',slug:tenant.slug,host:'fixture.example'},secret);
 const row=(id,title,answer)=>({id,category:'Palvelut',title,answer,source_type:'website',source_url:origin+'/palvelut',approved:true});
 let knowledge=[row('hedge','Palvelut: Pensasaitojen leikkuu','Pensasaitojen leikkuu'),row('slogan','Palvelut: Pihanhoitoailman turhaa säätöä','Pihanhoitoailman turhaa säätöä')];
 let leadWrites=0,unexpected=[];
 const result=(rows=[])=>({rows,rowCount:rows.length});
 const sql=async(source,params=[])=>{
  const query=source.replace(/\s+/g,' ').trim();
  if(query.includes('FROM tenants t JOIN users u'))return result([tenant]);
  if(query.startsWith('SELECT * FROM chat_threads'))return result([thread]);
  if(query.startsWith('SELECT question, answer'))return result();
  if(query.startsWith('WITH message AS'))return result([{id:'fixture-msg'}]);
  if(query.startsWith('SELECT * FROM knowledge WHERE'))return result(knowledge);
  if(query.startsWith('SELECT sales_flow,mode'))return result([thread]);
  if(query.startsWith('SELECT count(*)::int AS n FROM sales_photos'))return result([{n:0}]);
  if(query.startsWith('INSERT INTO leads')){leadWrites++;return result();}
  if(query.startsWith('UPDATE chat_threads SET sales_flow=')){thread.sales_flow=params[0]?JSON.parse(params[0]):null;return result();}
  if(/^(?:BEGIN|COMMIT|ROLLBACK|UPDATE chat_threads SET language|UPDATE sales_photos|DELETE FROM sales_photos|INSERT INTO conversations)/.test(query))return result();
  unexpected.push(query);
  throw new Error('Unexpected fixture SQL');
 };
 t.mock.method(pg.Pool.prototype,'query',sql);
 t.mock.method(pg.Pool.prototype,'connect',async()=>({query:sql,release(){}}));
 const listener=app.listen(0,'127.0.0.1');
 t.after(()=>listener.close());
 await new Promise(resolve=>listener.once('listening',resolve));
 const url='http://127.0.0.1:'+listener.address().port+'/api/public/'+tenant.slug+'/chat';
 async function ask(message,lang='fi'){
  const response=await fetch(url,{method:'POST',headers:{origin,'content-type':'application/json'},
   body:JSON.stringify({message,lang,visitorRef:'synthetic-visitor',widgetToken:token})});
  const payload=await response.json();
  assert.equal(response.status,200,JSON.stringify(payload));
  assert.equal(payload.verified,false);
  assert.deepEqual(payload.actions,[]);
  return payload;
 }
 for(const [lang,message,pattern] of [
  ['fi','Miten tilaan pensasaitojen leikkuun?',/pitkä/],
  ['sv','Hur kan jag boka häckklippning?',/lång/],
  ['en','Can I book hedge trimming?',/long/]
 ]){
  assert.match((await ask(message,lang)).answer,pattern);
  assert.equal(leadWrites,0);
  await ask(lang==='sv'?'avbryt':lang==='en'?'cancel':'peruuta',lang);
 }
 knowledge=[row('lawn','Palvelut: Nurmikonleikkuu','Nurmikonleikkuu')];
 assert.match((await ask('Miten tilaan pensasaitojen leikkuun?')).answer,/En löydä vahvistettua/);
 assert.equal(leadWrites,0);
 knowledge=[row('hedge','Palvelut: Pensasaitojen leikkuu','Pensasaitojen leikkuu')];
 for(const message of ['Miten tilaan pensasaitojen leikkuun?','20 m','2 m','Esimerkkikatu 1, Turku','Huomenna','Ohita','Testi Asiakas','fixture@example.com']){
  await ask(message);assert.equal(leadWrites,0);
 }
 assert.equal(thread.sales_flow.phase,'confirm');
 await ask('kyllä');
 assert.equal(leadWrites,1);
 assert.deepEqual(unexpected,[]);
});
