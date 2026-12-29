// Only validated wording of non-transactional, public Respondo claims.
// The public site and each installed workspace have independent keys.
// No visitor text, browser history, website import or generated action is stored.
const entries=new Map();
const ttlMs=10*60*1000;
const maxEntries=96;
export function publicWordingKey(plan,lang,tenantId){
  const row=plan?.row;
  if(!['overview','reason'].includes(plan?.facet)||!row?.approved||row.source_type!=='respondo_seed')return '';
  if(!/^respondo-faq-(company-overview|what-we-sell|benefits)$/.test(row.id))return '';
  if(!row.answer||row.answer.length>240||/[\d€$£@<>]|www\.|https?:/i.test(row.answer))return '';
  return JSON.stringify([tenantId||null,lang,plan.facet,row.id,row.answer]);
}
export function readWording(key,now=Date.now()){
  const entry=key&&entries.get(key);
  if(!entry)return '';
  if(entry.until<=now){entries.delete(key);return '';}
  return entry.answer;
}
export function rememberWording(key,answer,now=Date.now()){
  if(!key||!answer||answer.length>245||/[\d€$£@<>]|www\.|https?:/i.test(answer))return;
  if(entries.size>=maxEntries)entries.delete(entries.keys().next().value);
  entries.set(key,{answer,until:now+ttlMs});
}
