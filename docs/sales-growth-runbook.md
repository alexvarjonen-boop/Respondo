# Respondo Sales – operations and release checklist

## Daily sales management
- Owner-only overview: verified new paying customers, monthly/yearly split, outstanding and paid commissions; list-price monthly equivalent is not actual revenue, MRR or a forecast.
- Statements: select calendar month (Europe/Helsinki). Export for invoicing/bookkeeping; confirmed, paid, reversed and review are separate. No automatic payout or invoice. Review refunds and invoice details before paying.
- Seller stats are business outcomes, not time tracking, call quotas or mandatory performance targets.
- Link opens are raw requests, not unique visitors. The source for subscription status is Stripe's webhook state; payment must be verified before commission.
- PRH discovery: public registry data, CC BY 4.0; excludes exact existing registry name keys/business IDs and known current aliases. Different spellings can still miss a duplicate. Always manually check company identity and marketing objections. Phone numbers are not supplied. Website URL is a registry-provided link, not verified live.
- Support: seller sees only own tickets; owner replies, closes and can delete closed requests when no longer needed. No credentials or sensitive data in support messages.
- Signed PDF archive: owner only; Bink signature verification is manual; 250 kB PDF limit. Uses DATA_ENCRYPTION_KEY, fails closed if missing. The owner must retain the encryption key securely, including after any key rotation. Do not delete the archive or records subject to retention duties.

## Backup and recovery
A free daily job can run on a trusted separate Mac. It is not activated by a web deployment. Do not open a public database endpoint solely for backups. Use an existing authorized secure connection to the production database, with a least-privilege dump account able to read the entire CRM schema (including RLS-protected rows). Use TLS verification, a protected PostgreSQL service file and password file, or an approved secure tunnel. Never paste secrets into chat or commit them.

Dependencies: compatible PostgreSQL client AND server binaries (same or newer major for pg_dump; compatible local restore server), age, python3, and bash. Make them available on PATH. Create an age identity locally with age-keygen; retain a protected offline recovery copy. Retain the application's DATA_ENCRYPTION_KEY separately for encrypted contract restoration.

Trusted local config (chmod 600; never commit):
```bash
SALES_BACKUP_DIR=/absolute/private/backup/folder
SALES_BACKUP_PGSERVICE=respondo-sales-backup
SALES_BACKUP_RECIPIENT=age1_REPLACE_WITH_PUBLIC_RECIPIENT
SALES_BACKUP_IDENTITY=/absolute/private/identity.txt
```

Run `bash scripts/sales-backup.sh /absolute/path/to/local-backup.conf` first. The script dumps only respondo_crm, excludes live session rows, encrypts the archive, and performs a full test restore in a fresh, private local PostgreSQL cluster; it runs table count queries and keeps the backup only on success. It never restores to the source connection. Verify the timestamp and log. Keep a second encrypted copy on a separate disk. Retention is 30 days; account for data deletion obligations when managing backup copies.

Install daily macOS launchd schedule only after successful real backup/restore: `bash scripts/install-sales-backup-macos.sh /absolute/path/to/local-backup.conf`. It runs a verified backup before installing a 03:15 local time schedule. Mac must be available; monitor errors and last verified timestamp. No Railway paid backup is enabled. A true disaster recovery must be performed separately, with the application version, database and encryption key verified, production writes paused, a plan for restored opt-outs/deletions and invalidation of restored invites/sessions/referral links, and explicit owner approval.

## First partner and live acceptance
1. Use a test onboarding invite; submit test details only, confirm owner access and seller isolation, remove test record. Confirm one-time use.
2. Upload a non-binding test PDF to Bink, sign it yourself and download the completed file. Test archive using test seller and test PDF; delete test records after checks. No signatures on anyone's behalf.
3. Check both monthly and annual Stripe test-mode payments, trial cancellation, duplicate webhooks, failed payment, partial/full refunds, disputes and correct seller attribution. Test-mode transactions never generate production commission. Verify first real paid order and reconcile its invoice before paying the first commission. Do not create real charges just to test.
4. Verify backup configuration and actual isolated restore, separate from production. Automatic scheduling is not ready before that succeeds.

## Interviews (10–15 minutes, independent partners)
- 0–2 min: introduce product, independent non-exclusive commission-only arrangement and no guaranteed income. Confirm candidate understands the actual model.
- 2–5 min: ask about prior customer conversations, how they would identify a suitable B2B buyer, and their preferred approach. Experience is optional.
- 5–9 min: role-play a prospect who says "we already have a chatbot"; assess listening, questions, honesty and response to rejection. No real cold call or mandatory work sample.
- 9–12 min: ask how they would handle an opt-out, an uncertain product claim, and invoicing; explain 50/100 EUR one-time commissions only after verified first payment.
- 12–15 min: questions, next steps, voluntary guidance; no imposed hours, call targets or exclusivity. Evaluate consistent criteria: clear Finnish communication, ethical behavior, ability to listen and learn, ability to operate independently. Avoid irrelevant personal or protected characteristics. Prefer a small initial group of 2–3 suitable partners.

Interview invitation: "Hei! Kiitos kiinnostuksestasi Respondo AI:n myyntikumppanuuteen. Haluaisimme sopia lyhyen, noin 10–15 minuutin etäkeskustelun, jossa käymme läpi palvelun, itsenäisen toimeksiantomallin ja mahdolliset kysymyksesi. Millainen ajankohta sinulle sopisi?"

Acceptance: "Hei! Kiitos keskustelusta. Haluaisimme tarjota sinulle mahdollisuuden aloittaa Respondon itsenäisenä myyntikumppanina. Lähetämme seuraavaksi tietojen täyttölinkin ja sopimuksen sähköistä allekirjoitusta varten. Tunnukset saat allekirjoituksen jälkeen."

Rejection: "Hei! Kiitos kiinnostuksestasi ja ajastasi. Emme tällä kertaa etene yhteistyöhön. Toivotamme sinulle menestystä jatkoon."

Before activation: verify the identity and billing arrangement, obtain voluntary agreement and completed signatures, create seller account only after owner verifies both signatures, provide onboarding guide. Check actual invoice issuer's prepayment-register status before first payment; consult applicable payer obligations if not registered. Do not record unnecessary candidate data or retain it indefinitely.
