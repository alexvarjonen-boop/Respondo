import {randomUUID} from 'node:crypto';
import {PIPELINE_STAGES,CHANNELS,DEMO_STATUSES,PRIORITIES,SUBSCRIPTION_PLANS,ids,logTouch} from './public/sales-logic.js';

export const LEAD_CHOICES = Object.freeze({
  outreach_channel:ids(CHANNELS),
  pipeline_stage:ids(PIPELINE_STAGES),
  demo_status:ids(DEMO_STATUSES),
  priority:ids(PRIORITIES),
  email_status:['none','found','not_found'],
  sequence_status:['not_enrolled','drafted','sent','replied'],
  subscription_plan:ids(SUBSCRIPTION_PLANS)
});

export const leadSql = `
CREATE TABLE IF NOT EXISTS respondo_crm.leads (
 id uuid PRIMARY KEY,
 created_by text NOT NULL CHECK(btrim(created_by)<>''),
 company text NOT NULL CHECK(btrim(company)<>''),
 name text, email text, phone text, website text, address text, niche text, location text, source text,
 outreach_channel text CHECK(outreach_channel IN ('cold_call','instagram_dm','facebook_dm','linkedin_dm','email','referral','walk_in')),
 pipeline_stage text NOT NULL DEFAULT 'new' CHECK(pipeline_stage IN ('new','contacted','qualified','proposal_sent','negotiation','closed_won','closed_lost')),
 demo_status text NOT NULL DEFAULT 'not_offered' CHECK(demo_status IN ('not_offered','demo_promised','demo_built','demo_presented','demo_declined')),
 demo_url text, current_site_weaknesses text,
 touch_count integer NOT NULL DEFAULT 0 CHECK(touch_count>=0),
 replies integer NOT NULL DEFAULT 0 CHECK(replies>=0),
 calls_booked integer NOT NULL DEFAULT 0 CHECK(calls_booked>=0),
 priority text CHECK(priority IN ('low','medium','high','hot')),
 quoted_price numeric(12,2) CHECK(quoted_price>=0),
 last_contacted date, next_action text, next_action_date date,
 decision_maker boolean DEFAULT false, loss_reason text, notes text,
 registry_company_id text REFERENCES respondo_crm.companies(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE respondo_crm.leads ADD COLUMN IF NOT EXISTS source_business_id text;
ALTER TABLE respondo_crm.leads ADD COLUMN IF NOT EXISTS lead_score integer CHECK(lead_score BETWEEN 0 AND 100);
ALTER TABLE respondo_crm.leads ADD COLUMN IF NOT EXISTS sales_fit_evidence jsonb;
ALTER TABLE respondo_crm.leads ADD COLUMN IF NOT EXISTS sales_fit_scored_at timestamptz;
ALTER TABLE respondo_crm.leads ADD COLUMN IF NOT EXISTS sales_fit_version text;
ALTER TABLE respondo_crm.leads ADD COLUMN IF NOT EXISTS sales_confirmed_interest text CHECK(sales_confirmed_interest IN ('interested','not_interested','unknown'));
CREATE INDEX IF NOT EXISTS sales_leads_fit_idx ON respondo_crm.leads(created_by,lead_score DESC NULLS LAST);

ALTER TABLE respondo_crm.leads ADD COLUMN IF NOT EXISTS subscription_plan text CHECK(subscription_plan IN ('monthly','yearly'));
ALTER TABLE respondo_crm.leads ADD COLUMN IF NOT EXISTS demo_status_changed_at timestamptz;
ALTER TABLE respondo_crm.leads ADD COLUMN IF NOT EXISTS won_at timestamptz;
CREATE OR REPLACE FUNCTION respondo_crm.lead_demo_clock() RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, pg_temp AS $demo_clock$
 BEGIN
  IF TG_OP='INSERT' THEN
   NEW.demo_status_changed_at=CASE WHEN NEW.demo_status<>'not_offered' THEN now() ELSE NULL END;
   NEW.won_at=CASE WHEN NEW.pipeline_stage='closed_won' THEN now() ELSE NULL END;
  ELSE
   IF NEW.demo_status IS DISTINCT FROM OLD.demo_status THEN
    NEW.demo_status_changed_at=CASE WHEN NEW.demo_status<>'not_offered' THEN now() ELSE NULL END;
   ELSE NEW.demo_status_changed_at=OLD.demo_status_changed_at;
   END IF;
   IF NEW.pipeline_stage IS DISTINCT FROM OLD.pipeline_stage THEN
    NEW.won_at=CASE WHEN NEW.pipeline_stage='closed_won' THEN now() ELSE NULL END;
   ELSE NEW.won_at=OLD.won_at;
   END IF;
  END IF;
  RETURN NEW;
 END;
$demo_clock$;
DROP TRIGGER IF EXISTS lead_demo_clock ON respondo_crm.leads;
CREATE TRIGGER lead_demo_clock BEFORE INSERT OR UPDATE ON respondo_crm.leads
 FOR EACH ROW EXECUTE FUNCTION respondo_crm.lead_demo_clock();
CREATE UNIQUE INDEX IF NOT EXISTS sales_leads_source_business_idx ON respondo_crm.leads(created_by,source_business_id) WHERE source_business_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS sales_leads_creator_updated_idx ON respondo_crm.leads(created_by,updated_at DESC,id);
CREATE INDEX IF NOT EXISTS sales_leads_stage_idx ON respondo_crm.leads(created_by,pipeline_stage);
CREATE INDEX IF NOT EXISTS sales_leads_next_action_idx ON respondo_crm.leads(created_by,next_action_date);
CREATE INDEX IF NOT EXISTS sales_leads_registry_idx ON respondo_crm.leads(registry_company_id);
ALTER TABLE respondo_crm.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE respondo_crm.leads FORCE ROW LEVEL SECURITY;
REVOKE ALL ON respondo_crm.leads FROM PUBLIC;
DROP POLICY IF EXISTS lead_read ON respondo_crm.leads;
DROP POLICY IF EXISTS lead_insert ON respondo_crm.leads;
DROP POLICY IF EXISTS lead_update ON respondo_crm.leads;
DROP POLICY IF EXISTS lead_delete ON respondo_crm.leads;
CREATE POLICY lead_read ON respondo_crm.leads FOR SELECT USING (
 created_by = nullif(current_setting('respondo.lead_actor',true),'')
 OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')
);
CREATE POLICY lead_insert ON respondo_crm.leads FOR INSERT WITH CHECK (
 created_by = nullif(current_setting('respondo.lead_actor',true),'')
);
CREATE POLICY lead_update ON respondo_crm.leads FOR UPDATE USING (
 created_by = nullif(current_setting('respondo.lead_actor',true),'')
 OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')
) WITH CHECK (
 created_by = nullif(current_setting('respondo.lead_actor',true),'')
 OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')
);
CREATE POLICY lead_delete ON respondo_crm.leads FOR DELETE USING (
 created_by = nullif(current_setting('respondo.lead_actor',true),'')
 OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')
);
CREATE OR REPLACE FUNCTION respondo_crm.lead_update_guard() RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, pg_temp AS $lead_guard$
 BEGIN
  IF NEW.created_by IS DISTINCT FROM OLD.created_by THEN
   RAISE EXCEPTION 'Lead creator is immutable';
  END IF;
  NEW.updated_at=now();
  RETURN NEW;
 END;
$lead_guard$;
DROP TRIGGER IF EXISTS lead_update_guard ON respondo_crm.leads;
CREATE TRIGGER lead_update_guard BEFORE UPDATE ON respondo_crm.leads
 FOR EACH ROW EXECUTE FUNCTION respondo_crm.lead_update_guard();

-- Shared search-only identity index. No seller's private lead data is returned.
-- Keep it separate from permanent contact exclusions so owners can still call.
CREATE TABLE IF NOT EXISTS respondo_crm.pipeline_search_exclusions (
 lead_id uuid NOT NULL REFERENCES respondo_crm.leads(id) ON DELETE CASCADE,
 kind text NOT NULL CHECK(kind IN ('name','business')),
 key text NOT NULL CHECK(key<>''),
 PRIMARY KEY(lead_id,kind,key)
);
ALTER TABLE respondo_crm.pipeline_search_exclusions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON respondo_crm.pipeline_search_exclusions FROM PUBLIC;
CREATE INDEX IF NOT EXISTS pipeline_search_exclusions_lookup ON respondo_crm.pipeline_search_exclusions(kind,key);
CREATE OR REPLACE FUNCTION respondo_crm.sync_pipeline_search_exclusions() RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, pg_temp AS $pipeline_search$
 BEGIN
  DELETE FROM respondo_crm.pipeline_search_exclusions WHERE lead_id=NEW.id;
  INSERT INTO respondo_crm.pipeline_search_exclusions(lead_id,kind,key)
   SELECT NEW.id,v.kind,v.key FROM (VALUES
    ('name',respondo_crm.contact_name_key(NEW.company)),
    ('business',NEW.source_business_id)
   ) AS v(kind,key) WHERE coalesce(v.key,'')<>'' ON CONFLICT DO NOTHING;
  RETURN NEW;
 END;
 $pipeline_search$;
DROP TRIGGER IF EXISTS sync_pipeline_search_exclusions ON respondo_crm.leads;
CREATE TRIGGER sync_pipeline_search_exclusions AFTER INSERT OR UPDATE OF company,source_business_id
 ON respondo_crm.leads FOR EACH ROW EXECUTE FUNCTION respondo_crm.sync_pipeline_search_exclusions();
-- initSales runs in an internal transaction. Temporarily use the existing
-- server-only administrator read scope to backfill ALL previously saved leads.
SELECT set_config('respondo.lead_actor','admin',true),set_config('respondo.lead_admin','true',true);
INSERT INTO respondo_crm.pipeline_search_exclusions(lead_id,kind,key)
 SELECT l.id,v.kind,v.key FROM respondo_crm.leads l CROSS JOIN LATERAL
 (VALUES ('name',respondo_crm.contact_name_key(l.company)),('business',l.source_business_id)) AS v(kind,key)
 WHERE coalesce(v.key,'')<>'' ON CONFLICT DO NOTHING;
SELECT set_config('respondo.lead_actor','',true),set_config('respondo.lead_admin','false',true);
`;

