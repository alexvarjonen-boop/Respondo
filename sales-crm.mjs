import express from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import rateLimit from 'express-rate-limit';
import {fileURLToPath} from 'node:url';
import {growthSql,mountGrowth} from './sales-growth.mjs';
import {agencyCandidate,looseName} from './sales-discovery.mjs';
import { SALES_ROUTES, canAccessSalesRoute } from './public/sales-routes.js';
import { leadSql,mountLeadRoutes } from './sales-leads.mjs';
import { projectSql,mountProjectRoutes } from './sales-projects.mjs';
import { mountPipelineRoutes } from './sales-pipeline.mjs';
import { qaSql,mountQARoutes } from './sales-delivery-qa.mjs';
import { brandStorySql,mountBrandStoryRoutes } from './sales-brand-story.mjs';
import { offerProofSql,mountOfferProofRoutes } from './sales-offer-proof.mjs';
import { outreachCallSql,mountOutreachCallRoutes } from './sales-outreach-call.mjs';
import { mountCallQueueRoutes } from './sales-call-queue.mjs';
import {focusSql,mountFocusRoutes} from './sales-focus.mjs';
import { mountWriteOutreachRoutes } from './sales-write-outreach.mjs';
import { mountWriteSalesSectionRoutes } from './sales-write-section.mjs';
import { mountObjectionContentRoutes } from './sales-objection-content.mjs';
import { mountOnboardingFormRoutes } from './sales-onboarding-form.mjs';
import { mountPerformanceInsightRoutes } from './sales-performance-insight.mjs';
import {outreachFlowSql} from './sales-outreach-flow-schema.mjs';
import {mountOutreachFlow} from './sales-outreach-flow.mjs';
import {automaticOutreachSql} from './sales-automatic-outreach-model.mjs';
import {mountAutomaticOutreachRoutes} from './sales-automatic-outreach.mjs';
import {sampleSql,mountSampleRoutes} from './sales-sample-data.mjs';
import { dailySql,mountDailyRoutes } from './sales-daily.mjs';
import { assistantSql,mountAssistantRoutes } from './sales-assistant.mjs';
import {salesAuthSql,isPrivateSalesAsset,pageAccess,mountSellerReset,validSellerPassword} from './sales-auth.mjs';

