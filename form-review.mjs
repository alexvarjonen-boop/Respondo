import {readWebsiteFormField} from './website-forms.mjs';
export function unreadForm(html,url,forms){
 const tag=String(html).match(/<(?:iframe|script)\b[^>]*\bsrc\s*=\s*["'][^"']*(?:forms\.gle|docs\.google\.com\/forms|forms\.office\.com|typeform\.com|jotform\.com|hsforms\.|hubspot\.com\/forms|tally\.so\/embed)[^"']*["'][^>]*>/i);
 if(tag)return {url,reason:'An embedded form was detected. Its fields were not verified.'};
 if(!forms.length&&/<(?:h[1-4]|legend)\b[^>]*>[^<]*(?:tarjouspyyntö|varauslomake|yhteydenottolomake|quote request form|booking form|contact form|offertförfrågan)/i.test(html))return {url,reason:'A form heading was found, but no complete fields could be imported.'};
 return null;
}
export function changedFormFields(before,after,scanned){
 const keys=rows=>{
  const result=new Map();
  for(const row of rows){
   const f=readWebsiteFormField(row),url=row.source_url||row.sourceUrl;
   if(!f||!url||!scanned.has(url))continue;
   const key=JSON.stringify([url,f.kind,f.when||'',f.label]);
   const variants=result.get(key)||new Set();variants.add(JSON.stringify([f.required,f.type,f.options,f.min,f.max]));result.set(key,variants);
  }
  return result;
 };
 const old=keys(before),fresh=keys(after),changes=[];
 for(const key of new Set([...old.keys(),...fresh.keys()])){
  const [url,kind,,field]=JSON.parse(key);
  const a=old.get(key),b=fresh.get(key);
  if(a&&b&&a.size===b.size&&[...a].every(x=>b.has(x)))continue;
  changes.push({url,kind,field,status:!a?'added':!b?'missing':'changed'});
 }
 return changes;
}
