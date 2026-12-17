// Deliberately opt-in; use only a new, empty LOCAL test database, never production.
import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import {randomUUID} from 'node:crypto';
import {initSales} from '../sales-crm.mjs';
import {withLeadActor,createLead,listLeads} from '../sales-leads.mjs';
import {writeDailyBriefing,listBriefings} from '../sales-daily.mjs';
const url=process.env.SALES_RLS_TEST_DATABASE_URL;
test('real PostgreSQL ownership isolation and scheduled briefing writer',{skip:!url},async()=>{
 const u=new URL(url);
 assert.ok(['localhost','127.0.0.1','[::1]'].includes(u.hostname)&&u.pathname.endsWith('_test'),'Use a disposable local database ending _test');
 const root=new pg.Pool({connectionString:url,max:2});
 const role='sales_rls_test_'+randomUUID().replaceAll('-','');
 let roleCreated=false,schemaCreated=false;
 const old=process.env.SALES_CRM_ENABLED;
 const scoped={connect:async()=>{const c=await root.connect();try{await c.query('SET ROLE '+role);return {query:(...args)=>c.query(...args),release:()=>c.release(true)};}catch(e){c.release(true);throw e;}}};
 try{
  const existing=await root.query("SELECT to_regnamespace('respondo_crm') AS schema");
  assert.equal(existing.rows[0].schema,null,'Refusing a database with existing Sales records');
  await root.query('CREATE ROLE '+role+' NOSUPERUSER NOBYPASSRLS NOLOGIN');roleCreated=true;
  const db=(await root.query('SELECT quote_ident(current_database()) AS name')).rows[0].name;
  await root.query('GRANT CREATE ON DATABASE '+db+' TO '+role);
  process.env.SALES_CRM_ENABLED='1';
  schemaCreated=true;await initSales(scoped);
  const c=await scoped.connect();
  try{
   const flags=(await c.query("SELECT relname,relrowsecurity,relforcerowsecurity FROM pg_class WHERE relnamespace='respondo_crm'::regnamespace AND relkind='r'")).rows;
   const byName=new Map(flags.map(x=>[x.relname,x]));
   for(const name of ['leads','client_projects','delivery_qa','brand_profiles','stories','offers','testimonials','objections','outreach','call_logs','daily_briefings','daily_routines','assistant_threads']){
    assert.ok(byName.get(name)?.relrowsecurity&&byName.get(name)?.relforcerowsecurity,name+' must enforce RLS');
   }
   for(const row of flags)assert.ok(row.relrowsecurity,row.relname+' must enable RLS');
   await c.query("INSERT INTO respondo_crm.sellers(id,name,email) VALUES('seller-a','A','a@example.test'),('seller-b','B','b@example.test')");
  }finally{c.release();}
  const a={id:'seller-a',admin:false},b={id:'seller-b',admin:false},admin={id:'admin',admin:true};
  const first=await createLead(scoped,a,{company:'A test'}),second=await createLead(scoped,b,{company:'B test'});
  assert.deepEqual((await listLeads(scoped,a,{})).map(x=>x.id),[first.id]);
  assert.deepEqual((await listLeads(scoped,b,{})).map(x=>x.id),[second.id]);
  assert.equal((await listLeads(scoped,admin,{})).length,2);
  const lookup=await scoped.connect();
  try{
   const identities=await lookup.query("SELECT key FROM respondo_crm.pipeline_search_exclusions WHERE kind='name' ORDER BY key");
   assert.deepEqual(identities.rows.map(x=>x.key),['atest','btest']);
   await withLeadActor(scoped,a,async c=>c.query("UPDATE respondo_crm.leads SET company='A changed' WHERE id=$1",[first.id]));
   assert.equal((await lookup.query("SELECT 1 FROM respondo_crm.pipeline_search_exclusions WHERE key='achanged'")).rowCount,1);
   await withLeadActor(scoped,a,async c=>c.query('DELETE FROM respondo_crm.leads WHERE id=$1',[first.id]));
   assert.equal((await lookup.query("SELECT 1 FROM respondo_crm.pipeline_search_exclusions WHERE key='achanged'")).rowCount,0);
  }finally{lookup.release();}
  assert.equal(await withLeadActor(scoped,a,async c=>(await c.query('SELECT id FROM respondo_crm.leads WHERE id=$1',[second.id])).rowCount),0);
  assert.equal(await withLeadActor(scoped,a,async c=>(await c.query("UPDATE respondo_crm.leads SET company='bad' WHERE id=$1",[second.id])).rowCount),0);
  const date='2026-12-09';
  assert.equal((await writeDailyBriefing(scoped,a.id,{date,summary:'A briefing',follow_ups:[],fresh_leads:[],actions:[],leads_imported:false})).created,true);
  assert.equal((await writeDailyBriefing(scoped,b.id,{date,summary:'B briefing',follow_ups:[],fresh_leads:[],actions:[],leads_imported:false})).created,true);
  assert.equal((await writeDailyBriefing(scoped,a.id,{date})).created,false);
  assert.deepEqual((await listBriefings(scoped,a,{date})).map(x=>x.owner_id),[a.id]);
  assert.deepEqual((await listBriefings(scoped,b,{date})).map(x=>x.owner_id),[b.id]);
  await assert.rejects(withLeadActor(scoped,a,async c=>c.query("INSERT INTO respondo_crm.daily_briefings(id,owner_id,date) VALUES($1,$2,$3)",[randomUUID(),b.id,'2026-12-10'])));
 }finally{
  if(old===undefined)delete process.env.SALES_CRM_ENABLED;else process.env.SALES_CRM_ENABLED=old;
  if(schemaCreated)await root.query('DROP SCHEMA IF EXISTS respondo_crm CASCADE');
  if(roleCreated){await root.query('DROP OWNED BY '+role);await root.query('DROP ROLE '+role);}
  await root.end();
 }
});