const random = () => crypto.randomBytes(32).toString('hex');
const digest = value => crypto.createHash('sha256').update(value).digest('hex');
const string = (v, max=200) => typeof v==='string' ? v.trim().slice(0,max) : '';
const outcomes=new Set(['monthly','yearly','lost','demo']);
const outcomeLabel={monthly:'Kuukausitilaus',yearly:'Vuositilaus',lost:'Ei kauppaa',demo:'Demo'};
export const nameKey=v=>string(v,200).normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
const states = new Set(['reserved','no_answer','no_sale','callback','trial','sale','do_not_call']);
const cookie = (req,key) => (req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(key+'='))?.slice(key.length+1)||'';
const cookieOptions = {httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax'};
const sessionCookie='respondo_sales_session';
const referralCookie='respondo_sales_ref';
const invitationCookie='respondo_sales_invitation';
const invitationOptions={...cookieOptions,path:'/',sameSite:'strict'};
const validInvite=token=>typeof token==='string'&&/^[a-f0-9]{64}$/.test(token);
const normalizeUsername=value=>typeof value==='string'?value.trim().toLowerCase():'';
const validUsername=value=>/^[a-z0-9][a-z0-9._-]{2,31}$/.test(value);
export function businessKey(value) {
  const x=string(value,30).replace(/\s/g,'');
  if(!/^\d{7}-\d$/.test(x)) return '';
  const weights=[7,9,10,5,8,4,2];
  const remainder=weights.reduce((sum,w,i)=>sum+w*Number(x[i]),0)%11;
  return remainder!==1 && Number(x[8])===(remainder===0?0:11-remainder)?x:'';
}
export const commissionCents = interval => interval==='month'?5000:interval==='year'?10000:0;
const enabled = () => process.env.SALES_CRM_ENABLED==='1';
const sql = `
CREATE SCHEMA IF NOT EXISTS respondo_crm;
REVOKE ALL ON SCHEMA respondo_crm FROM PUBLIC;
CREATE TABLE IF NOT EXISTS respondo_crm.sellers (
 id text PRIMARY KEY, name text NOT NULL, email text UNIQUE NOT NULL, password_hash text,
 invite_hash text UNIQUE, invite_until timestamptz, active boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE respondo_crm.sellers ADD COLUMN IF NOT EXISTS username text;
CREATE UNIQUE INDEX IF NOT EXISTS sellers_username_unique ON respondo_crm.sellers(username) WHERE username IS NOT NULL;
CREATE TABLE IF NOT EXISTS respondo_crm.sessions (
 token_hash text PRIMARY KEY, seller_id text NOT NULL REFERENCES respondo_crm.sellers(id),
 expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS respondo_crm.companies (
 id text PRIMARY KEY, business_id text UNIQUE NOT NULL, name text NOT NULL, city text NOT NULL DEFAULT '',
 website text NOT NULL DEFAULT '', seller_id text NOT NULL REFERENCES respondo_crm.sellers(id),
 status text NOT NULL CHECK (status IN ('reserved','no_answer','no_sale','callback','trial','sale','do_not_call')),
 reserved_until timestamptz, callback_at timestamptz, notes text NOT NULL DEFAULT '',
 ref_token text UNIQUE NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS respondo_crm.history (
 id bigserial PRIMARY KEY, company_id text NOT NULL REFERENCES respondo_crm.companies(id),
 actor text NOT NULL, status text NOT NULL, notes text NOT NULL DEFAULT '', at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS respondo_crm.attributions (
 subscription_id text PRIMARY KEY, company_id text NOT NULL REFERENCES respondo_crm.companies(id),
 seller_id text NOT NULL REFERENCES respondo_crm.sellers(id), customer_id text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(), subscription_status text NOT NULL DEFAULT 'trialing'
);
CREATE TABLE IF NOT EXISTS respondo_crm.commissions (
 company_id text PRIMARY KEY REFERENCES respondo_crm.companies(id),
 seller_id text NOT NULL REFERENCES respondo_crm.sellers(id), subscription_id text UNIQUE NOT NULL,
 invoice_id text UNIQUE NOT NULL, charge_id text UNIQUE NOT NULL, cents int NOT NULL CHECK(cents IN (5000,10000)),
 state text NOT NULL CHECK(state IN ('confirmed','reversed','paid','review')),
 confirmed_at timestamptz NOT NULL DEFAULT now(), paid_at timestamptz
);
ALTER TABLE respondo_crm.companies ALTER COLUMN business_id DROP NOT NULL;
ALTER TABLE respondo_crm.companies ADD COLUMN IF NOT EXISTS call_outcome text;
DO $sales_demo_outcome$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid='respondo_crm.companies'::regclass AND conname='companies_call_outcome_v2_check') THEN
  ALTER TABLE respondo_crm.companies DROP CONSTRAINT IF EXISTS companies_call_outcome_check;
  ALTER TABLE respondo_crm.companies ADD CONSTRAINT companies_call_outcome_v2_check CHECK(call_outcome IN ('monthly','yearly','lost','demo'));
 END IF;
END
$sales_demo_outcome$;
ALTER TABLE respondo_crm.companies ADD COLUMN IF NOT EXISTS contacted_at timestamptz;
ALTER TABLE respondo_crm.companies ADD COLUMN IF NOT EXISTS registry_archived_at timestamptz;
ALTER TABLE respondo_crm.companies ADD COLUMN IF NOT EXISTS company_name_key text;
UPDATE respondo_crm.companies SET company_name_key=lower(regexp_replace(btrim(name),'[[:space:]]+',' ','g')) WHERE company_name_key IS NULL;
UPDATE respondo_crm.companies c SET call_outcome=CASE WHEN p.cents=10000 THEN 'yearly' ELSE 'monthly' END,contacted_at=coalesce(c.contacted_at,c.updated_at) FROM respondo_crm.commissions p WHERE p.company_id=c.id AND c.call_outcome IS NULL;
UPDATE respondo_crm.companies SET call_outcome='lost',contacted_at=coalesce(contacted_at,updated_at) WHERE status IN ('no_sale','do_not_call') AND call_outcome IS NULL;
CREATE INDEX IF NOT EXISTS sales_company_key ON respondo_crm.companies(company_name_key);
CREATE INDEX IF NOT EXISTS sales_history_company ON respondo_crm.history(company_id,at DESC);
CREATE INDEX IF NOT EXISTS sales_company_name ON respondo_crm.companies(lower(name));

CREATE TABLE IF NOT EXISTS respondo_crm.contact_exclusions (
 kind text NOT NULL CHECK(kind IN ('name','business')), key text NOT NULL CHECK(key<>''),
 PRIMARY KEY(kind,key)
);
ALTER TABLE respondo_crm.contact_exclusions ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION respondo_crm.contact_name_key(value text) RETURNS text
 LANGUAGE sql IMMUTABLE SET search_path = pg_catalog, pg_temp AS $contact_name$
 SELECT left(regexp_replace(regexp_replace(lower(translate(coalesce(value,''),'äöåÄÖÅ','aoaAOA')),'\\m(oyj|oy|abp|ab|ky|ay|ltd|osuuskunta)\\M',' ','g'),'[^a-z0-9]+','','g'),200)
 $contact_name$;
INSERT INTO respondo_crm.contact_exclusions(kind,key)
 SELECT 'business',business_id FROM respondo_crm.companies WHERE coalesce(business_id,'')<>'' ON CONFLICT DO NOTHING;
INSERT INTO respondo_crm.contact_exclusions(kind,key)
 SELECT 'name',respondo_crm.contact_name_key(company_name_key) FROM respondo_crm.companies
 WHERE respondo_crm.contact_name_key(company_name_key)<>'' ON CONFLICT DO NOTHING;
CREATE OR REPLACE FUNCTION respondo_crm.remember_contact_exclusion() RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, pg_temp AS $contact_trigger$
 BEGIN
 IF TG_OP<>'INSERT' THEN
  INSERT INTO respondo_crm.contact_exclusions(kind,key)
   SELECT 'business',OLD.business_id WHERE coalesce(OLD.business_id,'')<>'' ON CONFLICT DO NOTHING;
  INSERT INTO respondo_crm.contact_exclusions(kind,key)
   SELECT 'name',respondo_crm.contact_name_key(OLD.company_name_key)
   WHERE respondo_crm.contact_name_key(OLD.company_name_key)<>'' ON CONFLICT DO NOTHING;
 END IF;
 IF TG_OP<>'DELETE' THEN
  INSERT INTO respondo_crm.contact_exclusions(kind,key)
   SELECT 'business',NEW.business_id WHERE coalesce(NEW.business_id,'')<>'' ON CONFLICT DO NOTHING;
  INSERT INTO respondo_crm.contact_exclusions(kind,key)
   SELECT 'name',respondo_crm.contact_name_key(NEW.company_name_key)
   WHERE respondo_crm.contact_name_key(NEW.company_name_key)<>'' ON CONFLICT DO NOTHING;
  RETURN NEW;
 END IF;
 RETURN OLD;
 END;
 $contact_trigger$;
DROP TRIGGER IF EXISTS remember_contact_exclusion ON respondo_crm.companies;
CREATE TRIGGER remember_contact_exclusion AFTER INSERT OR UPDATE OF business_id,company_name_key OR DELETE
 ON respondo_crm.companies FOR EACH ROW EXECUTE FUNCTION respondo_crm.remember_contact_exclusion();
ALTER TABLE respondo_crm.sellers ADD COLUMN IF NOT EXISTS termination_requested_at timestamptz;
ALTER TABLE respondo_crm.sellers ENABLE ROW LEVEL SECURITY;
ALTER TABLE respondo_crm.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE respondo_crm.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE respondo_crm.history ENABLE ROW LEVEL SECURITY;
ALTER TABLE respondo_crm.attributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE respondo_crm.commissions ENABLE ROW LEVEL SECURITY;
CREATE TABLE IF NOT EXISTS respondo_crm.onboarding (
 id text PRIMARY KEY, token_hash text UNIQUE, expires_at timestamptz NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(), submitted_at timestamptz,
 name text, email text, address text, business_id text, billing_method text,
 CHECK (billing_method IS NULL OR billing_method IN ('company','invoicing_service'))
);
ALTER TABLE respondo_crm.onboarding ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA respondo_crm FROM PUBLIC;
${growthSql}
${leadSql}
${projectSql}
${qaSql}
${brandStorySql}
${offerProofSql}
${outreachCallSql}
${dailySql}
${assistantSql}
${salesAuthSql}
${sampleSql}
${automaticOutreachSql}
${outreachFlowSql}
${focusSql}
-- Existing deployments have restrictive foreign keys. Migrate only the
-- three known lead-owned child tables; leave customer projects intact.
DO $lead_child_cascade$
DECLARE f record; cols text;
BEGIN
 FOR f IN SELECT conname,conrelid FROM pg_constraint
   WHERE contype='f' AND confrelid='respondo_crm.leads'::regclass
   AND conrelid IN ('respondo_crm.outreach'::regclass,'respondo_crm.call_logs'::regclass,'respondo_crm.outreach_emails'::regclass)
   AND confdeltype IN ('a','r')
   AND ((conrelid='respondo_crm.outreach'::regclass AND conname='outreach_lead_id_fkey')
     OR (conrelid='respondo_crm.call_logs'::regclass AND conname='call_logs_lead_id_fkey')
     OR (conrelid='respondo_crm.outreach_emails'::regclass AND conname='outreach_emails_created_by_lead_id_fkey'))
 LOOP
   -- Keep the original constraint name and exact owner/lead reference columns.
   -- Known definitions have no deferral or ON UPDATE action.
   IF f.conrelid='respondo_crm.outreach_emails'::regclass THEN
     cols:='FOREIGN KEY (created_by, lead_id) REFERENCES respondo_crm.leads(created_by,id) ON DELETE CASCADE';
   ELSE
     cols:='FOREIGN KEY (lead_id) REFERENCES respondo_crm.leads(id) ON DELETE CASCADE';
   END IF;
   EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I, ADD CONSTRAINT %I %s',f.conrelid::regclass,f.conname,f.conname,cols);
 END LOOP;
END
$lead_child_cascade$;
`;
export async function initSales(pool) {
  if(!enabled()||!pool) return;
  const c=await pool.connect();
  try { await c.query('BEGIN'); await c.query("SELECT pg_advisory_xact_lock(hashtext('respondo_crm_v1'))"); await c.query(sql); await c.query('COMMIT'); }
  catch(e){await c.query('ROLLBACK');throw e;} finally{c.release();}
}
const transaction=async(pool,fn)=>{const c=await pool.connect();try{await c.query('BEGIN');const r=await fn(c);await c.query('COMMIT');return r;}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}};
const err=(res,status,error)=>res.status(status).json({error});
const actor=req=>req.sales.admin?'admin':req.sales.id;
const log=(c,id,who,status,notes='')=>c.query('INSERT INTO respondo_crm.history(company_id,actor,status,notes) VALUES($1,$2,$3,$4)',[id,who,status,notes]);
export function mountSales(app,{pool,stripe,ownerAuth,ownerOnly,base,fetchPublicHtml,sendReset}) {
  // Block direct static access even when Sales is disabled.
  if(!enabled()||!pool){app.use((req,res,next)=>isPrivateSalesAsset(req.path)?res.sendStatus(404):next());return;}
  const router=express.Router();
  const api=express.Router();
  const page=fileURLToPath(new URL('./public/sales.html',import.meta.url));
  const authPage=fileURLToPath(new URL('./public/sales-auth.html',import.meta.url));
  const clearSession=res=>{res.clearCookie(sessionCookie,{...cookieOptions,path:'/'});res.clearCookie(sessionCookie,{...cookieOptions,path:'/api/sales-crm'});};
  const authenticate=async(req,res,next)=>{
    const token=cookie(req,sessionCookie);
    if(token){
      const r=await pool.query('SELECT s.id,s.name,s.email,s.termination_requested_at,s.role,s.username FROM respondo_crm.sessions x JOIN respondo_crm.sellers s ON s.id=x.seller_id WHERE x.token_hash=$1 AND x.expires_at>now() AND s.active',[digest(token)]);
      if(!r.rowCount){clearSession(res);return err(res,401,'Your session has expired. Sign in again.');}
      if(r.rows[0].role!=='user')return err(res,403,'You do not have access to Respondo Sales.');
      req.sales={...r.rows[0],role:'user',admin:false};return next();
    }
    return ownerAuth(req,res,()=>{if(req.user?.role==='agent')return err(res,403,'You do not have access to Respondo Sales.');return ownerOnly(req,res,()=>{req.sales={id:'admin',name:'Ylläpitäjä',role:'admin',admin:true};next();});});
  };
  const guard=pageAccess(authenticate);
  const authScreen=(req,res)=>{res.set({'X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-store','Referrer-Policy':'no-referrer'});res.sendFile(authPage);};
  const invitationExists=async token=>validInvite(token)&&Boolean((await pool.query("SELECT id FROM respondo_crm.sellers WHERE invite_hash=$1 AND invite_until>now() AND active AND role='user' AND password_hash IS NULL",[digest(token)])).rowCount);
  router.get(['/sign-in','/forgot-password','/reset-password','/no-access','/onboarding'],authScreen);
  router.get('/register',async(req,res)=>{
    res.set({'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex, nofollow'});
    if(!await invitationExists(cookie(req,invitationCookie))){
      res.clearCookie(invitationCookie,invitationOptions);
      return res.redirect(303,'/sales/sign-in');
    }
    return authScreen(req,res);
  });
  // Internal material is outside public/ and requires the same Sales session as the CRM.
  router.get('/brand-production',guard,(req,res)=>{
    res.sendFile(fileURLToPath(new URL('./private-sales-brand-production.html',import.meta.url)));
  });
  router.get('/brand-kit',guard,(req,res)=>{
    res.sendFile(fileURLToPath(new URL('./private-sales-brand-kit.html',import.meta.url)));
  });
  router.get(SALES_ROUTES.map(route=>route.path),guard,(req,res)=>{
    const route=SALES_ROUTES.find(r=>r.path===(req.path.replace(/\/+$/,'')||'/'));
    if(!canAccessSalesRoute(route,req.sales))return res.redirect(303,'/sales/no-access');
    res.sendFile(page);
  });
  // Prevent direct static serving of the application shell or scripts to visitors.
  app.use((req,res,next)=>{
   if(!isPrivateSalesAsset(req.path))return next();
   if(req.path==='/sales-auth.html')return res.redirect(303,'/sales/sign-in');
   return guard(req,res,next);
  });
  router.get('/ref/:token',async(req,res)=>{
    const token=string(req.params.token,64);
    if(!/^[a-f0-9]{64}$/.test(token))return res.sendStatus(404);
    const r=await pool.query("UPDATE respondo_crm.companies c SET link_clicks=link_clicks+1,last_link_click_at=now() FROM respondo_crm.sellers s WHERE c.seller_id=s.id AND c.ref_token=$1 AND s.active AND c.status NOT IN ('do_not_call','sale') AND (c.status<>'reserved' OR c.reserved_until IS NULL OR c.reserved_until>now()) RETURNING c.id",[token]);
    if(!r.rowCount)return res.sendStatus(404);
    res.cookie(referralCookie,token,{...cookieOptions,path:'/',maxAge:30*86400000});
    return res.redirect(303,'/tilaus');
  });
  router.use((req,res)=>res.sendStatus(404));
  app.use('/sales',router);
  api.use((req,res,next)=>{
    res.set('Cache-Control','no-store');
    if(!['GET','HEAD','OPTIONS'].includes(req.method)){
      let ok=false;
      try{const o=new URL(req.headers.origin);const allowed=new Set([new URL(base).origin,'https://respondoai.fi','https://www.respondoai.fi']);ok=allowed.has(o.origin)&&req.headers['sec-fetch-site']!=='cross-site';}catch{}
      if(!ok||!req.is('application/json'))return err(res,403,'Pyyntö estetty.');
    }
    next();
  });
  const limiter=rateLimit({windowMs:15*60000,limit:15,standardHeaders:true,legacyHeaders:false});
  api.post('/onboarding/submit',limiter,async(req,res)=>{
    const b=req.body||{};
    const token=typeof b.token==='string'?b.token:'';
    const name=string(b.name,150),email=string(b.email,254).toLowerCase(),address=string(b.address,400);
    const rawBusiness=string(b.businessId,30),businessId=rawBusiness?businessKey(rawBusiness):null;
    const billing=string(b.billingMethod,40);
    if(!/^[a-f0-9]{64}$/.test(token)||!name||!address||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||[b.name,b.address,b.email,b.businessId].some(v=>typeof v!=='string')||b.name.length>150||b.address.length>400||b.email.length>254||b.businessId.length>30||!['company','invoicing_service'].includes(billing)||(rawBusiness&&!businessId)||(billing==='company'&&!businessId)||b.privacyRead!==true)
      return err(res,400,'Tarkista pakolliset kentät, sähköposti, Y-tunnus ja tietosuojatiedot.');
    const r=await pool.query(`UPDATE respondo_crm.onboarding SET token_hash=NULL,submitted_at=now(),name=$1,email=$2,address=$3,business_id=$4,billing_method=$5 WHERE token_hash=$6 AND expires_at>now() AND submitted_at IS NULL RETURNING id`,[name,email,address,businessId,billing,digest(token)]);
    if(!r.rowCount)return err(res,410,'Kutsu on vanhentunut tai jo käytetty. Pyydä uusi linkki Respondo AI:lta.');
    return res.json({ok:true});
  });
  api.post('/invitation/open',limiter,async(req,res)=>{
    const token=req.body?.token;
    res.clearCookie(invitationCookie,invitationOptions);
    if(!await invitationExists(token))return err(res,400,'Kutsu on virheellinen, vanhentunut tai jo käytetty. Pyydä uusi linkki Respondolta.');
    res.cookie(invitationCookie,token,{...invitationOptions,maxAge:15*60000});
    return res.json({ok:true});
  });
  api.post('/activate',limiter,async(req,res)=>{
    const token=cookie(req,invitationCookie),username=normalizeUsername(req.body?.username),password=req.body?.password;
    if(!await invitationExists(token))return err(res,403,'Avaa voimassa oleva henkilökohtainen kutsulinkki.');
    if(!validUsername(username))return err(res,400,'Käyttäjätunnuksessa pitää olla 3–32 merkkiä: kirjaimia a–z, numeroita, pisteitä, alaviivoja tai yhdysmerkkejä.');
    if(!validSellerPassword(password)||password!==req.body?.confirm)return err(res,400,'Salasanojen täytyy täsmätä. Käytä vähintään 12 merkkiä (enintään 72 tavua).');
    const hash=await bcrypt.hash(password,12);
    try{
      const r=await pool.query("UPDATE respondo_crm.sellers SET username=$1,password_hash=$2,invite_hash=NULL,invite_until=NULL WHERE invite_hash=$3 AND invite_until>now() AND active AND role='user' AND password_hash IS NULL RETURNING id",[username,hash,digest(token)]);
      if(!r.rowCount)return err(res,400,'Kutsu on vanhentunut tai jo käytetty.');
    }catch(e){if(e.code==='23505')return err(res,409,'Käyttäjätunnus on jo käytössä. Valitse toinen.');throw e;}
    res.clearCookie(invitationCookie,invitationOptions);
    return res.json({ok:true});
  });
  api.post('/login',limiter,async(req,res)=>{
    const email=string(req.body?.username??req.body?.email,254).toLowerCase(),password=typeof req.body?.password==='string'?req.body.password:'';
    if(!password||Buffer.byteLength(password)>72)return err(res,401,'Käyttäjätunnus tai salasana on väärä.');
    const token=random();
    const accepted=await transaction(pool,async c=>{
      const seller=(await c.query("SELECT id,password_hash FROM respondo_crm.sellers WHERE (email=$1 OR username=$1) AND active AND role='user' FOR UPDATE",[email])).rows[0];
      if(!seller?.password_hash||!await bcrypt.compare(password,seller.password_hash))return false;
      await c.query("INSERT INTO respondo_crm.sessions(token_hash,seller_id,expires_at) VALUES($1,$2,now()+interval '12 hours')",[digest(token),seller.id]);
      return true;
    });
    if(!accepted)return err(res,401,'Käyttäjätunnus tai salasana on väärä.');
    clearSession(res);res.cookie(sessionCookie,token,{...cookieOptions,path:'/',maxAge:12*3600000});
    res.json({ok:true});
  });
  api.post('/logout',async(req,res)=>{
    const token=cookie(req,sessionCookie);
    if(token)await pool.query('DELETE FROM respondo_crm.sessions WHERE token_hash=$1',[digest(token)]);
    clearSession(res);
    res.json({ok:true});
  });
  mountSellerReset(api,{pool,limiter,transaction,sendReset,clearSession});
  api.use(authenticate);
  const admin=(req,res,next)=>req.sales.admin?next():err(res,403,'Vain ylläpitäjälle.');
  api.post('/onboarding/invites',admin,async(req,res)=>{
    const id=crypto.randomUUID(),token=random();
    await pool.query("DELETE FROM respondo_crm.onboarding WHERE submitted_at IS NULL AND expires_at<=now()");
    await pool.query("INSERT INTO respondo_crm.onboarding(id,token_hash,expires_at) VALUES($1,$2,now()+interval '7 days')",[id,digest(token)]);
    res.json({id,invite:'/sales/onboarding#invite='+token});
  });
  api.get('/onboarding/requests',admin,async(req,res)=>{
    const r=await pool.query("SELECT id,created_at,expires_at,submitted_at,name,email,address,business_id,billing_method FROM respondo_crm.onboarding WHERE submitted_at IS NOT NULL OR expires_at>now() ORDER BY created_at DESC LIMIT 500");
    res.json(r.rows);
  });
  api.delete('/onboarding/requests/:id',admin,async(req,res)=>{
    const r=await pool.query('DELETE FROM respondo_crm.onboarding WHERE id=$1 RETURNING id',[req.params.id]);
    if(!r.rowCount)return err(res,404,'Tietoja ei löytynyt.');
    res.json({ok:true});
  });
  api.get('/me',(req,res)=>{const user=req.sales;const personalized=!user.admin&&typeof user.id==='string'&&digest(user.id)==='a5ba375b5037e35b9b69a7495d1da61e7e38f7eb633599a0cfe1f7e7738e3d31';res.json(personalized?{...user,dashboardGreeting:'Good to see you, Mr. Myynti-isukki'}:user);});
  mountLeadRoutes(api,pool);
  mountProjectRoutes(api,pool);
  mountPipelineRoutes(api,pool);
  mountQARoutes(api,pool);
  mountBrandStoryRoutes(api,pool);
  mountOfferProofRoutes(api,pool);
  mountOutreachCallRoutes(api,pool);
  mountCallQueueRoutes(api,pool);
  mountFocusRoutes(api,pool);
  mountWriteOutreachRoutes(api,pool);
  mountWriteSalesSectionRoutes(api,pool);
  mountObjectionContentRoutes(api,pool);
  mountOnboardingFormRoutes(api,pool);
  mountPerformanceInsightRoutes(api);
  mountDailyRoutes(api,pool);
  mountSampleRoutes(api,pool);
  mountAutomaticOutreachRoutes(api,pool);
  mountOutreachFlow(app,api,{pool,base,fetchPublicHtml,nameKey});
  mountAssistantRoutes(api,{pool,fetchPublicHtml});

  api.post('/me/password',limiter,async(req,res)=>{
    if(req.sales.admin)return err(res,403,'Vain myyjätunnukselle.');
    const current=typeof req.body?.currentPassword==='string'?req.body.currentPassword:'',next=typeof req.body?.newPassword==='string'?req.body.newPassword:'';
    if(!current||Buffer.byteLength(current)>72||!validSellerPassword(next)||next===current)
      return err(res,400,'Valitse eri salasana (vähintään 12 merkkiä, enintään 72 tavua).');
    const changed=await transaction(pool,async c=>{
      const r=await c.query('SELECT password_hash FROM respondo_crm.sellers WHERE id=$1 AND active FOR UPDATE',[req.sales.id]);
      if(!r.rows[0]?.password_hash||!await bcrypt.compare(current,r.rows[0].password_hash))return false;
      const hash=await bcrypt.hash(next,12);
      await c.query('UPDATE respondo_crm.sellers SET password_hash=$1 WHERE id=$2',[hash,req.sales.id]);
      await c.query('DELETE FROM respondo_crm.sessions WHERE seller_id=$1',[req.sales.id]);
      await c.query('DELETE FROM respondo_crm.seller_password_resets WHERE seller_id=$1',[req.sales.id]);
      return true;
    });
    if(!changed)return err(res,403,'Nykyinen salasana on väärä.');
    clearSession(res);
    res.json({ok:true});
  });
  api.post('/me/termination',limiter,async(req,res)=>{
    if(req.sales.admin)return err(res,403,'Vain myyjätunnukselle.');
    if(req.body?.confirmed!==true)return err(res,400,'Vahvista irtisanomisilmoitus.');
    const r=await pool.query('UPDATE respondo_crm.sellers SET termination_requested_at=coalesce(termination_requested_at,now()) WHERE id=$1 AND active RETURNING termination_requested_at',[req.sales.id]);
    if(!r.rowCount)return err(res,404,'Myyjätunnusta ei löytynyt.');
    res.json({ok:true,termination_requested_at:r.rows[0].termination_requested_at});
  });

  api.get('/summary',async(req,res)=>{
    const data=await pool.query(`SELECT
      (SELECT count(*)::int FROM respondo_crm.companies WHERE ($1 OR seller_id=$2) AND (NOT $1 OR registry_archived_at IS NULL OR status<>'do_not_call')) AS companies,
      (SELECT count(*)::int FROM respondo_crm.commissions WHERE ($1 OR seller_id=$2) AND state IN ('confirmed','paid')) AS sales,
      (SELECT coalesce(sum(cents),0)::bigint FROM respondo_crm.commissions WHERE ($1 OR seller_id=$2) AND state='confirmed') AS pending_cents,
      (SELECT count(DISTINCT company_id)::int FROM respondo_crm.attributions WHERE ($1 OR seller_id=$2) AND subscription_status='trialing') AS trials,
      CASE WHEN $1 THEN (SELECT count(*)::int FROM respondo_crm.sellers WHERE active AND password_hash IS NOT NULL) ELSE NULL END AS active_sellers`,[req.sales.admin,req.sales.id]);
    res.json(data.rows[0]);
  });
  api.get('/sellers',admin,async(req,res)=>{
    const r=await pool.query(`SELECT s.id,s.name,s.email,s.active,s.created_at,s.termination_requested_at,s.password_hash IS NOT NULL AS activated,
      (SELECT count(*)::int FROM respondo_crm.companies c WHERE c.seller_id=s.id AND c.status<>'reserved') AS contacts,
      (SELECT count(*)::int FROM respondo_crm.commissions p WHERE p.seller_id=s.id AND p.state IN ('confirmed','paid')) AS sales
      FROM respondo_crm.sellers s ORDER BY s.created_at DESC`);
    res.json(r.rows);
  });
  api.post('/sellers',admin,async(req,res)=>{
    if(req.body?.agreementConfirmed!==true)return err(res,400,'Vahvista allekirjoitettu toimeksiantosopimus ennen tunnuksen luomista.');
    const name=string(req.body?.name),email=string(req.body?.email).toLowerCase();
    if(!name||!/^\S+@\S+\.\S+$/.test(email))return err(res,400,'Nimi ja sähköposti vaaditaan.');
    const token=random(),id=crypto.randomUUID();
    const r=await pool.query("INSERT INTO respondo_crm.sellers(id,name,email,invite_hash,invite_until) VALUES($1,$2,$3,$4,now()+interval '72 hours') ON CONFLICT(email) DO NOTHING RETURNING id",[id,name,email,digest(token)]);
    if(!r.rowCount)return err(res,409,'Sähköposti on jo käytössä.');
    res.json({id,invite:'/sales/sign-in#invite='+token});
  });
  api.post('/sellers/:id/invite',admin,async(req,res)=>{
    const token=random();
    const r=await transaction(pool,async c=>{const x=await c.query("UPDATE respondo_crm.sellers SET password_hash=NULL,invite_hash=$1,invite_until=now()+interval '72 hours' WHERE id=$2 AND active RETURNING id",[digest(token),req.params.id]);if(x.rowCount){await c.query('DELETE FROM respondo_crm.sessions WHERE seller_id=$1',[req.params.id]);await c.query('DELETE FROM respondo_crm.seller_password_resets WHERE seller_id=$1',[req.params.id]);}return x;});
    if(!r.rowCount)return err(res,404,'Aktiivista myyjää ei löytynyt.');res.json({invite:'/sales/sign-in#invite='+token});
  });
  api.patch('/sellers/:id',admin,async(req,res)=>{
    if(typeof req.body?.active!=='boolean')return err(res,400,'Virheellinen tila.');
    const r=await transaction(pool,async c=>{const x=await c.query('UPDATE respondo_crm.sellers SET active=$1 WHERE id=$2 RETURNING id',[req.body.active,req.params.id]);if(!req.body.active){await c.query('DELETE FROM respondo_crm.sessions WHERE seller_id=$1',[req.params.id]);await c.query('DELETE FROM respondo_crm.seller_password_resets WHERE seller_id=$1',[req.params.id]);}return x;});
    if(!r.rowCount)return err(res,404,'Myyjää ei löytynyt.');res.json({ok:true});
  });
  // Owner corrections are intentionally separate from seller call recording.
  // Never delete or reassign a row once checkout identity, an attribution,
  // a commission or a marketing objection exists.
  const ownerCompanyGuard = async(c,id)=>{
    const row=(await c.query(`SELECT c.id,c.name,c.status,c.business_id,c.seller_id,
      EXISTS(SELECT 1 FROM respondo_crm.attributions a WHERE a.company_id=c.id) AS attributed,
      EXISTS(SELECT 1 FROM respondo_crm.commissions p WHERE p.company_id=c.id) AS commissioned
      FROM respondo_crm.companies c WHERE c.id=$1 FOR UPDATE OF c`,[id])).rows[0];
    if(!row)return {status:404,error:'Yritystä ei löytynyt.'};
    if(row.business_id||row.attributed||row.commissioned||['trial','sale','do_not_call'].includes(row.status))return {status:409,error:'Tilaus-, provisio- tai markkinointikieltotietoa ei voi poistaa tai muuttaa tällä toiminnolla.'};
    return {row};
  };
  const adminDate=v=>{
    if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return null;
    const d=new Date(v+'T12:00:00Z');
    return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===v&&v<='9999-12-31'?d:null;
  };
  api.delete('/companies/:id',admin,async(req,res)=>{
    if(req.body?.confirmed!==true)return err(res,400,'Vahvista poisto.');
    const result=await transaction(pool,async c=>{
      const g=await ownerCompanyGuard(c,req.params.id);if(!g.row)return g;
      await c.query('DELETE FROM respondo_crm.history WHERE company_id=$1',[g.row.id]);
      await c.query('DELETE FROM respondo_crm.companies WHERE id=$1',[g.row.id]);
      return {ok:true};
    });
    if(!result.ok)return err(res,result.status,result.error);
    res.json(result);
  });
  // Archive only the visible registry entry. Never remove the contact prohibition or history.
  api.post('/owner/companies/:id/archive',admin,async(req,res)=>{
    const archived=req.body?.archived;
    if(typeof archived!=='boolean'||req.body?.confirmed!==true)return err(res,400,'Vahvista arkistointi tai palautus.');
    const result=await transaction(pool,async c=>{
      const r=await c.query(`UPDATE respondo_crm.companies SET registry_archived_at=CASE WHEN $2 THEN coalesce(registry_archived_at,now()) ELSE NULL END
        WHERE id=$1 AND status='do_not_call' RETURNING id`,[req.params.id,archived]);
      if(!r.rowCount)return {status:409,error:'Vain markkinointikieltomerkinnän voi arkistoida tällä toiminnolla.'};
      await log(c,req.params.id,'admin',archived?'registry_archived':'registry_restored','Markkinointikielto säilytetty.');
      return {ok:true};
    });
    if(!result.ok)return err(res,result.status,result.error);
    res.json(result);
  });
  api.patch('/owner/companies/:id',admin,async(req,res)=>{
    const name=string(req.body?.name),key=nameKey(name),sellerId=string(req.body?.sellerId),outcome=string(req.body?.outcome,20),date=adminDate(req.body?.date);
    if(!name||!sellerId||!outcomes.has(outcome)||!date)return err(res,400,'Tarkista yritys, kontaktoija, päivä ja lopputulos.');
    const result=await transaction(pool,async c=>{
      await c.query("SELECT pg_advisory_xact_lock(hashtext('sales-name:'||$1))",[key]);
      const g=await ownerCompanyGuard(c,req.params.id);if(!g.row)return g;
      const duplicate=await c.query('SELECT id FROM respondo_crm.companies WHERE company_name_key=$1 AND id<>$2 LIMIT 1',[key,g.row.id]);
      if(duplicate.rowCount)return {status:409,error:'Samanniminen yritys on jo rekisterissä.'};
      const seller=await c.query('SELECT id FROM respondo_crm.sellers WHERE id=$1 FOR KEY SHARE',[sellerId]);
      if(!seller.rowCount)return {status:400,error:'Kontaktoijaa ei löytynyt.'};
      await c.query(`UPDATE respondo_crm.companies SET name=$1,company_name_key=$2,seller_id=$3,call_outcome=$4,
        contacted_at=$5,status=CASE WHEN $4='lost' THEN 'no_sale' ELSE 'callback' END,reserved_until=NULL,updated_at=now(),
        ref_token=CASE WHEN seller_id<>$3 THEN $6 ELSE ref_token END WHERE id=$7`,[name,key,sellerId,outcome,date,random(),g.row.id]);
      await log(c,g.row.id,'admin','owner_correction','Ylläpitäjä korjasi rekisterimerkintää.');
      return {ok:true};
    });
    if(!result.ok)return err(res,result.status,result.error);res.json(result);
  });
  api.patch('/owner/sellers/:id',admin,async(req,res)=>{
    const name=string(req.body?.name),email=string(req.body?.email,254).toLowerCase();
    if(!name||!/^\S+@\S+\.\S+$/.test(email))return err(res,400,'Tarkista nimi ja sähköposti.');
    const result=await transaction(pool,async c=>{
      const r=await c.query('SELECT id,email FROM respondo_crm.sellers WHERE id=$1 FOR UPDATE',[req.params.id]);
      if(!r.rowCount)return {status:404,error:'Myyjää ei löytynyt.'};
      const changed=r.rows[0].email!==email;
      const other=await c.query('SELECT id FROM respondo_crm.sellers WHERE email=$1 AND id<>$2',[email,req.params.id]);
      if(other.rowCount)return {status:409,error:'Sähköposti on jo käytössä.'};
      await c.query(`UPDATE respondo_crm.sellers SET name=$1,email=$2,
        password_hash=CASE WHEN $3 THEN NULL ELSE password_hash END,
        invite_hash=CASE WHEN $3 THEN NULL ELSE invite_hash END,
        invite_until=CASE WHEN $3 THEN NULL ELSE invite_until END WHERE id=$4`,[name,email,changed,req.params.id]);
      if(changed){await c.query('DELETE FROM respondo_crm.sessions WHERE seller_id=$1',[req.params.id]);await c.query('DELETE FROM respondo_crm.seller_password_resets WHERE seller_id=$1',[req.params.id]);}
      return {ok:true,inviteRequired:changed};
    });
    if(!result.ok)return err(res,result.status,result.error);res.json(result);
  });
  api.delete('/sellers/:id',admin,async(req,res)=>{
    if(req.body?.confirmed!==true)return err(res,400,'Vahvista poisto.');
    const result=await transaction(pool,async c=>{
      const r=await c.query('SELECT id FROM respondo_crm.sellers WHERE id=$1 FOR UPDATE',[req.params.id]);
      if(!r.rowCount)return {status:404,error:'Myyjää ei löytynyt.'};
      const refs=await c.query(`SELECT 1 WHERE EXISTS(SELECT 1 FROM respondo_crm.companies WHERE seller_id=$1)
        OR EXISTS(SELECT 1 FROM respondo_crm.attributions WHERE seller_id=$1)
        OR EXISTS(SELECT 1 FROM respondo_crm.commissions WHERE seller_id=$1)
        OR EXISTS(SELECT 1 FROM respondo_crm.history WHERE actor=$1)
        OR EXISTS(SELECT 1 FROM respondo_crm.support WHERE seller_id=$1)
        OR EXISTS(SELECT 1 FROM respondo_crm.contracts WHERE seller_id=$1)`,[req.params.id]);
      if(refs.rowCount)return {status:409,error:'Myyjällä on historiaa. Sulje tunnus poistamisen sijaan.'};
      await c.query('DELETE FROM respondo_crm.sessions WHERE seller_id=$1',[req.params.id]);
      await c.query('DELETE FROM respondo_crm.sellers WHERE id=$1',[req.params.id]);
      return {ok:true};
    });
    if(!result.ok)return err(res,result.status,result.error);res.json(result);
  });
  api.get('/companies',async(req,res)=>{
    const q=string(req.query.q,200), filter=string(req.query.status,30);
    const r=await pool.query(`SELECT c.id,c.business_id,c.name,c.city,c.website,c.seller_id,s.name AS seller,c.status,c.reserved_until,c.callback_at,c.updated_at,c.call_outcome,c.contacted_at,c.registry_archived_at,
      CASE WHEN $3 THEN (c.business_id IS NULL AND c.status NOT IN ('trial','sale','do_not_call')
        AND NOT EXISTS(SELECT 1 FROM respondo_crm.attributions a WHERE a.company_id=c.id)
        AND NOT EXISTS(SELECT 1 FROM respondo_crm.commissions p WHERE p.company_id=c.id)) ELSE false END AS owner_editable,
      CASE WHEN $3 OR c.seller_id=$4 THEN c.notes ELSE '' END AS notes,
      CASE WHEN c.seller_id=$4 AND c.status NOT IN ('sale','do_not_call') THEN c.ref_token ELSE NULL END AS ref_token
      FROM respondo_crm.companies c JOIN respondo_crm.sellers s ON s.id=c.seller_id
      WHERE ($3 OR c.seller_id=$4) AND ($1='' OR strpos(lower(c.name||' '||c.city||' '||coalesce(c.business_id,'')||' '||c.website),lower($1))>0)
      AND ($2='' OR c.call_outcome=$2 OR ($2='lead' AND c.status='reserved') OR ($2='interested' AND c.status='callback' AND c.call_outcome IS NULL) OR ($2='unanswered' AND c.status='no_answer') OR ($2='trial' AND c.status='trial') OR ($2='paid' AND c.status='sale'))
      AND ($1<>'' OR NOT $3 OR c.registry_archived_at IS NULL OR c.status<>'do_not_call') ORDER BY c.updated_at DESC LIMIT 300`,[q,outcomes.has(filter)||['lead','interested','unanswered','trial','paid'].includes(filter)?filter:'',req.sales.admin,req.sales.id]);
    res.json(r.rows);
  });
  api.get('/export/companies.csv',admin,async(req,res)=>{
    const data=await pool.query(`SELECT c.name,s.name AS seller,coalesce(c.contacted_at,c.created_at) AS contacted_at,c.call_outcome
      FROM respondo_crm.companies c JOIN respondo_crm.sellers s ON s.id=c.seller_id ORDER BY c.updated_at DESC LIMIT 100001`);
    if(data.rowCount>100000)return err(res,413,'Rekisteri on liian suuri yhdelle viennille.');
    const csvCell=value=>{let v=String(value instanceof Date?value.toLocaleDateString('fi-FI',{timeZone:'Europe/Helsinki'}):value??'');if(/^\s*[=+@-]/.test(v)||/^[\t\r\n]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"';};
    const headers=['Yrityksen nimi','Kontaktoija','Päivämäärä','Puhelun lopputulos'];
    return res.attachment('respondo-sales.csv').type('text/csv; charset=utf-8').send('\uFEFF'+[headers.map(csvCell).join(';'),...data.rows.map(row=>[row.name,row.seller,row.contacted_at,outcomeLabel[row.call_outcome]||''].map(csvCell).join(';'))].join('\r\n'));
  });
  api.post('/companies',async(req,res)=>{
    const sellerId=req.sales.admin?string(req.body?.sellerId):req.sales.id;
    if(!sellerId)return err(res,400,'Valitse kontaktoija.');
    const candidateId=string(req.body?.candidateId,30),candidate=candidateId?agencyCandidate(candidateId):null;
    if(candidateId&&(!candidate||!businessKey(candidateId)))return err(res,409,'Hae ja varmista yrityksen verkkosivu uudelleen.');
    const name=candidate?candidate.name:string(req.body?.name),key=nameKey(name),outcome=string(req.body?.outcome,20);
    if(!name|| (outcome&&!outcomes.has(outcome)))return err(res,400,'Tarkista yrityksen nimi ja puhelun lopputulos.');
    const nameKeys=[...new Set([looseName(name),...(candidate?.keys||[]).map(looseName)].filter(Boolean))].sort();
    const result=await transaction(pool,async c=>{
      for(const k of nameKeys)await c.query("SELECT pg_advisory_xact_lock(hashtext('sales-contact:'||$1))",[k]);
      await c.query("SELECT pg_advisory_xact_lock(hashtext('sales-name:'||$1))",[key]);
      if(candidate)await c.query("SELECT pg_advisory_xact_lock(hashtext('sales-business:'||$1))",[candidateId]);
      if(req.sales.admin){const seller=await c.query('SELECT id FROM respondo_crm.sellers WHERE id=$1 AND active FOR KEY SHARE',[sellerId]);if(!seller.rowCount)return {invalidSeller:true};}
      const existing=await c.query("SELECT 1 FROM respondo_crm.contact_exclusions WHERE (kind='name' AND key=ANY($1::text[])) OR (kind='business' AND key=$2) UNION ALL SELECT 1 FROM respondo_crm.companies WHERE company_name_key=$3 OR business_id=$2 LIMIT 1",[nameKeys,candidate?candidateId:null,key]);
      if(existing.rowCount)return {rowCount:0,rows:[]};
      const status=outcome==='lost'?'no_sale':outcome?'callback':'reserved';
      const r=await c.query(`INSERT INTO respondo_crm.companies(id,name,company_name_key,seller_id,status,reserved_until,ref_token,call_outcome,contacted_at,business_id,city,website)
      VALUES($1,$2,$3,$4,$5,NULL,$7,$6,CASE WHEN $6::text IS NOT NULL OR $11::boolean THEN now() ELSE NULL END,$8,$9,$10) RETURNING id`,[crypto.randomUUID(),name,key,sellerId,status,outcome||null,random(),candidate?candidateId:null,candidate?.city||'',candidate?.website||'',req.body?.callStarted===true]);
      if(r.rowCount){
        await c.query("INSERT INTO respondo_crm.contact_exclusions(kind,key) SELECT 'name',unnest($1::text[]) ON CONFLICT DO NOTHING",[nameKeys]);
        await log(c,r.rows[0].id,actor(req),req.body?.callStarted===true?'call_started':outcome||'reserved');
      }
      return r;
    });
    if(result.invalidSeller)return err(res,400,'Kontaktoijaa ei löytynyt.');
    if(!result.rowCount)return err(res,409,'Yritys on jo rekisterissä. Älä soita tai varaa sitä uudelleen.');res.status(201).json({id:result.rows[0].id});
  });
  api.post('/companies/:id/claim',(req,res)=>err(res,409,'Yritys on jo rekisterissä. Uudelleenvaraus ja uusi soitto on estetty.'));
  api.patch('/companies/:id',async(req,res)=>{
    const stage=string(req.body?.stage,20);
    if(stage){
      if(!['callback','no_answer'].includes(stage))return err(res,400,'Virheellinen liidin tila.');
      const r=await transaction(pool,async c=>{
        const x=await c.query("UPDATE respondo_crm.companies SET status=$1,call_outcome=NULL,contacted_at=now(),reserved_until=NULL,updated_at=now() WHERE id=$2 AND ($3 OR seller_id=$4) AND status IN ('reserved','callback','no_answer','no_sale') RETURNING id",[stage,req.params.id,req.sales.admin,req.sales.id]);
        if(x.rowCount)await log(c,x.rows[0].id,actor(req),stage);return x;
      });
      if(!r.rowCount)return err(res,409,'Liidin tilaa ei voi muuttaa.');return res.json({ok:true});
    }
    const outcome=string(req.body?.outcome,20);
    if(!outcomes.has(outcome))return err(res,400,'Valitse puhelun lopputulos.');
    const r=await transaction(pool,async c=>{
      const x=await c.query(`UPDATE respondo_crm.companies SET call_outcome=$1,contacted_at=now(),
        status=CASE WHEN status='sale' THEN status WHEN $1='lost' THEN 'no_sale' WHEN status='trial' THEN 'trial' ELSE 'callback' END,
        reserved_until=NULL,updated_at=now()
      WHERE id=$2 AND ($3 OR seller_id=$4) AND status NOT IN ('sale','do_not_call') RETURNING id`,[outcome,req.params.id,req.sales.admin,req.sales.id]);
      if(x.rowCount)await log(c,x.rows[0].id,actor(req),outcome);return x;
    });
    if(!r.rowCount)return err(res,409,'Merkintää ei voi muuttaa.');res.json({ok:true});
  });
  api.post('/companies/:id/opt-out',async(req,res)=>{
    const r=await transaction(pool,async c=>{
      const x=await c.query("UPDATE respondo_crm.companies SET status='do_not_call',call_outcome='lost',contacted_at=coalesce(contacted_at,now()),reserved_until=NULL,updated_at=now() WHERE id=$1 AND ($2 OR seller_id=$3) RETURNING id",[req.params.id,req.sales.admin,req.sales.id]);
      if(x.rowCount)await log(c,x.rows[0].id,actor(req),'do_not_call');return x;
    });
    if(!r.rowCount)return err(res,403,'Ei käyttöoikeutta.');res.json({ok:true});
  });
  api.get('/companies/:id/history',async(req,res)=>{
    const r=await pool.query(`SELECT h.status,h.at,COALESCE(s.name,'Ylläpitäjä / järjestelmä') AS actor,
      CASE WHEN $2 OR c.seller_id=$3 THEN h.notes ELSE '' END AS notes FROM respondo_crm.history h JOIN respondo_crm.companies c ON c.id=h.company_id
      LEFT JOIN respondo_crm.sellers s ON s.id=h.actor WHERE h.company_id=$1 AND ($2 OR c.seller_id=$3) ORDER BY h.at DESC LIMIT 100`,[req.params.id,req.sales.admin,req.sales.id]);
    res.json(r.rows);
  });
  api.post('/commissions/:id/paid',admin,async(req,res)=>{
    if(!stripe||req.body?.paymentRecorded!==true)return err(res,400,'Vahvista ensin laskun todellinen maksu.');
    const result=await pool.query("SELECT charge_id,invoice_id FROM respondo_crm.commissions WHERE company_id=$1 AND state='confirmed'",[req.params.id]);
    const row=result.rows[0];if(!row)return err(res,409,'Provisio ei ole maksettavissa.');
    const charge=await stripe.charges.retrieve(row.charge_id),invoice=await stripe.invoices.retrieve(row.invoice_id);
    if(!charge.livemode||!charge.paid||!charge.captured||charge.disputed||charge.amount_refunded>0||invoice.post_payment_credit_notes_amount>0||invoice.status!=='paid'){
      await pool.query("UPDATE respondo_crm.commissions SET state='review' WHERE company_id=$1 AND state='confirmed'",[req.params.id]);
      return err(res,409,'Asiakkaan maksussa on poikkeama. Tarkista Stripe.');
    }
    const updated=await pool.query("UPDATE respondo_crm.commissions SET state='paid',paid_at=now() WHERE company_id=$1 AND state='confirmed' RETURNING company_id",[req.params.id]);
    if(!updated.rowCount)return err(res,409,'Provisio muuttui tarkistuksen aikana.');res.json({ok:true});
  });
  // Uncapped totals, grouped by immutable seller ID. Seller sessions only see their own data.
  api.get('/commissions/summary',async(req,res)=>{
    const r=await pool.query(`
      WITH scoped AS (
        SELECT seller_id,state,cents FROM respondo_crm.commissions
        WHERE ($1::boolean OR seller_id=$2) AND state IN ('confirmed','paid','review')
      )
      SELECT NULL::text AS seller_id,NULL::text AS name,
        coalesce(sum(cents) FILTER (WHERE state='confirmed'),0)::bigint AS confirmed,
        coalesce(sum(cents) FILTER (WHERE state='paid'),0)::bigint AS paid,
        coalesce(sum(cents) FILTER (WHERE state='review'),0)::bigint AS review
      FROM scoped
      UNION ALL
      SELECT s.id,s.name,
        coalesce(sum(p.cents) FILTER (WHERE p.state='confirmed'),0)::bigint,
        coalesce(sum(p.cents) FILTER (WHERE p.state='paid'),0)::bigint,
        coalesce(sum(p.cents) FILTER (WHERE p.state='review'),0)::bigint
      FROM respondo_crm.sellers s LEFT JOIN scoped p ON p.seller_id=s.id
      WHERE s.active AND s.password_hash IS NOT NULL AND ($1::boolean OR s.id=$2)
      GROUP BY s.id,s.name
      ORDER BY seller_id NULLS FIRST
    `,[req.sales.admin,req.sales.id]);
    res.json({totals:r.rows.find(x=>x.seller_id===null)||{confirmed:0,paid:0,review:0},sellers:r.rows.filter(x=>x.seller_id!==null)});
  });
  api.get('/commissions/seller/:id',admin,async(req,res)=>{
    const r=await pool.query(`SELECT c.name,p.cents,p.state,p.company_id FROM respondo_crm.commissions p
      JOIN respondo_crm.companies c ON c.id=p.company_id
      WHERE p.seller_id=$1 AND p.state='confirmed' ORDER BY p.confirmed_at DESC`,[req.params.id]);
    res.json(r.rows);
  });
  api.get('/commissions',async(req,res)=>{
    const r=await pool.query(`SELECT c.name,s.name AS seller,p.cents,p.state,p.confirmed_at,p.paid_at,p.company_id FROM respondo_crm.commissions p
      JOIN respondo_crm.companies c ON c.id=p.company_id JOIN respondo_crm.sellers s ON s.id=p.seller_id
      WHERE $1 OR p.seller_id=$2 ORDER BY p.confirmed_at DESC LIMIT 500`,[req.sales.admin,req.sales.id]);
    res.json(r.rows);
  });
  mountGrowth(api,{pool,admin,nameKey,fetchPublicHtml});
  api.use((e,req,res,next)=>{console.error('Sales API failed',e?.code||e?.name);if(!res.headersSent)err(res,500,'Toiminto epäonnistui.');});
  app.use('/api/sales-crm',api);
}
// Only a server-issued company-specific link, matching business ID and a new customer qualifies.
export async function salesCheckoutMetadata(req,client,businessId,plan,free) {
  if(!enabled()||free||!['respondo_monthly','respondo_yearly'].includes(plan))return {};
  const token=cookie(req,referralCookie),key=businessKey(businessId);
  if(!key||!(/^[a-f0-9]{64}$/).test(token))return {};
  const buyerName=nameKey(req.body?.companyName);
  await client.query("SELECT pg_advisory_xact_lock(hashtext('sales-business:'||$1))",[key]);
  const r=await client.query(`UPDATE respondo_crm.companies c SET business_id=$2,reserved_until=NULL,
    status=CASE WHEN c.status='reserved' THEN 'callback' ELSE c.status END
    FROM respondo_crm.sellers s
    WHERE c.seller_id=s.id AND c.ref_token=$1 AND s.active AND c.status NOT IN ('do_not_call','sale')
    AND (c.status<>'reserved' OR c.reserved_until IS NULL OR c.reserved_until>now())
    AND (c.business_id=$2 OR (c.business_id IS NULL AND c.company_name_key=$3 AND $3<>''))
    AND NOT EXISTS (SELECT 1 FROM respondo_crm.companies x WHERE x.business_id=$2 AND x.id<>c.id)
    AND NOT EXISTS (SELECT 1 FROM users u WHERE regexp_replace(coalesce(u.business_id,''),'\\s','','g')=$2 AND (u.stripe_customer_id IS NOT NULL OR u.subscription_status IN ('active','trialing')))
    AND NOT EXISTS (SELECT 1 FROM respondo_crm.commissions p WHERE p.company_id=c.id)
    RETURNING c.id,c.seller_id`,[token,key,buyerName]);
  return r.rowCount?{sales_company_id:r.rows[0].id,sales_seller_id:r.rows[0].seller_id}:{};

}
export async function salesStripeEvent(pool,stripe,event) {
  if(!enabled()||!pool||!stripe||!event.livemode)return;
  const o=event.data.object;
  if(event.type==='customer.subscription.deleted'||event.type==='customer.subscription.updated'||event.type==='customer.subscription.created'){
    if(!o.metadata?.sales_company_id)return;
    // Retrieve current state to tolerate out-of-order subscription events.
    const current=await stripe.subscriptions.retrieve(o.id);
    await transaction(pool,async c=>{
      const a=await c.query(`INSERT INTO respondo_crm.attributions(subscription_id,company_id,seller_id,customer_id,subscription_status)
      SELECT $1,id,seller_id,$2,$3 FROM respondo_crm.companies WHERE id=$4 AND seller_id=$5
      ON CONFLICT(subscription_id) DO UPDATE SET subscription_status=EXCLUDED.subscription_status RETURNING company_id`,[current.id,typeof current.customer==='string'?current.customer:current.customer.id,current.status,current.metadata.sales_company_id,current.metadata.sales_seller_id]);
      if(!a.rowCount)return;
      if(current.status==='trialing'){
        const x=await c.query("UPDATE respondo_crm.companies SET status='trial',reserved_until=NULL,updated_at=now() WHERE id=$1 AND status NOT IN ('trial','sale','do_not_call') RETURNING id",[a.rows[0].company_id]);
        if(x.rowCount)await log(c,x.rows[0].id,'stripe','trial');
      } else if(['canceled','incomplete_expired'].includes(current.status)){
        const x=await c.query(`UPDATE respondo_crm.companies SET status='no_sale',updated_at=now() WHERE id=$1 AND status='trial' AND NOT EXISTS (SELECT 1 FROM respondo_crm.commissions p WHERE p.company_id=$1) AND NOT EXISTS (SELECT 1 FROM respondo_crm.attributions a WHERE a.company_id=$1 AND a.subscription_status IN ('active','trialing','past_due','incomplete')) RETURNING id`,[a.rows[0].company_id]);
        if(x.rowCount)await log(c,x.rows[0].id,'stripe','no_sale','Tilaus peruutettu tai vanhentunut ennen ensimmäistä hyväksyttyä maksua.');
      }
    });
    return;
  }
  if(['charge.refunded','charge.dispute.created'].includes(event.type)){
    const charge=event.type==='charge.refunded'?o.id:typeof o.charge==='string'?o.charge:o.charge?.id;
    if(charge)await pool.query("UPDATE respondo_crm.commissions SET state=CASE WHEN state='paid' THEN 'review' ELSE 'reversed' END WHERE charge_id=$1 AND state IN ('confirmed','paid')",[charge]);
    return;
  }
  if(!['invoice.paid','invoice.payment_succeeded'].includes(event.type)||o.status!=='paid'||o.amount_paid<=0||o.currency!=='eur'||o.paid_out_of_band)return;
  const ref=o.parent?.subscription_details?.subscription||o.subscription;
  const subId=typeof ref==='string'?ref:ref?.id;
  if(!subId)return;
  const sub=await stripe.subscriptions.retrieve(subId);
  const companyId=sub.metadata?.sales_company_id,sellerId=sub.metadata?.sales_seller_id;
  if(!companyId||!sellerId||!sub.livemode||sub.status==='trialing'||!['respondo_monthly','respondo_yearly'].includes(sub.metadata?.plan)||sub.metadata?.sales_partner_id)return;
  if(sub.items?.data?.length!==1)return;
  const recurring=sub.items.data[0].price.recurring;
  const cents=recurring?.interval_count===1?commissionCents(recurring.interval):0;
  if(!cents)return;
  const invs=await stripe.invoices.list({subscription:subId,status:'paid',limit:100});
  if(invs.has_more)return; // fail closed; manual review for unusual histories
  const recurringPrice=sub.items.data[0].price.id;
  if(!recurringPrice)return;
  const eligible=[];
  for(const candidate of invs.data.filter(i=>i.amount_paid>0).sort((a,b)=>a.created-b.created)){
    const lines=await stripe.invoices.listLineItems(candidate.id,{limit:100});
    if(lines.has_more)return;
    if(lines.data.some(l=>(l.price?.id||l.pricing?.price_details?.price)===recurringPrice && (Number(l.amount)-((l.discount_amounts||[]).reduce((sum,d)=>sum+Number(d.amount||0),0)))>0 && (l.parent?.type==='subscription_item_details'||l.type==='subscription')))eligible.push(candidate);
  }
  if(eligible[0]?.id!==o.id)return;
  const payments=await stripe.invoicePayments.list({invoice:o.id,limit:100});
  if(payments.has_more)return;
  const paid=payments.data.filter(p=>p.status==='paid'&&p.amount_paid>0&&p.payment?.type==='payment_intent');
  if(paid.length!==1||paid[0].amount_paid!==o.amount_paid)return;
  const piRef=paid[0].payment.payment_intent;
  const pi=await stripe.paymentIntents.retrieve(typeof piRef==='string'?piRef:piRef.id,{expand:['latest_charge']});
  const charge=pi.latest_charge;
  if(pi.status!=='succeeded'||pi.amount_received!==o.amount_paid||!charge||typeof charge==='string'||!charge.paid||!charge.captured||charge.disputed||charge.amount_refunded>0||!charge.livemode||o.post_payment_credit_notes_amount>0)return;
  await transaction(pool,async c=>{
    const lead=await c.query('SELECT id,seller_id FROM respondo_crm.companies WHERE id=$1 FOR UPDATE',[companyId]);
    if(!lead.rowCount||lead.rows[0].seller_id!==sellerId)return;
    const r=await c.query(`INSERT INTO respondo_crm.commissions(company_id,seller_id,subscription_id,invoice_id,charge_id,cents,state)
       VALUES($1,$2,$3,$4,$5,$6,'confirmed') ON CONFLICT DO NOTHING RETURNING company_id`,[companyId,sellerId,subId,o.id,charge.id,cents]);
    if(r.rowCount){await c.query("UPDATE respondo_crm.companies SET status=CASE WHEN status='do_not_call' THEN status ELSE 'sale' END,call_outcome=CASE WHEN status='do_not_call' THEN call_outcome ELSE $2 END,contacted_at=coalesce(contacted_at,now()),updated_at=now(),reserved_until=NULL WHERE id=$1",[companyId,cents===10000?'yearly':'monthly']);await log(c,companyId,'stripe','sale');}
  });
}
