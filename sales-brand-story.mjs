import {randomUUID} from 'node:crypto';
import {withLeadActor} from './sales-leads.mjs';
export const brandStorySql="\nCREATE TABLE IF NOT EXISTS respondo_crm.brand_profiles (\n id uuid PRIMARY KEY,\n created_by text NOT NULL UNIQUE CHECK(btrim(created_by)<>''),\n agency_name text, owner_name text, niche text, mission text, dream_client text,\n brand_enemy text, main_offer text, tone_description text, voice_samples text,\n pillars jsonb NOT NULL DEFAULT '[]'::jsonb CHECK(jsonb_typeof(pillars)='array'),\n created_at timestamptz NOT NULL DEFAULT now(),\n updated_at timestamptz NOT NULL DEFAULT now()\n);\nCREATE TABLE IF NOT EXISTS respondo_crm.stories (\n id uuid PRIMARY KEY,\n created_by text NOT NULL CHECK(btrim(created_by)<>''),\n title text NOT NULL CHECK(btrim(title)<>''),\n text text,\n tags text[] NOT NULL DEFAULT ARRAY[]::text[] CHECK(array_position(tags,NULL) IS NULL),\n created_at timestamptz NOT NULL DEFAULT now(),\n updated_at timestamptz NOT NULL DEFAULT now()\n);\nCREATE INDEX IF NOT EXISTS sales_story_creator_updated_idx ON respondo_crm.stories(created_by,updated_at DESC,id);\nCREATE OR REPLACE FUNCTION respondo_crm.brand_story_update_guard() RETURNS trigger LANGUAGE plpgsql AS $guard$\n BEGIN\n  IF NEW.created_by IS DISTINCT FROM OLD.created_by THEN\n   RAISE EXCEPTION 'Creator is immutable';\n  END IF;\n  NEW.updated_at=now();\n  RETURN NEW;\n END;\n$guard$;\n\nALTER TABLE respondo_crm.brand_profiles ENABLE ROW LEVEL SECURITY;\nALTER TABLE respondo_crm.brand_profiles FORCE ROW LEVEL SECURITY;\nREVOKE ALL ON respondo_crm.brand_profiles FROM PUBLIC;\nDROP POLICY IF EXISTS brand_read ON respondo_crm.brand_profiles;\nDROP POLICY IF EXISTS brand_insert ON respondo_crm.brand_profiles;\nDROP POLICY IF EXISTS brand_update ON respondo_crm.brand_profiles;\nDROP POLICY IF EXISTS brand_delete ON respondo_crm.brand_profiles;\nCREATE POLICY brand_read ON respondo_crm.brand_profiles FOR SELECT USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY brand_insert ON respondo_crm.brand_profiles FOR INSERT WITH CHECK (created_by=nullif(current_setting('respondo.lead_actor',true),''));\nCREATE POLICY brand_update ON respondo_crm.brand_profiles FOR UPDATE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true'))) WITH CHECK ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY brand_delete ON respondo_crm.brand_profiles FOR DELETE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nDROP TRIGGER IF EXISTS brand_update_guard ON respondo_crm.brand_profiles;\nCREATE TRIGGER brand_update_guard BEFORE UPDATE ON respondo_crm.brand_profiles\n FOR EACH ROW EXECUTE FUNCTION respondo_crm.brand_story_update_guard();\n\n\nALTER TABLE respondo_crm.stories ENABLE ROW LEVEL SECURITY;\nALTER TABLE respondo_crm.stories FORCE ROW LEVEL SECURITY;\nREVOKE ALL ON respondo_crm.stories FROM PUBLIC;\nDROP POLICY IF EXISTS story_read ON respondo_crm.stories;\nDROP POLICY IF EXISTS story_insert ON respondo_crm.stories;\nDROP POLICY IF EXISTS story_update ON respondo_crm.stories;\nDROP POLICY IF EXISTS story_delete ON respondo_crm.stories;\nCREATE POLICY story_read ON respondo_crm.stories FOR SELECT USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY story_insert ON respondo_crm.stories FOR INSERT WITH CHECK (created_by=nullif(current_setting('respondo.lead_actor',true),''));\nCREATE POLICY story_update ON respondo_crm.stories FOR UPDATE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true'))) WITH CHECK ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nCREATE POLICY story_delete ON respondo_crm.stories FOR DELETE USING ((created_by=nullif(current_setting('respondo.lead_actor',true),'') OR (nullif(current_setting('respondo.lead_actor',true),'') IS NOT NULL AND current_setting('respondo.lead_admin',true)='true')));\nDROP TRIGGER IF EXISTS story_update_guard ON respondo_crm.stories;\nCREATE TRIGGER story_update_guard BEFORE UPDATE ON respondo_crm.stories\n FOR EACH ROW EXECUTE FUNCTION respondo_crm.brand_story_update_guard();\n\n";

