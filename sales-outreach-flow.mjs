import {randomUUID} from 'node:crypto';
import {withLeadActor,validateLead} from './sales-leads.mjs';
import {looseName} from './sales-discovery.mjs';
import {prhCompanies} from './sales-growth.mjs';
import {scrapeLeads} from './sales-scrape-leads.mjs';
import {getOutreachSettings} from './sales-automatic-outreach.mjs';
const actor=id=>({id,admin:id==='admin'});
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=(v,n=200)=>typeof v==='string'?v.trim().slice(0,n):'';
const own="created_by=$1";
const uuid=s=>typeof s==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(s);
const error=(message,status=400)=>Object.assign(Error(message),{status});
export function normalizeBulk(input){
 const list=v=>{if(!Array.isArray(v)||v.length>20)throw error('Select up to 20 values.');return [...new Set(v.map(x=>clean(x,80)).filter(Boolean))];};
 const niches=list(input?.niches),cities=list(input?.cities);
 if(!niches.length||!cities.length||niches.length*cities.length>100)throw error('Choose 1–100 niche and city pairs.');
 const queries={items:niches.flatMap(niche=>cities.map(city=>({niche,city,status:'queued',raw_found:0,error:null})))};
 return {name:clean(input.name)||niches.join(', ').slice(0,100),niches,cities,queries,total_queries:queries.items.length,filters:{website_missing:false,phone_exists:true,min_reviews:0,min_rating:0,max_reviews:null}};
}
export function normalizeSite(value){
 try{const u=new URL(/^https?:\/\//i.test(value)?value:'https://'+value);if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.port||!u.hostname.includes('.')||/\.example$/i.test(u.hostname))return null;return u;}catch{return null;}
}
export function extractEmails(html,site){
 const h=String(html??'').slice(0,700000).replace(/&#64;|&#x40;|&commat;/gi,'@').replace(/&#46;|&#x2e;/gi,'.').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,' ');
 const host=site.hostname.replace(/^www\./,'').toLowerCase();
 const found=[...h.matchAll(/[a-z0-9.!#$%&'*+/=?^_{}~-]+@[a-z0-9.-]+\.[a-z]{2,63}\b/gi)].map(m=>m[0].toLowerCase());
 return [...new Set(found)].filter(e=>{const [local,d]=e.split('@');return (d===host||host.endsWith('.'+d)||d.endsWith('.'+host))&&!/^(noreply|no-reply|privacy|abuse|webmaster|example|test|dpo)/.test(local)&&!/\.(png|jpg|webp|svg)$/.test(e);}).sort((a,b)=>Number(/^(info|myynti|sales|contact|kontakt|asiakaspalvelu)@/.test(b))-Number(/^(info|myynti|sales|contact|kontakt|asiakaspalvelu)@/.test(a))||a.localeCompare(b));
}
export async function discoverEmail(website,fetchPublicHtml){
 const site=normalizeSite(website);if(!site)throw error('Invalid public website.');
 let succeeded=0;
 for(const path of ['', '/yhteystiedot','/contact','/kontakt','/about','/tietoa-meista']){
  try{const url=path?new URL(path,site).href:site.href;const page=await fetchPublicHtml(url,4000,400000);const final=new URL(page.finalUrl||url);if(final.hostname.replace(/^www\./,'')!==site.hostname.replace(/^www\./,''))continue;const html=page.html??page.body??page.text;if(typeof html!=='string')continue;succeeded++;const email=extractEmails(html,final)[0];if(email)return {email,source:final.href};}catch{}
 }
 if(!succeeded)throw error('Website could not be checked.');
 return null;
}
export function demoSlug(lead){return (String(lead.company).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||'company')+'-'+lead.id.slice(0,12);}
export function demoHtml(lead){
 const name=esc(lead.company),niche=esc(lead.niche||'Asiakaspalvelu'),location=esc(lead.location||'');
 return '<!doctype html><html lang="fi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>'+name+' – Respondo AI demo</title><style>*{box-sizing:border-box}body{margin:0;font:16px system-ui;background:#101114;color:#eee}main{max-width:900px;margin:auto;padding:32px 18px}small{color:#aaa}h1{font-size:clamp(28px,6vw,54px);line-height:1.1}section{background:#1d1f24;border:1px solid #373941;border-radius:22px;padding:20px;margin:20px 0}article{background:#fff;color:#161616;padding:18px;border-radius:22px;max-width:440px;margin:auto}p{line-height:1.5}.bubble{background:#e9e9eb;padding:12px;border-radius:18px;margin:8px 0;overflow-wrap:anywhere}.me{background:#087fff;color:white;margin-left:20%}button{border:0;border-radius:18px;padding:12px;background:#087fff;color:white;margin:4px;cursor:pointer}button:focus{outline:2px solid #555}a{color:inherit}</style><main><small>Respondo AI · Epävirallinen yrityskohtainen esittely · Ei yrityksen virallinen sivusto</small><h1>'+name+'</h1><p>'+niche+' · '+location+'</p><section><h2>Asiakaspalvelu, joka valmistelee yhteydenotot puolestanne</h2><p>Asiakkaalta kerätään tarvittavat tiedot yhteenvedoksi, jonka ihminen voi nopeasti lukea ja käyttää tarjouksen laatimiseen.</p><article><strong>'+name+' · Demo</strong><div class="bubble">Hei! Miten voin auttaa? Haluatko pyytää tarjouksen?</div><details><summary>Pyydä tarjous</summary><div class="bubble me">Haluaisin tarjouksen.</div><div class="bubble">Kertoisitko palvelun tarpeesta, sijainnista ja toivotusta ajankohdasta?</div><details><summary>Kokeile esimerkkivastausta</summary><div class="bubble me">Tarvitsen palvelua ensi viikolla.</div><div class="bubble">Kiitos! Tarvittavat tiedot voidaan kerätä valmiiksi yhteenvetoon. Tässä esittelyssä tietoja ei lähetetä.</div></details></details></article></section><section><h2>Esimerkki ajansäästöstä</h2><p>Jos 40 yhteydenottoa kuukaudessa säästää kukin 10 minuuttia, aikaa vapautuu noin 6 tuntia 40 minuuttia. Laskennallinen esimerkki, ei yrityskohtainen toteutunut tulos.</p><p>7 päivää maksutta · 250 €/kk tai vuositilauksella 200 €/kk (sis. alv).</p><a href="https://respondoai.fi">Tutustu Respondo AI:hin</a></section></main></html>';
}
export function makeDraft(lead,url,settings){
 const sender=clean(settings?.sender_name)||'Respondo AI';
 const subject='Tein teille pienen demon – '+lead.company;
 const body='Hei,\n\nTutustuin yrityksenne verkkosivuihin ja tein esimerkin siitä, miten Respondo AI voisi auttaa asiakaspalvelussa. Botti voi kerätä tarjouspyynnön tiedot valmiiksi yhteenvedoksi.\n\nDemo: '+url+'\n\nKokeileminen ei sido mihinkään. Palvelua voi kokeilla 7 päivää maksutta. Hinta on 250 €/kk tai vuositilauksella 200 €/kk (sis. alv).\n\nOlisiko teillä kiinnostusta jutella lyhyesti?\n\nYstävällisin terveisin,\n'+sender+'\nRespondo AI\nhttps://respondoai.fi';
 return {subject,body,html_body:body.split('\n').map(s=>s==='Demo: '+url?'Demo: <a href="'+esc(url)+'">'+esc(url)+'</a>':esc(s)).join('<br>')};
}
export async function processLead({pool,id,fetchPublicHtml,base}){
 const lead=await withLeadActor(pool,actor(id),async(c,w)=>(await c.query("UPDATE respondo_crm.leads SET outreach_state='running',outreach_lease=now()+interval '3 minutes' WHERE id=(SELECT id FROM respondo_crm.leads WHERE created_by=$1 AND pipeline_stage='new' AND touch_count=0 AND (outreach_state='queued' OR (outreach_state='running' AND outreach_lease<now())) ORDER BY created_at LIMIT 1 FOR UPDATE SKIP LOCKED) AND created_by=$1 RETURNING *",[id])).rows[0]);
 if(!lead)return false;
 try{
  const blocked=await pool.query("SELECT 1 FROM respondo_crm.contact_exclusions WHERE (kind='name' AND key=$1) OR (kind='business' AND key=$2) LIMIT 1",[looseName(lead.company),lead.source_business_id??null]);
  if(blocked.rowCount)throw error('Already contacted or excluded.');
  const contact=await discoverEmail(lead.website,fetchPublicHtml);
  const settings=contact?await getOutreachSettings(pool,actor(id)):null;
  await withLeadActor(pool,actor(id),async c=>{
   const live=(await c.query("SELECT * FROM respondo_crm.leads WHERE created_by=$1 AND id=$2 FOR UPDATE",[id,lead.id])).rows[0];
   if(!live||live.website!==lead.website||live.outreach_state!=='running'||live.pipeline_stage!=='new'||live.touch_count!==0)return;
   if(!contact){await c.query("UPDATE respondo_crm.leads SET email_status='not_found',outreach_state='calling',outreach_lease=NULL WHERE created_by=$1 AND id=$2",[id,lead.id]);return;}
   const slug=demoSlug(lead),url=new URL('/demo/'+slug,base).href,draft=makeDraft(lead,url,settings);
   await c.query("INSERT INTO respondo_crm.public_outreach_demos(slug,created_by,lead_id,html) VALUES($1,$2,$3,$4) ON CONFLICT(lead_id) DO NOTHING",[slug,id,lead.id,demoHtml(lead)]);
   await c.query("INSERT INTO respondo_crm.outreach_emails(id,created_by,lead_id,company,to_email,subject,body,html_body,demo_url) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT(created_by,lead_id) DO NOTHING",[randomUUID(),id,lead.id,lead.company,contact.email,draft.subject,draft.body,draft.html_body,url]);
   await c.query("UPDATE respondo_crm.leads SET email=$3,email_source_url=$4,email_status='found',demo_url=$5,demo_slug=$6,demo_status='demo_built',sequence_status='drafted',sequence_step=1,outreach_state='drafted',outreach_lease=NULL,outreach_error=NULL WHERE created_by=$1 AND id=$2",[id,lead.id,contact.email,contact.source,url,slug]);
  });
 }catch(e){await withLeadActor(pool,actor(id),c=>c.query("UPDATE respondo_crm.leads SET outreach_state='error',outreach_error='Automatic processing failed; review website or exclusion status.',outreach_lease=NULL WHERE created_by=$1 AND id=$2 AND outreach_state='running'",[id,lead.id]));}
 return true;
}
export async function processBulk({pool,id,fetchPublicHtml,nameKey}){
 const job=await withLeadActor(pool,actor(id),async c=>(await c.query("UPDATE respondo_crm.bulk_jobs SET status='running',lease_until=now()+interval '3 minutes' WHERE id=(SELECT id FROM respondo_crm.bulk_jobs WHERE created_by=$1 AND status IN ('queued','running') AND (lease_until IS NULL OR lease_until<now()) ORDER BY created_at LIMIT 1 FOR UPDATE SKIP LOCKED) AND created_by=$1 RETURNING *",[id])).rows[0]);
 if(!job)return false;
 const queries=job.queries.items,idx=queries.findIndex(q=>q.status==='queued');
 if(idx<0){await withLeadActor(pool,actor(id),c=>c.query("UPDATE respondo_crm.bulk_jobs SET status='completed',lease_until=NULL WHERE created_by=$1 AND id=$2 AND status='running'",[id,job.id]));return true;}
 const q=queries[idx];let rows=[],failure=false;
 try{const result=await scrapeLeads({sales:actor(id),input:{niche:q.niche,location:q.city,count:15},pool,parse:data=>prhCompanies(data,nameKey),fetchPublicHtml});rows=result.leads??[];}catch{failure=true;}
 await withLeadActor(pool,actor(id),async c=>{
  const live=(await c.query("SELECT * FROM respondo_crm.bulk_jobs WHERE created_by=$1 AND id=$2 FOR UPDATE",[id,job.id])).rows[0];
  if(!live||live.status!=='running')return;
  let unique=0,qualified=0;
  for(const r of rows){
   const ok=!!normalizeSite(r.website)&&!!r.phone;
   const inserted=await c.query("INSERT INTO respondo_crm.bulk_leads(id,created_by,job_id,business_id,business_name,niche,city,address,phone,website,email,business_status,is_qualified,search_query) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'operational',$12,$13) ON CONFLICT(created_by,business_id) WHERE business_id IS NOT NULL DO NOTHING",[randomUUID(),id,job.id,r.business_id,r.company,q.niche,q.city,r.address,r.phone,r.website,r.email,ok,q.niche+' '+q.city]);
   unique+=inserted.rowCount;qualified+=ok?inserted.rowCount:0;
  }
  queries[idx]={...q,status:failure?'failed':'completed',raw_found:rows.length,error:failure?'Search failed':null};
  await c.query("UPDATE respondo_crm.bulk_jobs SET queries=$3::jsonb,completed_queries=completed_queries+$4,failed_queries=failed_queries+$5,raw_count=raw_count+$6,unique_count=unique_count+$7,qualified_count=qualified_count+$8,status=$9,lease_until=NULL WHERE created_by=$1 AND id=$2",[id,job.id,JSON.stringify({items:queries}),failure?0:1,failure?1:0,rows.length,unique,qualified,queries.some(x=>x.status==='queued')?'queued':'completed']);
 });
 return true;
}
export async function importBulk(pool,sales,ids){
 if(!Array.isArray(ids)||ids.length<1||ids.length>100||!ids.every(uuid))throw error('Select 1–100 records.');
 return withLeadActor(pool,sales,async(c,w)=>{
  const rows=(await c.query("SELECT * FROM respondo_crm.bulk_leads WHERE created_by=$1 AND id=ANY($2::uuid[]) AND is_qualified AND imported_at IS NULL FOR UPDATE",[w.id,ids])).rows;
  let added=0;
  for(const r of rows){
   const key=looseName(r.business_name);if(!key||!normalizeSite(r.website))continue;
   await c.query("SELECT pg_advisory_xact_lock(hashtext('sales-contact:'||$1))",[key]);
   const known=await c.query("SELECT 1 FROM respondo_crm.contact_exclusions WHERE (kind='name' AND key=$1) OR (kind='business' AND key=$2) UNION ALL SELECT 1 FROM respondo_crm.companies WHERE business_id=$2 OR respondo_crm.contact_name_key(company_name_key)=$1 UNION ALL SELECT 1 FROM respondo_crm.leads WHERE created_by=$3 AND (source_business_id=$2 OR respondo_crm.contact_name_key(company)=$1) LIMIT 1",[key,r.business_id,w.id]);
   if(known.rowCount)continue;
   const result=await c.query("INSERT INTO respondo_crm.leads(id,created_by,source_business_id,company,niche,location,address,phone,website,source) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,'Bulk search') ON CONFLICT(created_by,source_business_id) WHERE source_business_id IS NOT NULL DO NOTHING",[randomUUID(),w.id,r.business_id,r.business_name,r.niche,r.city,r.address,r.phone,r.website]);
   if(result.rowCount){added++;await c.query("UPDATE respondo_crm.bulk_leads SET imported_at=now() WHERE created_by=$1 AND id=$2",[w.id,r.id]);}
  }
  return {added,skipped:ids.length-added};
 });
}
export function mountOutreachFlow(app,api,{pool,base,fetchPublicHtml,nameKey}){
 const route=fn=>async(req,res,next)=>{try{await fn(req,res);}catch(e){if(e.status===400)return res.status(400).json({error:e.message});next(e);}};
 api.get('/automatic-outreach/jobs',route(async(req,res)=>res.json(await withLeadActor(pool,req.sales,async(c,w)=>({jobs:(await c.query('SELECT * FROM respondo_crm.bulk_jobs WHERE created_by=$1 ORDER BY created_at DESC LIMIT 50',[w.id])).rows,leads:(await c.query('SELECT * FROM respondo_crm.bulk_leads WHERE created_by=$1 AND imported_at IS NULL ORDER BY created_at DESC LIMIT 500',[w.id])).rows})))));
 api.post('/automatic-outreach/jobs',route(async(req,res)=>{const j=normalizeBulk(req.body);const row=await withLeadActor(pool,req.sales,async(c,w)=>(await c.query('INSERT INTO respondo_crm.bulk_jobs(id,created_by,name,niches,cities,queries,total_queries,filters) VALUES($1,$2,$3,$4,$5,$6::jsonb,$7,$8::jsonb) RETURNING *',[randomUUID(),w.id,j.name,j.niches,j.cities,JSON.stringify(j.queries),j.total_queries,JSON.stringify(j.filters)])).rows[0]);res.status(201).json(row);}));
 api.patch('/automatic-outreach/jobs/:id',route(async(req,res)=>{const status=req.body?.status;if(!uuid(req.params.id)||!['paused','queued','cancelled'].includes(status))throw error('Invalid job action.');const allowed={paused:['queued','running'],queued:['paused'],cancelled:['queued','running','paused']}[status];const row=await withLeadActor(pool,req.sales,async(c,w)=>(await c.query('UPDATE respondo_crm.bulk_jobs SET status=$3 WHERE created_by=$1 AND id=$2 AND status=ANY($4::text[]) RETURNING *',[w.id,req.params.id,status,allowed])).rows[0]);res.status(row?200:409).json(row??{error:'Job state changed.'});}));
 api.post('/automatic-outreach/import',route(async(req,res)=>res.json(await importBulk(pool,req.sales,req.body?.ids))));
 api.get('/automatic-outreach/drafts',route(async(req,res)=>res.json({drafts:await withLeadActor(pool,req.sales,async(c,w)=>(await c.query('SELECT * FROM respondo_crm.outreach_emails WHERE created_by=$1 ORDER BY created_at DESC LIMIT 100',[w.id])).rows)})));
 app.get('/demo/:slug',async(req,res,next)=>{const slug=req.params.slug;if(!/^[a-z0-9][a-z0-9-]{0,99}$/.test(slug))return res.sendStatus(404);let c;try{c=await pool.connect();await c.query('BEGIN');await c.query("SELECT set_config('respondo.public_demo_slug',$1,true)",[slug]);const row=(await c.query('SELECT html FROM respondo_crm.public_outreach_demos WHERE slug=$1',[slug])).rows[0];await c.query('COMMIT');if(!row)return res.sendStatus(404);res.set({'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"});return res.type('html').send(row.html);}catch(e){if(c)await c.query('ROLLBACK').catch(()=>{});next(e);}finally{c?.release();}});
 if(process.env.NODE_ENV==='test')return;
 let busy=false,cursor=0;
 const tick=async()=>{if(busy)return;busy=true;try{const sellers=(await pool.query('SELECT id FROM respondo_crm.sellers WHERE active ORDER BY id')).rows.map(r=>r.id);const owners=['admin',...sellers];const deadline=Date.now()+45000;for(let i=0;i<owners.length&&Date.now()<deadline;i++){const id=owners[cursor++%owners.length];await processLead({pool,id,base,fetchPublicHtml});if(Date.now()<deadline)await processBulk({pool,id,fetchPublicHtml,nameKey});}}catch(e){console.error('Outreach tick',e?.code||e?.name);}finally{busy=false;}};
 const timer=setInterval(()=>void tick(),60000);timer.unref?.();
}
