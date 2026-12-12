import {randomUUID} from 'node:crypto';
import {withLeadActor,validateLead} from './sales-leads.mjs';
import {looseName} from './sales-discovery.mjs';
import {datePlusDays} from './public/sales-logic.js';
import {normalizeScrapeInput} from './sales-scrape-leads.mjs';

export class LeadImportError extends Error{
 constructor(message,status=400){super(message);this.name='LeadImportError';this.status=status;}
}
const cache=new Map(),ttl=15*60*1000,maxSearches=300;
const actor=sales=>{
 if(!sales||typeof sales.id!=='string'||!sales.id.trim()||typeof sales.admin!=='boolean'||(sales.id==='admin')!==sales.admin)throw new LeadImportError('Kirjaudu sisään.',401);
 return sales.id;
};
export function rememberLeadSearch(sales,input,result,now=Date.now()){
 const owner=actor(sales),query=normalizeScrapeInput(input),search_id=randomUUID();
 const results=(Array.isArray(result.leads)?result.leads:[]).slice(0,query.count).filter(r=>r&&typeof r.company==='string'&&r.company.trim()&&/^\d{7}-\d$/.test(r.business_id||'')&&r.website);
 for(const [id,s] of cache)if(s.expires<=now)cache.delete(id);
 while(cache.size>=maxSearches)cache.delete(cache.keys().next().value);
 cache.set(search_id,{owner,query,results:structuredClone(results),expires:now+ttl});
 return {...result,leads:results,search_id};
}
export function selectedSearchLeads(sales,input,now=Date.now()){
 const owner=actor(sales),record=cache.get(input?.search_id);
 if(!record||record.owner!==owner||record.expires<=now)throw new LeadImportError('Haku on vanhentunut. Hae yritykset uudelleen.',409);
 const ids=input?.selected;
 if(!Array.isArray(ids)||ids.length<1||ids.length>15||!ids.every(id=>typeof id==='string'))throw new LeadImportError('Valitse 1–15 yritystä.');
 const selected=new Set(ids),rows=record.results.filter(r=>selected.has(r.business_id));
 if(rows.length!==selected.size)throw new LeadImportError('Hakutuloksia ei tunnistettu.');
 return {query:record.query,rows};
}
export function mapSearchLead(row,query,now=new Date()){
 return validateLead({company:row.company,name:row.contact_name||null,notes:row.phone_source?('Published business contact: '+(row.contact_role||'')+'\nSource: '+row.phone_source):null,website:row.website||null,phone:row.phone||null,email:row.email||null,address:row.address||null,niche:row.niche||query.niche,location:query.location,source:'AI search',current_site_weaknesses:row.current_site_weaknesses||null,next_action:row.suggested_first_action||null,next_action_date:datePlusDays(1,now),pipeline_stage:'new',demo_status:'not_offered',touch_count:0,replies:0,calls_booked:0},{creating:true});
}
export async function importSearchLeads(pool,sales,input,now=new Date()){
 const {query,rows}=selectedSearchLeads(sales,input,now.getTime());
 const mapped=rows.map(row=>{
  const data=mapSearchLead(row,query,now);
  // Only the server-owned search cache may supply scoring evidence.
  const fit=row.sales_fit_evidence;
  const valid=fit&&Number.isInteger(fit.score)&&fit.score>=0&&fit.score<=100&&fit.version==='evidence-v2'&&Array.isArray(fit.reasons);
  Object.assign(data,{lead_score:valid?fit.score:null,sales_fit_evidence:valid?JSON.stringify(fit):null,sales_fit_version:valid?fit.version:null,sales_fit_scored_at:valid?now.toISOString():null});
  return {data,businessId:row.business_id,key:looseName(row.company)};
 });
 return withLeadActor(pool,sales,async(c,who)=>{
  const keys=[...new Set(mapped.map(r=>r.key).filter(Boolean))].sort();
  const ids=mapped.map(r=>r.businessId);
  for(const key of keys)await c.query("SELECT pg_advisory_xact_lock(hashtext('sales-contact:'||$1))",[key]);
  for(const id of [...new Set(ids.filter(Boolean))].sort())await c.query("SELECT pg_advisory_xact_lock(hashtext('sales-business:'||$1))",[id]);
  const exclusions=await c.query("SELECT kind,key FROM respondo_crm.contact_exclusions WHERE (kind='name' AND key=ANY($1::text[])) OR (kind='business' AND key=ANY($2::text[])) UNION ALL SELECT 'business',business_id FROM respondo_crm.companies WHERE business_id=ANY($2::text[]) UNION ALL SELECT 'name',respondo_crm.contact_name_key(company_name_key) FROM respondo_crm.companies WHERE respondo_crm.contact_name_key(company_name_key)=ANY($1::text[]) UNION ALL SELECT kind,key FROM respondo_crm.pipeline_search_exclusions WHERE (kind='name' AND key=ANY($1::text[])) OR (kind='business' AND key=ANY($2::text[]))",[keys,ids]);
  const blocked=new Set(exclusions.rows.map(r=>r.kind+':'+r.key));
  const existing=await c.query("SELECT source_business_id,respondo_crm.contact_name_key(company) AS name_key FROM respondo_crm.leads WHERE created_by=$1 AND (source_business_id=ANY($2::text[]) OR respondo_crm.contact_name_key(company)=ANY($3::text[]))",[who.id,ids,keys]);
  for(const row of existing.rows){blocked.add('business:'+row.source_business_id);blocked.add('name:'+row.name_key);}
  const fresh=[];
  for(const row of mapped){
   if(!row.key||blocked.has('name:'+row.key)||blocked.has('business:'+row.businessId))continue;
   blocked.add('name:'+row.key);blocked.add('business:'+row.businessId);fresh.push(row);
  }
  if(!fresh.length)return {added:0,skipped:rows.length};
  // Every selected valid record is inserted with one statement in one transaction.
  const columns=['id','created_by','source_business_id',...Object.keys(fresh[0].data)];
  const values=[],tuples=fresh.map(row=>{
   const args=[randomUUID(),who.id,row.businessId,...columns.slice(3).map(k=>row.data[k])];
   const markers=args.map(v=>{values.push(v);return '$'+values.length;});
   return '('+markers.join(',')+')';
  });
  const result=await c.query('INSERT INTO respondo_crm.leads ('+columns.join(',')+') VALUES '+tuples.join(',')+' ON CONFLICT(created_by,source_business_id) WHERE source_business_id IS NOT NULL DO NOTHING RETURNING id',values);
  return {added:result.rowCount,skipped:rows.length-result.rowCount};
 });
}
