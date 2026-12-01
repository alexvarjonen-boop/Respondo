import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';

// Single-process, bounded, opt-in bridge. No incoming network access to the Mac.
export function createLocalAiBridge({ token = process.env.RESPONDO_LOCAL_AI_TOKEN || '', timeoutMs = 5500, now = Date.now } = {}) {
  const enabled = typeof token === 'string' && token.length >= 32;
  const digest = value => createHash('sha256').update(value).digest();
  let lastPoll = -Infinity;
  let pending = null;
  const authorized = header => enabled && typeof header === 'string' && timingSafeEqual(digest(header), digest('Bearer ' + token));
  const complete = (job, value) => {
    if (pending !== job) return;
    pending = null;
    clearTimeout(job.timer);
    job.resolve(value);
  };
  function register(app) {
    // Fixed synthetic test: no actual visitor data or private knowledge.
    app.post('/api/internal/local-ai/test', async (req, res) => {
      res.set('Cache-Control', 'no-store');
      if (!enabled) return res.sendStatus(404);
      if (!authorized(req.headers.authorization)) return res.sendStatus(401);
      const index = await choose('Which item describes an automated customer service bot?', [
        'A chatbot answers customer questions automatically.',
        'A wool coat is an outer garment.'
      ]);
      return res.json({ connected: now() - lastPoll <= 4500, modelTestPassed: index === 0 });
    });
    app.post('/api/internal/local-ai/poll', (req, res) => {
      res.set('Cache-Control', 'no-store');
      if (!enabled) return res.sendStatus(404);
      if (!authorized(req.headers.authorization)) return res.sendStatus(401);
      const body = req.body || {};
      const job = pending;
      if (job && job.claimed && body.id === job.id) {
        const index = body.index;
        complete(job, Number.isInteger(index) && index >= 0 && index < job.candidates.length ? index : null);
      }
      lastPoll = now();
      if (!pending || pending.claimed) return res.json({ job: null });
      pending.claimed = true;
      return res.json({ job: { id: pending.id, question: pending.question, candidates: pending.candidates } });
    });
  }
  async function choose(question, candidates) {
    // Don't retain messages, conversation history, identifiers or results.
    if (!enabled || pending || now() - lastPoll > 4500) return null;
    if (typeof question !== 'string' || question.length < 4 || question.length > 240) return null;
    // Conservative exclusion of possible personal identifiers, URLs and numbers.
    if (/[@\d]|https?:|www\.|[\r\n]|(?:osoite|address|adress|nimeni|my name|mitt namn|henkilötunnus|password|salasana)/iu.test(question)) return null;
    if (!Array.isArray(candidates) || candidates.length < 2 || candidates.length > 4) return null;
    return new Promise(resolve => {
      const job = { id: randomUUID(), question, candidates: candidates.map(x => String(x).slice(0, 360)), claimed: false, resolve };
      pending = job;
      job.timer = setTimeout(() => complete(job, null), timeoutMs);
    });
  }
  return { register, choose };
}
export const localAiBridge = createLocalAiBridge();
