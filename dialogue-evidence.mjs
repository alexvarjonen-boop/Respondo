import {containsKnowledgeInstructionAttack} from './knowledge-injection-guard.mjs';

const fold=value=>String(value??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/[^\p{L}\d-]+/gu,' ').trim();
const localized=(lang,fi,sv,en)=>lang==='sv'?sv:lang==='en'?en:fi;

// Never publish the proposed replacement. While a changed value awaits owner
// review, don't keep serving the previous price, policy, contact or destination.
export const currentEvidenceFilter = `AND NOT EXISTS (
      SELECT 1 FROM respondo_website_refresh_reviews r
      WHERE knowledge.source_type='website' AND r.tenant_id=knowledge.tenant_id
        AND r.status='pending' AND r.source_url=knowledge.source_url
        AND lower(r.title)=lower(knowledge.title) AND r.answer IS DISTINCT FROM knowledge.answer
        AND (knowledge.verified_at IS NULL OR r.updated_at>=knowledge.verified_at)
    )`;
export const publishedKnowledgeSql = 'SELECT * FROM knowledge WHERE tenant_id=$1 AND approved=true '+currentEvidenceFilter+' ORDER BY updated_at DESC,created_at DESC';

export function eligibleEvidence(row,tenantId){
  if(!row||row.approved===false||row.refresh_pending||Number(row.link_status)>=400)return false;
  if(row.source_type==='website'&&row.source_url&&!publicDestination(row.source_url))return false;
  if(tenantId&&row.tenant_id&&String(row.tenant_id)!==String(tenantId))return false;
  return !containsKnowledgeInstructionAttack([row.category,row.title,row.answer,...(Array.isArray(row.keywords)?row.keywords:[])].join('\n'));
}

export function publicDestination(value){
  try{
    if(!/^https?:\/\/[^\s\\]+$/i.test(value)||/%0[ad]/i.test(value))return false;
    const url=new URL(value);
    const host=url.hostname.replace(/\.$/,'');
    return !url.username&&!url.password&&host.includes('.')&&!/^(?:\d+\.){3}\d+$|(?:^|\.)(?:localhost|local|invalid|internal)$/i.test(host)
      && !/^\/(?:404|not-found|page-not-found)(?:\/|$)/i.test(url.pathname);
  }catch{return false;}
}

