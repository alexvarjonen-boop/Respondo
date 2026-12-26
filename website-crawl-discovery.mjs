// Pure discovery helpers. Network access and DNS/SSRF validation remain in the
// existing pinned public HTTP fetcher. Only same-host HTTP(S) URLs are returned.
const TRACKING=/^(?:utm_[a-z0-9_]+|gclid|dclid|fbclid|msclkid|mc_cid|mc_eid|_ga|igshid|yclid|gbraid|wbraid)$/i;
const ASSET=/\.(?:pdf|jpe?g|png|gif|svg|webp|avif|ico|zip|docx?|xlsx?|pptx?|mp4|mp3|woff2?|ttf|css|m?js|json|xml|gz)$/i;
const ACTION=/\/(?:cart|checkout|basket|login|logout|register|wp-admin|wp-login\.php|account|my-account|search)(?:\/|$)/i;
const ACTION_QUERY=/^(?:add-to-cart|remove_item|wc-ajax|action|token|sessionid|session_id|password|redirect_to|return_to|s|q|search)$/i;
const fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function decode(s){
  return String(s||'').replace(/&(?:amp|quot|apos|lt|gt|#39|#x27|#x26|#38);/gi,x=>({'&amp;':'&','&quot;':'"','&apos;':"'",'&lt;':'<','&gt;':'>','&#39;':"'",'&#x27;':"'",'&#x26;':'&','&#38;':'&'})[x.toLowerCase()]||x);
}
export function normalizedCrawlUrl(raw,baseUrl,{sitemap=false}={}){
  try{
    const candidate=decode(raw).trim();
    if(!candidate||candidate.startsWith('#'))return '';
    const base=new URL(baseUrl);
    const u=new URL(candidate,base);
    if(!/^https?:$/.test(u.protocol)||u.username||u.password||u.hostname.toLowerCase()!==base.hostname.toLowerCase()||u.port!==base.port)return '';
    if(ACTION.test(u.pathname)||[...u.searchParams.keys()].some(k=>ACTION_QUERY.test(k)))return '';
    if(!sitemap&&ASSET.test(u.pathname))return '';
    u.hash='';
    for(const k of [...u.searchParams.keys()])if(TRACKING.test(k))u.searchParams.delete(k);
    if(!sitemap && (u.search.length>320||[...u.searchParams.keys()].length>8))return '';
    return u.href;
  }catch{return '';}
}
export function crawlUrlKey(value,base=value){
  const safe=normalizedCrawlUrl(value,base);
  if(!safe)return '';
  const u=new URL(safe);
  return u.origin+u.pathname.replace(/\/+$/,'')+u.search;
}
export function customerPageScore(value){
  const p=fold(value);
  if(/(?:contact|yhteystied|yhteydenotto|ota-yhteytta|kontakt|kontakta|opening|aukiolo|oppettid|location|toimipiste|myymala|tavaratalo|branches|butiker)/.test(p))return 320;
  if(/(?:faq|ukk|usein.kys|vanliga.frag|help|support|asiakaspalvelu|kundservice|shipping|delivery|toimit|leverans|return|refund|palaut|retur|warranty|takuu|garanti|payment|maksu|betalning|kopvillkor|terms-of-sale|service-area|palvelualue|toimialue|verksamhetsomrade)/.test(p))return 300;
  if(/(?:price|pricing|hinn|pris|palvel|service|tjanst|tarjous|offert|quote|ajanvaraus|booking|appointment|boka)/.test(p))return 280;
  if(/(?:about|meista|yritys|company|om-oss)/.test(p))return 200;
  if(/(?:products?|tuotteet|produkter|collections?|kauppa|shop)/.test(p))return 130;
  if(/(?:blog|news|uutis|author|tag|category|demo|sample)/.test(p))return -50;
  return 0;
}
export function crawlPageLinks(html,baseUrl){
  const found=new Map();
  // Strip scripts and styles; anchors may have unquoted or mixed-case hrefs.
  const source=String(html||'').replace(/<!--[^]*?-->/g,'').replace(/<(script|style|template)\b[^>]*>[^]*?<\/\1\s*>/gi,'');
  function add(raw,label='',priority=0){
    if(found.size>=12000)return;
    const url=normalizedCrawlUrl(raw,baseUrl);
    if(!url)return;
    const score=Math.max(priority,customerPageScore(new URL(url).pathname),customerPageScore(label));
    const key=crawlUrlKey(url,baseUrl);
    if(!found.has(key)||found.get(key).score<score)found.set(key,{url,score});
  }
  function attributes(tag){
    const attrs=Object.create(null);
    for(const m of tag.matchAll(/(?:^|\s)([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+)))?/g)){
      attrs[m[1].toLowerCase()]=m[2]??m[3]??m[4]??'';
    }
    return attrs;
  }
  // Discover paginated lists whose only navigation lives in the document head.
  for(const m of source.matchAll(/<link\b([^>]{0,4000})>/gi)){
    const a=attributes(m[1]);
    if(/(?:^|\s)(?:next|prev|previous)(?:\s|$)/i.test(a.rel||''))add(a.href,'',145);
    if(found.size>=12000)break;
  }
  for(const m of source.matchAll(/<a\b([^>]{0,4000})>([^]*?)<\/a\s*>/gi)){
    const a=attributes(m[1]);
    const label=decode(m[2].replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim().slice(0,250);
    add(a.href,label||a['aria-label'],/\b(next|prev|previous)\b/i.test(a.rel||'')?145:0);
    if(found.size>=12000)break;
  }
  // Image maps are native links even when the page contains no text anchor.
  for(const match of source.matchAll(/<area\b([^>]{0,4000})>/gi)){
    const area=attributes(match[1]);
    if(area.href)add(area.href,area.alt||area['aria-label']||area.title);
    if(found.size>=12000)break;
  }
  // URL-valued navigation selects only. Never infer destinations from form values.
  const navigation=source.replace(/<form\b[^>]*>[\s\S]*?<\/form\s*>/gi,'');
  for(const m of navigation.matchAll(/<select\b([^>]{0,4000})>([\s\S]*?)<\/select\s*>/gi)){
    const attrs=attributes(m[1]);
    if('disabled' in attrs||'form' in attrs||!/(?:location(?:\.href)?\s*=\s*this\.value|location\.assign\(\s*this\.value\s*\))/.test(attrs.onchange||''))continue;
    for(const o of m[2].matchAll(/<option\b([^>]{0,4000})>([^<]*)/gi)){
      const a=attributes(o[1]);
      if(!('disabled' in a)&&/^(?:https?:\/\/|\/|\.\.?\/|\?)/i.test(a.value||''))add(a.value,decode(o[2]));
      if(found.size>=12000)break;
    }
    if(found.size>=12000)break;
  }
  return [...found.values()].sort((a,b)=>b.score-a.score);
}
export function sitemapEntries(xml,baseUrl){
  const source=String(xml||'');
  const index=/<(?:[\w.-]+:)?sitemapindex\b/i.test(source);
  const out=[];
  const pattern=index?/<(?:[\w.-]+:)?sitemap(?:\s[^>]*)?>([\s\S]*?)<\/(?:[\w.-]+:)?sitemap\s*>/gi:/<(?:[\w.-]+:)?url(?:\s[^>]*)?>([\s\S]*?)<\/(?:[\w.-]+:)?url\s*>/gi;
  for(const m of source.matchAll(pattern)){
    // Remove image/video/news extension records before looking for the page loc.
    const record=m[1].replace(/<(?:[\w.-]+:)?(?:image|video|news)\b[^>]*>[\s\S]*?<\/(?:[\w.-]+:)?(?:image|video|news)\s*>/gi,'');
    const loc=record.match(/<(?:[\w.-]+:)?loc(?:\s[^>]*)?>\s*(?:<!\[CDATA\[([\s\S]*?)\]\]>|([^<]+?))\s*<\/(?:[\w.-]+:)?loc\s*>/i);
    if(!loc)continue;
    const url=normalizedCrawlUrl(loc[1]??loc[2],baseUrl,{sitemap:index});
    if(url)out.push({url,index,score:customerPageScore(new URL(url).pathname)});
    if(out.length>=20000)break;
  }
  return out;
}
export function selectSitemapPages(entries,limit){
  const seen=new Set();
  return entries.filter(x=>!x.index).sort((a,b)=>b.score-a.score).filter(x=>{
    const key=crawlUrlKey(x.url);
    if(!key||seen.has(key))return false;seen.add(key);return true;
  }).slice(0,Math.max(0,limit)).map(x=>x.url);
}
