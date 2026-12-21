import {withLeadActor} from './sales-leads.mjs';
import {listBriefings,writeDailyBriefing} from './sales-daily.mjs';
import {scrapeLeads,rankWithLocalAI} from './sales-scrape-leads.mjs';
import {prhCompanies} from './sales-growth.mjs';
import {looseName} from './sales-discovery.mjs';
import {todayISO,isClosed} from './public/sales-logic.js';

const admin=Object.freeze({id:'admin',admin:true});
const actor=id=>({id,admin:id==='admin'});
const clean=(v,max=4000)=>typeof v==='string'?v.trim().slice(0,max):'';
const calendarDate=v=>v instanceof Date?v.toISOString().slice(0,10):typeof v==='string'?v.slice(0,10):'';
const validDate=v=>/^\d{4}-\d{2}-\d{2}$/.test(v);
const plural=(n,one,many)=>n+' '+(n===1?one:many);
const ordered=(a,b,key)=>calendarDate(a[key]).localeCompare(calendarDate(b[key]))||String(a.id).localeCompare(String(b.id));
export function uniqueBriefingOwners(profiles){
 const map=new Map();
 for(const p of profiles.slice(0,100)){
  const id=clean(p.created_by,200);if(!id||map.has(id))continue;
  map.set(id,{id,niche:clean(p.niche,300),agency_name:clean(p.agency_name,300),dream_client:clean(p.dream_client,1200)});
 }
 return [...map.values()];
}
export async function loadMorningSnapshot(pool){
 return withLeadActor(pool,admin,async c=>{
  // Read each bounded collection once; return early without unnecessary reads.
  const profiles=(await c.query('SELECT created_by,niche,agency_name,dream_client FROM respondo_crm.brand_profiles ORDER BY updated_at DESC,id LIMIT 100')).rows;
  if(!profiles.length)return {profiles,leads:[],projects:[]};
  const leads=(await c.query("SELECT id,created_by,company,phone,next_action,next_action_date,pipeline_stage,demo_status,location,niche,source_business_id FROM respondo_crm.leads WHERE created_by=ANY($1::text[]) ORDER BY next_action_date ASC NULLS LAST,id LIMIT 1000",[uniqueBriefingOwners(profiles).map(p=>p.id)])).rows;
  const projects=(await c.query("SELECT id,created_by,client_name,project_phase,deadline FROM respondo_crm.client_projects WHERE created_by=ANY($1::text[]) ORDER BY deadline ASC NULLS LAST,id LIMIT 500",[uniqueBriefingOwners(profiles).map(p=>p.id)])).rows;
  return {profiles,leads,projects};
 });
}
export function morningWork(owner,leads,projects,date){
 const own=leads.filter(l=>l.created_by===owner.id),ownProjects=projects.filter(p=>p.created_by===owner.id);
 const due=own.filter(l=>!isClosed(l.pipeline_stage)&&validDate(calendarDate(l.next_action_date))&&calendarDate(l.next_action_date)<=date).sort((a,b)=>ordered(a,b,'next_action_date'));
 const follow_ups=due.slice(0,15).map(l=>({lead_id:l.id,company:l.company,phone:clean(l.phone,80),next_action:clean(l.next_action)||'Follow up',overdue:calendarDate(l.next_action_date)<date}));
 const stuck=ownProjects.filter(p=>p.project_phase!=='complete'&&validDate(calendarDate(p.deadline))&&calendarDate(p.deadline)<date).sort((a,b)=>ordered(a,b,'deadline'));
 const demos=own.filter(l=>!isClosed(l.pipeline_stage)&&l.demo_status==='demo_promised').length;
 return {own,follow_ups,dueCount:due.length,overdue:due.filter(l=>calendarDate(l.next_action_date)<date).length,demos,stuck};
}
export function morningLocation(owner,leads,configured=''){
 const location=clean(configured,80);if(location)return location;
 // Use only an unambiguous recorded target location for this exact niche.
 const values=new Map();
 for(const l of leads){
  if(l.created_by!==owner.id||clean(l.niche,300).toLocaleLowerCase('fi')!==owner.niche.toLocaleLowerCase('fi'))continue;
  const loc=clean(l.location,80);if(loc)values.set(loc.toLocaleLowerCase('fi'),loc);
 }
 return values.size===1?[...values.values()][0]:'';
}
export function freshMorningLeads(rows,owner,existing){
 const seen=new Set(existing.map(l=>looseName(l.company)).filter(Boolean)),ids=new Set(existing.map(l=>l.source_business_id).filter(Boolean)),fresh=[];
 for(const raw of Array.isArray(rows)?rows:[]){
  const company=clean(raw.company,300),key=looseName(company),website=clean(raw.website,2048);
  if(!key||seen.has(key)||ids.has(raw.business_id)||!website)continue;
  try{const u=new URL(website);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)continue;}catch{continue;}
  seen.add(key);if(raw.business_id)ids.add(raw.business_id);
  fresh.push({company,website,...(/^\d{7}-\d$/.test(raw.business_id??'')?{business_id:raw.business_id}:{}),phone:clean(raw.phone,80),email:clean(raw.email,320),address:clean(raw.address,1000),niche:owner.niche,current_site_weaknesses:clean(raw.current_site_weaknesses,20000)});
  if(fresh.length===5)break;
 }
 return fresh;
}
export async function searchMorningLeads({pool,owner,location,fetchPublicHtml,nameKey}){
 // scrapeLeads queries PRH and actual websites through the existing guarded
 // fetcher. The local model only ranks verified IDs and observations.
 return scrapeLeads({sales:actor(owner.id),input:{niche:owner.niche,location,count:15},pool,parse:data=>prhCompanies(data,nameKey),fetchPublicHtml,
  rank:args=>rankWithLocalAI({...args,dreamClient:owner.dream_client})});
}
export async function filterKnownMorningLeads(pool,owner,rows){
 const keys=rows.map(r=>looseName(r.company)).filter(Boolean),ids=rows.map(r=>r.business_id).filter(Boolean);
 if(!keys.length)return [];
 // The 1000-row snapshot is for briefing metrics, not a duplicate check.
 // Recheck the owner's entire lead register, plus global contact exclusions.
 return withLeadActor(pool,actor(owner.id),async c=>{
  const known=(await c.query("SELECT company,source_business_id FROM respondo_crm.leads WHERE created_by=$1 AND (regexp_replace(regexp_replace(lower(translate(company,'äöå','aoa')),'\\m(oyj|oy|abp|ab|ky|ay|ltd|osuuskunta)\\M',' ','g'),'[^a-z0-9]+','','g')=ANY($2::text[]) OR source_business_id=ANY($3::text[]))",[owner.id,keys,ids])).rows;
  const excluded=(await c.query("SELECT kind,key FROM respondo_crm.contact_exclusions WHERE (kind='name' AND key=ANY($1::text[])) OR (kind='business' AND key=ANY($2::text[])) UNION ALL SELECT kind,key FROM respondo_crm.pipeline_search_exclusions WHERE (kind='name' AND key=ANY($1::text[])) OR (kind='business' AND key=ANY($2::text[]))",[keys,ids])).rows;
  const names=new Set(known.map(l=>looseName(l.company))),business=new Set(known.map(l=>l.source_business_id));
  for(const x of excluded)(x.kind==='name'?names:business).add(x.key);
  return rows.filter(r=>!names.has(looseName(r.company))&&!business.has(r.business_id));
 });
}
export function morningBriefingContent({owner,work,fresh,date,searchState='ok',limited=false}){
 const {dueCount,overdue,demos,stuck,follow_ups}=work;
 const summary=[
  (limited?'In the reviewed records, ':'')+plural(dueCount,'follow-up is due','follow-ups are due')+' today'+(overdue?', including '+plural(overdue,'overdue follow-up','overdue follow-ups'):'')+'.',
  demos?plural(demos,'assistant demo is promised','assistant demos are promised')+' and not built yet.':'No demos owed.',
  stuck.length?plural(stuck.length,'customer setup is past deadline','customer setups are past deadline')+': '+stuck.map(p=>clean(p.client_name,300)).join(', ')+'.':'No projects past deadline.',
  !owner.niche?'Set your niche in Brand & voice to get fresh leads each morning.':searchState==='no_location'?'Set a target location for the morning search.':searchState==='failed'?'The fresh lead search failed this morning.':fresh.length?plural(fresh.length,'fresh lead found','fresh leads found')+' this morning.':'No new leads worth adding this morning.'
 ].join(' ');
 const actions=[];
 if(dueCount)actions.push('Work the call queue: '+follow_ups.slice(0,3).map(l=>l.company).join(', ')+(dueCount>3?' and more':'')+'.');
 if(demos)actions.push('Build the demos you promised before making new promises.');
 if(stuck.length)actions.push('Update the client on '+stuck[0].client_name+' and reset the deadline.');
 if(fresh.length)actions.push('Import this morning’s fresh leads and send the first message.');
 return {date,summary,follow_ups,fresh_leads:fresh,actions,leads_imported:false};
}
export async function morningBriefing({pool,fetchPublicHtml,nameKey,now=new Date(),location=process.env.SALES_MORNING_BRIEFING_LOCATION??'',load=loadMorningSnapshot,search=searchMorningLeads,filterKnown=filterKnownMorningLeads,read=listBriefings,write=writeDailyBriefing}){
 const date=todayISO(now),snapshot=await load(pool),owners=uniqueBriefingOwners(snapshot.profiles);
 if(!owners.length)return {created:0,date,note:'No brand profiles found.',failed:0,skipped:0};
 let created=0,failed=0,skipped=0,searchFailures=0;
 const limited=snapshot.leads.length>=1000||snapshot.projects.length>=500;
 for(const owner of owners){
  try{
   if((await read(pool,actor(owner.id),{date,limit:1})).length){skipped++;continue;}
   const work=morningWork(owner,snapshot.leads,snapshot.projects,date);
   let fresh=[],searchState='ok';
   if(owner.niche){
    const target=morningLocation(owner,work.own,location);
    if(!target)searchState='no_location';
    else try{
     const result=await search({pool,owner,location:target,fetchPublicHtml,nameKey});
     const rows=await filterKnown(pool,owner,result.leads??[]);
     fresh=freshMorningLeads(rows,owner,work.own);
    }catch{searchState='failed';searchFailures++;}
   }
   const result=await write(pool,owner.id,morningBriefingContent({owner,work,fresh,date,searchState,limited}));
   if(result.created)created++;else skipped++;
  }catch{failed++;}
 }
 return {created,date,failed,skipped,search_failures:searchFailures,...(limited?{note:'Snapshot limit reached; counts may be incomplete.'}:{})};
}
export const MORNING_BRIEFING_AUTOMATION=Object.freeze({
 name:'Morning briefing',
 description:"Every weekday at 7am builds the day's briefing: follow-ups due, demos owed, projects at risk and fresh leads in the agency's niche.",
 cron:'0 7 * * 1-5',
 timezone:'Europe/Helsinki',
 steps:Object.freeze([Object.freeze({function:'morningBriefing',args:Object.freeze([])})])
});
const helsinkiTime=new Intl.DateTimeFormat('en-GB',{
 timeZone:MORNING_BRIEFING_AUTOMATION.timezone,weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
});
export function morningDue(now){
 const parts=Object.fromEntries(helsinkiTime.formatToParts(now).map(p=>[p.type,p.value]));
 return !['Sat','Sun'].includes(parts.weekday)&&parts.hour==='07'&&parts.minute==='00';
}
// Locate the next weekday 07:00 in local time, not a fixed UTC hour.
// Hourly UTC candidates are sufficient for Europe/Helsinki's whole-hour offsets.
export function nextMorningRun(now){
 const time=now.getTime();
 if(!Number.isFinite(time))throw Error('Invalid schedule date.');
 const first=Math.floor(time/3600000)*3600000+3600000;
 for(let i=0;i<24*8;i++){
  const candidate=new Date(first+i*3600000);
  if(morningDue(candidate))return candidate;
 }
 throw Error('Could not resolve the next morning briefing.');
}
export function startMorningBriefingSchedule({pool,fetchPublicHtml,nameKey,clock=()=>new Date(),run=()=>morningBriefing({pool,fetchPublicHtml,nameKey,now:clock()}),logger=console,setTimer=setTimeout,clearTimer=clearTimeout}){
 let busy=false,finishedDate='',stopped=false,timer=null;
 // The workflow itself is one call without arguments. The scheduler binds
 // server dependencies and handles mutual exclusion, not additional workflow steps.
 async function tick(){
  const now=clock(),date=todayISO(now);
  if(stopped||busy||finishedDate===date||!morningDue(now))return;
  busy=true;finishedDate=date;
  let c,locked=false,destroy=false;
  try{
   c=await pool.connect();
   locked=(await c.query("SELECT pg_try_advisory_lock(hashtext('respondo_morning_briefing_v1')) AS locked")).rows[0]?.locked===true;
   if(!locked)return;
   const result=await run();
   logger.info('Morning briefing',{date,created:result.created,failed:result.failed,skipped:result.skipped,search_failures:result.search_failures??0});
  }catch(e){logger.error('Morning briefing failed',e?.name??'Error');}
  finally{
   if(c){if(locked)try{await c.query("SELECT pg_advisory_unlock(hashtext('respondo_morning_briefing_v1'))");}catch{destroy=true;}c.release(destroy);}
   busy=false;
  }
 }
 function arm(){
  if(stopped)return;
  const now=clock(),next=nextMorningRun(now);
  timer=setTimer(()=>{timer=null;arm();void tick();},Math.max(1,next.getTime()-now.getTime()));
  timer?.unref?.();
 }
 // No startup catch-up, weekend execution or retry branches.
 arm();
 return {tick,stop:()=>{stopped=true;if(timer!==null)clearTimer(timer);timer=null;}};
}
