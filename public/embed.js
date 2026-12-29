/* Stable Respondo embed bootstrap. Keep this URL and protocol stable. */
(() => {
  'use strict';
  const bootstrap = document.currentScript;
  if (!bootstrap || !bootstrap.dataset.company) return;
  if (document.getElementById('respondo-ai-widget') || window.__respondoWidgetLoading) return;
  window.__respondoWidgetLoading = true;
  const script = document.createElement('script');
  // A fresh URL avoids stale copies cached by browsers or embedding platforms.
  const source = new URL('/widget.js', bootstrap.src);
  source.searchParams.set('v', Date.now().toString(36));
  script.src = source.href;
  script.async = true;
  for (const [key, value] of Object.entries(bootstrap.dataset)) script.dataset[key] = value;
  if (bootstrap.nonce) script.nonce = bootstrap.nonce;
  script.addEventListener('error', () => { window.__respondoWidgetLoading = false; }, { once: true });
  (document.head || document.documentElement).appendChild(script);
})();
