# Respondo Sales design system

Scope: existing internal /sales portal. Do not apply these styles to the public site, chatbot widget, customer dashboard or checkout. Retain the Respondo name, logo, monochrome palette, existing sign-in, permissions and data. No new pages in this phase.

Use the HSL tokens in public/sales-design-system.css. Navy and gold from the source prompt are intentionally replaced by Respondo's existing charcoal and off-white palette. Reserve semantic colours for state, not decoration. Use the chart tokens in order; distinguish series with labels and patterns when needed.

Use SF Pro Display with system fallbacks, headings at -0.02em, and tabular figures. Use surface-elevated, hairline-top and eyebrow for reusable card treatments. Keep labels, buttons and headings in sentence case; uppercase only for eyebrow labels or existing brand assets. No emoji or exclamation marks in interface copy. Use SVG icons with appropriate accessible names. Format euro amounts with Intl.NumberFormat('fi-FI', { style: 'currency', currency: 'EUR', useGrouping: true }); convert integer cents to euros first. Do not apply text transformations to user-supplied data.

All future pages must reuse this stylesheet and preserve seller/owner role boundaries. Existing authentication and API contracts remain unchanged.
