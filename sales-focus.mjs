
import {randomUUID,randomBytes} from 'node:crypto';
import {withLeadActor} from './sales-leads.mjs';
export const focusSql=`
CREATE TABLE IF NOT EXISTS respondo_crm.sales_focus_goals (
 created_by text NOT NULL, day date NOT NULL, goal integer NOT NULL CHECK(goal BETWEEN 0 AND 10000),
 encouragement integer NOT NULL CHECK(encouragement BETWEEN 0 AND 7),
 created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(created_by,day)
);
CREATE TABLE IF NOT EXISTS respondo_crm.sales_focus_calls (
 id uuid PRIMARY KEY, created_by text NOT NULL, lead_id uuid NOT NULL UNIQUE,
 company text NOT NULL, outcome text NOT NULL CHECK(outcome IN ('monthly','yearly','lost','no_answer')),
 registry_id text, called_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS focus_calls_actor_date ON respondo_crm.sales_focus_calls(created_by,called_at DESC);
${['sales_focus_goals','sales_focus_calls'].map(t=>`
ALTER TABLE respondo_crm.${t} ENABLE ROW LEVEL SECURITY;
ALTER TABLE respondo_crm.${t} FORCE ROW LEVEL SECURITY;
REVOKE ALL ON respondo_crm.${t} FROM PUBLIC;
DROP POLICY IF EXISTS focus_read ON respondo_crm.${t};
DROP POLICY IF EXISTS focus_insert ON respondo_crm.${t};
CREATE POLICY focus_read ON respondo_crm.${t} FOR SELECT USING (created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true'));
CREATE POLICY focus_insert ON respondo_crm.${t} FOR INSERT WITH CHECK(created_by=nullif(current_setting('respondo.lead_actor',true),''));
`).join('')}
`;
const daySQL="(now() AT TIME ZONE 'Europe/Helsinki')::date";
const validId=s=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
const outcomes=new Set(['monthly','yearly','lost','no_answer']);
const blocked="EXISTS(SELECT 1 FROM respondo_crm.contact_exclusions x WHERE (x.kind='name' AND x.key=respondo_crm.contact_name_key(l.company)) OR (x.kind='business' AND x.key=l.source_business_id))";
const fresh="l.created_by=$1 AND l.pipeline_stage='new' AND l.last_contacted IS NULL AND NOT "+blocked;
class FocusError extends Error{constructor(message,status=400){super(message);this.status=status;}}
export function validateFocusImport(rows){
 if(!Array.isArray(rows)||rows.length<1||rows.length>50)throw new FocusError('Import 1–50 companies at a time.');
 return rows.map((r,i)=>{
  if(!r||typeof r.company!=='string'||typeof r.phone!=='string')throw new FocusError('Missing company or phone on row '+(i+1));
  const company=r.company.trim(),phone=r.phone.trim(),businessId=String(r.businessId||'').trim();
  if(!company||company.length>200||company.includes('\0')||!/^[+0-9 ().-]+$/.test(phone)||phone.replace(/\D/g,'').length<5||phone.replace(/\D/g,'').length>15||(businessId&&!/^\d{7}-\d$/.test(businessId)))throw new FocusError('Invalid company or phone on row '+(i+1));
  return {company,phone,businessId:businessId||null};
 });
}
export function validGoal(n){return Number.isInteger(n)&&n>=0&&n<=10000;}
export function mountFocusRoutes(api,pool){
 const route=fn=>async(req,res,next)=>{try{res.json(await withLeadActor(pool,req.sales,(c,who)=>fn(c,who,req)));}catch(e){if(e instanceof FocusError)return res.status(e.status).json({error:e.message});next(e);}};
 api.get('/focus/goal',route(async(c,who)=>{
  const r=await c.query("SELECT "+daySQL+"::text AS day, g.goal,g.encouragement FROM (SELECT 1) x LEFT JOIN respondo_crm.sales_focus_goals g ON g.created_by=$1 AND g.day="+daySQL,[who.id]);return r.rows[0];
 }));
 api.post('/focus/goal',route(async(c,who,req)=>{
  const goal=req.body?.goal;if(!validGoal(goal))throw new FocusError('Enter your estimated number of sales.');
  await c.query("SELECT pg_advisory_xact_lock(hashtext('sales-focus-goal:'||$1))",[who.id]);
  const prior=(await c.query('SELECT encouragement FROM respondo_crm.sales_focus_goals WHERE created_by=$1 ORDER BY day DESC LIMIT 1',[who.id])).rows[0];
  const choices=Array.from({length:8},(_,i)=>i).filter(i=>i!==prior?.encouragement);
  const choice=choices[randomBytes(1)[0]%choices.length];
  await c.query("INSERT INTO respondo_crm.sales_focus_goals(created_by,day,goal,encouragement) VALUES($1,"+daySQL+",$2,$3) ON CONFLICT(created_by,day) DO NOTHING",[who.id,goal,choice]);
  return (await c.query("SELECT day::text,goal,encouragement FROM respondo_crm.sales_focus_goals WHERE created_by=$1 AND day="+daySQL,[who.id])).rows[0];
 }));
 api.get('/focus/metrics',route(async(c,who)=>{
  const result=await c.query(`
   WITH bounds AS (
     SELECT p.period, p.start_day::date AS start_day, ${daySQL} AS end_day
     FROM (VALUES ('day',${daySQL}::timestamp),('month',${daySQL}-interval '1 month'+interval '1 day'),('3m',${daySQL}-interval '3 months'+interval '1 day'),('6m',${daySQL}-interval '6 months'+interval '1 day'),('year',${daySQL}-interval '1 year'+interval '1 day')) p(period,start_day)
   ), call_dates AS (
     SELECT (called_at AT TIME ZONE 'Europe/Helsinki')::date AS d FROM respondo_crm.sales_focus_calls WHERE ($2 OR created_by=$1)
     UNION ALL SELECT called_date FROM respondo_crm.call_logs WHERE ($2 OR created_by=$1) AND called_date IS NOT NULL
     UNION ALL SELECT (c.contacted_at AT TIME ZONE 'Europe/Helsinki')::date FROM respondo_crm.companies c WHERE ($2 OR c.seller_id=$1) AND c.contacted_at IS NOT NULL AND NOT EXISTS(SELECT 1 FROM respondo_crm.leads l WHERE l.registry_company_id=c.id) AND NOT EXISTS(SELECT 1 FROM respondo_crm.sales_focus_calls f WHERE f.registry_id=c.id)
   ), win_dates AS (
     SELECT (won_at AT TIME ZONE 'Europe/Helsinki')::date AS d FROM respondo_crm.leads WHERE ($2 OR created_by=$1) AND pipeline_stage='closed_won' AND won_at IS NOT NULL
     UNION ALL SELECT (c.contacted_at AT TIME ZONE 'Europe/Helsinki')::date FROM respondo_crm.companies c WHERE ($2 OR c.seller_id=$1) AND c.call_outcome IN ('monthly','yearly') AND c.contacted_at IS NOT NULL AND NOT EXISTS(SELECT 1 FROM respondo_crm.leads l WHERE l.registry_company_id=c.id) AND NOT EXISTS(SELECT 1 FROM respondo_crm.sales_focus_calls f WHERE f.registry_id=c.id)
   )
   SELECT b.period,(SELECT count(*)::int FROM call_dates x WHERE x.d BETWEEN b.start_day AND b.end_day) AS calls,
    (SELECT count(*)::int FROM win_dates x WHERE x.d BETWEEN b.start_day AND b.end_day) AS deals,
    (SELECT coalesce(sum(cents),0)::bigint FROM respondo_crm.commissions WHERE ($2 OR seller_id=$1) AND state IN ('confirmed','paid') AND (confirmed_at AT TIME ZONE 'Europe/Helsinki')::date BETWEEN b.start_day AND b.end_day) AS commission_cents
   FROM bounds b`,[who.id,who.admin]);return {periods:result.rows};
 }));
 api.get('/focus/companies',route(async(c,who)=>{
  const r=await c.query('SELECT l.id,l.company,l.phone,l.website FROM respondo_crm.leads l WHERE '+fresh+' ORDER BY l.created_at DESC,l.id LIMIT 200',[who.id]);
  const recent=await c.query("SELECT f.company,f.outcome,c.ref_token FROM respondo_crm.sales_focus_calls f JOIN respondo_crm.companies c ON c.id=f.registry_id AND c.seller_id=$1 WHERE f.created_by=$1 AND f.outcome IN ('monthly','yearly') AND c.status NOT IN ('sale','do_not_call') ORDER BY f.called_at DESC LIMIT 20",[who.id]);
  return {companies:r.rows,subscriptionLinks:recent.rows};
 }));
 api.post('/focus/companies/import',route(async(c,who,req)=>{
  const rows=validateFocusImport(req.body?.rows);
  const mapped=[];for(const row of rows){const key=(await c.query('SELECT respondo_crm.contact_name_key($1) AS key',[row.company])).rows[0].key;if(!key)throw new FocusError('Invalid company name.');mapped.push({...row,key});}
  for(const key of [...new Set(mapped.map(r=>r.key))].sort())await c.query("SELECT pg_advisory_xact_lock(hashtext('sales-contact:'||$1))",[key]);
  for(const id of [...new Set(mapped.map(r=>r.businessId).filter(Boolean))].sort())await c.query("SELECT pg_advisory_xact_lock(hashtext('sales-business:'||$1))",[id]);
  let added=0;
  for(const row of mapped){
   const exists=await c.query("SELECT 1 FROM respondo_crm.contact_exclusions WHERE (kind='name' AND key=$1) OR (kind='business' AND key=$2) UNION ALL SELECT 1 FROM respondo_crm.pipeline_search_exclusions WHERE (kind='name' AND key=$1) OR (kind='business' AND key=$2) LIMIT 1",[row.key,row.businessId]);
   if(exists.rowCount)continue;
   const inserted=await c.query("INSERT INTO respondo_crm.leads(id,created_by,company,phone,source_business_id,source,pipeline_stage) VALUES($1,$2,$3,$4,$5,'Sales import','new') ON CONFLICT DO NOTHING",[randomUUID(),who.id,row.company,row.phone,row.businessId]);added+=inserted.rowCount;
  }return {added,skipped:rows.length-added};
 }));
 api.patch('/focus/companies/:id/phone',route(async(c,who,req)=>{
  const id=req.params.id,phone=typeof req.body?.phone==='string'?req.body.phone.trim():'';
  if(!validId(id)||!/^[+0-9 ().-]+$/.test(phone)||phone.replace(/\D/g,'').length<5||phone.replace(/\D/g,'').length>15)throw new FocusError('Enter a valid phone number.');
  const result=await c.query('UPDATE respondo_crm.leads l SET phone=$3 WHERE l.id=$2 AND '+fresh+' RETURNING l.id,l.phone',[who.id,id,phone]);
  if(!result.rowCount)throw new FocusError('Company not found or already contacted.',409);
  return {ok:true,phone:result.rows[0].phone};
 }));
 api.delete('/focus/companies/:id',route(async(c,who,req)=>{
  const id=req.params.id;if(!validId(id))throw new FocusError('Invalid company.');
  // Delete only the current actor's untouched lead. Preserve call history and exclusions.
  const result=await c.query("DELETE FROM respondo_crm.leads l WHERE l.id=$2 AND "+fresh+" AND l.registry_company_id IS NULL AND NOT EXISTS(SELECT 1 FROM respondo_crm.sales_focus_calls f WHERE f.lead_id=l.id) AND NOT EXISTS(SELECT 1 FROM respondo_crm.call_logs cl WHERE cl.lead_id=l.id) RETURNING l.id",[who.id,id]);
  if(!result.rowCount)throw new FocusError('Company not found or already contacted.',409);
  return {ok:true};
 }));
 api.post('/focus/companies/:id/outcome',route(async(c,who,req)=>{
  const id=req.params.id,outcome=req.body?.outcome,request=req.body?.request_id;
  if(!validId(id)||!validId(request)||!outcomes.has(outcome))throw new FocusError('Choose a valid call outcome.');
  const l=(await c.query('SELECT * FROM respondo_crm.leads WHERE id=$1 AND created_by=$2 FOR UPDATE',[id,who.id])).rows[0];
  if(!l)throw new FocusError('Company not found.',404);
  const prior=(await c.query('SELECT f.*,c.ref_token FROM respondo_crm.sales_focus_calls f LEFT JOIN respondo_crm.companies c ON c.id=f.registry_id AND c.seller_id=$1 WHERE f.lead_id=$2 AND f.created_by=$1',[who.id,id])).rows[0];
  if(prior){if(prior.id!==request||prior.outcome!==outcome)throw new FocusError('Call already recorded.',409);return {ok:true,ref_token:['monthly','yearly'].includes(outcome)?prior.ref_token:null};}
  if(l.pipeline_stage!=='new'||l.last_contacted)throw new FocusError('Company already contacted.',409);
  const key=(await c.query('SELECT respondo_crm.contact_name_key($1) AS key',[l.company])).rows[0].key;
  await c.query("SELECT pg_advisory_xact_lock(hashtext('sales-contact:'||$1))",[key]);
  if(l.source_business_id)await c.query("SELECT pg_advisory_xact_lock(hashtext('sales-business:'||$1))",[l.source_business_id]);
  const exists=await c.query("SELECT 1 FROM respondo_crm.contact_exclusions WHERE (kind='name' AND key=$1) OR (kind='business' AND key=$2) LIMIT 1",[key,l.source_business_id]);
  if(exists.rowCount)throw new FocusError('This company has already been contacted or excluded.',409);
  const won=outcome==='monthly'||outcome==='yearly';let registry=null,token=null;
  if(!who.admin){
   registry=randomUUID();token=randomBytes(32).toString('hex');
   await c.query("INSERT INTO respondo_crm.companies(id,business_id,name,company_name_key,seller_id,status,ref_token,call_outcome,contacted_at,website,city) VALUES($1,$2,$3,$4,$5,$6,$7,$8,now(),$9,$10)",[registry,l.source_business_id,l.company,l.company.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim(),who.id,won?'callback':outcome==='lost'?'no_sale':'no_answer',token,outcome==='no_answer'?null:outcome,l.website||'',l.location||'']);
   await c.query("INSERT INTO respondo_crm.history(company_id,actor,status) VALUES($1,$2,$3)",[registry,who.id,outcome]);
  }
  await c.query("INSERT INTO respondo_crm.contact_exclusions(kind,key) VALUES('name',$1) ON CONFLICT DO NOTHING",[key]);
  if(l.source_business_id)await c.query("INSERT INTO respondo_crm.contact_exclusions(kind,key) VALUES('business',$1) ON CONFLICT DO NOTHING",[l.source_business_id]);
  await c.query("UPDATE respondo_crm.leads SET pipeline_stage=$3,subscription_plan=$4,last_contacted="+daySQL+",touch_count=touch_count+1,next_action=NULL,next_action_date=NULL,loss_reason=$5,registry_company_id=$6 WHERE id=$1 AND created_by=$2",[id,who.id,won?'closed_won':'closed_lost',won?outcome:null,won?null:outcome==='no_answer'?'No answer':'Lost',registry]);
  await c.query("INSERT INTO respondo_crm.sales_focus_calls(id,created_by,lead_id,company,outcome,registry_id) VALUES($1,$2,$3,$4,$5,$6)",[request,who.id,id,l.company,outcome,registry]);
  return {ok:true,ref_token:won?token:null};
 }));
}
