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
