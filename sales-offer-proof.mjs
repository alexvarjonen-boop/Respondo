import {randomUUID} from 'node:crypto';
import {withLeadActor} from './sales-leads.mjs';
import {TESTIMONIAL_SOURCES as LABELLED_TESTIMONIAL_SOURCES,OBJECTION_SOURCES as LABELLED_OBJECTION_SOURCES,SALES_PAGE_SECTIONS,SUBSCRIPTION_PLANS,ids} from './public/sales-logic.js';
export const offerProofSql="\nCREATE TABLE IF NOT EXISTS respondo_crm.offers (\n id uuid PRIMARY KEY,\n created_by text NOT NULL CHECK(btrim(created_by)<>''),\n name text NOT NULL CHECK(btrim(name)<>''),\n promise text, transformation text, for_who text, not_for text,\n price numeric(12,2) CHECK(price>=0),\n is_main boolean NOT NULL DEFAULT false,\n included jsonb NOT NULL DEFAULT '[]'::jsonb CHECK(jsonb_typeof(included)='array'),\n sales_page jsonb NOT NULL DEFAULT '{}'::jsonb CHECK(jsonb_typeof(sales_page)='object'),\n created_at timestamptz NOT NULL DEFAULT now(),\n updated_at timestamptz NOT NULL DEFAULT now()\n);\nCREATE TABLE IF NOT EXISTS respondo_crm.testimonials (\n id uuid PRIMARY KEY,\n created_by text NOT NULL CHECK(btrim(created_by)<>''),\n client_name text NOT NULL CHECK(btrim(client_name)<>''),\n quote text, result text,\n source text CHECK(source IN ('dm','comment','email','call','review')),\n project_id uuid REFERENCES respondo_crm.client_projects(id) ON DELETE RESTRICT,\n offer_id uuid REFERENCES respondo_crm.offers(id) ON DELETE RESTRICT,\n favorite boolean NOT NULL DEFAULT false,\n created_at timestamptz NOT NULL DEFAULT now(),\n updated_at timestamptz NOT NULL DEFAULT now()\n);\nCREATE INDEX IF NOT EXISTS sales_testimonials_project_idx ON respondo_crm.testimonials(project_id);\nCREATE INDEX IF NOT EXISTS sales_testimonials_offer_idx ON respondo_crm.testimonials(offer_id);\nCREATE TABLE IF NOT EXISTS respondo_crm.objections (\n id uuid PRIMARY KEY,\n created_by text NOT NULL CHECK(btrim(created_by)<>''),\n objection text NOT NULL CHECK(btrim(objection)<>''),\n source text CHECK(source IN ('dm','comment','sales_call','email','checkout')),\n answer text,\n created_at timestamptz NOT NULL DEFAULT now(),\n updated_at timestamptz NOT NULL DEFAULT now()\n);\n\nALTER TABLE respondo_crm.offers ENABLE ROW LEVEL SECURITY;\nALTER TABLE respondo_crm.offers FORCE ROW LEVEL SECURITY;\nREVOKE ALL ON respondo_crm.offers FROM PUBLIC;\nDROP POLICY IF EXISTS offer_read ON respondo_crm.offers;\nDROP POLICY IF EXISTS offer_insert ON respondo_crm.offers;\nDROP POLICY IF EXISTS offer_update ON respondo_crm.offers;\nDROP POLICY IF EXISTS offer_delete ON respondo_crm.offers;\nCREATE POLICY offer_read ON respondo_crm.offers FOR SELECT USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY offer_insert ON respondo_crm.offers FOR INSERT WITH CHECK (created_by=nullif(current_setting('respondo.lead_actor',true),''));\nCREATE POLICY offer_update ON respondo_crm.offers FOR UPDATE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true'))) WITH CHECK ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY offer_delete ON respondo_crm.offers FOR DELETE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE INDEX IF NOT EXISTS sales_offer_creator_updated_idx ON respondo_crm.offers(created_by,updated_at DESC,id);\nDROP TRIGGER IF EXISTS offer_update_guard ON respondo_crm.offers;\nCREATE TRIGGER offer_update_guard BEFORE UPDATE ON respondo_crm.offers\n FOR EACH ROW EXECUTE FUNCTION respondo_crm.brand_story_update_guard();\n\n\nALTER TABLE respondo_crm.testimonials ENABLE ROW LEVEL SECURITY;\nALTER TABLE respondo_crm.testimonials FORCE ROW LEVEL SECURITY;\nREVOKE ALL ON respondo_crm.testimonials FROM PUBLIC;\nDROP POLICY IF EXISTS testimonial_read ON respondo_crm.testimonials;\nDROP POLICY IF EXISTS testimonial_insert ON respondo_crm.testimonials;\nDROP POLICY IF EXISTS testimonial_update ON respondo_crm.testimonials;\nDROP POLICY IF EXISTS testimonial_delete ON respondo_crm.testimonials;\nCREATE POLICY testimonial_read ON respondo_crm.testimonials FOR SELECT USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY testimonial_insert ON respondo_crm.testimonials FOR INSERT WITH CHECK (created_by=nullif(current_setting('respondo.lead_actor',true),''));\nCREATE POLICY testimonial_update ON respondo_crm.testimonials FOR UPDATE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true'))) WITH CHECK ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY testimonial_delete ON respondo_crm.testimonials FOR DELETE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE INDEX IF NOT EXISTS sales_testimonial_creator_updated_idx ON respondo_crm.testimonials(created_by,updated_at DESC,id);\nDROP TRIGGER IF EXISTS testimonial_update_guard ON respondo_crm.testimonials;\nCREATE TRIGGER testimonial_update_guard BEFORE UPDATE ON respondo_crm.testimonials\n FOR EACH ROW EXECUTE FUNCTION respondo_crm.brand_story_update_guard();\n\n\nALTER TABLE respondo_crm.objections ENABLE ROW LEVEL SECURITY;\nALTER TABLE respondo_crm.objections FORCE ROW LEVEL SECURITY;\nREVOKE ALL ON respondo_crm.objections FROM PUBLIC;\nDROP POLICY IF EXISTS objection_read ON respondo_crm.objections;\nDROP POLICY IF EXISTS objection_insert ON respondo_crm.objections;\nDROP POLICY IF EXISTS objection_update ON respondo_crm.objections;\nDROP POLICY IF EXISTS objection_delete ON respondo_crm.objections;\nCREATE POLICY objection_read ON respondo_crm.objections FOR SELECT USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY objection_insert ON respondo_crm.objections FOR INSERT WITH CHECK (created_by=nullif(current_setting('respondo.lead_actor',true),''));\nCREATE POLICY objection_update ON respondo_crm.objections FOR UPDATE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true'))) WITH CHECK ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY objection_delete ON respondo_crm.objections FOR DELETE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE INDEX IF NOT EXISTS sales_objection_creator_updated_idx ON respondo_crm.objections(created_by,updated_at DESC,id);\nDROP TRIGGER IF EXISTS objection_update_guard ON respondo_crm.objections;\nCREATE TRIGGER objection_update_guard BEFORE UPDATE ON respondo_crm.objections\n FOR EACH ROW EXECUTE FUNCTION respondo_crm.brand_story_update_guard();\n\n\n-- Before enforcing uniqueness, keep the most recently updated main offer\n-- for each owner. Initialization is already serialized by initSales.\nDO $main_offer$\nDECLARE\n prior_actor text := current_setting('respondo.lead_actor',true);\n prior_admin text := current_setting('respondo.lead_admin',true);\nBEGIN\n IF to_regclass('respondo_crm.sales_one_main_offer_idx') IS NULL THEN\n  PERFORM set_config('respondo.lead_actor','admin',true);\n  PERFORM set_config('respondo.lead_admin','true',true);\n  WITH ranked AS (\n   SELECT id,row_number() OVER(PARTITION BY created_by ORDER BY updated_at DESC,id) AS position\n   FROM respondo_crm.offers WHERE is_main\n  )\n  UPDATE respondo_crm.offers o SET is_main=false FROM ranked r WHERE o.id=r.id AND r.position>1;\n  PERFORM set_config('respondo.lead_actor',coalesce(prior_actor,''),true);\n  PERFORM set_config('respondo.lead_admin',coalesce(prior_admin,''),true);\n END IF;\nEND;\n$main_offer$;\nCREATE UNIQUE INDEX IF NOT EXISTS sales_one_main_offer_idx ON respondo_crm.offers(created_by) WHERE is_main;\n\nALTER TABLE respondo_crm.offers ADD COLUMN IF NOT EXISTS subscription_plan text CHECK(subscription_plan IN ('monthly','yearly'));\n";