const textFields = Object.freeze({
  name:200,email:320,phone:80,company:300,website:2048,address:1000,niche:300,location:300,source:300,
  demo_slug:100,demo_url:2048,current_site_weaknesses:20000,next_action:2000,loss_reason:2000,notes:20000
});
const counters = ['touch_count','replies','calls_booked','sequence_step'];
const dates = ['last_contacted','next_action_date'];
const allowed = new Set([...Object.keys(textFields),...Object.keys(LEAD_CHOICES),...counters,...dates,'quoted_price','decision_maker','lead_score','reviews']);
export class LeadInputError extends Error {
  constructor(message){super(message);this.name='LeadInputError';this.status=400;}
}
const invalid = field => {throw new LeadInputError('Virheellinen liidikenttä: '+field);};
export function validateLead(input,{creating=false}={}) {
  if(!input||typeof input!=='object'||Array.isArray(input))throw new LeadInputError('Anna liidin tiedot.');
  const result={};
  for(const [key,value] of Object.entries(input)){
    if(!allowed.has(key))invalid(key);
    if(Object.hasOwn(textFields,key)){
      if(value===null&&key!=='company'){result[key]=null;continue;}
      if(typeof value!=='string'||value.length>textFields[key])invalid(key);
      const clean=value.trim();
      if(key==='company'&&!clean)invalid(key);
      if(key==='demo_slug'&&!/^[a-z0-9][a-z0-9-]{0,99}$/.test(clean))invalid(key);
      result[key]=clean||null;
    }else if(Object.hasOwn(LEAD_CHOICES,key)){
      if(value===null&&['priority','outreach_channel','subscription_plan'].includes(key)){result[key]=null;continue;}
      if(!LEAD_CHOICES[key].includes(value))invalid(key);
      result[key]=value;
    }else if(counters.includes(key)){
      if(!Number.isInteger(value)||value<0||value>2147483647)invalid(key);
      result[key]=value;
    }else if(key==='lead_score'){
      if(value!==null&&(!Number.isInteger(value)||value<0||value>100))invalid(key);
      result[key]=value;
    }else if(key==='reviews'){
      if(!Array.isArray(value)||value.length>100)invalid(key);
      for(const r of value){if(!r||typeof r!=='object'||Array.isArray(r)||Object.keys(r).some(k=>!['author','rating','text','relative_time'].includes(k))||!Number.isFinite(r.rating)||r.rating<0||r.rating>5||['author','text','relative_time'].some(k=>typeof r[k]!=='string'||r[k].length>(k==='text'?10000:300)))invalid(key);}
      result[key]=JSON.stringify(value);
    }else if(dates.includes(key)){
      if(value===null){result[key]=null;continue;}
      if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||value.startsWith('0000-'))invalid(key);
      const parsed=new Date(value+'T00:00:00Z');
      if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==value)invalid(key);
      result[key]=value;
    }else if(key==='decision_maker'){
      if(value!==null&&typeof value!=='boolean')invalid(key);
      result[key]=value;
    }else if(key==='quoted_price'){
      if(value===null){result[key]=null;continue;}
      if(typeof value!=='number'||!Number.isFinite(value)||value<0||value>9999999999.99||Math.abs(value*100-Math.round(value*100))>0.0001)invalid(key);
      result[key]=value.toFixed(2);
    }
  }
  if(creating&&!result.company)invalid('company');
  return result;
}

