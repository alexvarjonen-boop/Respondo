import { createHash } from 'node:crypto';

const stopwords = new Set('mita mikä mika on ovat teilla paljonko kuinka voiko what which does the how much is are can you your hur vad vilken vilket finns har och att den det ni era ett'.split(' '));
const concepts = [
  ['cost', /^(?:hint|hinn|maksaa|maksu$|pricing|prices?$|costs?$|pris|kostar|kosta$)/],
  ['shipping', /^(?:toimit|lahet|postitu|shipping|delivery|shipment|leverans|frakt)/],
  ['tracking', /^(?:seuran|seurat|track|sparning|spara)/],
  ['returns', /^(?:palaut|refund|return|retur|aterbetal)/],
  ['warranty', /^(?:taku|warran|guarant|garanti)/],
  ['availability', /^(?:saatav|varast|availab|stock|lager)/],
  ['hours', /^(?:auki|opening|hours$|oppet|oppna)/],
  ['address', /^(?:osoit|address|adress|sijain|location)/],
  ['phone', /^(?:puhel|phone|telephon|telefon|soitta|ringa)/],
  ['mail', /^(?:sahko?ps?t|email|epost|mejl)/],
  ['repair', /^(?:korj|repair|repar|laga|fix)/],
  ['bicycle', /^(?:polkupy|pyora|bike|bicycle|cykel|cykl)/],
  ['cleaning', /^(?:puhdis|siivou|pesu|clean|wash|rengor|stadning|puts|tvatt)/],
  ['window', /^(?:ikkun|window|fonster|kontorsfonster)/],
  ['roof', /^(?:katto|katon|roof|tak(?:et|tvatt|rengor)?$)/],
  ['installation', /^(?:asenn|install|montage|monter)/],
  ['booking', /^(?:ajanvara|book|bokning|boka)/],
  ['size', /^(?:koko|size|storlek)/],
  ['color', /^(?:vari|vare|colou?r|farg)/],
  ['material', /^(?:materia|madeof)/],
  ['brake', /^(?:jarr|brake|broms|cykelbroms|polkupyora.*jarr)/],
];

function tokens(text) {
  const normalized = String(text ?? '').slice(0, 3600).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  return (normalized.replace(/\be[- ](?:mail|post)\b/g, 'email').match(/[a-z0-9]+(?:[.-][a-z0-9]+)*/g) || [])
    .filter(token => !stopwords.has(token) && (token.length > 2 || /\d/.test(token)));
}

function features(words) {
  const vector = new Map();
  for (const word of words) {
    if (/\d/.test(word)) continue;
    const matches = concepts.filter(([, pattern]) => pattern.test(word));
    // Known compound tails can add a second concept without splitting product IDs.
    const compound = word.match(/(?:ikkunan|ikkuna|fonster|katon|katto|tak)(pesu|puhdistus|tvatt|rengor|puts)/);
    if (compound) matches.push(['cleaning']);
    for (const [concept] of matches) vector.set(concept, 1);
    if (!matches.length && word.length >= 5) {
      for (let i = 0; i <= word.length - 3 && i < 16; i++) vector.set(word.slice(i, i + 3), 0.35);
    }
  }
  return vector;
}

export function matchesMultilingualPriceSubject(query, title) {
  const relevant = new Set(['bicycle', 'brake', 'repair', 'roof', 'window', 'cleaning', 'installation']);
  const wanted = [...features(tokens(query)).keys()].filter(key => relevant.has(key));
  const evidence = features(tokens(title));
  return wanted.length > 0 && wanted.every(key => evidence.has(key));
}

function sparseCosine(left, right) {
  let dot = 0, leftLength = 0, rightLength = 0;
  for (const [key, weight] of left) {
    dot += weight * (right.get(key) || 0);
    leftLength += weight * weight;
  }
  for (const weight of right.values()) rightLength += weight * weight;
  return dot / (Math.sqrt(leftLength * rightLength) || 1);
}

function denseCosine(left, right) {
  let dot = 0, leftLength = 0, rightLength = 0;
  for (let i = 0; i < left.length; i++) {
    dot += left[i] * right[i];
    leftLength += left[i] ** 2;
    rightLength += right[i] ** 2;
  }
  return dot / (Math.sqrt(leftLength * rightLength) || 1);
}

export function reciprocalRankFusion(rankings) {
  const combined = new Map();
  for (const { entries, weight = 1 } of rankings) {
    entries.forEach((entry, rank) => combined.set(entry, (combined.get(entry) || 0) + weight / (60 + rank + 1)));
  }
  return [...combined.keys()].sort((a, b) => combined.get(b) - combined.get(a));
}

