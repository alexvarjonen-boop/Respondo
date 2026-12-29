import {randomUUID} from 'node:crypto';
import {withLeadActor,validateLead} from './sales-leads.mjs';
import {todayISO,datePlusDays,ROUTINE_ITEMS} from './public/sales-logic.js';
import {looseName} from './sales-discovery.mjs';
export const dailySql="\nALTER TABLE respondo_crm.sellers ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'user' CHECK(role IN ('admin','user'));\nCREATE TABLE IF NOT EXISTS respondo_crm.daily_briefings (\n id uuid PRIMARY KEY,\n owner_id text NOT NULL CHECK(btrim(owner_id)<>''),\n owner_email text,\n date date NOT NULL,\n summary text,\n follow_ups jsonb NOT NULL DEFAULT '[]'::jsonb CHECK(jsonb_typeof(follow_ups)='array'),\n fresh_leads jsonb NOT NULL DEFAULT '[]'::jsonb CHECK(jsonb_typeof(fresh_leads)='array'),\n actions text[] NOT NULL DEFAULT ARRAY[]::text[] CHECK(array_position(actions,NULL) IS NULL),\n leads_imported boolean NOT NULL DEFAULT false,\n created_at timestamptz NOT NULL DEFAULT now(),\n updated_at timestamptz NOT NULL DEFAULT now(),\n UNIQUE(owner_id,date)\n);\nCREATE TABLE IF NOT EXISTS respondo_crm.daily_routines (\n id uuid PRIMARY KEY,\n created_by text NOT NULL CHECK(btrim(created_by)<>''),\n date date NOT NULL,\n done text[] NOT NULL DEFAULT ARRAY[]::text[] CHECK(array_position(done,NULL) IS NULL),\n created_at timestamptz NOT NULL DEFAULT now(),\n updated_at timestamptz NOT NULL DEFAULT now(),\n UNIQUE(created_by,date)\n);\nALTER TABLE respondo_crm.daily_briefings ENABLE ROW LEVEL SECURITY;\nALTER TABLE respondo_crm.daily_briefings FORCE ROW LEVEL SECURITY;\nREVOKE ALL ON respondo_crm.daily_briefings FROM PUBLIC;\nDROP POLICY IF EXISTS briefing_read ON respondo_crm.daily_briefings;\nDROP POLICY IF EXISTS briefing_insert ON respondo_crm.daily_briefings;\nCREATE POLICY briefing_read ON respondo_crm.daily_briefings FOR SELECT USING (owner_id=nullif(current_setting('respondo.lead_actor',true),''));\nCREATE POLICY briefing_insert ON respondo_crm.daily_briefings FOR INSERT WITH CHECK (owner_id=nullif(current_setting('respondo.lead_actor',true),'') AND current_setting('respondo.briefing_writer',true)='true');\nALTER TABLE respondo_crm.daily_routines ENABLE ROW LEVEL SECURITY;\nALTER TABLE respondo_crm.daily_routines FORCE ROW LEVEL SECURITY;\nREVOKE ALL ON respondo_crm.daily_routines FROM PUBLIC;\nDROP POLICY IF EXISTS routine_read ON respondo_crm.daily_routines;\nDROP POLICY IF EXISTS routine_insert ON respondo_crm.daily_routines;\nDROP POLICY IF EXISTS routine_update ON respondo_crm.daily_routines;\nDROP POLICY IF EXISTS routine_delete ON respondo_crm.daily_routines;\nCREATE POLICY routine_read ON respondo_crm.daily_routines FOR SELECT USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY routine_insert ON respondo_crm.daily_routines FOR INSERT WITH CHECK (created_by=nullif(current_setting('respondo.lead_actor',true),''));\nCREATE POLICY routine_update ON respondo_crm.daily_routines FOR UPDATE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true'))) WITH CHECK ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY routine_delete ON respondo_crm.daily_routines FOR DELETE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nDROP TRIGGER IF EXISTS routine_update_guard ON respondo_crm.daily_routines;\nCREATE TRIGGER routine_update_guard BEFORE UPDATE ON respondo_crm.daily_routines\n FOR EACH ROW EXECUTE FUNCTION respondo_crm.brand_story_update_guard();\n\nDROP POLICY IF EXISTS briefing_import ON respondo_crm.daily_briefings;\nCREATE POLICY briefing_import ON respondo_crm.daily_briefings FOR UPDATE\n USING(owner_id=nullif(current_setting('respondo.lead_actor',true),'') AND current_setting('respondo.briefing_importer',true)='true')\n WITH CHECK(owner_id=nullif(current_setting('respondo.lead_actor',true),'') AND current_setting('respondo.briefing_importer',true)='true');\n";

