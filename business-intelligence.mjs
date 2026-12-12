// Deterministic, dependency-free intelligence primitives. No external API or persistence.
// Input must be scoped to the authenticated tenant by the caller.
const rules = {
  purchase: /\b(?:buy|purchase|order|subscribe|köpa|beställa|prenumerera|osta\w*|tilaa\w*|tilat\w*|tilais\w*|hanki\w*|hankki\w*)\b/iu,
  pricing: /\b(?:price|pricing|cost|quote|how much|estimate|pris|kostnad|offert|vad kostar|hur mycket|hint\w*|maksa\w*|tarjou\w*)\b/iu,
  comparison: /\b(?:compare|difference|versus|jämför\w*|skillnad\w*|verta\w*|ero\w*)\b/iu,
  support: /\b(?:help|problem|error|broken|order status|track my order|where is my order|hjälp|fel|spåra min beställning|var är min beställning|ongelm\w*|virhe\w*|apua|rikki|tilausnumero|missä tilaukseni|tilaukseni tila)\b/iu,
  cancellation: /\b(?:cancel|refund|return|återbetal\w*|avbeställ\w*|retur\w*|peru\w*|palaut\w*|irtisano\w*)\b/iu,
};
const dissatisfaction = /\b(?:unhappy|frustrated|disappointed|terrible|missnöjd|besviken|dålig|tyytymätön|pettynyt|surkea)\b/iu;
const negation = /\b(?:not|never|don't|don’t|do not|inte|aldrig|ei|en|emme|älä)\b/iu;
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
