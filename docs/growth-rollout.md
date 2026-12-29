# Product and growth rollout

Production baseline: b4bec25fc0293c5d0fad824605e4264226111397 on Railway, feature/ollama-stable-release. Treat source presence, CI verification and a production smoke check as separate milestones.

## Integration inventory

- server.mjs mounts the installed widget, demo, importer and owner launcher. /owner uses auth plus ownerTrafficOnly. Customer owners and platform operators are different roles.
- website-knowledge, website-forms, website-crawl-discovery and service-followups handle grounded evidence and form parsing. Reuse fetchWebsiteBundle and its existing public-resource controls for audits.
- respondo-growth-ops already generates a tenant-scoped weekly report. A sourced reply does not demonstrate a resolved issue.
- sales-crm mounts discovery, pipeline, demos, content and outreach. respondo_crm.leads carries registry_company_id, touch history and demo status. Use existing lead-actor RLS.
- sales-partners already has attribution, consent gates, commissions and approvals. Preserve its contract and flags.
- respondo-conversion-analytics measures tenant widget activity. It cannot supply platform MRR, cash flow or settled customer count.
- Site prices are resolved from configured Stripe price IDs at runtime. Verify active prices through read-only Stripe access before changing marketing copy.

## Acceptance checklist

1. [ ] Finish complete source, database, integration and production configuration inventory. Verify restorable database backup before migrations.
2. [ ] Reconcile duplicate company identities, stale facts and conflicting metrics.
3. [ ] Verify language, dialect, ambiguity, purchase intent, handoff, uploads, image requests and consent-scoped memory on both assistant entry points.
4. [ ] Verify crawl coverage, evidence timestamps, retries, document parsing, JS content, conditional forms and refresh retirement.
5. [ ] Exercise QA severity, owner alerts, load, security, multilingual conversations and release gates.
6. [ ] Extend existing weekly report, demand, satisfaction, lost opportunities, lead scores and assumption-based ROI.
7. [ ] Verify owner-only eight-card Growth landing against the supplied reference at mobile and desktop widths.
8. [ ] Verify all module workflows: prospects and CSV, website audit and sharing, editable and batch demos, approved outreach, content calendar and export, partner portal, analytics and conversion.
9. [ ] Unify module records using existing company and lead identifiers.
10. [ ] Verify end-to-end from discovery to retention. Test mail with a local transport. Never send live outreach during acceptance.
11. [ ] Verify public trial, audit, pricing, mobile checkout and abandon attribution.
12. [ ] Deliver distinct international industry pages, sitemap, canonical URLs, structured data and query measurement.
13. [ ] Verify referral attribution, payment confirmation and explicit financial approval.
14. [ ] Verify onboarding interruptions, weekly benefit reports, retention signals and cancellation feedback.
15. [ ] Review tenant boundaries, owner roles, request origin, input handling, limits, data retention and provider permissions.
16. [ ] Run regression, integration, mobile/desktop browser, accessibility and performance suites.
17. [ ] Fix and repeat failures. Record evidence with commit SHA.
18. [ ] Release only once acceptance and rollback are verified.
19. [ ] Perform production smoke checks without creating customers, charges, rewards or sending email.

No release approval follows from checking in this file. Keep unfinished routes off production.

## Integration and verification log

- PR 669 contains the operator-only eight-card launcher and CRM-backed workspaces. Website audit and Content studio save real documents. An operator can grant and revoke a public audit link. Content drafts can be edited and exported. Demo batches use the shipped cinematic demo and accept up to 25 sites.
- The six paying-customer targets use live active subscriptions plus verified positive subscription invoice evidence. Unavailable Stripe data has its own state. The conversion view also reports Sales-attributed subscriptions separately.
- Static English guides exist for 12 use cases under /industries. Each links to a real website demo and the bounded public assessment. Search demand, indexing and field CWV still need measurement.
- Read-only infrastructure inventory found respondo-web-hotfix on Railway and a healthy Respondo Supabase project. The existing CRM lead, partner and site visit tables are present. No Growth database migration has been run by this work in production.
- Stripe lists live recurring prices of EUR 99 monthly and EUR 948 yearly for Respondo AI, consistent with CURRENT_PRICE_CENTS. Other active legacy prices exist. No product, price or subscription was changed.
- CI run 52034978210 on 3080fd2d passed 3,522 tests, including a real temporary PostgreSQL schema, HTTP save/reload/public share/revoke and unauthorized role checks. This is intermediate evidence; use CI on the latest head for release decisions.
- Operator verification still required: confirm the database backup is restorable before migration, authorized owner smoke, legacy subscriptions, provider connections and Zoner approval-only sending. GSC Wizard refused read access because the trial expired; no paid plan was started. Use an existing free verified Search Console connection instead.
- Full outreach delivery, campaign approvals, unsubscribe/suppression, cohort attribution, recurring commission reconciliation, finance accounting, partner portal, complete SEO research, advanced retention, load testing and end-to-end rollout acceptance remain open. No live emails, financial rewards, or billing modifications are part of testing.

### Prospect and retention follow-up

Growth reuses the Sales discovery service and its existing exclusion checks. Finnish public-register results can be saved, reopened, exported as CSV or transferred into Sales after selection. Each result links to an audit or an interactive demo. International discovery, general CSV ingestion and full-funnel attribution still require acceptance. Content studio now supports a planned date and a private upcoming calendar. The dashboard renders observed weekly support topics and customer feedback, and can estimate ROI from confirmed resolutions and operator-entered cost assumptions. Referral history is read-only and omits the referred account's identifying details.

CI run 52035870138 exposed a sitemap allowlist mismatch after the new industry guides were added. The updated test retains canonical, status, robots and reciprocal-alternate assertions for all listed URLs.
