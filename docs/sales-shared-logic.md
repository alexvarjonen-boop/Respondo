# Shared Sales logic (prompt 16)

public/sales-logic.js is the browser- and Node-compatible vocabulary for all new Sales pages. All 14 requested lists retain exact labels and order; QA_STATUSES is included for reuse. Every entry is a frozen {id,label}. ids() supplies existing server validators and labelOf() returns an em dash for missing IDs. Existing legacy registry status and commission labels remain separate because they represent different data.

todayISO and datePlusDays use Europe/Helsinki calendar dates, avoiding UTC-midnight and daylight-saving errors. fmtMoney uses Finnish EUR formatting; legacy commission cents are converted before formatting.

Pure logTouch, convertLeadToProject, projectBlockers and emptyQaRecord are reusable without database or UI dependencies. projectCreateInput and qaCreateInput omit generated fields so the database remains the source of truth. Empty QA created via this helper intentionally sets all twelve checks to false as requested (as opposed to an ordinary partial record with null/unchecked values). Null quoted prices remain unknown, not invented revenue.

POST /api/sales-crm/leads/:id/touch records a touch atomically under row lock; it does not send a message or initiate a call, and does not authorize repeat contact. Existing global contact exclusions still apply to actual contact flows. POST /api/sales-crm/leads/:id/convert-to-project converts a visible closed_won lead, returns an existing visible linked project on retry, and relies on the unique lead link to prevent duplicates. It does not confirm payment, create a Stripe subscription, or change commissions. Existing creator/admin RLS applies to both actions. No new pages or production deployment.
