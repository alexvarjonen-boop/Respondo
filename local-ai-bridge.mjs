import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';

export const localConversationBudgetMs = tier => tier === 'deep' ? 16000 : 12000;

// Single-process, bounded, opt-in bridge. No incoming network access to the Mac.
export function createLocalAiBridge({ token = process.env.RESPONDO_LOCAL_AI_TOKEN || '', timeoutMs = 5500, embeddingTimeoutMs = 9000, now = Date.now } = {}) {
  const enabled = typeof token === 'string' && token.length >= 32;
  const digest = value => createHash('sha256').update(value).digest();
  let lastPoll = -Infinity;
  let protocol = 1;
  let pending = null;
  const authorized = header => enabled && typeof header === 'string' && timingSafeEqual(digest(header), digest('Bearer ' + token));
  const complete = (job, value) => {
    if (pending !== job) return;
    if(job.diagnostics && !job.diagnostics.bridge)job.diagnostics.bridge=value?'worker_reply':'worker_empty_reply';
    pending = null;
    clearTimeout(job.timer);
    if (job.signal && job.onAbort) job.signal.removeEventListener('abort',job.onAbort);
    job.resolve(value);
  };
  function register(app) {
    // Fixed synthetic test: no actual visitor data or private knowledge.
    app.post('/api/internal/local-ai/test', async (req, res) => {
      res.set('Cache-Control', 'no-store');
      if (!enabled) return res.sendStatus(404);
      if (!authorized(req.headers.authorization)) return res.sendStatus(401);
      if (req.body?.mode === 'conversation') {
        const response = await generate([
          {role:'system',content:'Return JSON with answer equal to the word OK.'},
          {role:'user',content:'Synthetic connection test.'}
        ],{type:'object',properties:{answer:{type:'string'}},required:['answer']});
        let passed = false;
        try { passed = JSON.parse(response || '{}').answer === 'OK'; } catch {}
        return res.json({connected: modelReady(),modelTestPassed:passed});
      }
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
        if (job.kind === 'generate') {
          const value = body.output;
          complete(job, typeof value === 'string' && value.length > 0 && value.length <= 3000 ? value : null);
        } else if (job.kind === 'embed') {
          const vectors=body.embeddings;
          const dim=vectors?.[0]?.length;
          const valid=Array.isArray(vectors)&&vectors.length===job.input.length&&dim===1024&&vectors.every(v=>Array.isArray(v)&&v.length===dim&&v.every(Number.isFinite));
          complete(job,valid?{embeddings:vectors}:null);
        } else {
          const index = body.index;
          complete(job, Number.isInteger(index) && index >= 0 && index < job.candidates.length ? index : null);
        }
      }
      lastPoll = now();
      protocol = body.protocol === 4 ? 4 : body.protocol === 3 ? 3 : body.protocol === 2 ? 2 : 1;
      if (!pending || pending.claimed) return res.json({ job: null });
      if (pending.kind === 'generate' && protocol < 2) return res.json({ job: null });
      if (pending.kind === 'embed' && protocol < 4) return res.json({job:null});
      pending.claimed = true;
      return res.json({ job: pending.kind === 'generate'
        ? {id:pending.id,kind:'generate',messages:pending.messages,schema:pending.schema,tier:pending.tier,budgetMs:pending.budgetMs}
        : pending.kind==='embed' ? {id:pending.id,kind:'embed',input:pending.input,budgetMs:embeddingTimeoutMs}
        : {id:pending.id,question:pending.question,candidates:pending.candidates} });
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
  function modelReady() {
    return enabled && protocol >= 2 && now() - lastPoll <= 4500;
  }
  async function generate(messages, schema, signal, tier = 'fast', diagnostics) {
    if (!modelReady() || pending || signal?.aborted) {
      if(diagnostics)diagnostics.bridge=!modelReady()?'worker_offline':pending?'worker_busy':'worker_timeout';
      return null;
    }
    if (!Array.isArray(messages) || messages.length !== 2 ||
      messages[0]?.role !== 'system' || messages[1]?.role !== 'user' ||
      messages.some(x => typeof x.content !== 'string') ||
      JSON.stringify(messages).length > 10000 || !schema || JSON.stringify(schema).length > 1800) {
      if(diagnostics)diagnostics.bridge='invalid_model_request';
      return null;
    }
    return new Promise(resolve => {
      const budgetMs = localConversationBudgetMs(tier);
      const job = {id:randomUUID(),kind:'generate',messages,schema,claimed:false,resolve,signal,tier,budgetMs,diagnostics};
      pending = job;
      const expire=()=>{if(diagnostics)diagnostics.bridge=job.claimed?'worker_timeout':'worker_not_claimed';complete(job,null);};
      job.timer = setTimeout(expire,budgetMs);
      if (signal) {
        job.onAbort = expire;
        signal.addEventListener('abort',job.onAbort,{once:true});
        if(signal.aborted)job.onAbort();
      }
    });
  }
  function embeddingReady() {return enabled && protocol===4 && now()-lastPoll<=4500;}
  async function embed(input) {
    // One bounded job slot: concurrent requests fall back instead of growing
    // a queue on a single CPU. Old workers never receive unsupported jobs.
    if(!embeddingReady() || pending || !Array.isArray(input) || input.length<1 || input.length>9 ||
      input.some(x=>typeof x!=='string'||!x.trim()||x.length>950))return null;
    return new Promise(resolve=>{
      const job={id:randomUUID(),kind:'embed',input:[...input],claimed:false,resolve};
      pending=job;
      job.timer=setTimeout(()=>complete(job,null),embeddingTimeoutMs);
    });
  }
  return { register, choose, generate, modelReady, embeddingReady, embed };
}
export const localAiBridge = createLocalAiBridge();
