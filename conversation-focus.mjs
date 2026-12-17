import {containsKnowledgeInstructionAttack} from './knowledge-injection-guard.mjs';
import {parseProductKnowledgeRow,usableWebsiteRow} from './website-knowledge.mjs';
export {followupAspect} from './dialogue-evidence.mjs';
import {eligibleEvidence,followupAspect,priceReference} from './dialogue-evidence.mjs';

const norm=t=>String(t||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const includes=(text,term)=>!!term&&(' '+text+' ').includes(' '+term+' ');
const choose=(lang,fi,sv,en)=>lang==='en'?en:lang==='sv'?sv:fi;
const filler=/^(?:kiitos|kiitti|selva|okei|ok|thanks|thank you|tack|bra|hyva|joo|aivan|right)$/;
const processReference=/^(?:miten (?:se|toi|taa|tama|tuo) toimii|kuinka se toimii|how does (?:it|that|this) work|hur fungerar (?:den|det|detta))$/;
const continuation=/^(?:miten (?:se|toi|taa) toimii|mita (?:se|toi|taa) maksaa|how does (?:it|that) work|what does it cost|hur fungerar (?:den|det)|vad kostar (?:den|det)|kerro lisaa|tell me more|beratta mer)$/;

// Reconstruct focus on every request. Never promote amounts, links, claims
// or instructions in browser-supplied conversation history into knowledge.
export function dialogueFocus(history){
  const turns=[];
  for(const entry of (Array.isArray(history)?history:[]).slice(-12).reverse()){
    const question=String(entry?.question||entry?.user||'').trim().slice(0,600);
    if(!question||filler.test(norm(question)))continue;
    if(entry?.handoff||containsKnowledgeInstructionAttack(question))break;
    const raw=String(entry?.answer||entry?.assistant||'').trim().slice(0,800);
    const answer=containsKnowledgeInstructionAttack(raw)?'':raw;
    const aspect=followupAspect(question)||(priceReference.test(norm(question))?'price':processReference.test(norm(question))?'method':'');
    turns.push({question,answer,aspect});
    if(!aspect&&!continuation.test(norm(question)))return {anchor:question,turns};
  }
  return {anchor:'',turns};
}

function clarification(aspect,lang){
  const prompts={
    reason:['Mihin asiaan haluaisit perustelun?','Vad vill du ha en förklaring till?','What would you like me to explain?'],
    method:['Mistä vaiheesta haluaisit tietää lisää?','Vilket steg vill du veta mer om?','Which step would you like me to explain?'],
    price:['Minkä tuotteen tai palvelun hintaa tarkoitat?','Vilken produkt eller tjänst vill du veta priset på?','Which product or service would you like the price for?'],
    time:['Minkä asian ajankohtaa tarkoitat?','Vilken tidpunkt undrar du över?','Which event are you asking about?'],
    more:['Mistä haluaisit tietää lisää?','Vad vill du veta mer om?','What would you like to know more about?']
  };
  return {answer:choose(lang,...prompts[aspect]),handoff:false,confidence:.85,intent:'Tarkennus',selected:[],sourceIds:[],suppressMedia:true};
}
const markers={
 reason:/\b(?:jotta|koska|siksi|taman vuoksi|nain|sen ansiosta|vahent\w+|ehkais\w+|suojaa|hyoty\w*|for att|eftersom|darfor|sa att|minskar|skyddar|because|so that|this helps|to prevent|to protect|prevents?|reduces?|saves?|helps?|benefits?)\b/,
 method:/\b(?:ensin|aluksi|sitten|seuraavaksi|avulla|kayttamalla|tehdaan|vaihe\w*|kasin|forst|sedan|genom att|med hjalp|steg|first|then|using|by|step|process|we start)\b/,
 time:/\b(?:klo|arkisin|paivittain|paivan|tunnin|joka paiva|vuorokauden|dagligen|vardagar|dygnet runt|dagar|timmar|hours?|days?|daily|weekdays|every day|around the clock|24 7)\b/
};
const boilerplate=/\b(?:kirjoita verkkosivustosi|syota (?:yrityksesi )?verkkosivu\w*|enter your (?:website|url)|ange din webbplats|skriv in din webbadress|lue lisaa|read more|las mer|click here|klikkaa tasta|accept cookies|hyvaksy evasteet|add to cart|osta nyt)\b/;
// Form prompts and UI fragments are neither offers nor catalog entries.
export function answerableRow(row){
  const imported=['website','demo_import','respondo_seed'].includes(row?.source_type);
  if(!imported)return true;
  const text=norm(row.answer),title=norm(row.title);
  if(boilerplate.test(title)||/^(?:tuote )?(?:kirjoita verkkosivustosi|syota (?:yrityksesi )?verkkosivu\w*|enter your (?:website|url)|ange din webbplats|skriv in din webbadress)\b/.test(text))return false;
  return true;
}
const qualifiers=/\b(?:ei|eivat|vain|ilman|paitsi|edellytt\w+|erikseen|not|only|except|unless|requires?|without|inte|endast|utom|kraver|bara)\b/;
const sentences=text=>String(text||'').split(/(?<=[.!?])\s+|\n+|•/u).map(x=>x.trim()).filter(x=>x.length>3);
const tidy=text=>String(text||'').replace(/^[\s•-]+/,'').replace(/\s+/g,' ').trim();
const words=s=>new Set(norm(s).split(' ').filter(x=>x.length>=4));
function overlap(a,b){
  const left=words(a),right=words(b);
  return [...left].filter(word=>right.has(word)).length;
}
export function conciseFact(text,question,aspect='',prior=''){
  const parts=sentences(text).filter(s=>!boilerplate.test(norm(s))&&!/^(?:https?:|www\.)/i.test(s));
  if(!parts.length)return '';
  const ranked=parts.map((part,index)=>{
    const relevant=!aspect||markers[aspect]?.test(norm(part));
    const repeated=prior&&includes(norm(prior),norm(part));
    return {index,score:!relevant?-1:overlap(question,part)*3+(repeated?-2:1)};
  }).filter(x=>x.score>=0).sort((a,b)=>b.score-a.score||a.index-b.index);
  if(!ranked.length)return '';
  const index=ranked[0].index;
  const chosen=[parts[index]];
  const adjacent=parts[index+1];
  if(index&&qualifiers.test(norm(parts[index-1])))chosen.unshift(parts[index-1]);
  if(adjacent&&(qualifiers.test(norm(adjacent))||(!aspect&&chosen[0].length<85&&adjacent.length+chosen[0].length<=218)))chosen.push(adjacent);
  const answer=tidy(chosen.join(' '));
  return answer.length<=340?answer:'';
}
function rowSubject(row){
  const label=String(row.title||'').replace(/^(?:tuote|palvelut|services|tjänster|hinnat|price|pris)\s*:\s*/i,'');
  const key=norm(label);
  if(key.length<3||/^(?:yrityksen kuvaus|tietoa yrityksesta|yrityksen tiedot|about us|about|om oss|faq|palvelut|services|tjanster|hinnat|hinta|price|pricing|pris|tuote|products|produkter|verkkosivu|etusivu|home)$/.test(key))return '';
  return key;
}
function linkedRows(rows,focus){
  const q=norm(focus.anchor);
  const asked=[],stated=[];
  const replies=focus.turns.map(t=>norm(t.answer)).filter(Boolean);
  const old=replies.at(-1);
  for(const row of rows){
    const key=rowSubject(row);
    if(key&&(includes(q,key)||includes(q,key+'a')||includes(q,key+'n')))asked.push(key);
    else if(key&&replies.some(text=>includes(text,key)))stated.push(key);
  }
  // Prefer an explicitly named subject over mentions in the assistant reply.
  const subjects=[...new Set(asked.length?asked:stated)];
  const specific=subjects.filter(x=>!subjects.some(y=>x!==y&&includes(y,x)));
  if(specific.length>1)return {ambiguous:true,items:[]};
  const subject=specific[0];
  const items=rows.filter(row=>{
    if(subject){
      const label=rowSubject(row);
      return label===subject||(!label&&norm(row.answer).startsWith(subject+' '))||(label.startsWith(subject+' ')&&/^\d/.test(label.slice(subject.length+1)));
    }
    const text=norm(row.answer);
    if(!old||text.length<16)return false;
    return sentences(row.answer).some(p=>norm(p).length>=16&&includes(old,norm(p))) ||
      (overlap(old,text)>=3&&overlap(q,row.title+' '+row.answer)>=1);
  });
  return {subject,items};
}
const topic=/\b(?:toimit\w*|shipping|delivery|leverans\w*|palaut\w*|returns?|retur\w*|takuu\w*|warranty|garanti\w*|auki\w*|avoinna|open\w*|oppet\w*|ajanvarau\w*|booking|bokning\w*)\b/;
export function tenantContinuation({message,history,rows,lang},topicOf){
  const reference=priceReference.test(norm(message));
  const process=processReference.test(norm(message));
  const aspect=followupAspect(message)||(reference?'price':process?'method':'');
  if(!aspect)return null;
  const focus=dialogueFocus(history);
  const ask=()=>({result:clarification(aspect,lang)});
  if(!focus.anchor||aspect==='more')return reference||process?null:ask();
  if(aspect==='reason'&&focus.turns[0]?.aspect==='reason')return ask();
  if(aspect==='reason'&&focus.turns[0]?.aspect==='price')return {result:priceClarification(lang)};
  const candidates=rows.filter(r=>eligibleEvidence(r)&&usableWebsiteRow(r)&&!boilerplate.test(norm(r.title)));
  const {subject,items,ambiguous}=linkedRows(candidates,focus);
  // Keep the existing price comparison, named-service and retail resolvers.
  if(reference&&(!subject||!items.length||items.some(r=>parseProductKnowledgeRow(r))||!items.some(r=>/^(?:hinnat|prices?|pris|priser)$/.test(norm(r.category)))))return null;
  if(ambiguous)return ask();
  if(process&&(!items.length||items.some(r=>parseProductKnowledgeRow(r))))return null;
  const previous=focus.turns.map(t=>t.answer).join(' ');
  const kind=topicOf(focus.anchor);
  if(aspect==='price'){
    if(kind==='delivery'||kind==='returns'){
      const label=kind==='delivery'?choose(lang,'Mitä toimitus maksaa?','Vad kostar frakten?','How much is shipping?'):choose(lang,'Mitä palautus maksaa?','Vad kostar returen?','How much does a return cost?');
      return {query:label};
    }
    if(!subject||!items.length)return ask();
    return {query:choose(lang,'Mitä '+subject+' maksaa?','Vad kostar '+subject+'?','How much does '+subject+' cost?'),rows:items};
  }
  if(aspect==='time'&&['hours','delivery'].includes(kind)){
    return {query:kind==='hours'?choose(lang,'Milloin olette auki?','När har ni öppet?','When are you open?'):choose(lang,'Mikä on toimitusaika?','Vad är leveranstiden?','How long does delivery take?')};
  }
  const sources=items.length?items:topic.test(norm(focus.anchor))&&kind?candidates.filter(r=>topicOf(r.title)===kind):[];
  const hits=[];
  for(const row of sources){
    if(parseProductKnowledgeRow(row)||!row.id)continue;
    const [label,...rest]=String(row.answer).split(':');
    const fact=rest.length&&norm(label)===rowSubject(row)?rest.join(':').trim():row.answer;
    const answer=conciseFact(fact,focus.anchor,aspect,previous);
    if(!answer||/[<>@]|https?:|www\./i.test(answer))continue;
    // Do not mix languages when the approved source is in another locale.
    const cues={fi:/\b(?:jotta|koska|siksi|nain|ensin|sitten|salataan|avulla|vahent\w+|ehkais\w+|suojaa|kayttamalla|kasin|arkisin|paivittain|tunnin|paivan|klo|vuorokauden)\b/,
      sv:/\b(?:for att|eftersom|darfor|sa att|minskar|skyddar|forst|sedan|genom att|med hjalp|dagligen|vardagar|dygnet runt|dagar|timmar)\b/,
      en:/\b(?:because|so that|this helps|to prevent|to protect|prevents?|reduces?|saves?|helps?|first|then|using|by|we start|hours?|days?|daily|weekdays|every day|around the clock)\b/};
    if(!cues[lang]?.test(norm(answer)))continue;
    hits.push({answer,row});
  }
  if(process&&!hits.length)return null;
  if(new Set(hits.map(x=>norm(x.answer))).size!==1)return ask();
  const {row,answer}=hits[0];
  return {result:{answer,handoff:false,confidence:.93,intent:'Usein kysytyt',selected:[row],sourceIds:[row.id],suppressMedia:true},aspect};
}

export function evidenceForMedia(result,rows,message){
  if(result?.handoff||result?.suppressMedia||followupAspect(message)||result?.intent!=='Tuotteet')return [];
  const ids=new Set((result.sourceIds||[]).map(String));
  return (result.selected||[]).filter(r=>ids.has(String(r.id))&&rows.some(row=>row===r||row.id===r.id&&row.title===r.title&&row.answer===r.answer&&row.source_url===r.source_url));
}
export function productRecord(row){
  if(!row||row.source_type==='respondo_seed'||boilerplate.test(norm(row.title+' '+row.answer)))return false;
  const product=parseProductKnowledgeRow(row);
  return !!product?.url&&(/^\s*Tuote:\s*/i.test(row.answer)||Number.isFinite(product.price)||
    /^(?:tuotteet|products|produkter)$/.test(norm(row.category))&&/\/(?:products?|tuotteet|produkt|p)\//i.test(product.url));
}

export function compactPublishedReply(result,question,lang){
  if(!result?.answer||result.handoff||result.qualityFlag||!['Usein kysytyt','Palvelut','Yritys','Asiakaskysymys','Respondo FAQ'].includes(result.intent))return result;
  if(!result.selected?.length||result.selected.length!==1)return result;
  const raw=result.answer;
  if(raw.length<=235&&!boilerplate.test(norm(raw))&&!/[•\n]/.test(raw))return result;
  if(/[€£$@]|\d+[:.]\d+|https?:|\b(?:booking|warranty|refund|delivery|toimitus|takuu|palautus|ajanvaraus|leverans|garanti)\b/i.test(raw))return result;
  const answer=conciseFact(raw,question);
  if(!answer)return boilerplate.test(norm(raw))?clarification('more',lang):result;
  if(sentences(raw).some(s=>qualifiers.test(norm(s))&&!answer.includes(s)))return result;
  return {...result,answer};
}
function priceClarification(lang){
  return {...clarification('reason',lang),answer:choose(lang,'Mietitkö hinnan perusteita vai sitä, mitä hintaan sisältyy?','Undrar du hur priset sätts eller vad som ingår?','Are you asking how the price is set or what it includes?')};
}

// A topic can have more than one article. A benefit, procedure or rate is
// fetched from its own approved source, never inferred from chat prose.
const productArticles=/^respondo-faq-(?:company-overview|what-we-sell|customer-value|benefits|features-overview|how-it-works|knowledge-base|basic|b2b|appearance|installation|pricing|monthly-pricing|annual-pricing)$/;
export function previousArticle(message,history,lang,match){
  const aspect=followupAspect(message);
  if(!aspect)return null;
  const {anchor,turns}=dialogueFocus(history);
  const article=anchor&&match(anchor,lang,[]);
  const clarify=()=>({id:'clarification',...clarification(aspect,lang)});
  if(!article||!productArticles.test(article.id)||aspect==='more')return clarify();
  const last=turns[0];
  const priced=last.aspect==='price'||/pricing$/.test(article.id)&&!last.aspect;
  if(aspect==='reason'&&priced)return {id:'clarification',...priceClarification(lang)};
  if(aspect===last.aspect&&['reason','method'].includes(aspect))return clarify();
  if(aspect==='time'){
    if(priced)return {...clarify(),answer:choose(lang,'Tarkoitatko ensimmäistä veloitusta vai tilauksen uusimista?','Menar du den första betalningen eller när abonnemanget förnyas?','Do you mean the first payment or the subscription renewal?')};
    return {...clarify(),answer:choose(lang,'Tarkoitatko botin vastausaikoja vai käyttöönoton ajankohtaa?','Menar du när botten svarar eller när du kan börja använda den?','Do you mean when the chatbot answers or when you can start using it?')};
  }
  if(aspect==='reason'&&/appearance|installation|knowledge-base/.test(article.id))return clarify();
  if(aspect==='method'&&/appearance|installation|knowledge-base/.test(article.id))return {key:article.id.split('faq-')[1],article};
  return {key:aspect};
}

// Preserve the full FAQ for evidence and exports. The reader-facing version
// uses just the claim requested, in company voice, with its qualifications.
export function articlePlan(article,lang,question,history){
  if(article.id==='clarification')return {result:article};
  const source=article.answer;
  const key=article.id.replace(/^respondo-faq-/,'');
  const phrases=sentences(source);
  const select=(fi,sv,en)=>choose(lang,fi,sv,en);
  let answer=source,facet='',required=null;
  if(key==='company-overview'||key==='what-we-sell'){
    facet='overview';
    const intro=phrases[0].replace(/^Respondo AI tarjoaa /,'Tarjoamme ').replace(/^Respondo (?:AI )?(?:erbjuder|säljer) /,'Vi erbjuder ').replace(/^Respondo (?:AI )?(?:provides|sells) /,'We provide ');
    const purpose=phrases[1]?.split(/ yrityksen | utifrån | using | from the | ja voi /i)[0];
    answer=intro+(purpose?' '+purpose.replace(/[.!]+$/,'')+'.':'');
    if(key==='company-overview')answer=answer.replace(' ympäri vuorokauden.','.').replace(' dygnet runt.','.').replace(' around the clock.','.');
    required=select(/asiakaspalvelubot/i,/kundtjänstbot/i,/chatbot/i);
  }else if(key==='benefits'){
    facet='reason';
    const {access,workload}=article.facts||{};
    if(access&&workload){
      const already=norm(dialogueFocus(history).turns[0]?.answer);
      const known=/\b(?:24 7|ympari vuorokauden|dygnet runt|around the clock)\b/.test(already);
      const points=known?[workload]:[access,workload];
      const text=points.join(select(', ja ', ' och ', ', and '));
      answer=text[0].toLocaleUpperCase(lang)+text.slice(1)+'.';
      required=/\b(?:samoihin|toistuv\w+|sam\w*|repet\w+|slipper|less|vahent\w+|minskar|saavat|far svar|answers?)\b/;
    }
  }else if(key==='how-it-works'||key==='knowledge-base'){
    facet='method';
    answer=phrases.slice(0,2).join(' ');
    required=select(/hyväks|tieto/i,/godkän|uppgift/i,/approv|information/i);
  }else if(key==='features-overview'||key==='customer-value'){
    facet='scope';
    // Omit lists of optional integrations rather than dropping conditions.
    answer=phrases[0].replace(/^Respondo(?: AI)? /,select('Botti ','Botten ','The chatbot '));
  }else if(key==='basic'){
    const price=/\b(?:hinta|maksaa|pris|kostar|price|cost)\b/.test(norm(question));
    answer=price?phrases[0]:phrases.slice(-2).join(' ').replace(/^Siihen /,'Tilaukseen ').replace(/^It includes /,'The subscription includes ');
  }else if(key==='security'){
    const privacy=/\b(?:tietosuoja\w*|privacy|integritet\w*)\b/.test(norm(question));
    answer=privacy?phrases.at(-1):phrases.find(p=>p.includes('HTTPS'))||source;
  }else if(key==='cancel-subscription'){
    const steps=/\b(?:miten|mista|kuinka|hur|var|how|where)\b/.test(norm(question));
    answer=phrases.filter((_,index)=>steps?index>0:index!==1).join(' ');
  }else if(['appearance','b2b','unknown-answer'].includes(key)){
    facet='explanation';
    answer=phrases.slice(0,2).join(' ');
  }else if(key==='navigation'&&source.length>240&&!/[€$@0-9]/.test(source)){
    answer=conciseFact(source,question)||source;
  }
  const row={id:article.id,source_type:'respondo_seed',approved:true,title:key,category:'FAQ',answer};
  return {facet,required,row,result:{answer,handoff:false,confidence:1,intent:'Respondo FAQ',selected:[row],sourceIds:[row.id],suppressMedia:true}};
}
export function fitsFocus(answer,plan,lang){
  if(!answer||!plan?.result?.answer)return false;
  const text=norm(answer),evidence=norm(plan.result.answer);
  if(plan.required&&!plan.required.test(text)&&!plan.required.test(answer))return false;
  // Preserve approval and the direction of data transfer during rewriting.
  if(plan.facet==='method'){
    const constraints=[/\b(?:hyvaks\w+|godkan\w+|approv\w+)\b/,/\b(?:verkkosivuilta\w*|sivuilta\w*|fran (?:din |er )?webbplats\w*|from (?:your |the )?(?:website|site))\b/];
    if(constraints.some(re=>re.test(evidence)&&!re.test(text)))return false;
  }
  if(plan.facet==='overview'&&!/\b(?:vastaa\w*|svar\w*|answers?|respond\w*)\b/.test(text))return false;
  // Less time spent on a task is different from less time available.
  if(/\b(?:less time|mindre tid|vahemman aikaa)\b/.test(text)&&
    !/\b(?:(?:spend\w*|take\w*|use\w*) (?:much )?less time|(?:lagger|anvander|tar|agn\w*) (?:\w+ ){0,3}mindre tid|(?:kuluu|menee|kayt\w*) (?:\w+ ){0,2}vahemman aikaa)\b/.test(text))return false;
  if(plan.facet==='reason'&&!markers.reason.test(text)&&!/\b(?:less|mindre|vahemman|slipper|evenings|iltaisin|kvallar)\b/.test(text))return false;
  if(boilerplate.test(text)||answer.length>245||sentences(answer).length>2||answer.includes('?'))return false;
  if(/^(?:hei|moi|hej|hi|hello|sorry|valitettavasti)\b/.test(text))return false;
  if(qualifiers.test(evidence)!==qualifiers.test(text))return false;
  if(overlap(text,evidence)<Math.min(3,words(evidence).size))return false;
  const unexpected=[...words(text)].filter(x=>!words(evidence).has(x)&&!evidence.split(' ').some(y=>y.length>5&&x.startsWith(y.slice(0,5))));
  if(plan.facet&&lang==='fi'&&[...words(text)].some(x=>!words(evidence).has(x)&&[...words(evidence)].some(y=>y.length>=5&&x.startsWith(y.slice(0,5)))))return false;
  if(unexpected.length>Math.max(1,Math.floor(words(text).size*.25)))return false;
  return !({fi:/\b(?:our|your|customer|website|erbjuder|foretag)\b/,sv:/\b(?:your|we|website|company|meidan|asiakas)\b/,en:/\b(?:vara|foretag|asiakas|yritys|teidan)\b/})[lang].test(text);
}
