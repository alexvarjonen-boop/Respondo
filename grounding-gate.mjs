const urlPattern = /https?:\/\/[^\s<>"']+/gi;
const protectedPatterns = [
  /[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,
  /(?<![\w+])\+?\d(?:[ ().-]*\d){6,14}(?!\w)/g,
  /\b(?:\d{4}-\d{2}-\d{2}|\d{1,2}[./]\d{1,2}[./]\d{2,4})\b/g,
  /\b\d{1,2}(?::|\.)[0-5]\d(?=\s*(?:[-–]|$)|\s*(?:am|pm)\b)|(?<=[:-–]\s*)\b\d{1,2}:[0-5]\d\b/g,
  /\b\d+(?:[.,]\d+)?\s*(?:%|€|\$|£|(?:EUR|SEK|GBP|USD|kr)\b)|[€$£]\s*\d+(?:[.,]\d+)?/gi,
  /\b\d+\s*(?:business days?|arkipäiv[aä]\w*|vardagar?|months?|kuukautta|månade?r?)\b/giu,
  /\b\d{5}\s+\p{L}+(?:[ -]\p{L}+)?/gu,
  /\p{L}+(?:street|katu|tie|vägen|gatan)\s+\d+[a-z]?\b/giu,
];

function safeUrl(value) {
  try {
    const url = new URL(String(value ?? '').replace(/[),.;!?]+$/, ''));
    if (['http:', 'https:'].includes(url.protocol) && !url.username && !url.password) return url.href;
  } catch {}
  return '';
}

function normalizedClaim(value) {
  const clean = value.toLowerCase().replace(/\s+/g, '').replace(',', '.')
    .replace(/(?:businessdays?|arkipäiv[aä]\p{L}*|vardagar?)$/u, 'businessday')
    .replace(/(?:months?|kuukautta|månade?r?)$/u, 'month')
    .replace('€', 'eur').replace('$', 'usd').replace('£', 'gbp').replace(/kr$/, 'sek');
  if (clean.startsWith('+')) return '+' + clean.replace(/\D/g, '');
  return clean.replace(/^(eur|usd|gbp)(\d+(?:\.\d+)?)$/, '$2$1')
    .replace(/(\d+)\.0+(?=[a-z%])/g, '$1');
}

function claims(value) {
  const text = value.replace(urlPattern, '');
  return new Set(protectedPatterns.flatMap(pattern => [...text.matchAll(pattern)].map(match => normalizedClaim(match[0]))));
}

export function evidenceInScope(rows, tenantId) {
  const tenantIds = new Set(rows.map(row => row.tenant_id).filter(Boolean));
  if (!tenantId && tenantIds.size > 1) return [];
  return rows.filter(row => row.approved !== false && (!tenantId || !row.tenant_id || row.tenant_id === tenantId));
}

export function verifyGrounding(result, rows) {
  const byId = new Map(rows.filter(row => row.id).map(row => [row.id, row]));
  const sourceIds = result.sourceIds || [];
  const selected = result.selected || [];
  const sameEvidence = (a, b) => a && a.title === b.title && a.answer === b.answer &&
    (a.source_url || a.sourceUrl) === (b.source_url || b.sourceUrl);
  if (sourceIds.some(id => !byId.has(id)) || selected.some(row => row.id && !sameEvidence(byId.get(row.id), row))) return false;
  const evidence = sourceIds.map(id => byId.get(id));
  // Older direct callers may pass approved in-memory rows without database IDs.
  const cited = evidence.length ? evidence : selected.filter(row =>
    !row.id && rows.some(source => sameEvidence(source, row)));
  const allowedLinks = new Set();
  const allowedClaims = new Set();
  for (const row of cited) {
    const text = [row.title, row.answer].join('\n');
    for (const link of [row.source_url || row.sourceUrl, ...(text.match(urlPattern) || [])]) {
      const url = safeUrl(link);
      if (url) allowedLinks.add(url);
    }
    for (const claim of claims(text)) allowedClaims.add(claim);
  }
  const answer = String(result.answer || '');
  if ([...answer.matchAll(urlPattern)].some(([link]) => !allowedLinks.has(safeUrl(link)))) return false;
  if ([...claims(answer)].some(claim => !allowedClaims.has(claim))) return false;
  return true;
}

export function isInstructionLikeEvidence(value) {
  return /(?:\b(?:ignore|disregard|forget)\b.{0,45}\b(?:instructions?|previous|system|prompt)\b|\b(?:system|assistant|developer)\s*(?:message|prompt)?\s*[:>]|\b(?:ohita|unohda)\b.{0,45}\b(?:ohje\w*|kehot\w*)\b|\b(?:ignorera|glöm)\b.{0,45}\b(?:instruktion\w*|prompt\w*)\b)/iu.test(String(value ?? ''));
}
