// Deterministic, dependency-free intelligence primitives. No external API or persistence.
// Input must be scoped to the authenticated tenant by the caller.
const rules = {
  purchase: /(?<![\p{L}\p{M}\p{N}_])(?:buy|purchase|order|subscribe|köpa|beställa|prenumerera|osta[\p{L}\p{M}]*|tilat(?:a|aan|kaa|tava)|tilaa(?:n|t|mme|tte|vat|maan|massa|masta)?|tilais(?:in|it|imme|itte|ivat)|tilaaminen|hanki[\p{L}\p{M}]*)(?![\p{L}\p{M}\p{N}_])/iu,
  pricing: /(?<![\p{L}\p{M}\p{N}_])(?:price[sd]?|pricing|costs?|quotes?|pris(?:et|er|erna)?|kostnad(?:en|er|erna)?|kosta(?:r|de)?|offert(?:en|er)?|hint[\p{L}\p{M}]*|maksa[\p{L}\p{M}]*|tarjou[\p{L}\p{M}]*|how\s+much\s+(?:is|are)\s+(?:the|a|an|this|that|these|those|it|your)\b)(?![\p{L}\p{M}\p{N}_])/iu,
  comparison: /\b(?:compare|difference|versus|jämför\w*|skillnad\w*|verta\w*|ero\w*)\b/iu,
  support: /\b(?:help|problem|error|broken|hjälp|fel|ongelm\w*|virhe\w*|apua|rikki)\b/iu,
  cancellation: /\b(?:cancel|refund|return|återbetal\w*|avbeställ\w*|retur\w*|peru\w*|palaut\w*|irtisano\w*)\b/iu,
};
const dissatisfaction = /\b(?:unhappy|frustrated|disappointed|terrible|missnöjd|besviken|dålig|tyytymätön|pettynyt|surkea)\b/iu;
const negation = /\b(?:not|never|don't|do not|inte|aldrig|ei|en|emme|älä)\b/iu;
const textOf = value => typeof value === 'string' ? value.normalize('NFKC').slice(0,2000) : '';
const count = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;
const rate = (n,d) => d > 0 ? Math.round(1000*n/d)/10 : null;
export function classifyCustomerSignal(question) {
  const text = textOf(question);
  const tags = Object.keys(rules).filter(key => rules[key].test(text));
  const recovery = dissatisfaction.test(text) || tags.includes('cancellation');
  // Lexical signals are not proof of intent or emotion. Avoid selling in ambiguous cases.
  const sales = tags.some(x=>['purchase','pricing','comparison'].includes(x)) &&
    !recovery && !tags.includes('support') && !negation.test(text);
  return {tags, salesSignal:sales, recoverySignal:recovery,
    nextAction: recovery ? 'offer_support' : sales ? 'offer_optional_next_step' : 'answer_question',
    method:'lexical_signal', verifiedIntent:false};
}
export function summarizeBusinessSignals({conversations=[], stats={}, knowledgeStats={}}={}) {
  const rows = Array.isArray(conversations) ? conversations.slice(0,200) : [];
  const topicCounts = Object.fromEntries(Object.keys(rules).map(k=>[k,0]));
  let sales=0, recovery=0, unresolved=0, salesHandoffs=0;
  for (const row of rows) {
    const signal=classifyCustomerSignal(row?.question);
    for(const tag of signal.tags) topicCounts[tag]++;
    if(signal.salesSignal) sales++;
    if(signal.recoverySignal) recovery++;
    if(row?.handoff===true) {
      unresolved++;
      if(signal.salesSignal) salesHandoffs++;
    }
  }
  const total=count(stats.total), answered=Math.min(total,count(stats.answered));
  const knowledgeTotal=count(knowledgeStats.total), approved=Math.min(knowledgeTotal,count(knowledgeStats.approved));
  const fresh=Math.min(knowledgeTotal,count(knowledgeStats.fresh));
  const recommendations=[];
  if(salesHandoffs) recommendations.push('review_sales_handoffs');
  if(recovery) recommendations.push('review_support_recovery_signals');
  if(unresolved) recommendations.push('review_handoffs');
  if(approved<knowledgeTotal) recommendations.push('review_unapproved_knowledge');
  if(fresh<knowledgeTotal) recommendations.push('verify_stale_knowledge');
  return {
    version:1, sampleSize:rows.length, topicCounts, salesSignals:sales, recoverySignals:recovery,
    handoffsInSample:unresolved, salesHandoffsInSample:salesHandoffs,
    nonHandoffRatePercent:rate(answered,total), approvedKnowledgePercent:rate(approved,knowledgeTotal),
    recentlyVerifiedKnowledgePercent:rate(fresh,knowledgeTotal), recommendations,
    limitations:['signals_not_confirmed_intent','sample_not_full_history','handoff_rate_not_accuracy','no_inferred_revenue']
  };
}
// Use the same database clock and bounds as the dashboard's rolling-week counts.
export function selectWeeklySignalSample(conversations, { since, asOf } = {}) {
  const millis = value => value instanceof Date ? value.getTime()
    : typeof value === 'string' && value.trim() ? Date.parse(value) : NaN;
  const start = millis(since), end = millis(asOf);
  if (!Array.isArray(conversations) || !Number.isFinite(start) || !Number.isFinite(end) || start > end) return [];
  return conversations.filter(row => {
    const created = millis(row?.created_at);
    return created >= start && created <= end;
  });
}
// Estimate only from explicit assumptions; does not report actual savings or ROI.
export function estimateTimeSavings({automatedAnswers,minutesPerAnswer,hourlyCostEuros}={}) {
  if(!Number.isSafeInteger(automatedAnswers)||automatedAnswers<0||
    !Number.isFinite(minutesPerAnswer)||minutesPerAnswer<0||minutesPerAnswer>120||
    !Number.isFinite(hourlyCostEuros)||hourlyCostEuros<0||hourlyCostEuros>1000) return null;
  const hours=automatedAnswers*minutesPerAnswer/60;
  if(!Number.isFinite(hours*hourlyCostEuros)) return null;
  return {hours:Math.round(hours*100)/100, euros:Math.round(hours*hourlyCostEuros*100)/100, estimated:true};
}
// Scores observed website facts only. Unknown signals do not become invented facts.
export function scoreBusinessFit(facts={}) {
  const weights={verifiedWebsite:20,productOrServiceCatalog:20,publicPricing:15,contactOrQuoteForm:15,
    onlineStore:15,multipleLanguages:10,verifiedSupportGap:5};
  const verified=Object.keys(weights).filter(key=>facts[key]===true);
  const unknown=Object.keys(weights).filter(key=>typeof facts[key]!=='boolean');
  return {score:verified.reduce((sum,key)=>sum+weights[key],0),verified,unknown,
    knownSignals:Object.keys(weights).length-unknown.length,method:'verified_business_signals'};
}


// Compare complete tenant-scoped rolling week aggregates, not sampled chat rows.
export function weeklyBusinessReport(row={}){
  const current=count(row.last7),previous=count(row.previous7);
  const automated=Math.min(current,count(row.answered7));
  const handoffs=Math.min(current,count(row.handoffs7));
  return {periodDays:7,conversations:current,previousConversations:previous,
    automated,handoffs,nonHandoffRatePercent:rate(automated,current),
    conversationChangePercent:previous?Math.round((current-previous)*1000/previous)/10:null,
    actualRevenueVerified:false};
}

// A prospect briefing is a set of hypotheses for a salesperson to verify,
// not claims about the target's actual demand, support gaps, or performance.
export function buildProspectBrief(inspection={}){
  if(inspection.reachable!==true||inspection.redirected===true) return null;
  let url;
  try {url=new URL(inspection.source);if(!['http:','https:'].includes(url.protocol)||url.username||url.password)return null;}catch{return null;}
  const signals=new Set(Array.isArray(inspection.signals)?inspection.signals:[]);
  const evidence=[];
  const add=(code,observed,question,demoQuestion,example)=>evidence.push({code,observed,question,demoQuestion,example});
  if(signals.has('Mahdollinen verkkokauppa'))add('commerce','Sivulla on verkkokauppaan viittaavaa tekniikkaa.',
    'Kuinka paljon teille tulee kysymyksiä tuotteista, toimituksista tai palautuksista?',
    'Miten tuotteen palauttaminen onnistuu?','Tarkistaisin palautusehdot hyväksytystä tietopohjasta ennen vastaamista.');
  if(signals.has('Ajanvaraukseen liittyvää sisältöä'))add('booking','Sivulla on ajanvaraukseen liittyvää sisältöä.',
    'Tuleeko teille paljon ajanvaraukseen liittyviä kysymyksiä?',
    'Onko ensi viikolla vapaita aikoja?','Tarkistaisin vapaat ajat yhdistetystä kalenterista, jos ajanvaraus on otettu käyttöön.');
  if(signals.has('Tarjouspyyntöihin liittyvää sisältöä'))add('quote','Sivulla on tarjouspyyntöihin liittyvää sisältöä.',
    'Mitä tietoja yleensä tarvitsette asiakkaalta ennen tarjousta?',
    'Voinko saada tarjouksen?','Keräisin yrityksen määrittelemät tarvittavat tiedot ja välittäisin tarjouspyynnön.');
  if(signals.has('Tunnetun chat-palvelun tekninen viite'))add('existing_chat','Sivulla on tunnettuun chat-palveluun viittaavaa tekniikkaa.',
    'Onko nykyinen chat käytössä ja miten se palvelee ruuhka-aikoina?',
    'Voinko keskustella asiakaspalvelijan kanssa?','Tarvittaessa ohjaisin asian ihmiselle yrityksen asetusten mukaisesti.');
  if(!evidence.length)add('general','Verkkosivu vastasi tarkistukseen.',
    'Mitä kysymyksiä asiakkaanne toistuvasti esittävät?',
    'Mitä palveluita tarjoatte?','Vastaisin yrityksen hyväksymien palvelutietojen perusteella.');
  const fit=scoreBusinessFit({verifiedWebsite:true,
    ...(signals.has('Mahdollinen verkkokauppa')?{onlineStore:true}:{}),
    ...(signals.has('Tarjouspyyntöihin liittyvää sisältöä')?{contactOrQuoteForm:true}:{})});
  // Content signals do not verify checkout or a working form; keep these
  // hypotheses separate from verified numerical fit inputs.
  return {source:url.href,fit:scoreBusinessFit({verifiedWebsite:true}),observations:evidence,
    candidateSignals:fit.verified.filter(x=>x!=='verifiedWebsite'),
    illustrativeOnly:true,fullDemo:false};
}
