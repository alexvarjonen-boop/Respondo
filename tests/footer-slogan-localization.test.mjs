import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');

test('compact legal footer is localized to Finnish, Swedish and English', () => {
  const start = app.indexOf('function footer()');
  const end = app.indexOf('function heroVisual()', start);
  assert.ok(start >= 0 && end > start);
  const footer = app.slice(start, end);
  assert.match(footer,/compact-legal-footer/);
  assert.doesNotMatch(footer,/brand-slogan|foot-col/);
  for(const label of ['Käyttöehdot','Användarvillkor','Terms of Service']) assert.ok(footer.includes(label));
});

test('frontend cache version changes to deliver the localized footer on mobile', () => {
  assert.match(html, /app\.js\?v=[^"]*footer-slogan-i18n-20261027-v1/);
});
