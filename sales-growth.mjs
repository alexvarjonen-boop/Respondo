import {scrapeLeads,ScrapeLeadsError} from './sales-scrape-leads.mjs';
import {rememberLeadSearch,importSearchLeads,LeadImportError} from './sales-lead-import.mjs';
import crypto from 'node:crypto';
import rateLimit from 'express-rate-limit';
import {discover,buildPlan,inspectCompanySite,discoverAgency,looseName} from './sales-discovery.mjs';
export const growthSql = `
ALTER TABLE respondo_crm.companies ADD COLUMN IF NOT EXISTS link_clicks bigint NOT NULL DEFAULT 0;
ALTER TABLE respondo_crm.companies ADD COLUMN IF NOT EXISTS last_link_click_at timestamptz;
CREATE TABLE IF NOT EXISTS respondo_crm.support (
 id text PRIMARY KEY,seller_id text NOT NULL REFERENCES respondo_crm.sellers(id),
 subject text NOT NULL,message text NOT NULL,reply text,created_at timestamptz NOT NULL DEFAULT now(),
 replied_at timestamptz,closed boolean NOT NULL DEFAULT false
);
CREATE TABLE IF NOT EXISTS respondo_crm.contracts (
 id text PRIMARY KEY,seller_id text NOT NULL REFERENCES respondo_crm.sellers(id),
 signed_on date NOT NULL,filename text NOT NULL,ciphertext text NOT NULL,
 bytes int NOT NULL,sha256 text NOT NULL,created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sales_contract_seller ON respondo_crm.contracts(seller_id);
CREATE INDEX IF NOT EXISTS sales_support_seller ON respondo_crm.support(seller_id,created_at DESC);
CREATE INDEX IF NOT EXISTS sales_commission_month ON respondo_crm.commissions(confirmed_at);
ALTER TABLE respondo_crm.support ENABLE ROW LEVEL SECURITY;
ALTER TABLE respondo_crm.contracts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON respondo_crm.support,respondo_crm.contracts FROM PUBLIC;
`;
const trim=(x,n=200)=>typeof x==='string'?x.trim().slice(0,n):'';
const err=(res,status,error)=>res.status(status).json({error});
export const validMonth=x=>typeof x==='string'&&/^20\d\d-(0[1-9]|1[0-2])$/.test(x);
export function csvCell(value) {
 let x=String(value??'');
 if(/^\s*[=+@-]|^[\t\r\n]/.test(x))x="'"+x;
 return '"'+x.replace(/"/g,'""')+'"';
}
const csv=(rows)=>'\uFEFF'+rows.map(row=>row.map(csvCell).join(';')).join('\r\n');
const eur=c=>(Number(c)/100).toFixed(2).replace('.',',');
const day=v=>v?new Date(v).toLocaleDateString('fi-FI',{timeZone:'Europe/Helsinki'}):'';
const key=()=>{const v=process.env.DATA_ENCRYPTION_KEY?.trim();return v?crypto.createHash('sha256').update('respondo-sales-contract-v1\0'+v).digest():null;};
export function seal(buffer,k){
 const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',k,iv);
 const out=Buffer.concat([c.update(buffer),c.final()]);
 return [iv,c.getAuthTag(),out].map(x=>x.toString('base64url')).join('.');
}
export function unseal(value,k){
 const parts=value.split('.').map(x=>Buffer.from(x,'base64url'));
 if(parts.length!==3||parts[0].length!==12||parts[1].length!==16)throw Error('Invalid encrypted document');
 const d=crypto.createDecipheriv('aes-256-gcm',k,parts[0]);d.setAuthTag(parts[1]);
 return Buffer.concat([d.update(parts[2]),d.final()]);
}
export function safeWebsite(raw) {
 try{const u=new URL(/^https?:\/\//i.test(raw)?raw:'https://'+raw);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password&&u.hostname.includes('.')&&u.hostname.length<254?u.href:'';}catch{return '';}
}
export function prhCompanies(data,nameKey){
 if(!Array.isArray(data?.companies))throw Error('Invalid PRH response');
 return data.companies.slice(0,100).flatMap(c=>{
  const id=c.businessId?.value;
  const names=(Array.isArray(c.names)?c.names:[]).filter(n=>n.version===1&&!n.endDate);
  const primary=names.find(n=>n.type==='1')||names[0];
  const name=trim(primary?.name);
  if(!name||!/^\d{7}-\d$/.test(id||'')||c.endDate)return [];
  return [{id,name,keys:[...new Set(names.map(n=>nameKey(n.name)).filter(Boolean))],website:safeWebsite(c.website?.url||''),industry:trim(c.mainBusinessLine?.type,20),registryStatus:trim(c.tradeRegisterStatus,20)}];
 });
}
export function mountGrowth(api,{pool,admin,nameKey,fetchPublicHtml}){
 const scrapeLimit=rateLimit({windowMs:60000,limit:3,standardHeaders:true,legacyHeaders:false,keyGenerator:req=>req.sales.id});
 api.post('/scrape-leads',scrapeLimit,async(req,res)=>{
  try{const result=await scrapeLeads({sales:req.sales,input:req.body,pool,parse:data=>prhCompanies(data,nameKey),fetchPublicHtml});res.json(rememberLeadSearch(req.sales,req.body,result));}
  catch(e){if(e instanceof ScrapeLeadsError||e instanceof LeadImportError)return err(res,e.status,e.message);return err(res,502,'Yrityshaku epäonnistui.');}
 });

 api.post('/scrape-leads/import',async(req,res)=>{
  try{res.json(await importSearchLeads(pool,req.sales,req.body));}
  catch(e){if(e instanceof LeadImportError||e?.name==='LeadInputError')return err(res,e.status||400,e.message);return err(res,500,'Liidien tallentaminen epäonnistui.');}
 });
 const limit=rateLimit({windowMs:60000,limit:12,standardHeaders:true,legacyHeaders:false,keyGenerator:req=>req.sales.id});
 api.get('/growth/overview',admin,async(req,res)=>{
  const summary=await pool.query(`SELECT
   count(*) FILTER(WHERE p.state IN ('confirmed','paid'))::int AS paid_customers,
   count(*) FILTER(WHERE p.state IN ('confirmed','paid') AND p.cents=5000)::int AS monthly,
   count(*) FILTER(WHERE p.state IN ('confirmed','paid') AND p.cents=10000)::int AS yearly,
   coalesce(sum(p.cents) FILTER(WHERE p.state='confirmed'),0)::bigint AS pending_cents,
   coalesce(sum(p.cents) FILTER(WHERE p.state='paid'),0)::bigint AS paid_cents
   FROM respondo_crm.commissions p`);
  const sellers=await pool.query(`SELECT s.id,s.name,s.active,
   (SELECT count(*)::int FROM respondo_crm.commissions p WHERE p.seller_id=s.id AND p.state IN ('confirmed','paid')) AS sales,
   (SELECT coalesce(sum(cents),0)::bigint FROM respondo_crm.commissions p WHERE p.seller_id=s.id AND p.state='confirmed') AS pending_cents,
   (SELECT count(DISTINCT company_id)::int FROM respondo_crm.attributions a WHERE a.seller_id=s.id AND a.subscription_status='trialing') AS trials
   FROM respondo_crm.sellers s ORDER BY sales DESC,s.name LIMIT 500`);
  res.json({summary:summary.rows[0],sellers:sellers.rows});
 });
 api.get('/growth/subscriptions',async(req,res)=>{
  const r=await pool.query(`SELECT c.id,c.name,s.name AS seller,c.link_clicks,c.last_link_click_at,c.call_outcome,
   a.subscription_status,p.state AS commission_state,p.cents,p.confirmed_at
   FROM respondo_crm.companies c JOIN respondo_crm.sellers s ON s.id=c.seller_id
   LEFT JOIN LATERAL (SELECT subscription_status FROM respondo_crm.attributions WHERE company_id=c.id ORDER BY created_at DESC,subscription_id DESC LIMIT 1) a ON true
   LEFT JOIN respondo_crm.commissions p ON p.company_id=c.id
   WHERE ($1 OR c.seller_id=$2) AND (c.link_clicks>0 OR a.subscription_status IS NOT NULL OR p.company_id IS NOT NULL)
   ORDER BY coalesce(p.confirmed_at,c.last_link_click_at,c.updated_at) DESC LIMIT 300`,[req.sales.admin,req.sales.id]);
  res.json(r.rows);
 });
 api.get('/growth/notifications',async(req,res)=>{
  const r=await pool.query(`SELECT h.id::text,h.at,h.status,c.name,s.name AS seller
   FROM respondo_crm.history h JOIN respondo_crm.companies c ON c.id=h.company_id JOIN respondo_crm.sellers s ON s.id=c.seller_id
   WHERE ($1 OR c.seller_id=$2) AND h.actor='stripe' AND h.status IN ('trial','sale','no_sale')
   ORDER BY h.id DESC LIMIT 50`,[req.sales.admin,req.sales.id]);
  res.json(r.rows);
 });
 api.get('/growth/statement',async(req,res)=>{
  const month=req.query.month;
  if(!validMonth(month))return err(res,400,'Valitse kuukausi.');
  const result=await pool.query(`SELECT c.name,s.name AS seller,p.cents,p.state,p.confirmed_at,p.paid_at
   FROM respondo_crm.commissions p JOIN respondo_crm.companies c ON c.id=p.company_id JOIN respondo_crm.sellers s ON s.id=p.seller_id
   WHERE ($1 OR p.seller_id=$2) AND p.confirmed_at >= ($3::date::timestamp AT TIME ZONE 'Europe/Helsinki')
   AND p.confirmed_at < (($3::date+interval '1 month') AT TIME ZONE 'Europe/Helsinki')
   ORDER BY s.name,p.confirmed_at,c.name LIMIT 10001`,[req.sales.admin,req.sales.id,month+'-01']);
  if(result.rowCount>10000)return err(res,413,'Erittely liian suuri.');
  const rows=result.rows, totals={confirmed:0,paid:0,reversed:0,review:0};
  for(const p of rows)totals[p.state]+=p.cents;
  if(req.query.format==='csv'){
   const states={confirmed:'Maksettava',paid:'Maksettu',review:'Tarkistettava',reversed:'Peruttu'};
   return res.attachment('respondo-provisiot-'+month+'.csv').type('text/csv; charset=utf-8').send(csv([['Yritys','Myyjä','Palkkio EUR (alv 0%)','Tila','Vahvistettu','Maksettu'],...rows.map(p=>[p.name,p.seller,eur(p.cents),states[p.state],day(p.confirmed_at),day(p.paid_at)])]));
  }
  res.json({month,rows,totals});
 });
 api.get('/growth/search',limit,async(req,res)=>{
  try{buildPlan(req.query);const offset=Number(req.query.offset||0);if(!Number.isInteger(offset)||offset<0||offset>360)throw Error('Virheellinen hakusivu.');const siteOffset=Number(req.query.siteOffset||0);if(!Number.isInteger(siteOffset)||siteOffset<0||siteOffset>300)throw Error('Virheellinen verkkosivuhakusivu.');}
  catch(e){return err(res,400,e.message);}
  try{res.json(await (req.query.agency==='1'?discoverAgency({q:req.query,pool,parse:data=>prhCompanies(data,nameKey),fetchPublicHtml}):discover({q:{...req.query,websiteOnly:'1'},pool,parse:data=>prhCompanies(data,nameKey)})));}
  catch(e){if(e.upstream)return err(res,502,e.message);if(e.invalidIndustry)return err(res,400,e.message);throw e;}
 });
 api.post('/growth/search/availability',limit,async(req,res)=>{
  const candidates=req.body?.candidates;
  if(!Array.isArray(candidates)||candidates.length>1000)return err(res,400,'Virheellinen yrityslista.');
  const valid=candidates.filter(c=>c&&typeof c.id==='string'&&/^\d{7}-\d$/.test(c.id)&&typeof c.name==='string').map(c=>({id:c.id,name:looseName(c.name.slice(0,200))}));
  const r=await pool.query("SELECT kind,key FROM respondo_crm.contact_exclusions WHERE (kind='business' AND key=ANY($1::text[])) OR (kind='name' AND key=ANY($2::text[])) UNION ALL SELECT kind,key FROM respondo_crm.pipeline_search_exclusions WHERE (kind='business' AND key=ANY($1::text[])) OR (kind='name' AND key=ANY($2::text[]))",[valid.map(c=>c.id),valid.map(c=>c.name)]);
  const ids=new Set(r.rows.filter(c=>c.kind==='business').map(c=>c.key)),names=new Set(r.rows.filter(c=>c.kind==='name').map(c=>c.key));
  res.json({excluded:valid.filter(c=>ids.has(c.id)||names.has(c.name)).map(c=>c.id)});
 });
 api.get('/growth/search/:id/inspect',limit,async(req,res)=>{
  if(!/^\d{7}-\d$/.test(req.params.id))return err(res,400,'Virheellinen Y-tunnus.');
  const result=await inspectCompanySite(req.params.id,fetchPublicHtml);
  if(result.error)return err(res,result.status,result.error);
  res.json(result);
 });
 api.get('/growth/support',async(req,res)=>{
  const r=await pool.query(`SELECT t.id,t.subject,t.message,t.reply,t.closed,t.created_at,t.replied_at,s.name AS seller
  FROM respondo_crm.support t JOIN respondo_crm.sellers s ON s.id=t.seller_id
  WHERE ($1 OR t.seller_id=$2) ORDER BY t.created_at DESC LIMIT 200`,[req.sales.admin,req.sales.id]);res.json(r.rows);
 });
 api.post('/growth/support',limit,async(req,res)=>{
  if(req.sales.admin)return err(res,403,'Vain myyntikumppanille.');
  const subject=trim(req.body?.subject,120),message=trim(req.body?.message,3000);
  if(!subject||!message)return err(res,400,'Täytä otsikko ja viesti.');
  await pool.query('INSERT INTO respondo_crm.support(id,seller_id,subject,message) VALUES($1,$2,$3,$4)',[crypto.randomUUID(),req.sales.id,subject,message]);
  res.status(201).json({ok:true});
 });
 api.patch('/growth/support/:id',admin,async(req,res)=>{
  const reply=trim(req.body?.reply,3000),closed=req.body?.closed;
  if(typeof closed!=='boolean'||(!reply&&!closed))return err(res,400,'Anna vastaus tai sulje pyyntö.');
  const r=await pool.query('UPDATE respondo_crm.support SET reply=coalesce(nullif($1,\'\'),reply),replied_at=CASE WHEN $1<>\'\' THEN now() ELSE replied_at END,closed=$2 WHERE id=$3 RETURNING id',[reply,closed,req.params.id]);
  if(!r.rowCount)return err(res,404,'Pyyntöä ei löytynyt.');res.json({ok:true});
 });
 api.delete('/growth/support/:id',admin,async(req,res)=>{
  if(req.body?.confirmed!==true)return err(res,400,'Vahvista poisto.');
  const r=await pool.query('DELETE FROM respondo_crm.support WHERE id=$1 AND closed RETURNING id',[req.params.id]);
  if(!r.rowCount)return err(res,409,'Vain suljetun tukipyynnön voi poistaa.');res.json({ok:true});
 });
 api.get('/growth/contracts',admin,async(req,res)=>{
  const r=await pool.query(`SELECT c.id,c.filename,c.signed_on::text,c.bytes,c.sha256,c.created_at,s.name AS seller
  FROM respondo_crm.contracts c JOIN respondo_crm.sellers s ON s.id=c.seller_id ORDER BY c.signed_on DESC,c.created_at DESC LIMIT 500`);
  res.json({enabled:Boolean(key()),rows:r.rows});
 });
 api.post('/growth/contracts',admin,limit,async(req,res)=>{
  const k=key();if(!k)return err(res,503,'Sopimusarkiston salausavain puuttuu.');
  const sellerId=trim(req.body?.sellerId),signedOn=trim(req.body?.signedOn,10);
  const filename=trim(req.body?.filename,120).replace(/[^\p{L}\p{N}._ -]/gu,'_');
  const encoded=req.body?.pdf;
  if(!sellerId||!/^20\d\d-\d\d-\d\d$/.test(signedOn)||!filename.toLowerCase().endsWith('.pdf')||typeof encoded!=='string'||encoded.length>350000||! /^[A-Za-z0-9+/]+={0,2}$/.test(encoded)||req.body?.signedConfirmed!==true)return err(res,400,'Valitse allekirjoitettu PDF (enintään 250 kt), myyjä ja päivämäärä.');
  const d=new Date(signedOn+'T12:00:00Z');
  if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==signedOn)return err(res,400,'Virheellinen päivämäärä.');
  const b=Buffer.from(encoded,'base64');
  if(b.length>250000||b.length<8||b.subarray(0,5).toString()!=='%PDF-')return err(res,400,'Tiedosto ei ole hyväksytty PDF.');
  const sha=crypto.createHash('sha256').update(b).digest('hex');
  const r=await pool.query(`INSERT INTO respondo_crm.contracts(id,seller_id,signed_on,filename,ciphertext,bytes,sha256)
  SELECT $1,id,$3,$4,$5,$6,$7 FROM respondo_crm.sellers WHERE id=$2 RETURNING id`,[crypto.randomUUID(),sellerId,signedOn,filename,seal(b,k),b.length,sha]);
  if(!r.rowCount)return err(res,404,'Myyjää ei löytynyt.');res.status(201).json({ok:true});
 });
 api.delete('/growth/contracts/:id',admin,async(req,res)=>{
  if(req.body?.confirmed!==true)return err(res,400,'Vahvista, ettei asiakirjan säilyttämiselle enää ole velvoitetta.');
  const r=await pool.query('DELETE FROM respondo_crm.contracts WHERE id=$1 RETURNING id',[req.params.id]);
  if(!r.rowCount)return err(res,404,'Sopimusta ei löytynyt.');res.json({ok:true});
 });
 api.get('/growth/contracts/:id/download',admin,async(req,res)=>{
  const k=key();if(!k)return err(res,503,'Salausavain puuttuu.');
  const r=await pool.query('SELECT filename,ciphertext,sha256 FROM respondo_crm.contracts WHERE id=$1',[req.params.id]);
  const row=r.rows[0];if(!row)return err(res,404,'Sopimusta ei löytynyt.');
  const b=unseal(row.ciphertext,k);
  if(crypto.createHash('sha256').update(b).digest('hex')!==row.sha256)return err(res,500,'Tiedoston tarkistussumma ei täsmää.');
  res.set('X-Content-Type-Options','nosniff');res.attachment(row.filename).type('application/octet-stream').send(b);
 });
}
