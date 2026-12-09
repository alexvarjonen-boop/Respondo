# Sales OS enterprise workbench
Baseline: deployed 95d5067c553708b0c802691bee01c466f625ec5b. This change is additive and uses the existing first-party PostgreSQL and verified PRH discovery, not new paid services.
- Owner defaults to the workbench, sellers retain the fast company-search entry.
- Metrics use company records and confirmed/paid commission evidence, not self-reported sales. Cohort conversion is the proportion of companies contacted in the selected Helsinki date range with a currently confirmed/paid commission. Payments count first confirmed commissions in the range; neither metric is an actual revenue/MRR figure.
- Work queue: unresolved first calls and agreed non-call actions, paginated 40 at a time. Notes are limited and scoped to the assigned seller or owner. Optimistic revision checking avoids silent overwrites; audit stores event type, not note text. No automatic messages or repeat calls.
- New columns and indexes are additive; existing contact exclusions, Stripe validation, attribution and signed partner terms remain unchanged.
- Release gates: CI, authenticated owner/seller smoke, cross-seller access denial, concurrent task update conflict, opt-out immediately removes an item, mobile search and workbench, Stripe trial and paid regression. Do not remove the permanent contact-exclusion table or deploy if DB migration fails.
- Rollback: redeploy prior verified commit; additive columns can remain. No automatic commission changes or financial transfers.

Registry paging uses a microsecond-precise `(updated_at,id)` keyset, with backward compatibility for existing array clients. An assigned seller may filter their own records; the global exclusion registry is still authoritative. Contact timestamps preserve the first attempt for future records. Stage/seller changes invalidate stale task revisions and clear incompatible tasks. Evidence-based call questions are templates, not an assertion of a company's problem.
