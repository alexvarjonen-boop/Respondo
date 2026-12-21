import {containsKnowledgeInstructionAttack} from './knowledge-injection-guard.mjs';

const fold=value=>String(value??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/[^\p{L}\d-]+/gu,' ').trim();
const localized=(lang,fi,sv,en)=>lang==='sv'?sv:lang==='en'?en:fi;

// Never publish the proposed replacement. While a changed value awaits owner
// review, don't keep serving the previous price, policy, contact or destination.
export const currentEvidenceFilter = `AND (knowledge.valid_until IS NULL OR knowledge.valid_until>NOW()) AND NOT EXISTS (
      SELECT 1 FROM respondo_website_refresh_reviews r
      WHERE knowledge.source_type='website' AND r.tenant_id=knowledge.tenant_id
        AND r.status='pending' AND r.source_url=knowledge.source_url
        AND lower(r.title)=lower(knowledge.title) AND r.answer IS DISTINCT FROM knowledge.answer
        AND (knowledge.verified_at IS NULL OR r.updated_at>=knowledge.verified_at)
    )`;
export const publishedKnowledgeSql = 'SELECT * FROM knowledge WHERE tenant_id=$1 AND approved=true '+currentEvidenceFilter+' ORDER BY updated_at DESC,created_at DESC';