// Preserve full contacts and dates. A bag of digits cannot prove a particular
// phone number, a URL path, or the order of the day and month.
export function supportedIdentifiers(answer,sources){
  const extract=text=>[
    ...Array.from(String(text).matchAll(/https?:\/\/[^\s<>"']+|www\.[^\s<>"']+/gi),m=>m[0].replace(/[.,;!?)]+$/,'')).map(url=>publicDestination(url.startsWith('www.')?'https://'+url:url)?url:null),
    ...Array.from(String(text).matchAll(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi),m=>m[0].toLowerCase()),
    ...Array.from(String(text).matchAll(/\b(?:\d{4}-\d\d-\d\d|\d{1,2}[./]\d{1,2}[./]\d{4})\b/g),m=>m[0]),
    ...Array.from(String(text).matchAll(/(?<!\d)(?:\+\d{1,3}[\s()-]*)?0?\d(?:[ ()-]?\d){7,14}(?!\d)/g),m=>m[0].replace(/[ ()-]/g,''))
  ];
  const claims=extract(answer);
  if(!claims.length)return true;
  const evidence=new Set(sources.flatMap(extract));
  return claims.every(claim=>claim&&evidence.has(claim));
}

const completion=/\b(?:varaus (?:on )?(?:vahvistettu|tehty)|aika varattu|(?:pyynto|tilaus|viesti) (?:on )?(?:vastaanotettu|lahetetty|vahvistettu)|(?:bokningen|bestallningen|meddelandet) (?:ar )?(?:bekraftad|skickat)|(?:booking|appointment|order|request|payment|message) (?:is |was |has been )?(?:confirmed|received|sent|booked|processed)|(?:i|we) (?:have |just )?(?:confirmed|booked|sent|charged|refunded)|varasin|vahvistin|bokade)\b/;
const sensitive=[
  /\b(?:free|complimentary|maksuton|ilmai\w+|gratis|kostnadsfri\w*)\b/,
  /\b(?:discount\w*|alennu\w*|rabatt\w*)\b/,
  /\b(?:in stock|varastossa|i lager|available now|ledig\w* tider|vapaita aikoja)\b/,
  /\b(?:guarantee\w*|takaamme|garanterar|always|aina|alltid)\b/,
  /\b(?:tomorrow|huomenna|imorgon)\b/
];
export function modelClaimsSupported(answer,quotes){
  const text=fold(answer),source=fold(quotes.join(' '));
  if(completion.test(text)||sensitive.some(re=>re.test(text)&&!re.test(source)))return false;
  // Links and actions come from the server. No provider supplies destinations.
  if(/@|(?:https?:|www\.|[\p{L}\d-]+\.(?:com|fi|se|org|net|io|ai|eu|co|app|shop|dev|example)\b)|\]\(|[<>]/iu.test(answer))return false;
  if(!supportedIdentifiers(answer,quotes))return false;
  const structured=s=>String(s).match(/\b\d{1,2}:\d\d\b|\d+(?:[.,]\d+)?\s*(?:€|%|eur\b|kr\b|usd\b)|[€$£]\s*\d+(?:[.,]\d+)?/gi)||[];
  const known=new Set(quotes.flatMap(structured));
  return structured(answer).every(v=>known.has(v));
}

export function wantsHuman(value){
  return /^(?:(?:hei|moi|hej|hi|please) )?(?:(?:haluan|haluaisin|voinko|saisinko) (?:puhua|jutella|keskustella) (?:oikean )?(?:ihmiselle|ihmisen kanssa|asiakaspalvelijan kanssa)|(?:can i|could i|i want to|i d like to) (?:talk|speak|chat) (?:to|with) (?:a |an |a real )?(?:person|human|agent|representative)|(?:jag vill|kan jag|jag skulle vilja) (?:prata|tala|chatta) med (?:en )?(?:manniska|person|kundtjanstmedarbetare)|human agent|asiakaspalvelija|kundtjanst)(?: please| kiitos| tack)?$/.test(fold(value));
}
const priceReference=/^(?:(?:no |ja |enta )?(?:mita|paljonko|paljoko|paljo|paljoks) (?:se|taa|toi|tuo|tama|niista|ne) (?:maksaa|maksavat|maaksaa|joutuu maksamaan)|(?:mika on )?(?:sen|ton|tan|tuon|taman|niiden) hinta|(?:och )?(?:vad|hur mycket) kostar (?:den|det|detta|de|de dar)(?: da)?|(?:and )?(?:what does (?:it|that|this) cost|how much (?:is (?:it|that|this)|are (?:they|those)|does (?:it|that|this) cost))(?: then)?)$/;
const bridgeTurn=/^(?:miten (?:se|toi|taa|tama) toimii|kuinka se toimii|kerro lisaa|mita siihen sisaltyy|how does (?:it|that|this) work|tell me more|what s included|hur fungerar (?:det|den|detta)|beratta mer|vad ingar|kiitos|kiitti|tack|thanks|thank you|ok|okei|selva)$/;
export function previousSubject(history){
  if(!Array.isArray(history))return '';
  for(const turn of history.slice(-12).reverse()){
    const raw=String(turn?.question||turn?.user||'').trim();
    if(!raw||bridgeTurn.test(fold(raw)))continue;
    return containsKnowledgeInstructionAttack(raw)?'':raw;
  }
  return '';
}
export function resolveRateReference(message,history,rows,lang){
  if(!priceReference.test(fold(message)))return null;
  const previous=fold(previousSubject(history));
  if(!previous)return null;
  const labels=new Set();
  for(const row of rows){
    if(!/^(?:hinnat|hinta|hinnoittelu|pricing|prices?|priser|pris|prislista|palvelut|services?|tjanster)$/.test(fold(row.category)))continue;
    const label=fold(String(row.title).replace(/^(?:palvelut|services|tjänster|hinnat|prices|priser)\s*:\s*/i,'').split(':')[0]);
    if(label.length>=3&&(' '+previous+' ').includes(' '+label+' '))labels.add(label);
  }
  if(labels.size>1)return {clarify:localized(lang,'Minkä palvelun hintaa tarkoitat?','Vilken tjänst vill du veta priset på?','Which service would you like the price for?')};
  // Full subject match only. A shorter service inside a longer, unknown
  // service does not justify quoting the base rate.
  const offer=previous.match(/^(?:tarjoatteko|teetteko|onko teilla|kerro palvelusta|erbjuder ni|har ni|do you offer|do you provide|tell me about) (.+)$/);
  return offer&&labels.has(offer[1])?{subject:offer[1]}:null;
}

export function serviceOffer(rows,message,lang){
  const subject=fold(message).match(/^(?:tarjoatteko|teetteko|erbjuder ni|do you offer|do you provide) (.+)$/)?.[1];
  if(!subject)return null;
  const matches=rows.filter(row=>/^(palvelut|services|tjanster)$/.test(fold(row.category))
    && fold(String(row.title).replace(/^(?:palvelut|services|tjänster)\s*:\s*/i,''))===subject);
  if(matches.length!==1)return null;
  const row=matches[0];
  const parts=String(row.answer).match(/^([^:]{3,76}):\s*(.+)$/);
  if(!parts||fold(parts[1])!==subject)return null;
  // Keep the customer group restriction. Other descriptions use the
  // specialist resolver, including conditions, negatives and service areas.
  const scope=fold(parts[2]).match(/^(?:tarjoamme tata palvelua (yrityksille|kotitalouksille)|vi erbjuder denna tjanst for (foretag|hushall)|we provide this service for (businesses|households))$/);
  if(!scope)return null;
  const business=['yrityksille','foretag','businesses'].includes(scope.slice(1).find(Boolean));
  const answer=business?localized(lang,'Kyllä, tarjoamme tätä palvelua yrityksille.','Ja, vi erbjuder tjänsten för företag.','Yes, we offer this service to businesses.')
    :localized(lang,'Kyllä, tarjoamme tätä palvelua kotitalouksille.','Ja, vi erbjuder tjänsten för hushåll.','Yes, we offer this service to households.');
  return {answer,handoff:false,confidence:.95,intent:'Palvelut',sourceIds:[row.id],selected:[row]};
}
