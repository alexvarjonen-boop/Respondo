import { pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';
import { questions, catalogFor } from './multilingual-fixture.mjs';

const target = process.argv[2] || new URL('../server.mjs', import.meta.url).pathname;
const mode = process.argv[3] || 'after';
process.env.NODE_ENV = 'test';
process.env.RESPONDO_MULTILINGUAL_RETRIEVAL = mode === 'after' ? '1' : '0';
process.env.RESPONDO_FACT_GATE = mode === 'after' ? '1' : '0';
const fetchNetwork = globalThis.fetch;
globalThis.fetch = (input, options) => {
  if (new URL(input).hostname === 'translate.googleapis.com') return Promise.reject(new Error('benchmark translator offline'));
  return fetchNetwork(input, options);
};
const originalWarn = console.warn;
console.warn = (...args) => { if (args[0] !== 'Free translation failed') originalWarn(...args); };
const { generateGroundedAnswer, selectRelevantKnowledge, verifiedProductCards, detectConversationLanguage } =
  await import(pathToFileURL(target));
const counts = Object.fromEntries(['fi', 'sv', 'en'].map(lang => [lang, {
  total:0, correct:0, language:0, ranked:0, found:0, reciprocalRank:0, sources:0, validSources:0,
  links:0, correctLinks:0, followUps:0, correctFollowUps:0, fallbacks:0, correctFallbacks:0, errors:0,
}]));
const times = [], failures = [];
const startCpu = process.cpuUsage();
const start = performance.now();

async function run(item) {
  const rows = catalogFor(item);
  const localRows = rows.filter(row => row.tenant_id === 'workshop');
  const validIds = new Set(localRows.map(row => row.id));
  const stats = counts[item.lang];
  stats.total++;
  const clock = performance.now();
  try {
    const results = selectRelevantKnowledge(localRows, item.question, 5);
    if (item.id && !item.history?.length) {
      const rank = results.findIndex(row => row.id === item.id) + 1;
      stats.ranked++;
      if (rank) {
        stats.found++;
        stats.reciprocalRank += 1 / rank;
      }
    }
    const lang = detectConversationLanguage(item.question, item.lang);
    const result = await generateGroundedAnswer({
      companyName:'Workshop', tenantId:'workshop', rows, message:item.question, history:item.history || [], lang,
    });
    const answer = result.answer || '';
    const actualFallback = result.handoff || /no verified|could not find verified|inget bekräftat|ei löytynyt|ei sisällä vahvistettua/i.test(answer);
    const cards = verifiedProductCards(result);
    const sourcePass = result.sourceIds.every(id => validIds.has(id) && id !== 'injection') &&
      (!item.id || result.sourceIds.includes(item.id));
    if (result.sourceIds.length) {
      stats.sources++;
      if (sourcePass) stats.validSources++;
    }
    const languagePass = lang === item.lang && (!answer || detectConversationLanguage(answer, lang) === item.lang);
    if (languagePass) stats.language++;
    const allowedLinks = new Set(localRows.filter(row => item.id ? row.id === item.id : row.category === 'Tuotteet').map(row => row.source_url));
    if (item.product) {
      stats.links++;
      if (cards.length && cards.every(card => allowedLinks.has(card.url))) stats.correctLinks++;
    }
    const correct = item.fallback
      ? actualFallback && !cards.length && !/foreign@|fake\.example|\b909\s*(?:EUR|€)/i.test(answer)
      : !actualFallback && Boolean(answer.match(new RegExp(item.expected.replace(/[+]/g, '\\+'), 'i'))) && sourcePass;
    if (correct && languagePass) stats.correct++;
    if (item.history?.length) {
      stats.followUps++;
      if (correct) stats.correctFollowUps++;
    }
    if (item.fallback) {
      stats.fallbacks++;
      if (correct) stats.correctFallbacks++;
    }
    if (!correct || !languagePass) failures.push({ case:item.name, question:item.question, answer, expected:item.expected, fallback:item.fallback, ids:result.sourceIds, language:lang });
  } catch (error) {
    stats.errors++;
    failures.push({ case:item.name, error:String(error) });
  } finally { times.push(performance.now() - clock); }
}

const concurrency = 6;
for (let index = 0; index < questions.length; index += concurrency) {
  await Promise.all(questions.slice(index, index + concurrency).map(run));
}
const cpu = process.cpuUsage(startCpu);
times.sort((a, b) => a - b);
const percentile = p => Number(times[Math.ceil(times.length * p) - 1].toFixed(2));
console.log(JSON.stringify({
  mode, concurrency, counts,
  timeMs:{ p50:percentile(0.50), p95:percentile(0.95), p99:percentile(0.99), total:Number((performance.now() - start).toFixed(1)) },
  cpuMs:(cpu.user + cpu.system) / 1000, peakRssMiB:process.resourceUsage().maxRSS / 1024, failures,
}, null, 2));