export function eligibleEvidence(row,tenantId){
  if(row?.valid_until&&!(Date.parse(row.valid_until)>Date.now()))return false;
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
  /\b(?:tomorrow|huomenna|imorgon)\b/,
  /\b(?:must|shall|need to|have to|requir\w+|mandatory|compulsory|please ensure|tulee|taytyy|pitaa|vaadi\w+|edellyt\w+|pakolli\w+|maste|krav\w*|obligatorisk\w*)\b/,
  /\b(?:supervis\w*|valvonn\w*|valvo\w*|uppsikt|tillsyn)\b/,
  /\b(?:leash\w*|on a lead|kytkett\w*|kytketty\w*|hihna\w*|talutus\w*|koppel\w*|kopplad\w*)\b/
];
export function modelClaimsSupported(answer,quotes){
  const text=fold(answer),source=fold(quotes.join(' '));
  if(completion.test(text)||sensitive.some(re=>re.test(text)&&!re.test(source)))return false;
  // A location alone does not preserve the scope of "only" or "except".
  for(const qualifier of [/\b(?:only|vain|ainoastaan|endast|enbart|bara)\b/,/\b(?:except|unless|paitsi|lukuun ottamatta|utom|forutom)\b/]){
    if(qualifier.test(source)!==qualifier.test(text))return false;
  }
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
const aspects={
  reason:/^(?:miksi|miks|minka takia|mista syysta|mita hyotya|mita hyotya siita on|varfor|varfor det|till vilken nytta|why|why is that|what for|how come|what s the benefit)$/,
  method:/^(?:miten|kuinka|millasella tavalla|milla tavalla|miten se tapahtuu|miten niin|hur|pa vilket satt|hur da|hur gar det till|how|how so|in what way|how do you do that)$/,
  price:/^(?:paljonko|paljo|paljoko|paljoks|kuinka paljon|hur mycket|hur mycket da|how much|how much is that)$/,
  time:/^(?:milloin|millon|koska|monelta|mihin aikaan|nar|nar da|vilken tid|when|what time|when exactly)$/,
  more:/^(?:enta|entas|entapa|mita muuta|och|och sen|vad mer|and|and then|what about|what else)$/
};
export function followupAspect(value){
  const q=fold(value).replace(/-/g,' ').replace(/^(?:no |mutta |mut |siis |but |so |men |sa )/,'').replace(/ (?:sitten|oikeen|oikein|then|exactly|egentligen)$/,'');
  return Object.keys(aspects).find(k=>aspects[k].test(q))||'';
}
export const priceReference=/^(?:(?:no |ja |enta )?(?:mita|paljonko|paljoko|paljo|paljoks) (?:se|taa|toi|tuo|tama|niista|ne) (?:maksaa|maksavat|maaksaa|joutuu maksamaan)|(?:mika on )?(?:sen|ton|tan|tuon|taman|niiden) hinta|(?:och )?(?:vad|hur mycket) kostar (?:den|det|detta|de|de dar)(?: da)?|(?:and )?(?:what does (?:it|that|this) cost|how much (?:is (?:it|that|this)|are (?:they|those)|does (?:it|that|this) cost))(?: then)?)$/;
const bridgeTurn=/^(?:miten (?:se|toi|taa|tama) toimii|kuinka se toimii|kerro lisaa|mita siihen sisaltyy|what does it include|what is included|vad ingar i (?:den|det)|how does (?:it|that|this) work|tell me more|what s included|hur fungerar (?:det|den|detta)|beratta mer|vad ingar|kiitos|kiitti|tack|thanks|thank you|ok|okei|selva)$/;
export function previousSubject(history){
  if(!Array.isArray(history))return '';
  for(const turn of history.slice(-12).reverse()){
    const raw=String(turn?.question||turn?.user||'').trim();
    if(!raw||bridgeTurn.test(fold(raw))||followupAspect(raw))continue;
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

// A controlled transformation keeps the full predicate and its conditions.
// Don't drop qualifiers, truncate a clause, or translate proper names.
// An admission policy is usable only if the question names the admitted
// subject and the approved source states its scope in one complete sentence.
function admissionRequest(question,lang){
  const rules={
    fi:[/^(?:voinko|saanko|voiko|saako) (?:ottaa|tuoda) (koiran|kissan|lemmikin|polkupyoran)(?: mukaan)?$/, {koiran:'koirat',kissan:'kissat',lemmikin:'lemmikit',polkupyoran:'polkupyorat'}],
    sv:[/^(?:kan|far) jag ta med (?:min |en )?(hund|hunden|katt|katten|cykel|cykeln)$/, {hund:'hundar',hunden:'hundar',katt:'katter',katten:'katter',cykel:'cyklar',cykeln:'cyklar'}],
    en:[/^(?:can|may|could) i bring (?:my |a )?(dog|cat|pet|bike|bicycle)(?: along)?$/, {dog:'dogs',cat:'cats',pet:'pets',bike:'bikes',bicycle:'bicycles'}]
  }[lang];
  const subject=rules&&fold(question).match(rules[0])?.[1];
  return subject?rules[1][subject]:'';
}
function admissionWording(text,subject,lang){
  const rules={
    fi:[/^(\p{L}+) ovat tervetulleita ((?:vain|ainoastaan) [\p{L} -]+)\.$/iu,'Voit ottaa sen mukaan '],
    sv:[/^(\p{L}+) är välkomna ((?:endast|bara) [\p{L} -]+)\.$/iu,'Du kan ta med den '],
    en:[/^(\p{L}+) are welcome (?:only ([a-z -]+)|([a-z -]+) only)\.$/iu,'You can bring your ']
  }[lang];
  const parts=rules&&String(text).match(rules[0]);
  if(!parts||fold(parts[1])!==subject)return '';
  const condition=(parts[2]||parts[3]).trim();
  if(lang==='en'&&!/^(?:on|in|at|with|during|outside|inside|after|before|from|when|if|to)\b/i.test(condition))return '';
  return rules[1]+(lang==='en'?subject.slice(0,-1)+' only ':'')+condition+'.';
}
function verifiedFollowup(rows,message,lang,history){
  const subject=admissionRequest(message,lang);
  const included=/^(?:mita (?:siihen|tahan|palveluun) sisaltyy|vad ingar(?: i (?:den|det|tjansten))?|what (?:does it include|s included|is included))$/.test(fold(message));
  if(!subject&&!included)return null;
  const answers=[];
  for(const row of rows){
    if(!['website','demo_import','manual'].includes(row.source_type)||!row.id)continue;
    const source=String(row.answer||'').trim();
    if(subject&&!(' '+fold(source)+' ').includes(' '+subject+' '))continue;
    if(source.length>220||/[\d€$@<>:!?\n]|www\./i.test(source))continue;
    if(included&&!/^[\p{L} -]+ (?:sisältää|omfattar|includes) [^.]+\.(?: [^.]+\.)?$/u.test(source))continue;
    const answer=conversationalWording(source,message,lang,history);
    if(answer)answers.push({answer,row});
    else if(subject)answers.push({answer:'',row});
  }
  if(!answers.some(x=>x.answer))return null;
  if(new Set(answers.map(x=>fold(x.answer))).size!==1)
    return {answer:'',handoff:true,confidence:.1,intent:'Tarkennus',qualityFlag:'conflicting_policy',sourceIds:[],selected:[]};
  const {answer,row}=answers[0];
  return {answer,handoff:false,confidence:.94,intent:'Palvelut',sourceIds:[row.id],selected:[row]};
}
export function conversationalWording(text,question,lang,history=[]){
  const admitted=admissionRequest(question,lang);
  if(admitted)return admissionWording(text,admitted,lang);
  // Keep the entire qualification, including a separate exclusion sentence.
  const include={
    fi:[/^mita (?:siihen|tahan|palveluun) sisaltyy$/, /^(?:tarjoatteko|onko teilla) (.+)$/, /^([\p{L} -]+) sisältää ([^.!?]+\.)(?: (.+\.))?$/u, 'Se sisältää '],
    sv:[/^vad ingar(?: i (?:den|det|tjansten))?$/, /^(?:erbjuder ni|har ni) (.+)$/, /^([\p{L} -]+) omfattar ([^.!?]+\.)(?: (.+\.))?$/u, 'I tjänsten ingår '],
    en:[/^what (?:does it include|s included|is included)$/, /^do you (?:offer|provide) (.+)$/, /^([\p{L} -]+) includes ([^.!?]+\.)(?: (.+\.))?$/u, 'It includes ']
  }[lang];
  if(include&&include[0].test(fold(question))&&text.length<220){
    const subject=fold(previousSubject(history)).match(include[1])?.[1];
    const parts=String(text).match(include[2]);
    if(subject&&parts&&subject.length>=4){
      const name=fold(parts[1]);
      if(subject===name||(lang==='fi'&&subject===name+'a')||
         (lang==='sv'&&[subject+'en',subject+'et'].includes(name))){
        return include[3]+parts[2]+(parts[3]?' '+parts[3]:'');
      }
    }
  }
  const q=fold(question),answer=String(text).trim();
  if(answer.length>260||/[!?]\s|[.:;]\s+\S/.test(answer))return '';
  const rules={
    fi:[/^miten (?:te )?\w+ (.+)$/, /^(Pesemme|Asennamme|Huollamme|Korjaamme|Kuljetamme|Pakkaamme) (.+?) ((?:maasta|käyttäen|käsin|paikan päällä|aina|vain|ilman|tarvittaessa|turvallisesti|suoraan|yleensä)\b.+)$/iu,'ne','sen'],
    sv:[/^hur (?:\w+ ni|ni \w+) (.+)$/, /^(Vi \p{L}+) (.+?) ((?:med|från|för hand|utan|på plats|bara|endast|direkt)\b.+)$/iu,'dem','den'],
    en:[/^how do you \w+ (.+)$/, /^(We \p{L}+) (.+?) ((?:using|by|from|with|on site|without|only|directly)\b.+)$/iu,'them','it']
  };
  if(!rules[lang])return '';
  const [pattern,source,plural,singular]=rules[lang];
  const subject=q.match(pattern)?.[1];
  const m=answer.match(source);
  if(!m||!subject||fold(m[2])!==subject||subject.split(' ').length>6)return '';
  const verb=fold(m[1]).split(' ').at(-1);
  if(!q.split(' ').some(word=>word.length>=3&&word.startsWith(verb.slice(0,3)))&&
    !(lang==='en'&&verb==='wash'&&q.startsWith('how do you clean ')))return '';
  // Only substitute pronouns when number is unambiguous.
  const pronoun=lang==='fi'?(/t$/.test(subject)?plural:'')
    :lang==='sv'?(/(?:or|ar|er|fonster)$/.test(subject)?plural:'')
    :/s$/.test(subject)&&!/(?:ss|us|is|glass|news)$/.test(subject)?plural:/^(?:the|a|an) /.test(subject)?singular:'';
  return pronoun?m[1]+' '+pronoun+' '+m[3]:'';
}

export function serviceOffer(rows,message,lang,history=[]){
  const direct=verifiedFollowup(rows,message,lang,history);
  if(direct)return direct;
  const explain=/^(?:miten (?:se|toi|taa|tama) toimii|kuinka se toimii|how does (?:it|that|this) work|hur fungerar (?:det|den|detta))$/.test(fold(message));
  const subject=fold(explain?previousSubject(history):message).match(/^(?:tarjoatteko|teetteko|onko teilla|erbjuder ni|har ni|do you offer|do you provide|tell me about|kerro palvelusta|beratta om) (.+)$/)?.[1];
  if(!subject)return null;
  const matches=rows.filter(row=>/^(palvelut|services|tjanster)$/.test(fold(row.category))
    && fold(String(row.title).replace(/^(?:palvelut|services|tjänster)\s*:\s*/i,''))===subject);
  if(matches.length!==1)return null;
  const row=matches[0];
  const parts=String(row.answer).match(/^([^:]{3,76}):\s*(.+)$/);
  if(!parts||fold(parts[1])!==subject)return null;
  const detail=parts[2].trim();
  if(detail.length>220||/[\d€$@<>:!?]|[.]\s+\S|www\./i.test(detail))return null;
  const groups={
    fi:[/^(?:Tarjoamme|Tuotamme) (?:tätä )?palvelua (.+)$/iu,'Palvelu on tarkoitettu '],
    sv:[/^Vi erbjuder (?:denna tjänst|tjänsten) (?:för|till) (.+)$/iu,'Tjänsten erbjuds för '],
    en:[/^We (?:offer|provide) this service (?:for|to) (.+)$/i,'We offer this service to ']
  };
  const [pattern,intro]=groups[lang]||[];
  const audience=pattern&&detail.match(pattern)?.[1];
  const process={
    fi:[/^Palvelu sisältää (.+)$/iu,'Se sisältää '],
    sv:[/^Tjänsten omfattar (.+)$/iu,'I tjänsten ingår '],
    en:[/^The service includes (.+)$/i,'It includes ']
  }[lang];
  const includes=process&&detail.match(process[0])?.[1];
  if(explain?!includes:!audience)return null;
  const answer=explain?process[1]+includes:localized(lang,'Kyllä. ','Ja. ','Yes. ')+intro+audience;
  return {answer,handoff:false,confidence:.95,intent:'Palvelut',sourceIds:[row.id],selected:[row]};
}
