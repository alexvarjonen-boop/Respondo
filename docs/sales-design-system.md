# Respondo Sales design system

Scope: existing internal /sales portal. Do not apply these styles to the public site, chatbot widget, customer dashboard or checkout. Retain the Respondo name, logo, monochrome palette, existing sign-in, permissions and data. No new pages in this phase.

Use the HSL tokens in public/sales-design-system.css. Navy and gold from the source prompt are intentionally replaced by Respondo's existing charcoal and off-white palette. Reserve semantic colours for state, not decoration. Use the chart tokens in order; distinguish series with labels and patterns when needed.

Use SF Pro Display with system fallbacks, headings at -0.02em, and tabular figures. Use surface-elevated, hairline-top and eyebrow for reusable card treatments. Keep labels, buttons and headings in sentence case; uppercase only for eyebrow labels or existing brand assets. No emoji or exclamation marks in interface copy. Use SVG icons with appropriate accessible names. Format euro amounts with Intl.NumberFormat('fi-FI', { style: 'currency', currency: 'EUR', useGrouping: true }); convert integer cents to euros first. Do not apply text transformations to user-supplied data.

All future pages must reuse this stylesheet and preserve seller/owner role boundaries. Existing authentication and API contracts remain unchanged.

## Shared components (prompt 07)

Import Card, CardHeader, PageHeader, StatTile, Pill, EmptyState, AiNotice and LoadingSpinner from /sales-ui.js in new Sales modules. Each factory returns a native DOM element; append it to the relevant view. Slots (children, right, buttons, button) accept DOM nodes, text or arrays; strings are treated as text, never HTML. StatTile links are native anchors restricted to HTTP(S) destinations. Keep interactive children outside linked tiles.

All components use sales-design-system.css. Accent means Respondo off-white, not gold. Red, amber and emerald are reserved for semantic states. AiNotice defaults to Finnish and supports English and Swedish; the quota guidance does not encourage buying credits. It is for nonfatal AI failures only and should not be used as evidence that unrelated services are healthy. Pass a safe, user-facing error message, not raw credentials or stack traces.

Example: `container.append(Card({ children: [CardHeader({ title: 'Liidit' }), StatTile({ label: 'Uudet', value: 12, link: '#companies' })] }));`

## App shell (prompt 08)

The 15 requested routes live under /sales to avoid collisions with the public website. /sales is Dashboard and /sales/sales is Sales. English navigation labels and groups retain the source prompt's order; the brand remains Respondo Sales. Existing Dashboard, Find leads, Pipeline and Sales functionality remains available rather than being erased. Other routes contain only a page header until their respective build prompts. The Sales view retains the existing tools, commissions, materials, training and role-specific settings or seller administration. The shell is mounted only after /api/sales-crm/me succeeds; direct URL loads and browser history use the same route registry. Onboarding and referral URLs remain independent. Owner sign-out uses the existing owner auth logout endpoint; seller sign-out uses existing sales session logout.
