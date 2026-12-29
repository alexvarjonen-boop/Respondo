import {publicDestination} from './dialogue-evidence.mjs';

// Probe only public pages from the merchant's verified website. Never probe a
// contact address, a signed URL, checkout, or the URL supplied by a visitor.
export function makePageCheck(probe,{now=Date.now,maxActive=8,maxEntries=512}={}){
  const cache=new Map();
  let active=0;
  return async function current(url,website){
    if(!publicDestination(url))return false;
    const target=new URL(url);
    const host=u=>u.hostname.toLowerCase().replace(/^www\./,'');
    if(!publicDestination(website)||host(new URL(website))!==host(target)||
      target.port||target.search||target.hash||target.protocol!=='https:')return false;
    const key=target.href;
    const existing=cache.get(key);
    if(existing&&existing.until>now())return existing.promise;
    if(active>=maxActive)return false;
    active++;
    const entry={until:now()+1200};
    const signal=AbortSignal.timeout(900);
    entry.promise=(async()=>{
      try{
        const status=await Promise.race([probe(target,signal),new Promise(resolve=>{
          signal.addEventListener('abort',()=>resolve(0),{once:true});
        })]);
        const ok=status>=200&&status<300&&status!==204;
        entry.until=now()+(ok?600000:30000);
        return ok;
      }catch{return false;}
      finally{active--;}
    })();
    cache.set(key,entry);
    if(cache.size>maxEntries)cache.delete(cache.keys().next().value);
    return entry.promise;
  };
}

export async function checkCatalogLinks(result,actions,cards,website,current){
  // No requests for profile-defined actions or third-party booking engines.
  const selected=new Set((result.selected||[]).filter(row=>row.approved!==false&&row.source_type==='website')
    .map(row=>row.source_url));
  const targets=new Set([...actions.filter(a=>a.type==='product'),...cards]
    .map(a=>a.url).filter(url=>url&&selected.has(url)));
  const rejected=new Set();
  await Promise.all([...targets].map(async url=>{
    if(!await current(url,website))rejected.add(url);
  }));
  return {actions:actions.filter(a=>!rejected.has(a.url)),products:cards.filter(c=>!rejected.has(c.url))};
}
