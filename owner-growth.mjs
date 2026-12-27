import {rememberLeadSearch,importSearchLeads} from './sales-lead-import.mjs';
import {prospectCsv} from './growth-prospect-export.mjs';
import {payingGoals} from './growth-paid-goals.mjs';
import {randomUUID} from 'node:crypto';
import {rateLimit} from 'express-rate-limit';
import {withLeadActor} from './sales-leads.mjs';
import {auditWebsite,auditText} from './growth-audit.mjs';
import {modules,page,home,table,escapeHtml as esc} from './owner-growth-view.mjs';

export const growthSchema=`
 CREATE TABLE IF NOT EXISTS public.owner_growth_documents(
 id uuid PRIMARY KEY, owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 kind text NOT NULL CHECK(kind IN ('audit','content','demo','search')), title text NOT NULL, body text NOT NULL,
 share_id uuid UNIQUE, created_at timestamptz NOT NULL DEFAULT now(),
 CHECK(share_id IS NULL OR kind='audit'));
 ALTER TABLE public.owner_growth_documents ADD COLUMN IF NOT EXISTS planned_date date;
 CREATE INDEX IF NOT EXISTS owner_growth_content_date ON public.owner_growth_documents(owner_id,planned_date) WHERE kind='content' AND planned_date IS NOT NULL;
 CREATE UNIQUE INDEX IF NOT EXISTS owner_growth_demo_site ON public.owner_growth_documents(owner_id,body) WHERE kind='demo';
 CREATE INDEX IF NOT EXISTS owner_growth_recent ON public.owner_growth_documents(owner_id,kind,created_at DESC);
 ALTER TABLE public.owner_growth_documents ENABLE ROW LEVEL SECURITY;
 ALTER TABLE public.owner_growth_documents FORCE ROW LEVEL SECURITY;
 REVOKE ALL ON public.owner_growth_documents FROM PUBLIC;
 DROP POLICY IF EXISTS growth_owner ON public.owner_growth_documents;
 CREATE POLICY growth_owner ON public.owner_growth_documents USING(owner_id::text=current_setting('respondo.growth_owner',true))
 WITH CHECK(owner_id::text=current_setting('respondo.growth_owner',true));
 DROP POLICY IF EXISTS growth_share ON public.owner_growth_documents;
 CREATE POLICY growth_share ON public.owner_growth_documents FOR SELECT USING(kind='audit' AND share_id::text=current_setting('respondo.growth_share',true));
`;
async function transaction(pool,owner,share,run){
 const client=await pool.connect();
 try{await client.query('BEGIN');await client.query("SELECT set_config('respondo.growth_owner',$1,true),set_config('respondo.growth_share',$2,true)",[owner,share]);
  const result=await run(client);await client.query('COMMIT');return result;
 }catch(error){await client.query('ROLLBACK').catch(()=>{});throw error;}finally{client.release();}
}
const base='/owner/growth';
const destinations=Object.fromEntries(modules.map(([key,title])=>[key,title]));
const rangeIntervals={'Today':'today','7 days':'7 days','30 days':'30 days','90 days':'90 days','6 months':'6 months','1 year':'1 year','All time':null};
const channels=['TikTok','Instagram Reels','YouTube Shorts','LinkedIn','Facebook'];
function plannedDate(value){
 if(!value)return null;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const day=new Date(value+'T00:00:00Z');
 return Number.isFinite(+day)&&day.toISOString().slice(0,10)===value?value:false;
}
const uuid=s=>/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(String(s));
const input=(label,name,type='text',value='')=>'<label>'+label+'<input required type="'+type+'" name="'+name+'" value="'+esc(value)+'"></label>';
const link=(href,label)=>'<p><a href="'+esc(href)+'">'+esc(label)+'</a></p>';
function sameOrigin(req,res,next){
 try{if(req.headers['sec-fetch-site']==='cross-site'||new URL(req.headers.origin).host!==req.get('host'))return res.sendStatus(403);}catch{return res.sendStatus(403);}
 next();
}
const limited=()=>rateLimit({windowMs:600000,limit:18,standardHeaders:true,legacyHeaders:false});
export function mountOwnerGrowth(app,{pool,auth,ownerOnly,headers,fetchBundle,candidates,paidCount,findProspects}){
 const guard=[headers,auth,ownerOnly],writes=[...guard,sameOrigin,limited()];
 const actor={id:'admin',admin:true};
 const crm=(run)=>withLeadActor(pool,actor,run);
 const docs=(req,run)=>transaction(pool,req.user.sub,'',run);
 const saved=async(req,kind)=>{
  const rows=(await docs(req,c=>c.query('SELECT id,title,share_id FROM public.owner_growth_documents WHERE owner_id=$1 AND kind=$2 ORDER BY created_at DESC LIMIT 100',[req.user.sub,kind]))).rows;
  return rows.map(r=>link(base+'/document/'+r.id,r.title)).join('')||'<p>No saved '+(kind==='audit'?'audits':kind==='demo'?'demos':kind==='search'?'searches':'drafts')+' yet.</p>';
 };

 // Public self-assessment uses the normal pinned website reader and cannot
 // write or publish anything in the operator workspace.
 let activeAudits=0;
 const publicLimit=rateLimit({windowMs:3600000,limit:4,standardHeaders:true,legacyHeaders:false});
 const auditForm='<form method="post">'+input('Your company website','website','url')+'<button>Analyze website</button></form>';
 app.get('/website-assessment',headers,(req,res)=>res.send(page('Free customer service website audit',auditForm,null)));
 app.post('/website-assessment',headers,sameOrigin,publicLimit,async(req,res)=>{
  let url;try{url=new URL(req.body?.website);if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.href.length>1000)throw Error();}catch{return res.status(422).send(page('Website audit','<p>Enter a valid website URL.</p>'+auditForm,null));}
  if(activeAudits>=2)return res.status(429).set('Retry-After','30').send(page('Website audit','<p>The reader is busy. Please retry in a moment.</p>'+auditForm,null));
  activeAudits++;
  try{
   const bundle=await fetchBundle(url.href,6,8000,null,{storefrontLimit:0,sitemapLimit:12});
   const report=auditWebsite(bundle,candidates(bundle));
   return res.send(page('Customer service website audit','<pre>'+esc(auditText(report))+'</pre>'+link('/?demo=1&sales_preview=1&website='+encodeURIComponent(url.href),'Try the assistant on this website'),null));
  }catch{return res.status(422).send(page('Website audit','<p>The public pages could not be read. Check the URL and retry.</p>'+auditForm,null));}
  finally{activeAudits--;}
 });
 app.get(base,...guard,(req,res)=>res.send(home()));
 app.get(base+'/document/:id',...guard,async(req,res)=>{
  if(!uuid(req.params.id))return res.sendStatus(404);
  const r=(await docs(req,c=>c.query('SELECT id,kind,title,body,share_id,planned_date::text AS planned_date FROM public.owner_growth_documents WHERE id=$1 AND owner_id=$2',[req.params.id,req.user.sub]))).rows[0];
  if(!r)return res.sendStatus(404);
  if(r.kind==='search'){
    const search=JSON.parse(r.body);
    const entries=search.leads.map(row=>'<section><h2>'+esc(row.company)+'</h2><p>'+esc(row.website)+' · '+esc(row.business_id)+'</p><p>'+esc(row.current_site_weaknesses||'')+'</p><p>'+esc(row.phone_source||row.website)+'</p>'+link(base+'/audit?website='+encodeURIComponent(row.website),'Audit website')+link('/?demo=1&sales_preview=1&website='+encodeURIComponent(row.website),'Preview company demo')+'<label><input type="checkbox" name="selected" value="'+esc(row.business_id)+'"> Save to Sales</label></section>').join('');
    return res.send(page(r.title,(search.partial?'<p>Partial results from the public register and company websites.</p>':'')+(entries?'<form method="post" action="'+base+'/prospects/import/'+r.id+'">'+entries+'<button>Save selected companies</button></form>':'<p>No verified new companies found.</p>')+link(base+'/document/'+r.id+'/prospects.csv','Export prospect list as CSV')+link(base+'/prospects','Back to prospects')));
  }
  if(r.kind==='demo'){
   const action=base+'/demos/'+r.id;
   const controls='<form method="post" action="'+action+'/rename">'+input('Demo name','title','text',r.title)+'<button>Save name</button></form>'+
    '<details><summary>Remove saved demo</summary><form method="post" action="'+action+'/remove"><p>This removes the website from your saved demos.</p><button>Remove from Demo studio</button></form></details>';
   return res.send(page(r.title,'<p>'+esc(r.body)+'</p>'+link('/?demo=1&sales_preview=1&website='+encodeURIComponent(r.body),'Open interactive company demo')+controls+link(base+'/demos','Back to Demo studio')));
  }
  const share=r.kind==='audit'?'<form method="post" action="'+base+'/document/'+r.id+'/share"><button name="mode" value="'+(r.share_id?'revoke':'publish')+'">'+(r.share_id?'Revoke shared link':'Create shared link')+'</button></form>':'';
  const demo=r.kind==='audit'||r.kind==='demo'?link('/?demo=1&sales_preview=1&website='+encodeURIComponent(r.kind==='demo'?r.body:r.title),'Open interactive company demo'):'';
  const edit=r.kind==='content'?'<form method="post" action="'+base+'/document/'+r.id+'/edit"><label>Title<input required maxlength="200" name="title" value="'+esc(r.title)+'"></label><label>Draft<textarea rows="9" required maxlength="8000" name="body">'+esc(r.body)+'</textarea></label><label>Planned date<input type="date" name="planned_date" value="'+esc(r.planned_date||'')+'"></label><button>Save changes</button></form>'+link(base+'/document/'+r.id+'/export','Export text'):'';
  return res.send(page(r.title,'<pre>'+esc(r.body)+'</pre>'+demo+edit+share+(r.share_id?link('/growth-audit/'+r.share_id,'Open shared audit'):'')+link(base+'/'+(r.kind==='demo'?'demos':r.kind),'Back to '+destinations[r.kind==='demo'?'demos':r.kind])));
 });
 app.post(base+'/document/:id/edit',...writes,async(req,res)=>{
  const title=String(req.body?.title||'').trim(),body=String(req.body?.body||'').trim();
  const date=plannedDate(req.body?.planned_date);
  if(date===false||!uuid(req.params.id)||!title||title.length>200||!body||body.length>8000)return res.sendStatus(422);
  const updated=await docs(req,c=>c.query("UPDATE public.owner_growth_documents SET title=$3,body=$4,planned_date=$5 WHERE id=$1 AND owner_id=$2 AND kind='content'",[req.params.id,req.user.sub,title,body,date]));
  return updated.rowCount?res.redirect(303,base+'/document/'+req.params.id):res.sendStatus(404);
 });
 app.get(base+'/document/:id/prospects.csv',...guard,async(req,res)=>{
  if(!uuid(req.params.id))return res.sendStatus(404);
  const row=(await docs(req,c=>c.query("SELECT body FROM public.owner_growth_documents WHERE owner_id=$1 AND id=$2 AND kind='search'",[req.user.sub,req.params.id]))).rows[0];
  return row?res.attachment('prospects.csv').type('text/csv').send(prospectCsv(JSON.parse(row.body).leads)):res.sendStatus(404);
 });
 app.get(base+'/document/:id/export',...guard,async(req,res)=>{
  if(!uuid(req.params.id))return res.sendStatus(404);
  const row=(await docs(req,c=>c.query("SELECT title,body FROM public.owner_growth_documents WHERE id=$1 AND owner_id=$2 AND kind='content'",[req.params.id,req.user.sub]))).rows[0];
  return row?res.attachment('content-draft.txt').type('text/plain').send(row.title+'\n\n'+row.body):res.sendStatus(404);
 });
 app.post(base+'/document/:id/share',...writes,async(req,res)=>{
  const id=req.params.id,mode=req.body?.mode;if(!uuid(id)||!['publish','revoke'].includes(mode))return res.sendStatus(400);
  const result=await docs(req,c=>c.query("UPDATE public.owner_growth_documents SET share_id=CASE WHEN $3='publish' THEN COALESCE(share_id,$4::uuid) ELSE NULL END WHERE id=$1 AND owner_id=$2 AND kind='audit'",[id,req.user.sub,mode,randomUUID()]));
  return result.rowCount?res.redirect(303,base+'/document/'+id):res.sendStatus(404);
 });
 app.get('/growth-audit/:share',headers,async(req,res)=>{
  if(!uuid(req.params.share))return res.sendStatus(404);
  const row=(await transaction(pool,'',req.params.share,c=>c.query("SELECT title,body FROM public.owner_growth_documents WHERE kind='audit' AND share_id=$1",[req.params.share]))).rows[0];
  return row?res.send(page(row.title,'<pre>'+esc(row.body)+'</pre>'+link('/demo','Try Respondo'),null)):res.sendStatus(404);
 });
 app.post(base+'/audit',...writes,async(req,res)=>{
  let url;try{url=new URL(req.body?.website);if(!['http:','https:'].includes(url.protocol)||url.username||url.password)throw Error();}catch{return res.status(422).send(page('Website audit','<p>Enter a public website URL.</p>'));}
  let report;try{const bundle=await fetchBundle(url.href,20,18000,null,{storefrontLimit:16,sitemapLimit:40});report=auditWebsite(bundle,candidates(bundle));}catch{return res.status(422).send(page('Website audit','<p>The public pages could not be read. Check the URL and retry.</p>'));}
  const id=randomUUID();await docs(req,c=>c.query("INSERT INTO public.owner_growth_documents(id,owner_id,kind,title,body) VALUES($1,$2,'audit',$3,$4)",[id,req.user.sub,report.website,auditText(report)]));
  res.redirect(303,base+'/document/'+id);
 });
 app.post(base+'/prospects/search',...writes,async(req,res)=>{
  const query={niche:String(req.body?.industry||'').trim(),location:String(req.body?.city||'').trim(),count:Number(req.body?.count)};
  if(!query.niche||!query.location||[query.niche,query.location].some(v=>v.length>100)||!Number.isInteger(query.count)||query.count<1||query.count>15)return res.sendStatus(422);
  let result;try{result=await findProspects(actor,query);}catch{return res.status(503).send(page('Find prospects','<p>Registry discovery did not complete. Try a broader industry or city.</p>'));}
  const search=rememberLeadSearch(actor,query,result);
  const id=randomUUID();await docs(req,c=>c.query("INSERT INTO public.owner_growth_documents(id,owner_id,kind,title,body) VALUES($1,$2,'search',$3,$4)",[id,req.user.sub,query.niche+' · '+query.location,JSON.stringify({query,leads:search.leads,partial:search.partial})]));
  res.redirect(303,base+'/document/'+id);
 });
 app.post(base+'/prospects/import/:id',...writes,async(req,res)=>{
  if(!uuid(req.params.id))return res.sendStatus(404);
  const row=(await docs(req,c=>c.query("SELECT body FROM public.owner_growth_documents WHERE owner_id=$1 AND id=$2 AND kind='search'",[req.user.sub,req.params.id]))).rows[0];
  if(!row)return res.sendStatus(404);
  const data=JSON.parse(row.body),search=rememberLeadSearch(actor,data.query,data);
  const selected=[].concat(req.body?.selected||[]);
  try{await importSearchLeads(pool,actor,{selected,search_id:search.search_id});}catch(error){
    if(error.name!=='LeadImportError')throw error;
    return res.status(error.status||422).send(page('Find prospects','<p>Selection could not be saved. Check existing contacts and select available companies.</p>'));
  }
  res.redirect(303,base+'/prospects');
 });
 app.post(base+'/demos/:id/rename',...writes,async(req,res)=>{
  if(!uuid(req.params.id))return res.sendStatus(404);
  const title=String(req.body?.title||'').trim();
  if(!title||title.length>200)return res.sendStatus(422);
  const result=await docs(req,c=>c.query("UPDATE public.owner_growth_documents SET title=$3 WHERE id=$1 AND owner_id=$2 AND kind='demo'",[req.params.id,req.user.sub,title]));
  return result.rowCount?res.redirect(303,base+'/document/'+req.params.id):res.sendStatus(404);
 });
 app.post(base+'/demos/:id/remove',...writes,async(req,res)=>{
  if(!uuid(req.params.id))return res.sendStatus(404);
  const result=await docs(req,c=>c.query("DELETE FROM public.owner_growth_documents WHERE id=$1 AND owner_id=$2 AND kind='demo'",[req.params.id,req.user.sub]));
  return result.rowCount?res.redirect(303,base+'/demos'):res.sendStatus(404);
 });
 app.post(base+'/demos',...writes,async(req,res)=>{
  const raw=String(req.body?.websites||'').trim().split(/\s+/);
  if(!raw.length||raw.length>25)return res.status(422).send(page('Demo studio','<p>Enter up to 25 public website URLs.</p>'));
  const sites=new Map();
  try{for(const value of raw){
    const u=new URL(value);if(u.href.length>1000||!['http:','https:'].includes(u.protocol)||u.username||u.password||!u.hostname.includes('.')||u.search)throw Error();
    u.hash='';sites.set(u.href,u.hostname);
  }}catch{return res.status(422).send(page('Demo studio','<p>Use a public HTTP or HTTPS website URL without credentials or query parameters.</p>'));}
  await docs(req,async c=>{for(const [url,name] of sites)await c.query("INSERT INTO public.owner_growth_documents(id,owner_id,kind,title,body) VALUES($1,$2,'demo',$3,$4) ON CONFLICT DO NOTHING",[randomUUID(),req.user.sub,name,url]);});
  res.redirect(303,base+'/demos');
 });
 app.post(base+'/content',...writes,async(req,res)=>{
  const channel=req.body?.channel,title=String(req.body?.title||'').trim(),body=String(req.body?.body||'').trim();
  const date=plannedDate(req.body?.planned_date);
  if(date===false||!channels.includes(channel)||!title||title.length>160||!body||body.length>8000)return res.status(422).send(page('Content studio','<p>Choose a channel and enter a title and draft within the indicated limits.</p>'));
  const id=randomUUID();await docs(req,c=>c.query("INSERT INTO public.owner_growth_documents(id,owner_id,kind,title,body,planned_date) VALUES($1,$2,'content',$3,$4,$5)",[id,req.user.sub,channel+' · '+title,body,date]));res.redirect(303,base+'/document/'+id);
 });
 app.get(base+'/outreach/:id',...guard,async(req,res)=>{
  if(!uuid(req.params.id))return res.sendStatus(404);
  const draft=(await crm(c=>c.query("SELECT company,to_email,subject,body,status FROM respondo_crm.outreach_emails WHERE id=$1 AND created_by='admin'",[req.params.id]))).rows[0];
  if(!draft)return res.sendStatus(404);
  return res.send(page(draft.company,table(['Recipient','Status'],[[draft.to_email,draft.status]],'')+
   '<h2>'+esc(draft.subject)+'</h2><pre>'+esc(draft.body)+'</pre>'+link(base+'/outreach','Back to Outreach')));
 });
 app.get(base+'/:section',...guard,async(req,res)=>{
  const section=req.params.section;if(!Object.hasOwn(destinations,section))return res.sendStatus(404);
  let body='';
  if(section==='audit')body='<form method="post">'+input('Company website','website','url',String(req.query.website||'').slice(0,1000))+'<button>Run audit</button></form>'+await saved(req,'audit');
  if(section==='content')body='<form method="post"><label>Channel<select name="channel">'+channels.map(c=>'<option>'+c+'</option>').join('')+'</select></label><label>Title<input required maxlength="160" name="title"></label><label>Draft<textarea required name="body" maxlength="8000" rows="8"></textarea></label><label>Planned date (optional)<input type="date" name="planned_date"></label><button>Save draft</button></form>'+await saved(req,'content');
  if(section==='content'){
   const scheduled=(await docs(req,c=>c.query("SELECT id,title,planned_date::text AS day FROM public.owner_growth_documents WHERE owner_id=$1 AND kind='content' AND planned_date>=current_date ORDER BY planned_date,title LIMIT 150",[req.user.sub]))).rows;
   body+='<h2>Upcoming content</h2>'+(scheduled.length?scheduled.map(r=>link(base+'/document/'+r.id,r.day+' · '+r.title)).join(''):'<p>No upcoming posts scheduled.</p>');
  }
  if(section==='prospects'){
   const search=String(req.query.search||'').trim().slice(0,120);
   const rows=(await crm(c=>c.query("SELECT company,website,niche,location,pipeline_stage,last_contacted FROM respondo_crm.leads WHERE created_by='admin' AND ($1='' OR strpos(lower(concat_ws(' ',company,niche,location)),lower($1))>0) ORDER BY updated_at DESC LIMIT 100",[search]))).rows;
   body='<form method="post" action="'+base+'/prospects/search"><h2>Discover companies in Finland</h2>'+input('Industry','industry')+input('City','city')+'<label>Number of results<input type="number" min="1" max="15" value="10" name="count" required></label><button>Search public sources</button></form><h2>Search history</h2>'+await saved(req,'search')+'<form><label>Company, industry or city<input name="search" value="'+esc(search)+'"></label><button>Search saved leads</button></form>'+table(['Company','Website','Industry','Location','Stage','Last contacted'],rows.map(r=>[r.company,r.website,r.niche,r.location,r.pipeline_stage,r.last_contacted]),'No matching saved prospects.')+link('/sales/find-leads','Discover companies in Sales');
  }
  if(section==='demos'){
   const rows=(await crm(c=>c.query("SELECT l.company,d.slug FROM respondo_crm.public_outreach_demos d JOIN respondo_crm.leads l ON l.id=d.lead_id AND l.created_by=d.created_by WHERE d.created_by='admin' ORDER BY l.updated_at DESC LIMIT 100"))).rows;
   body='<form method="post"><label>Company websites (one per line, up to 25)<textarea required name="websites" rows="4"></textarea></label><button>Create demo links</button></form>'+await saved(req,'demo')+(rows.map(r=>link('/demo/'+encodeURIComponent(r.slug),r.company)).join('')||'<p>No saved demos yet.</p>')+link('/demo','Build an interactive website demo');
  }
  if(section==='outreach'){
   const rows=(await crm(c=>c.query("SELECT id,company,subject,status FROM respondo_crm.outreach_emails WHERE created_by='admin' ORDER BY updated_at DESC LIMIT 100"))).rows;
   body=(rows.map(r=>'<section><h2>'+esc(r.company)+'</h2><p>'+esc(r.status)+'</p>'+link(base+'/outreach/'+r.id,r.subject||'Preview draft')+'</section>').join('')||'<p>No outreach drafts yet.</p>')+link('/sales/outreach','Open outreach library');
  }
  if(section==='partners'){
   const rows=(await pool.query('SELECT full_name,email,status FROM respondo_sales.partners ORDER BY created_at DESC LIMIT 100')).rows;
   body=table(['Partner','Email','Status'],rows.map(r=>[r.full_name,r.email,r.status]),'No partners registered.');
  }
  if(section==='analytics'){
   const range=Object.hasOwn(rangeIntervals,req.query.range)?req.query.range:'30 days';
   const rows=(await pool.query("SELECT coalesce(nullif(utm_source,''),nullif(referrer_host,''),'Direct') source,count(*)::int views,count(distinct visitor_hash)::int visitors FROM site_visits WHERE $1::text IS NULL OR created_at>=CASE WHEN $1='today' THEN date_trunc('day',now() AT TIME ZONE 'Europe/Helsinki') AT TIME ZONE 'Europe/Helsinki' ELSE now()-$1::interval END GROUP BY 1 ORDER BY views DESC LIMIT 100",[rangeIntervals[range]])).rows;
   body='<form><label>Period<select name="range">'+Object.keys(rangeIntervals).map(k=>'<option'+(range===k?' selected':'')+'>'+k+'</option>').join('')+'</select></label><button>Apply</button></form>'+table(['Source','Page views','Unique visitors per source'],rows.map(r=>[r.source,r.views,r.visitors]),'No recorded visits in this period.')+link('/trafic','Open Traffic Analytics');
  }
  if(section==='conversion'){
   const rows=(await pool.query('SELECT subscription_status,count(DISTINCT customer_id)::int customers FROM respondo_crm.attributions GROUP BY subscription_status ORDER BY 1')).rows;
   body='<p>Current subscription status of customers attributed to Sales. A customer with multiple subscriptions may appear in multiple statuses.</p>'+table(['Subscription status','Customers'],rows.map(r=>[r.subscription_status,r.customers]),'No attributed subscriptions yet.');
   try{
    const count=await paidCount();
    body+='<h2>Paying customer goals</h2><p>Active customers with a positive, paid latest invoice on a verified Respondo subscription.</p>'+table(['Goal','Current','Remaining'],payingGoals.map(goal=>[goal,count,Math.max(0,goal-count)]),'');
   }catch{body+='<p>Stripe paying-customer totals are unavailable.</p>';}

  }
  res.send(page(destinations[section],body));
 });
}
