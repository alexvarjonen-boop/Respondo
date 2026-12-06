# Respondo intelligence upgrade — integration backlog

Base: 2026-11-28 GitHub snapshot. Reconcile with current production source before merging; no automatic deployment.

Implemented here: deterministic FI/SV/EN lexical sales and recovery signals; sampled business analytics, knowledge quality and handoff indicators; explicit time-saving estimator; evidence-only company fit scoring. These are bounded heuristics, not verified emotion, purchase intent, accuracy or realized financial value. No external services.

Remaining acceptance gates:
- Conversation pipeline: tenant-scoped session context, expiry and consent, follow-up resolution, evidence-based comparisons, pre-send source/numeric validation, localized fallback; test FI/SV/EN and prompt injection. Never treat a heuristic as permission to pressure a customer.
- Learning: deduplicated knowledge gaps; approved human answers only, review and audit trail, recurring bounded website refresh with SSRF and content-change tests, smoke tests and rollback.
- Sales partners: reconcile current sales portal; verified company scoring, reservation concurrency, one-time tenant-scoped demos using safe crawler; sales arguments from verified sources; leaderboard, call log, follow-up and training. Commission and bonuses only per approved current contract, based on actually settled eligible net amounts, reversals and idempotent accounting; no assumed rates.
- Dashboard: integrate localized analytics UI, weekly opt-in digest, explicit savings assumptions and scope; label signals and handoffs, do not claim sales lost or realized revenue. Site audit suggestions based on confirmed website gaps.
- Reliability: benchmark local hybrid latency; timeouts, concurrency caps, circuit breaker and deterministic retrieval fallback when Ollama is offline; verify tenant isolation, restore backups, load tests and monitoring. No paid services.
- Release: use current authoritative repository, run syntax checks, complete test suite, staging smoke, owner/agent isolation and billing regression, then verified deployment and rollback plan.

## Follow-up (production-based branch)
- Customer view: rolling seven-day/previous seven-day counts, sampled multilingual signals and prioritized review suggestions. A local calculator accepts owner-entered assumptions; it never claims measured savings.
- Sales discovery: source-linked website observations, targeted discovery questions and illustrative practice answers. Public demo route remains retired; actual demo request is linked. No new crawler or financial rule changes.
- Hybrid reliability: three consecutive failed generation jobs trigger a 30-second process-local cooldown; client cancellation does not count. Existing verified deterministic answer remains the fallback. No new infrastructure or paid API.
- Existing production already has scheduled synthetic quality tests, source repair and approval, website refresh review, owner sales reconciliation, and weekly report endpoints. Retain them. A fully interactive prospect-specific bot, new seller commission rules, emailed reports, and production load/accuracy measurements are not delivered by this patch.

## Next iteration
Seller-only demo preview uses the existing bounded pinned homepage fetch; interactive prompts show public metadata/contact links and explicitly unknown prices/availability. It is not a full chatbot or public demo. Holdout CLI accepts a concurrency argument 1–8; it tests synthetic cases with model fallback disabled and reports wall-clock time and p95. This is a local rule-engine benchmark, not a production or Ollama performance claim.
