import {containsKnowledgeInstructionAttack} from './knowledge-injection-guard.mjs';
// Pure validation for scheduled tenant website reimports.
const forbidden=/cookie|ev[aä]ste|privacy|tietosuoja|terms of service|k[aä]ytt[oö]eh|all rights reserved|localstorage|sessionstorage|queryselector|addeventlistener/i;
export function autoRefreshEligible(now,lastAttempt,enabled,subscription,website){
  if(!enabled||!['active','trialing'].includes(subscription))return false;
  try{
    const u=new URL(website);
    if(!['https:','http:'].includes(u.protocol)||u.username||u.password)return false;
    // Private IP literals and localhost must not enter the scheduled crawler.
    // The crawler also validates DNS resolution and redirects independently.
    const host=u.hostname.toLowerCase().replace(/\.$/,'');
    if(host==='localhost'||host.endsWith('.localhost')||host.endsWith('.local')||
       /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)||host.startsWith('['))return false;
  }catch{return false;}
  if(lastAttempt){
    const last=new Date(lastAttempt).getTime();
    if(!Number.isFinite(last)||now-last<23*60*60*1000)return false;
  }
  return true;
}
export function acceptedRefreshCandidate(item,origin,usableRow){
  // Do not turn a truncated price, exception or form into a new approved fact.
  if(String(item?.answer||'').trim().length>1600||String(item?.title||'').trim().length>180||
     String(item?.category||'').trim().length>80||String(item?.sourceUrl||'').length>2048)return null;
  const title=String(item?.title||'').trim().slice(0,180);
  const answer=String(item?.answer||'').trim().slice(0,1600);
  const category=String(item?.category||'').trim().slice(0,80);
  const sourceUrl=String(item?.sourceUrl||'');
  try{
    const target=new URL(sourceUrl);
    const tenant=new URL(origin);
    if(target.port!==tenant.port||(tenant.protocol==='https:'&&target.protocol!=='https:')||target.hostname!==tenant.hostname||!['https:','http:'].includes(target.protocol)||
       target.username||target.password||tenant.username||tenant.password)return null;
  }catch{return null;}
  const text=[title,answer,category].join(' ');
  if(!title||!answer||!category||forbidden.test(text)||containsKnowledgeInstructionAttack(text))return null;
  if(Array.isArray(item.keywords)&&item.keywords.slice(0,18).some(k=>containsKnowledgeInstructionAttack(k)))return null;
  if(!usableRow({title,answer,category,source_type:'website',source_url:sourceUrl}))return null;
  return {title,answer,category,sourceUrl,keywords:Array.isArray(item.keywords)?
    item.keywords.map(x=>String(x||'').slice(0,65)).slice(0,18):[]};
}