export const TESTIMONIAL_SOURCES=ids(LABELLED_TESTIMONIAL_SOURCES);
export const OBJECTION_SOURCES=ids(LABELLED_OBJECTION_SOURCES);
const models=Object.freeze({
 offer:Object.freeze({table:'offers',required:'name',fields:Object.freeze({name:300,promise:100000,transformation:100000,for_who:100000,not_for:100000}),flags:['is_main']}),
 testimonial:Object.freeze({table:'testimonials',required:'client_name',fields:Object.freeze({client_name:300,quote:100000,result:10000}),flags:['favorite'],sources:TESTIMONIAL_SOURCES}),
 objection:Object.freeze({table:'objections',required:'objection',fields:Object.freeze({objection:10000,answer:100000}),flags:[],sources:OBJECTION_SOURCES})
});
const scope='(created_by=$1 OR $2::boolean)';
const validId=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
export class OfferProofInputError extends Error{
 constructor(message,status=400){super(message);this.name='OfferProofInputError';this.status=status;}
}
const invalid=k=>{throw new OfferProofInputError('Virheellinen kenttä: '+k);};
const model=kind=>{if(!Object.hasOwn(models,kind))throw new Error('Unknown offer/proof model');return models[kind];};
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const text=(v,max)=>typeof v==='string'&&v.length<=max&&!v.includes('\0');
const money=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=9999999999.99&&Math.abs(v*100-Math.round(v*100))<=0.0001;
function structured(key,value){
 if(key==='included'){
  if(!Array.isArray(value)||value.length>200||!value.every(v=>object(v)&&Object.keys(v).length===3&&Object.hasOwn(v,'name')&&Object.hasOwn(v,'description')&&Object.hasOwn(v,'value')&&text(v.name,300)&&v.name.trim()&&text(v.description,10000)&&money(v.value)))invalid(key);
 }else{
  if(!object(value)||Object.keys(value).length>100||!Object.entries(value).every(([k,v])=>text(k,150)&&k.trim()&&!['__proto__','prototype','constructor'].includes(k)&&text(v,100000)))invalid(key);
 }
 const json=JSON.stringify(value);
 if(json.length>250000)invalid(key);
 return json;
}
export function validateOfferProof(kind,input,{creating=false}={}){
 const m=model(kind);
 if(!object(input))throw new OfferProofInputError('Anna tiedot objektina.');
 const data={};
 for(const [key,value] of Object.entries(input)){
  if(Object.hasOwn(m.fields,key)){
   if(value===null&&key!==m.required){data[key]=null;continue;}
   if(!text(value,m.fields[key])||(key===m.required&&!value.trim()))invalid(key);
   // Quotes and recorded objections preserve the source wording.
   data[key]=['quote','objection'].includes(key)?value:value.trim()||null;
  }else if(m.flags.includes(key)){
   if(typeof value!=='boolean')invalid(key);data[key]=value;
  }else if(key==='source'&&m.sources){
   if(value!==null&&!m.sources.includes(value))invalid(key);data[key]=value;
  }else if(kind==='offer'&&key==='subscription_plan'){
   if(value!==null&&!SUBSCRIPTION_PLANS.some(p=>p.id===value))invalid(key);data[key]=value;
  }else if(kind==='offer'&&key==='price'){
   if(value!==null&&!money(value))invalid(key);data[key]=value===null?null:value.toFixed(2);
  }else if(kind==='offer'&&['included','sales_page'].includes(key)){
   data[key]=structured(key,value);
  }else if(kind==='testimonial'&&['project_id','offer_id'].includes(key)){
   if(value!==null&&!validId(value))invalid(key);data[key]=value;
  }else invalid(key);
 }
 if(creating&&!data[m.required])invalid(m.required);
 return data;
}
async function checkLinks(c,who,kind,data){
 if(kind!=='testimonial')return;
 for(const [key,table] of [['project_id','client_projects'],['offer_id','offers']]){
  if(!data[key])continue;
  const r=await c.query('SELECT id FROM respondo_crm.'+table+' WHERE '+scope+' AND id=$3',[who.id,who.admin,data[key]]);
  if(!r.rowCount)throw new OfferProofInputError('Linkitettyä tietuetta ei löytynyt.',404);
 }
}
export async function listOfferProof(pool,sales,kind,{limit=100,offset=0}={}){
 const m=model(kind);
 if(!Number.isInteger(limit)||limit<1||limit>200||!Number.isInteger(offset)||offset<0||offset>100000)throw new OfferProofInputError('Virheellinen sivutus.');
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('SELECT * FROM respondo_crm.'+m.table+' WHERE '+scope+' ORDER BY '+(kind==='testimonial'?'favorite DESC,created_at':kind==='objection'?'created_at':'updated_at')+' DESC,id LIMIT $3 OFFSET $4',[who.id,who.admin,limit,offset])).rows);
}
export async function getOfferProof(pool,sales,kind,id){
 const m=model(kind);
 if(!validId(id))return null;
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('SELECT * FROM respondo_crm.'+m.table+' WHERE '+scope+' AND id=$3',[who.id,who.admin,id])).rows[0]||null);
}
// Serialize offer writes by the record owner, even when an admin edits it.
async function lockOfferOwner(c,owner){
 await c.query("SELECT pg_advisory_xact_lock(hashtext('sales-main-offer:'||$1))",[owner]);
}
async function clearOtherMainOffers(c,owner,id=null){
 await c.query('UPDATE respondo_crm.offers SET is_main=false WHERE created_by=$1 AND is_main AND ($2::uuid IS NULL OR id<>$2::uuid)',[owner,id]);
}
export async function createOfferProof(pool,sales,kind,input){
 const m=model(kind),data=validateOfferProof(kind,input,{creating:true}),fields=Object.entries(data);
 return withLeadActor(pool,sales,async(c,who)=>{
  await checkLinks(c,who,kind,data);
  if(kind==='offer'){await lockOfferOwner(c,who.id);if(data.is_main===true)await clearOtherMainOffers(c,who.id);}
  const cols=['id','created_by',...fields.map(([k])=>k)],vals=[randomUUID(),who.id,...fields.map(([,v])=>v)];
  return (await c.query('INSERT INTO respondo_crm.'+m.table+' ('+cols.join(',')+') VALUES ('+vals.map((_,i)=>'$'+(i+1)).join(',')+') RETURNING *',vals)).rows[0];
 });
}
export async function updateOfferProof(pool,sales,kind,id,input){
 const m=model(kind),data=validateOfferProof(kind,input),fields=Object.entries(data);
 if(!validId(id))return null;
 if(!fields.length)return getOfferProof(pool,sales,kind,id);
 return withLeadActor(pool,sales,async(c,who)=>{
  let owner=null;
  if(kind==='offer'){
   const found=(await c.query('SELECT created_by FROM respondo_crm.offers WHERE '+scope+' AND id=$3',[who.id,who.admin,id])).rows[0];
   if(!found)return null;
   owner=found.created_by;
   await lockOfferOwner(c,owner);
  }
  const target=await c.query('SELECT id FROM respondo_crm.'+m.table+' WHERE '+scope+' AND id=$3 FOR UPDATE',[who.id,who.admin,id]);
  if(!target.rowCount)return null;
  await checkLinks(c,who,kind,data);
  if(kind==='offer'&&data.is_main===true)await clearOtherMainOffers(c,owner,id);
  return (await c.query('UPDATE respondo_crm.'+m.table+' SET '+fields.map(([k],i)=>k+'=$'+(i+4)).join(',')+' WHERE '+scope+' AND id=$3 RETURNING *',[who.id,who.admin,id,...fields.map(([,v])=>v)])).rows[0]||null;
 });
}
export async function deleteOfferProof(pool,sales,kind,id){
 const m=model(kind);
 if(!validId(id))return false;
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('DELETE FROM respondo_crm.'+m.table+' WHERE '+scope+' AND id=$3 RETURNING id',[who.id,who.admin,id])).rowCount===1);
}
export async function saveOfferSection(pool,sales,id,section,input){
 if(!validId(id))return null;
 if(!SALES_PAGE_SECTIONS.some(s=>s.id===section))throw new OfferProofInputError('Unknown sales page section.');
 if(!object(input)||Object.keys(input).some(k=>!['content','expected_content'].includes(k))||!text(input.content,100000)||!text(input.expected_content,100000))throw new OfferProofInputError('Invalid section text.');
 return withLeadActor(pool,sales,async(c,who)=>{
  const args=[who.id,who.admin,id];
  const offer=(await c.query('SELECT * FROM respondo_crm.offers WHERE '+scope+' AND id=$3 FOR UPDATE',args)).rows[0];
  if(!offer)return null;
  const page=object(offer.sales_page)?offer.sales_page:{};
  const previous=typeof page[section]==='string'?page[section]:'';
  if(previous!==input.expected_content)throw new OfferProofInputError('This section changed elsewhere. Reopen the offer before saving again.',409);
  const merged={...page,[section]:input.content};
  // Validate total storage size and all existing section values before writing.
  structured('sales_page',merged);
  return (await c.query('UPDATE respondo_crm.offers SET sales_page=jsonb_set(sales_page,ARRAY[$4::text],to_jsonb($5::text),true) WHERE '+scope+' AND id=$3 RETURNING *',[...args,section,input.content])).rows[0]||null;
 });
}
export async function saveObjectionAnswer(pool,sales,id,input){
 if(!validId(id))return null;
 if(!object(input)||Object.keys(input).some(k=>!['content','expected_content'].includes(k))||!text(input.content,100000)||!text(input.expected_content,100000))throw new OfferProofInputError('Invalid objection answer.');
 return withLeadActor(pool,sales,async(c,who)=>{
  const args=[who.id,who.admin,id];
  const row=(await c.query('SELECT * FROM respondo_crm.objections WHERE '+scope+' AND id=$3 FOR UPDATE',args)).rows[0];
  if(!row)return null;
  if((row.answer??'')!==input.expected_content)throw new OfferProofInputError('This answer changed elsewhere. Reload before saving.',409);
  return (await c.query('UPDATE respondo_crm.objections SET answer=$4 WHERE '+scope+' AND id=$3 RETURNING *',[...args,input.content])).rows[0]||null;
 });
}
export function mountOfferProofRoutes(api,pool){
 const handle=fn=>async(req,res,next)=>{
  try{await fn(req,res);}catch(e){
   if(e instanceof OfferProofInputError)return res.status(e.status).json({error:e.message});
   if(e.code==='23503')return res.status(409).json({error:'Tietueen linkitys estää toiminnon.'});
   if(e.code==='23505')return res.status(409).json({error:'Main offer changed elsewhere. Refresh and try again.'});
   next(e);
  }
 };
 const missing=res=>res.status(404).json({error:'Tietuetta ei löytynyt.'});
 api.patch('/objections/:id/answer',handle(async(req,res)=>{const row=await saveObjectionAnswer(pool,req.sales,req.params.id,req.body);return row?res.json(row):missing(res);}));
 api.patch('/offers/:id/sections/:section',handle(async(req,res)=>{const offer=await saveOfferSection(pool,req.sales,req.params.id,req.params.section,req.body);return offer?res.json(offer):missing(res);}));
 for(const [kind,path,key] of [['offer','/offers','offers'],['testimonial','/testimonials','testimonials'],['objection','/objections','objections']]){
  api.get(path,handle(async(req,res)=>res.json({[key]:await listOfferProof(pool,req.sales,kind,{limit:Number(req.query.limit??100),offset:Number(req.query.offset??0)})})));
  api.get(path+'/:id',handle(async(req,res)=>{const row=await getOfferProof(pool,req.sales,kind,req.params.id);return row?res.json(row):missing(res);}));
  api.post(path,handle(async(req,res)=>res.status(201).json(await createOfferProof(pool,req.sales,kind,req.body))));
  api.patch(path+'/:id',handle(async(req,res)=>{const row=await updateOfferProof(pool,req.sales,kind,req.params.id,req.body);return row?res.json(row):missing(res);}));
  api.delete(path+'/:id',handle(async(req,res)=>await deleteOfferProof(pool,req.sales,kind,req.params.id)?res.json({ok:true}):missing(res)));
 }
}
