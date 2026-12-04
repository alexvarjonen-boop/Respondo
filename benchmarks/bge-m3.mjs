import { performance } from 'node:perf_hooks';
import { reciprocalRankFusion } from '../multilingual-retrieval.mjs';
import { questions, rows } from './multilingual-fixture.mjs';

process.env.NODE_ENV = 'test';
const { selectRelevantKnowledge } = await import('../server.mjs');
const port = Number(process.env.RESPONDO_OLLAMA_RUNNER_PORT || 11435);
const endpoint = 'http://127.0.0.1:' + port + '/embedding';
const documents = rows.filter(row => row.tenant_id === 'workshop');
const queries = questions.filter(item => item.id && !item.history?.length);
const metrics = Object.fromEntries(['legacy', 'hybrid', 'bge', 'hybridBge'].map(key => [key, { found:0, reciprocalRank:0 }]));
async function vector(content) {
  const response = await fetch(endpoint, {
    method:'POST', headers:{ 'Content-Type':'application/json' },
    body:JSON.stringify({ content }), signal:AbortSignal.timeout(10000), redirect:'error',
  });
  const result = await response.json();
  if (!response.ok || !Array.isArray(result.embedding) || !result.embedding.length) throw new Error('Invalid runner embedding');
  const norm = Math.hypot(...result.embedding);
  return result.embedding.map(value => value / norm);
}
const indexStarted = performance.now();
const documentVectors = new Map();
for (const row of documents) documentVectors.set(row.id, await vector(row.title + '\n' + row.answer));
const indexingMs = performance.now() - indexStarted;
const elapsed = [];
for (const item of queries) {
  const start = performance.now();
  const embedding = await vector(item.question);
  elapsed.push(performance.now() - start);
  const score = row => documentVectors.get(row.id).reduce((sum, value, i) => sum + value * embedding[i], 0);
  const rankByBge = (rows, minimum = -1) => rows.map(row => ({ row, score:score(row) }))
    .filter(item => item.score >= minimum).sort((a, b) => b.score - a.score).map(item => item.row);
  const legacy = selectRelevantKnowledge(documents, item.question, 5, { hybrid:false });
  const hybrid = selectRelevantKnowledge(documents, item.question, 12, { hybrid:true });
  const bge = rankByBge(documents);
  const hybridBge = reciprocalRankFusion([{ entries:hybrid }, { entries:rankByBge(hybrid, 0.35) }]);
  for (const [name, ranked] of Object.entries({ legacy, hybrid, bge, hybridBge })) {
    const rank = ranked.slice(0, 5).findIndex(row => row.id === item.id) + 1;
    if (rank) {
      metrics[name].found++;
      metrics[name].reciprocalRank += 1 / rank;
    }
  }
}
elapsed.sort((a, b) => a - b);
const percentile = p => Number(elapsed[Math.ceil(p * elapsed.length) - 1].toFixed(2));
console.log(JSON.stringify({ cases:queries.length, indexingMs, metrics, embeddingMs:{ p50:percentile(0.5), p95:percentile(0.95), p99:percentile(0.99) } }, null, 2));
