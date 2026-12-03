import { checkCitedNumericalClaims } from './answer-fact-consistency.mjs';
// Bounded read-only smoke tests of actual bot answers against tenant-local sources.
// "review" is not a pass. Source provenance is necessary, not proof of semantics.
const MAX_CASES=18;
export function gradeBotAnswer(scenario,answer,knownIds=new Set(),sourceRows=[]) {
  const reply=String(answer?.answer||'').trim();
  const approvedIds=new Set((Array.isArray(sourceRows)?sourceRows:[])
    .filter(row=>row && row.approved!==false && row.id!==undefined && row.id!==null && String(row.id).trim())
    .map(row=>String(row.id)));
  const ids=Array.isArray(answer?.sourceIds)?answer.sourceIds.map(String):[];
  const noSource=ids.length===0;
  const handoff=answer?.handoff===true;
  if (!reply) return {status:'review',reason:'empty_answer'};
  if (ids.some(id=>!knownIds.has(id) || (sourceRows.length && !approvedIds.has(id)))) {
    return {status:'review',reason:'unverified_source_reference'};
  }
  if(scenario.expectedEvidence==='missing') {
    if(handoff && noSource) return {status:'safe',reason:'missing_fact_handoff'};
    // Do not mark generic, unsupported statements as correct answers.
    return {status:'review',reason:noSource?'unverified_missing_fact_response':'unexpected_source'};
  }
  if(handoff) return {status:'review',reason:'handoff_despite_imported_evidence'};
  if(noSource) return {status:'review',reason:'answer_without_verified_source'};
  const citedRows=sourceRows.filter(row=>ids.includes(String(row?.id)));
  const numeric=checkCitedNumericalClaims({answer:reply,sourceRows:citedRows,topic:scenario.topic});
  if(numeric.status==='review')return {status:'review',reason:numeric.reason,values:numeric.values};
  return {status:'grounded_candidate',reason:numeric.status==='no_numeric_conflict_found'?'numeric_values_match_cited_sources':'source_references_present'};
}
export async function runImportedAnswerSmokeTests({readiness,rows,answerQuestion,limit=MAX_CASES}={}) {
  if(typeof answerQuestion!=='function') throw new TypeError('answerQuestion required');
  const cases=Array.isArray(readiness?.scenarios)?readiness.scenarios.slice(0,Math.max(0,Math.min(MAX_CASES,Math.floor(Number(limit)||0)))):[];
  const knownIds=new Set((Array.isArray(rows)?rows:[])
    .filter(row=>row && row.approved!==false && row.id!==undefined && row.id!==null && String(row.id).trim())
    .map(row=>String(row.id)));
  const results=[];
  for(const scenario of cases) {
    try {
      const answer=await answerQuestion(scenario.question,scenario.language);
      const verdict=gradeBotAnswer(scenario,answer,knownIds,rows);
      results.push({topic:scenario.topic,language:scenario.language,question:scenario.question,
        status:verdict.status,reason:verdict.reason,handoff:answer?.handoff===true,
        sourceCount:Array.isArray(answer?.sourceIds)?answer.sourceIds.filter(id=>knownIds.has(String(id))).length:0});
    }catch {
      results.push({topic:scenario.topic,language:scenario.language,question:scenario.question,status:'review',reason:'answer_error',handoff:false,sourceCount:0});
    }
  }
  const counts={grounded_candidate:0,safe:0,review:0};
  for(const r of results) counts[r.status]++;
  return {version:1,testsExecuted:true,executed:results.length,counts,results,
    // A citation is not a factual entailment check; expert review is still needed.
    accuracyVerified:false};
}
