# Respondo Sales CRM – staging and rollout

This branch is feature gated by `SALES_CRM_ENABLED=1`. No new dependencies or paid CRM services. The private PostgreSQL schema is created by the application's existing database connection on startup, not exposed to the client. Never set the flag in production until current deployed source and billing configuration have been reconciled with this branch.

## Use
- Open /sales on the same origin as the owner account. The existing owner session (OWNER_EMAIL, falling back to SUPPORT_EMAIL) grants administration; customer/support-agent accounts do not.
- Create a seller and privately send the single-use 72-hour activation URL. Sellers set their own passwords. Close accounts to revoke sessions; reissue an invite to reset an account.
- Seller searches company names, Finnish business IDs, locations and websites. A validated Y-tunnus is mandatory when reserving and unique across sellers; branches of the same legal entity share one record. Reservation lasts 30 minutes until a contact outcome is recorded. A claim is an atomic conditional database update.
- Use company-specific sales links. Attribution requires the checkout to supply the matching Finnish business ID, same origin and cookie, an active seller, and a new customer. The sales token is independent of discount codes.
- A seller can log trial/no sale/callback/do not call, not verify a paid sale. The Stripe handler verifies first positive paid invoice, actual captured payment, no refund/dispute, live mode, and a one-month or one-year subscription. Unique company, subscription, invoice and charge keys prevent duplicate commissions.
- Commissions are EUR 50 monthly or EUR 100 yearly, one-time per legal company. Trial cancellation creates no commission. Refund/dispute moves commissions out of payable state. A paid commission affected by a later refund goes to review. Admin settlement records an already-made payout; it does not transfer money. Do not send money based solely on a screen without checking the seller's invoice and Stripe.
- Configure existing webhook to receive invoice.paid, customer.subscription.created/updated/deleted, charge.refunded and charge.dispute.created. Review credit notes and unusual/multiple-payment invoices manually. Use only a verified Stripe test/staging environment for integration tests; production commission logic intentionally ignores test-mode events.
- CSV export is admin-only. Notes are restricted to the assigned seller and owner; company identity/status/contact history are shared. Do not log unnecessary personal data. Establish privacy notice, retention, access/deletion processes and seller agreements before real contacts.

## Release gate
1. Compare branch base against actual deployed source. The checked-in base has older plan, VAT and trial text; do NOT replace newer production code or alter current checkout prices/trial while porting.
2. Run npm ci, npm run check and npm test in a clean checkout. Use a disposable PostgreSQL instance; verify schema, isolation, two concurrent reservations, invitation/session revocation, expired claim, search, CSV injection, and owner vs seller authorization. Check mobile browser layout.
3. Exercise Stripe fixtures including actual payment, zero invoice, cancellation before payment, duplicate and out-of-order webhooks, refund, dispute, settlement and discount coexistence. Confirm current Stripe SDK invoicePayments shape, actual billing interval and same-origin links. No payout automation is included.
4. Verify owner login, current public site and customer flows are unchanged. Only then enable SALES_CRM_ENABLED and deploy through the normal approved release process. Roll back by disabling flag and redeploying, leaving CRM data intact.

## Remaining scope
The first version uses 15-second table refresh and manual refresh, not websocket streaming. Callback times are recorded, not pushed as notifications. Sales scripts/material library and bulk reassignment are not yet implemented. Full PostgreSQL/Stripe/browser integration tests and production deployment are pending.
