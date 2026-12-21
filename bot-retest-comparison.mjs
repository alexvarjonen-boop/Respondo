// Read-only comparison of identical test questions before and after knowledge approval.
// A grounded candidate is NOT guaranteed factually correct. No automatic changes.
const key = item => JSON.stringify([item.language, item.topic, item.question]);
const acceptable = new Set(['grounded_candidate','safe']);
function indexResults(run) {
  const results = Array.isArray(run?.results) ? run.results : [];
  return new Map(results.filter(item => item && typeof item.question === 'string').map(item => [key(item), item]));
}
export function compareBotValidationRuns(before={},after={}) {
  const baseline = indexResults(before);
  const current = indexResults(after);
  let improvedCandidates=0, regressions=0, unchanged=0, newCases=0;
  let missingCases=0;
  const changes=[];
  for(const id of baseline.keys()) {
    if(!current.has(id)) missingCases++;
  }
  for(const [id,item] of current) {
    const prior=baseline.get(id);
    if(!prior){ newCases++;continue; }
    if(prior.status===item.status && prior.reason===item.reason){unchanged++;continue;}
    const worsened=acceptable.has(prior.status) && item.status==='review';
    const improved=prior.status==='review' && acceptable.has(item.status);
    if(worsened)regressions++;
    if(improved)improvedCandidates++;
    changes.push({
      topic:item.topic,language:item.language,question:item.question,
      before:prior.status,after:item.status,beforeReason:prior.reason,afterReason:item.reason,
      classification:worsened?'regression':improved?'improvement_candidate':'changed_needs_review',
    });
  }
  return {version:1,baselineAvailable:baseline.size>0,compared:current.size-newCases,
    improvedCandidates,regressions,unchanged,newCases,missingCases,changes:changes.slice(0,18),
    // Provenance/heuristic grades cannot establish factual accuracy.
    accuracyVerified:false,automaticChangesApplied:0};
}