export function rankMultilingualKnowledge(rows, query, limit = 8) {
  const queryTerms = [...new Set(tokens(query))];
  const queryFeatures = features(queryTerms);
  const documents = rows.map(row => {
    const title = tokens(row.title);
    const keywords = tokens(Array.isArray(row.keywords) ? row.keywords.join(' ') : row.keywords);
    const body = tokens(row.answer);
    const frequency = new Map();
    for (const term of [...title, ...title, ...keywords, ...body]) {
      frequency.set(term, (frequency.get(term) || 0) + 1);
    }
    return { row, title, words: [...title, ...keywords, ...body], frequency };
  });
  const average = documents.reduce((sum, doc) => sum + doc.words.length, 0) / documents.length || 1;
  const idf = new Map(queryTerms.map(term => {
    const count = documents.filter(doc => doc.frequency.has(term)).length;
    return [term, Math.log(1 + (documents.length - count + 0.5) / (count + 0.5))];
  }));
  for (const doc of documents) {
    const lengthPenalty = 1.2 * (0.25 + 0.75 * doc.words.length / average);
    doc.lexical = queryTerms.reduce((score, term) => {
      const count = doc.frequency.get(term) || 0;
      return score + idf.get(term) * count * 2.2 / (count + lengthPenalty);
    }, 0);
    doc.semantic = sparseCosine(queryFeatures, features(doc.words));
  }
  const exactIds = queryTerms.filter(word => /[a-z]/.test(word) && /\d/.test(word));
  const candidates = documents.filter(doc => doc.row._score >= 2 || doc.lexical >= 1 || doc.semantic >= 0.2);
  const ranking = (field, minimum) => candidates.filter(doc => doc[field] >= minimum)
    .sort((a, b) => b[field] - a[field]);
  const legacy = [...candidates].filter(doc => doc.row._score >= 2).sort((a, b) => b.row._score - a.row._score);
  const fused = reciprocalRankFusion([
    { entries: legacy, weight: 1.7 },
    { entries: ranking('lexical', 0.05) },
    { entries: ranking('semantic', 0.12) },
  ]);
  // Exact model/SKU matches outrank fuzzy text, including near-identical IDs.
  const exact = doc => exactIds.filter(id => doc.title.includes(id) || doc.frequency.has(id)).length;
  return fused.sort((a, b) => exact(b) - exact(a))
    .slice(0, limit).map(doc => doc.row);
}

export function createLocalOllama({ port = 11434, request = fetch, deadline = 8000 } = {}) {
  const listenPort = Number(port);
  if (!Number.isInteger(listenPort) || listenPort < 1 || listenPort > 65535) throw new RangeError('Invalid Ollama port');
  const waiting = [];
  let running = false;
  const run = async () => {
    if (running) return;
    running = true;
    try {
      while (waiting.length) {
        const { operation, resolve, expires } = waiting.shift();
        if (Date.now() >= expires) {
          resolve(null);
          continue;
        }
        try {
          resolve(await operation(AbortSignal.timeout(Math.max(1, expires - Date.now()))));
        } catch {
          resolve(null);
        }
      }
    } finally { running = false; }
  };
  return async (route, body) => {
    if (waiting.length >= 2) return null;
    return new Promise(resolve => {
      waiting.push({
        resolve,
        expires: Date.now() + deadline,
        operation: async signal => {
          const response = await request('http://127.0.0.1:' + listenPort + route, {
            method: 'POST', redirect: 'error', signal,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          });
          if (!response.ok || !response.body) return null;
          const reader = response.body.getReader();
          const chunks = [];
          let bytes = 0;
          for (;;) {
            const { value, done } = await reader.read();
            if (done) break;
            bytes += value.byteLength;
            if (bytes > 1_500_000) {
              await reader.cancel();
              return null;
            }
            chunks.push(value);
          }
          return JSON.parse(Buffer.concat(chunks).toString('utf8'));
        },
      });
      void run();
    });
  };
}

export function createDenseReranker(callOllama) {
  const cache = new Map();
  const model = 'bge-m3';
  const embed = async input => {
    const result = await callOllama('/api/embed', { model, input, truncate: true, keep_alive: '5m', options: { num_ctx: 1024, num_thread: 3 } });
    const vectors = result?.embeddings;
    const dimension = vectors?.[0]?.length;
    if (!dimension || dimension > 2048 || vectors.length !== input.length ||
        vectors.some(vector => !Array.isArray(vector) || vector.length !== dimension || !vector.every(Number.isFinite))) return null;
    return vectors;
  };
  return async (rows, query, tenantId) => {
    const shortlist = rows.slice(0, 8);
    if (shortlist.length < 2) return rows;
    const documents = shortlist.map(row => (row.title + '\n' + row.answer).slice(0, 950));
    const key = tenantId && createHash('sha256').update(JSON.stringify([tenantId, documents])).digest('hex');
    let documentVectors = key && cache.get(key);
    const queryText = String(query).slice(0, 400);
    const embeddings = await embed(documentVectors ? [queryText] : [queryText, ...documents]);
    if (!embeddings) return rows;
    const [queryVector, ...newVectors] = embeddings;
    documentVectors ||= newVectors;
    if (key) {
      cache.delete(key);
      cache.set(key, documentVectors);
      if (cache.size > 8) cache.delete(cache.keys().next().value);
    }
    if (queryVector.length !== documentVectors[0].length) return rows;
    const semantic = shortlist.map((row, i) => ({ row, score: denseCosine(queryVector, documentVectors[i]) }))
      .filter(item => item.score >= 0.35).sort((a, b) => b.score - a.score).map(item => item.row);
    const reranked = reciprocalRankFusion([{ entries: shortlist }, { entries: semantic }]);
    const exactIds = tokens(queryText).filter(token => /[a-z]/.test(token) && /\d/.test(token));
    const matches = row => exactIds.filter(id => tokens(row.title).includes(id)).length;
    return [...reranked.sort((a, b) => matches(b) - matches(a)), ...rows.slice(shortlist.length)];
  };
}