export const SALES_USER_ROLES=Object.freeze(['admin','user']);
const scope='(created_by=$1 OR $2::boolean)';
const validId=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
const isObject=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const text=(v,max)=>typeof v==='string'&&v.length<=max&&!v.includes('\0');
export class DailyInputError extends Error{
 constructor(message,status=400){super(message);this.name='DailyInputError';this.status=status;}
}
const invalid=k=>{throw new DailyInputError('Virheellinen kenttä: '+k);};
function dateValue(value,key='date'){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||value.startsWith('0000-'))invalid(key);
 const d=new Date(value+'T00:00:00Z');
 if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==value)invalid(key);
 return value;
}
function strings(value,key){
 if(!Array.isArray(value)||value.length>500||!value.every(v=>text(v,2000)&&v.trim()))invalid(key);
 return [...new Set(value)];
}
const followUpFields=['lead_id','company','phone','next_action','overdue'];
const freshFields=['company','website','phone','email','address','niche','current_site_weaknesses'];
function validateItems(value,key){
 const keys=key==='follow_ups'?followUpFields:freshFields;
 if(!Array.isArray(value)||value.length>200)invalid(key);
 for(const item of value){
  if(!isObject(item)||!keys.every(k=>Object.hasOwn(item,k))||Object.keys(item).some(k=>!keys.includes(k)&&!(key==='fresh_leads'&&k==='business_id')))invalid(key);
  if(key==='fresh_leads'&&Object.hasOwn(item,'business_id')&&item.business_id!==null&&!/^\d{7}-\d$/.test(item.business_id))invalid(key);
  for(const k of keys){
   const v=item[k];
   if(k==='overdue'){if(typeof v!=='boolean')invalid(key);}
   else if(k==='lead_id'){if(!validId(v))invalid(key);}
   else if(v!==null&&!text(v,k==='current_site_weaknesses'?20000:4000))invalid(key);
  }
  if(!text(item.company,300)||!item.company.trim())invalid(key);
 }
 const json=JSON.stringify(value);if(json.length>250000)invalid(key);return json;
}
export function validateBriefing(input){
 if(!isObject(input))throw new DailyInputError('Anna katsauksen tiedot.');
 const data={};
 for(const [key,value] of Object.entries(input)){
  if(key==='date')data.date=dateValue(value);
  else if(key==='summary'){
   if(value!==null&&!text(value,100000))invalid(key);data[key]=value;
  }else if(key==='follow_ups'||key==='fresh_leads')data[key]=validateItems(value,key);
  else if(key==='actions')data[key]=strings(value,key);
  else if(key==='leads_imported'){
   if(typeof value!=='boolean')invalid(key);data[key]=value;
  }else invalid(key);
 }
 if(!data.date)invalid('date');return data;
}
export function validateRoutine(input,{creating=false}={}){
 if(!isObject(input))throw new DailyInputError('Anna tehtävälistan tiedot.');
 const data={};
 for(const [key,value] of Object.entries(input)){
  if(key==='date'){if(!creating)invalid(key);data.date=dateValue(value);}
  else if(key==='done')data.done=strings(value,key);
  else invalid(key);
 }
 if(creating&&!data.date)invalid('date');return data;
}
function pagination(limit,offset){
 if(!Number.isInteger(limit)||limit<1||limit>200||!Number.isInteger(offset)||offset<0||offset>100000)throw new DailyInputError('Virheellinen sivutus.');
}
export async function listBriefings(pool,sales,{limit=30,offset=0,date=null}={}){
 pagination(limit,offset);if(date!==null)dateValue(date);
 // Even admin reads only their own briefing. Never use global creator/admin scope.
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('SELECT * FROM respondo_crm.daily_briefings WHERE owner_id=$1 AND ($4::date IS NULL OR date=$4::date) ORDER BY date DESC,id LIMIT $2 OFFSET $3',[who.id,limit,offset,date])).rows);
}
export async function getBriefing(pool,sales,id){
 if(!validId(id))return null;
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('SELECT * FROM respondo_crm.daily_briefings WHERE owner_id=$1 AND id=$2',[who.id,id])).rows[0]||null);
}
// Internal worker entry point only. Do not mount as an HTTP endpoint.
// Owner identity is resolved from the database, never from briefing payload.
export async function writeDailyBriefing(pool,ownerId,input){
 if(typeof ownerId!=='string'||!ownerId.trim()||ownerId.length>200)invalid('owner_id');
 const data=validateBriefing(input);
 const c=await pool.connect();
 try{
  await c.query('BEGIN');
  const target=ownerId==='admin'
   ? await c.query("SELECT email FROM users WHERE lower(email)=lower($1) AND status='active' LIMIT 1",[process.env.OWNER_EMAIL||process.env.SUPPORT_EMAIL||''])
   : await c.query("SELECT email FROM respondo_crm.sellers WHERE id=$1 AND active AND role='user'",[ownerId]);
  if(!target.rowCount)throw new DailyInputError('Käyttäjää ei löytynyt.',404);
  // A briefing is private to one owner, including the synthetic admin owner.
  if(data.follow_ups){
   const ids=[...new Set(JSON.parse(data.follow_ups).map(x=>x.lead_id))];
   if(ids.length){
    await c.query("SELECT set_config('respondo.lead_actor',$1,true),set_config('respondo.lead_admin',$2,true)",[ownerId,String(ownerId==='admin')]);
    const rows=await c.query('SELECT id FROM respondo_crm.leads WHERE created_by=$1 AND id=ANY($2::uuid[])',[ownerId,ids]);
    if(rows.rowCount!==ids.length)throw new DailyInputError('Katsauksessa on liidi, johon käyttäjällä ei ole oikeutta.',409);
   }
  }
  await c.query("SELECT set_config('respondo.lead_actor',$1,true),set_config('respondo.lead_admin',$2,true),set_config('respondo.briefing_writer','true',true)",[ownerId,String(ownerId==='admin')]);
  const fields=Object.entries(data),cols=['id','owner_id','owner_email',...fields.map(([k])=>k)],vals=[randomUUID(),ownerId,target.rows[0].email,...fields.map(([,v])=>v)];
  const r=await c.query('INSERT INTO respondo_crm.daily_briefings ('+cols.join(',')+') VALUES ('+vals.map((_,i)=>'$'+(i+1)).join(',')+') ON CONFLICT(owner_id,date) DO NOTHING',vals);
  await c.query('COMMIT');
  return {created:r.rowCount===1};
 }catch(e){try{await c.query('ROLLBACK');}catch{}throw e;}finally{c.release();}
}
export async function listRoutines(pool,sales,{limit=30,offset=0,date=null}={}){
 pagination(limit,offset);if(date!==null)dateValue(date);
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('SELECT * FROM respondo_crm.daily_routines WHERE '+scope+' AND ($5::date IS NULL OR date=$5::date) ORDER BY date DESC,id LIMIT $3 OFFSET $4',[who.id,who.admin,limit,offset,date])).rows);
}
export async function getRoutine(pool,sales,id){
 if(!validId(id))return null;
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('SELECT * FROM respondo_crm.daily_routines WHERE '+scope+' AND id=$3',[who.id,who.admin,id])).rows[0]||null);
}
export async function createRoutine(pool,sales,input){
 const data=validateRoutine(input,{creating:true});
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('INSERT INTO respondo_crm.daily_routines(id,created_by,date,done) VALUES($1,$2,$3,$4) RETURNING *',[randomUUID(),who.id,data.date,data.done||[]])).rows[0]);
}
export async function updateRoutine(pool,sales,id,input){
 const data=validateRoutine(input);
 if(!validId(id))return null;
 if(!Object.hasOwn(data,'done'))return getRoutine(pool,sales,id);
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('UPDATE respondo_crm.daily_routines SET done=$4 WHERE '+scope+' AND id=$3 RETURNING *',[who.id,who.admin,id,data.done])).rows[0]||null);
}
export async function deleteRoutine(pool,sales,id){
 if(!validId(id))return false;
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('DELETE FROM respondo_crm.daily_routines WHERE '+scope+' AND id=$3 RETURNING id',[who.id,who.admin,id])).rowCount===1);
}
export function mapMorningLead(row,now=new Date()){
 if(!isObject(row)||typeof row.website!=='string')throw new DailyInputError('Invalid saved business.');
 try{const u=new URL(row.website);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error();}catch{throw new DailyInputError('A verified existing website is required.');}
 const data=validateLead({company:row.company,website:row.website,phone:row.phone||null,email:row.email||null,address:row.address||null,niche:row.niche||null,current_site_weaknesses:row.current_site_weaknesses||null,source:'Morning briefing',pipeline_stage:'new',demo_status:'not_offered',priority:'medium',touch_count:0,replies:0,calls_booked:0,next_action:'Make first contact',next_action_date:datePlusDays(1,now)},{creating:true});
 return {data,key:looseName(data.company),businessId:/^\d{7}-\d$/.test(row.business_id??'')?row.business_id:null};
}
export async function importMorningBriefing(pool,sales,id,now=new Date()){
 if(!validId(id))throw new DailyInputError('Briefing not found.',404);
 return withLeadActor(pool,sales,async(c,who)=>{
  await c.query("SELECT set_config('respondo.briefing_importer','true',true)");
  const briefing=(await c.query('SELECT * FROM respondo_crm.daily_briefings WHERE owner_id=$1 AND id=$2 FOR UPDATE',[who.id,id])).rows[0];
  if(!briefing)throw new DailyInputError('Briefing not found.',404);
  if(briefing.leads_imported)return {briefing,added:0,skipped:0,leads:[]};
  const rows=Array.isArray(briefing.fresh_leads)?briefing.fresh_leads:[];
  if(!rows.length)throw new DailyInputError('No fresh leads in this briefing.');
  const mapped=rows.map(row=>mapMorningLead(row,now));
  const keys=[...new Set(mapped.map(r=>r.key).filter(Boolean))].sort(),ids=mapped.map(r=>r.businessId).filter(Boolean);
  for(const key of keys)await c.query("SELECT pg_advisory_xact_lock(hashtext('sales-contact:'||$1))",[key]);
  for(const id of [...new Set(ids.filter(Boolean))].sort())await c.query("SELECT pg_advisory_xact_lock(hashtext('sales-business:'||$1))",[id]);
  const excluded=await c.query("SELECT kind,key FROM respondo_crm.contact_exclusions WHERE (kind='name' AND key=ANY($1::text[])) OR (kind='business' AND key=ANY($2::text[])) UNION ALL SELECT 'business',business_id FROM respondo_crm.companies WHERE business_id=ANY($2::text[]) UNION ALL SELECT 'name',respondo_crm.contact_name_key(company_name_key) FROM respondo_crm.companies WHERE respondo_crm.contact_name_key(company_name_key)=ANY($1::text[]) UNION ALL SELECT kind,key FROM respondo_crm.pipeline_search_exclusions WHERE (kind='name' AND key=ANY($1::text[])) OR (kind='business' AND key=ANY($2::text[]))",[keys,ids]);
  const blocked=new Set(excluded.rows.map(r=>r.kind+':'+r.key));
  const existing=await c.query("SELECT source_business_id,respondo_crm.contact_name_key(company) AS name_key FROM respondo_crm.leads WHERE created_by=$1 AND (source_business_id=ANY($2::text[]) OR respondo_crm.contact_name_key(company)=ANY($3::text[]))",[who.id,ids,keys]);
  for(const row of existing.rows){blocked.add('name:'+row.name_key);if(row.source_business_id)blocked.add('business:'+row.source_business_id);}
  const fresh=[];
  for(const row of mapped){
   if(!row.key||blocked.has('name:'+row.key)||(row.businessId&&blocked.has('business:'+row.businessId)))continue;
   blocked.add('name:'+row.key);if(row.businessId)blocked.add('business:'+row.businessId);fresh.push(row);
  }
  let leads=[];
  if(fresh.length){
   const columns=['id','created_by','source_business_id',...Object.keys(fresh[0].data)],values=[];
   const tuples=fresh.map(row=>'('+[randomUUID(),who.id,row.businessId,...columns.slice(3).map(k=>row.data[k])].map(v=>{values.push(v);return '$'+values.length;}).join(',')+')');
   leads=(await c.query('INSERT INTO respondo_crm.leads ('+columns.join(',')+') VALUES '+tuples.join(',')+' ON CONFLICT(created_by,source_business_id) WHERE source_business_id IS NOT NULL DO NOTHING RETURNING *',values)).rows;
  }
  const saved=(await c.query('UPDATE respondo_crm.daily_briefings SET leads_imported=true,updated_at=now() WHERE owner_id=$1 AND id=$2 RETURNING *',[who.id,id])).rows[0];
  if(!saved)throw new DailyInputError('Could not mark briefing imported.',409);
  return {briefing:saved,added:leads.length,skipped:rows.length-leads.length,leads};
 });
}
export async function ownTodayRoutine(pool,sales,now=new Date()){
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('SELECT * FROM respondo_crm.daily_routines WHERE created_by=$1 AND date=$2',[who.id,todayISO(now)])).rows[0]??null);
}
export async function setTodayRoutineItem(pool,sales,input,now=new Date()){
 if(!isObject(input)||Object.keys(input).some(k=>!['item','checked','date'].includes(k))||!ROUTINE_ITEMS.some(i=>i.id===input.item)||typeof input.checked!=='boolean')throw new DailyInputError('Invalid routine item.');
 const date=todayISO(now);if(input.date!==date)throw new DailyInputError('The day has changed. Reload the dashboard.',409);
 return withLeadActor(pool,sales,async(c,who)=>{
  const row=(await c.query("INSERT INTO respondo_crm.daily_routines(id,created_by,date,done) VALUES($1,$2,$3,CASE WHEN $5::boolean THEN ARRAY[$4::text] ELSE ARRAY[]::text[] END) ON CONFLICT(created_by,date) DO UPDATE SET done=CASE WHEN $5::boolean THEN CASE WHEN $4=ANY(daily_routines.done) THEN daily_routines.done ELSE array_append(daily_routines.done,$4) END ELSE array_remove(daily_routines.done,$4) END RETURNING *",[randomUUID(),who.id,date,input.item,input.checked])).rows[0];
  return row;
 });
}
export function mountDailyRoutes(api,pool){
 const handle=fn=>async(req,res,next)=>{
  try{await fn(req,res);}catch(e){
   if(e instanceof DailyInputError)return res.status(e.status).json({error:e.message});
   if(e.code==='23505')return res.status(409).json({error:'Päivälle on jo tehtävälista.'});
   next(e);
  }
 };
 const missing=res=>res.status(404).json({error:'Tietuetta ei löytynyt.'});
 const opts=req=>({limit:Number(req.query.limit??30),offset:Number(req.query.offset??0),date:req.query.date??null});
 api.get('/daily-briefings',handle(async(req,res)=>res.json({briefings:await listBriefings(pool,req.sales,opts(req))})));
 api.get('/daily-briefings/:id',handle(async(req,res)=>{const row=await getBriefing(pool,req.sales,req.params.id);return row?res.json(row):missing(res);}));
 api.get('/daily-routines',handle(async(req,res)=>res.json({routines:await listRoutines(pool,req.sales,opts(req))})));
 api.post('/daily-briefings/:id/import',handle(async(req,res)=>res.json(await importMorningBriefing(pool,req.sales,req.params.id))));
 api.get('/daily-routines/today',handle(async(req,res)=>res.json({routine:await ownTodayRoutine(pool,req.sales)})));
 api.patch('/daily-routines/today',handle(async(req,res)=>res.json(await setTodayRoutineItem(pool,req.sales,req.body))));
 api.get('/daily-routines/:id',handle(async(req,res)=>{const row=await getRoutine(pool,req.sales,req.params.id);return row?res.json(row):missing(res);}));
 api.post('/daily-routines',handle(async(req,res)=>res.status(201).json(await createRoutine(pool,req.sales,req.body))));
 api.patch('/daily-routines/:id',handle(async(req,res)=>{const row=await updateRoutine(pool,req.sales,req.params.id,req.body);return row?res.json(row):missing(res);}));
 api.delete('/daily-routines/:id',handle(async(req,res)=>await deleteRoutine(pool,req.sales,req.params.id)?res.json({ok:true}):missing(res)));
}