function identity(sales){
  if(!sales||typeof sales.id!=='string'||!sales.id.trim()||typeof sales.admin!=='boolean'||(sales.id==='admin')!==sales.admin)throw new Error('Authenticated Sales actor required');
  return {id:sales.id,admin:sales.admin};
}
// Identity is derived exclusively from the existing server-side req.sales object.
// Transaction-local variables reset at COMMIT/ROLLBACK, including pooled connections.
export async function withLeadActor(pool,sales,fn){
  const who=identity(sales);
  const c=await pool.connect();
  try{
    await c.query('BEGIN');
    await c.query("SELECT set_config('respondo.lead_actor',$1,true),set_config('respondo.lead_admin',$2,true)",[who.id,String(who.admin)]);
    const result=await fn(c,who);
    await c.query('COMMIT');
    return result;
  }catch(e){try{await c.query('ROLLBACK');}catch{}throw e;}finally{c.release();}
}
// Explicit ownership filters also protect against a privileged PostgreSQL role
// with BYPASSRLS. No client-supplied identity/role/creator is accepted.
const scope='(created_by=$1 OR $2::boolean)';
const validId=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
export async function listLeads(pool,sales,{limit=100,offset=0}={}){
  if(!Number.isInteger(limit)||limit<1||limit>200||!Number.isInteger(offset)||offset<0||offset>100000)throw new LeadInputError('Virheellinen sivutus.');
  return withLeadActor(pool,sales,async(c,who)=>{
    const r=await c.query('SELECT * FROM respondo_crm.leads WHERE '+scope+' ORDER BY updated_at DESC,id LIMIT $3 OFFSET $4',[who.id,who.admin,limit,offset]);
    return r.rows;
  });
}
export async function getLead(pool,sales,id){
  if(!validId(id))return null;
  return withLeadActor(pool,sales,async(c,who)=>(await c.query('SELECT * FROM respondo_crm.leads WHERE '+scope+' AND id=$3',[who.id,who.admin,id])).rows[0]||null);
}
export async function createLead(pool,sales,input){
  const fields=Object.entries(validateLead(input,{creating:true}));
  return withLeadActor(pool,sales,async(c,who)=>{
    const cols=['id','created_by',...fields.map(([k])=>k)];
    const vals=[randomUUID(),who.id,...fields.map(([,v])=>v)];
    const r=await c.query('INSERT INTO respondo_crm.leads ('+cols.join(',')+') VALUES ('+vals.map((_,i)=>'$'+(i+1)).join(',')+') RETURNING *',vals);
    return r.rows[0];
  });
}
export async function updateLead(pool,sales,id,input){
  const fields=Object.entries(validateLead(input));
  if(!validId(id))return null;
  if(!fields.length)return getLead(pool,sales,id);
  return withLeadActor(pool,sales,async(c,who)=>{
    const updates=fields.map(([k],i)=>k+'=$'+(i+4));
    const r=await c.query('UPDATE respondo_crm.leads SET '+updates.join(',')+' WHERE '+scope+' AND id=$3 RETURNING *',[who.id,who.admin,id,...fields.map(([,v])=>v)]);
    return r.rows[0]||null;
  });
}
export async function recordLeadTouch(pool,sales,id,now=new Date()){
  if(!validId(id))return null;
  return withLeadActor(pool,sales,async(c,who)=>{
    const row=(await c.query('SELECT * FROM respondo_crm.leads WHERE '+scope+' AND id=$3 FOR UPDATE',[who.id,who.admin,id])).rows[0];
    if(!row)return null;
    const touch=logTouch(row,now);
    const data=validateLead({touch_count:touch.touch_count,last_contacted:touch.last_contacted,next_action_date:touch.next_action_date,pipeline_stage:touch.pipeline_stage});
    return (await c.query('UPDATE respondo_crm.leads SET touch_count=$4,last_contacted=$5,next_action_date=$6,pipeline_stage=$7 WHERE '+scope+' AND id=$3 RETURNING *',[who.id,who.admin,id,data.touch_count,data.last_contacted,data.next_action_date,data.pipeline_stage])).rows[0]||null;
  });
}
export async function deleteLead(pool,sales,id){
  if(!validId(id))return false;
  return withLeadActor(pool,sales,async(c,who)=>{
    const r=await c.query('DELETE FROM respondo_crm.leads WHERE '+scope+' AND id=$3 RETURNING id',[who.id,who.admin,id]);
    return r.rowCount===1;
  });
}
export function mountLeadRoutes(api,pool){
  const handle=fn=>async(req,res,next)=>{
    try{await fn(req,res);}catch(e){if(e instanceof LeadInputError)return res.status(400).json({error:e.message});if(e.code==='23503')return res.status(409).json({error:'Liidiä ei voitu poistaa tietokannan viittauksen vuoksi. Ota yhteyttä ylläpitäjään.'});next(e);}
  };
  const missing=res=>res.status(404).json({error:'Liidiä ei löytynyt.'});
  api.get('/leads',handle(async(req,res)=>res.json({leads:await listLeads(pool,req.sales,{limit:Number(req.query.limit??100),offset:Number(req.query.offset??0)})})));
  api.get('/leads/:id',handle(async(req,res)=>{const lead=await getLead(pool,req.sales,req.params.id);return lead?res.json(lead):missing(res);}));
  api.post('/leads',handle(async(req,res)=>res.status(201).json(await createLead(pool,req.sales,req.body))));
  api.post('/leads/:id/touch',handle(async(req,res)=>{const lead=await recordLeadTouch(pool,req.sales,req.params.id);return lead?res.json(lead):missing(res);}));
  api.patch('/leads/:id',handle(async(req,res)=>{const lead=await updateLead(pool,req.sales,req.params.id,req.body);return lead?res.json(lead):missing(res);}));
  api.delete('/leads/:id',handle(async(req,res)=>await deleteLead(pool,req.sales,req.params.id)?res.json({ok:true}):missing(res)));
}
