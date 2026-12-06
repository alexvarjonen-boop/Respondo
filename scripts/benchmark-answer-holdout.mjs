import { readFile } from 'node:fs/promises';
import { performance } from 'node:perf_hooks';
import { pathToFileURL } from 'node:url';

const normalize = value => String(value ?? '').normalize('NFC').toLowerCase().replace(/\s+/gu, ' ').trim();

function validateCases(cases) {
  if (!Array.isArray(cases) || !cases.length || cases.length > 10_000) {
    throw new Error('Provide an array containing 1 to 10,000 synthetic cases.');
  }
  const ids = new Set();
  for (const [index, item] of cases.entries()) {
    if (!item || !/^[a-zA-Z0-9._-]{1,80}$/.test(item.id ?? '') || ids.has(item.id)
      || !['fi','sv','en'].includes(item.lang)
      || !['fact','complex'].includes(item.kind)
      || typeof item.message !== 'string' || !item.message.trim() || item.message.length > 1200
      || !Array.isArray(item.rows) || item.rows.length > 1000
      || !Array.isArray(item.history ?? []) || (item.history?.length ?? 0) > 12
      || typeof item.expect?.handoff !== 'boolean'
      || !Array.isArray(item.expect.sourceIds)
      || !Array.isArray(item.expect.contains ?? [])
      || !Array.isArray(item.expect.excludes ?? [])) {
      throw new Error('Invalid synthetic case at index ' + index);
    }
    const rowIds = new Set(item.rows.map(row => row?.id));
    const citations = item.expect.sourceIds;
    const phrases = [...(item.expect.contains ?? []), ...(item.expect.excludes ?? [])];
    if (rowIds.size !== item.rows.length || [...rowIds].some(id => typeof id !== 'string' || !id)
      || citations.some(id => !rowIds.has(id))
      || phrases.some(phrase => typeof phrase !== 'string' || !normalize(phrase))
      || (!item.expect.handoff && (!citations.length || !item.expect.contains?.length))) {
      throw new Error('Invalid evidence or assertions at index ' + index);
    }
    ids.add(item.id);
  }
  return cases;
}

function percentile95(values) {
  const sorted = [...values].sort((a,b) => a-b);
  return sorted.length ? Math.round(sorted[Math.ceil(sorted.length * .95)-1] * 100) / 100 : null;
}

export async function evaluateHoldout(cases, answerQuestion, {concurrency=1}={}) {
  if(!Number.isInteger(concurrency)||concurrency<1||concurrency>8)throw new TypeError('Concurrency must be 1–8');
  const validated=validateCases(cases);
  const results = new Array(validated.length);
  let next=0;
  async function worker(){
   while(next<validated.length){
    const index=next++,item=validated[index];
    const start = performance.now();
    const failures = [];
    try {
      const reply = await answerQuestion({
        companyName:'Synthetic fixture', rows:structuredClone(item.rows),
        lang:item.lang, message:item.message, history:structuredClone(item.history ?? []),
      });
      const answer = normalize(reply?.answer);
      const sources = new Set(reply?.sourceIds ?? []);
      const knownSources = new Set(item.rows.map(row => row.id));
      if (Boolean(reply?.handoff) !== item.expect.handoff) failures.push('handoff');
      if ([...sources].some(id => !knownSources.has(id)) || item.expect.sourceIds.some(id => !sources.has(id))) {
        failures.push('sources');
      }
      if ((item.expect.contains ?? []).some(phrase => !answer.includes(normalize(phrase)))) failures.push('missing_fact');
      if ((item.expect.excludes ?? []).some(phrase => answer.includes(normalize(phrase)))) failures.push('excluded_fact');
    } catch {
      failures.push('answer_error');
    }
    results[index]={id:item.id,lang:item.lang,kind:item.kind,latencyMs:performance.now()-start,failures};
   }
  }
  const batchStart=performance.now();
  await Promise.all(Array.from({length:Math.min(concurrency,validated.length)},()=>worker()));
  const durationMs=Math.round((performance.now()-batchStart)*100)/100;
  const summarize = items => ({
    tested:items.length, passed:items.filter(item => !item.failures.length).length,
    p95Ms:percentile95(items.map(item => item.latencyMs)),
  });
  const by = (field, values) => Object.fromEntries(values.map(value => [value,summarize(results.filter(item => item[field] === value))]));
  return {
    ...summarize(results), concurrency, durationMs, byLanguage:by('lang',['fi','sv','en']), byKind:by('kind',['fact','complex']),
    failures:results.filter(item => item.failures.length).map(({id,failures}) => ({id,failures})),
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    if (!process.argv[2] || process.env.NODE_ENV !== 'test' || process.env.DATABASE_URL) {
      throw new Error('Run with NODE_ENV=test, no DATABASE_URL, and a synthetic JSON fixture path.');
    }
    const cases = validateCases(JSON.parse(await readFile(process.argv[2], 'utf8')));
    const { generateGroundedAnswer } = await import('../server.mjs');
    const concurrency=process.argv[3]===undefined?1:Number(process.argv[3]);
    const report = await evaluateHoldout(cases,input=>generateGroundedAnswer({...input,disableAIFallback:true}),{concurrency});
    process.stdout.write(JSON.stringify(report,null,2)+'\n');
    if (report.passed !== report.tested) process.exitCode = 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