const models=Object.freeze({
 brand:Object.freeze({table:'brand_profiles',fields:Object.freeze({agency_name:300,owner_name:200,niche:300,mission:20000,dream_client:20000,brand_enemy:20000,main_offer:1000,tone_description:20000,voice_samples:100000}),list:'pillars'}),
 story:Object.freeze({table:'stories',fields:Object.freeze({title:300,text:100000}),list:'tags',required:'title'})
});
const scope='(created_by=$1 OR $2::boolean)';
const validId=id=>typeof id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
export class BrandStoryInputError extends Error{
 constructor(message,status=400){super(message);this.name='BrandStoryInputError';this.status=status;}
}
const invalid=k=>{throw new BrandStoryInputError('Virheellinen kenttä: '+k);};
function model(kind){if(!Object.hasOwn(models,kind))throw new Error('Unknown brand/story model');return models[kind];}
export function validateBrandStory(kind,input,{creating=false}={}){
 const m=model(kind);
 if(!input||typeof input!=='object'||Array.isArray(input))throw new BrandStoryInputError('Anna tiedot objektina.');
 const data={};
 for(const [key,value] of Object.entries(input)){
  if(Object.hasOwn(m.fields,key)){
   if(value===null&&key!==m.required){data[key]=null;continue;}
   if(typeof value!=='string'||value.length>m.fields[key]||value.includes('\0'))invalid(key);
   if(key===m.required&&!value.trim())invalid(key);
   // Preserve the original wording, punctuation and whitespace of writing samples and stories.
   data[key]=['voice_samples','text'].includes(key)?value:value.trim()||null;
  }else if(key===m.list){
   if(!Array.isArray(value)||value.length>100)invalid(key);
   if(kind==='story'){
    if(!value.every(v=>typeof v==='string'&&v.trim()&&v.length<=200&&!v.includes('\0')))invalid(key);
    data[key]=value.map(v=>v.trim());
   }else{
    if(!value.every(v=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===2&&Object.hasOwn(v,'name')&&Object.hasOwn(v,'description')&&typeof v.name==='string'&&v.name.length<=300&&typeof v.description==='string'&&v.description.length<=10000&&!v.name.includes('\0')&&!v.description.includes('\0')))invalid(key);
    const json=JSON.stringify(value);
    if(json.length>100000)invalid(key);
    data[key]=json;
   }
  }else invalid(key);
 }
 if(creating&&m.required&&!data[m.required])invalid(m.required);
 return data;
}
export async function listBrandStory(pool,sales,kind,{limit=100,offset=0}={}){
 const m=model(kind);
 if(!Number.isInteger(limit)||limit<1||limit>200||!Number.isInteger(offset)||offset<0||offset>100000)throw new BrandStoryInputError('Virheellinen sivutus.');
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('SELECT * FROM respondo_crm.'+m.table+' WHERE '+scope+' ORDER BY updated_at DESC,id LIMIT $3 OFFSET $4',[who.id,who.admin,limit,offset])).rows);
}
export async function getBrandStory(pool,sales,kind,id){
 const m=model(kind);
 if(!validId(id))return null;
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('SELECT * FROM respondo_crm.'+m.table+' WHERE '+scope+' AND id=$3',[who.id,who.admin,id])).rows[0]||null);
}
export async function getOwnBrandProfile(pool,sales){
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('SELECT * FROM respondo_crm.brand_profiles WHERE created_by=$1',[who.id])).rows[0]||null);
}
export async function ensureOwnBrandProfile(pool,sales){
 return withLeadActor(pool,sales,async(c,who)=>{
  await c.query('INSERT INTO respondo_crm.brand_profiles(id,created_by) VALUES($1,$2) ON CONFLICT(created_by) DO NOTHING',[randomUUID(),who.id]);
  return (await c.query('SELECT * FROM respondo_crm.brand_profiles WHERE created_by=$1',[who.id])).rows[0];
 });
}
export async function patchOwnBrandProfile(pool,sales,input){
 const fields=Object.entries(validateBrandStory('brand',input));
 return withLeadActor(pool,sales,async(c,who)=>{
  await c.query('INSERT INTO respondo_crm.brand_profiles(id,created_by) VALUES($1,$2) ON CONFLICT(created_by) DO NOTHING',[randomUUID(),who.id]);
  if(!fields.length)return (await c.query('SELECT * FROM respondo_crm.brand_profiles WHERE created_by=$1',[who.id])).rows[0];
  return (await c.query('UPDATE respondo_crm.brand_profiles SET '+fields.map(([k],i)=>k+'=
 const m=model(kind),fields=Object.entries(validateBrandStory(kind,input,{creating:true}));
 return withLeadActor(pool,sales,async(c,who)=>{
  const cols=['id','created_by',...fields.map(([k])=>k)],vals=[randomUUID(),who.id,...fields.map(([,v])=>v)];
  return (await c.query('INSERT INTO respondo_crm.'+m.table+' ('+cols.join(',')+') VALUES ('+vals.map((_,i)=>'$'+(i+1)).join(',')+') RETURNING *',vals)).rows[0];
 });
}
export async function updateBrandStory(pool,sales,kind,id,input){
 const m=model(kind),fields=Object.entries(validateBrandStory(kind,input));
 if(!validId(id))return null;
 if(!fields.length)return getBrandStory(pool,sales,kind,id);
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('UPDATE respondo_crm.'+m.table+' SET '+fields.map(([k],i)=>k+'=$'+(i+4)).join(',')+' WHERE '+scope+' AND id=$3 RETURNING *',[who.id,who.admin,id,...fields.map(([,v])=>v)])).rows[0]||null);
}
export async function deleteBrandStory(pool,sales,kind,id){
 const m=model(kind);
 if(!validId(id))return false;
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('DELETE FROM respondo_crm.'+m.table+' WHERE '+scope+' AND id=$3 RETURNING id',[who.id,who.admin,id])).rowCount===1);
}
export function mountBrandStoryRoutes(api,pool){
 const handle=fn=>async(req,res,next)=>{
  try{await fn(req,res);}catch(e){
   if(e instanceof BrandStoryInputError)return res.status(e.status).json({error:e.message});
   if(e.code==='23505')return res.status(409).json({error:'Tietue on jo olemassa.'});
   next(e);
  }
 };
 const missing=res=>res.status(404).json({error:'Tietuetta ei löytynyt.'});
 api.get('/brand-profiles/me',handle(async(req,res)=>res.json({profile:await getOwnBrandProfile(pool,req.sales)})));
 api.post('/brand-profiles/me',handle(async(req,res)=>res.json({profile:await ensureOwnBrandProfile(pool,req.sales)})));
 api.patch('/brand-profiles/me',handle(async(req,res)=>res.json({profile:await patchOwnBrandProfile(pool,req.sales,req.body)})));
 api.get('/stories/mine',handle(async(req,res)=>res.json({stories:await listOwnStories(pool,req.sales,{limit:Number(req.query.limit??200),offset:Number(req.query.offset??0)})})));
 for(const [kind,path,key] of [['brand','/brand-profiles','profiles'],['story','/stories','stories']]){
  api.get(path,handle(async(req,res)=>res.json({[key]:await listBrandStory(pool,req.sales,kind,{limit:Number(req.query.limit??100),offset:Number(req.query.offset??0)})})));
  api.get(path+'/:id',handle(async(req,res)=>{const row=await getBrandStory(pool,req.sales,kind,req.params.id);return row?res.json(row):missing(res);}));
  api.post(path,handle(async(req,res)=>res.status(201).json(await createBrandStory(pool,req.sales,kind,req.body))));
  api.patch(path+'/:id',handle(async(req,res)=>{const row=await updateBrandStory(pool,req.sales,kind,req.params.id,req.body);return row?res.json(row):missing(res);}));
  api.delete(path+'/:id',handle(async(req,res)=>await deleteBrandStory(pool,req.sales,kind,req.params.id)?res.json({ok:true}):missing(res)));
 }
}
+(i+2)).join(',')+' WHERE created_by=$1 RETURNING *',[who.id,...fields.map(([,v])=>v)])).rows[0];
 });
}
export async function listOwnStories(pool,sales,{limit=200,offset=0}={}){
 if(!Number.isInteger(limit)||limit<1||limit>200||!Number.isInteger(offset)||offset<0||offset>100000)throw new BrandStoryInputError('Virheellinen sivutus.');
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('SELECT * FROM respondo_crm.stories WHERE created_by=$1 ORDER BY created_at DESC,id LIMIT $2 OFFSET $3',[who.id,limit,offset])).rows);
}
export async function createBrandStory(pool,sales,kind,input){
 const m=model(kind),fields=Object.entries(validateBrandStory(kind,input,{creating:true}));
 return withLeadActor(pool,sales,async(c,who)=>{
  const cols=['id','created_by',...fields.map(([k])=>k)],vals=[randomUUID(),who.id,...fields.map(([,v])=>v)];
  return (await c.query('INSERT INTO respondo_crm.'+m.table+' ('+cols.join(',')+') VALUES ('+vals.map((_,i)=>'$'+(i+1)).join(',')+') RETURNING *',vals)).rows[0];
 });
}
export async function updateBrandStory(pool,sales,kind,id,input){
 const m=model(kind),fields=Object.entries(validateBrandStory(kind,input));
 if(!validId(id))return null;
 if(!fields.length)return getBrandStory(pool,sales,kind,id);
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('UPDATE respondo_crm.'+m.table+' SET '+fields.map(([k],i)=>k+'=$'+(i+4)).join(',')+' WHERE '+scope+' AND id=$3 RETURNING *',[who.id,who.admin,id,...fields.map(([,v])=>v)])).rows[0]||null);
}
export async function deleteBrandStory(pool,sales,kind,id){
 const m=model(kind);
 if(!validId(id))return false;
 return withLeadActor(pool,sales,async(c,who)=>(await c.query('DELETE FROM respondo_crm.'+m.table+' WHERE '+scope+' AND id=$3 RETURNING id',[who.id,who.admin,id])).rowCount===1);
}
export function mountBrandStoryRoutes(api,pool){
 const handle=fn=>async(req,res,next)=>{
  try{await fn(req,res);}catch(e){
   if(e instanceof BrandStoryInputError)return res.status(e.status).json({error:e.message});
   if(e.code==='23505')return res.status(409).json({error:'Tietue on jo olemassa.'});
   next(e);
  }
 };
 const missing=res=>res.status(404).json({error:'Tietuetta ei löytynyt.'});
 api.get('/brand-profiles/me',handle(async(req,res)=>res.json({profile:await getOwnBrandProfile(pool,req.sales)})));
 for(const [kind,path,key] of [['brand','/brand-profiles','profiles'],['story','/stories','stories']]){
  api.get(path,handle(async(req,res)=>res.json({[key]:await listBrandStory(pool,req.sales,kind,{limit:Number(req.query.limit??100),offset:Number(req.query.offset??0)})})));
  api.get(path+'/:id',handle(async(req,res)=>{const row=await getBrandStory(pool,req.sales,kind,req.params.id);return row?res.json(row):missing(res);}));
  api.post(path,handle(async(req,res)=>res.status(201).json(await createBrandStory(pool,req.sales,kind,req.body))));
  api.patch(path+'/:id',handle(async(req,res)=>{const row=await updateBrandStory(pool,req.sales,kind,req.params.id,req.body);return row?res.json(row):missing(res);}));
  api.delete(path+'/:id',handle(async(req,res)=>await deleteBrandStory(pool,req.sales,kind,req.params.id)?res.json({ok:true}):missing(res)));
 }
}
