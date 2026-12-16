import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const server=fs.readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
const app=fs.readFileSync(new URL('../public/app.js',import.meta.url),'utf8');

test('public seller business postal address requires explicit configuration',()=>{
  assert.match(server,/sellerPostalAddress:\s*String\(process\.env\.RESPONDO_SELLER_POSTAL_ADDRESS\s*\|\|\s*''\)/);
  assert.match(app,/sellerPostalAddress:\s*''/);
  assert.doesNotMatch(server,/sellerPostalAddress:\s*process\.env\.STRIPE_/);
});

test('configured postal address appears in checkout, legal disclosures and minimal footer',()=>{
  const footer=app.slice(app.indexOf('function footer()'),app.indexOf('function heroVisual()'));
  const checkout=app.slice(app.indexOf('class="signup-seller-note"'),app.indexOf('function login()'));
  const legal=app.slice(app.indexOf('function legal(type)'),app.indexOf('function legal(type)')+26000);
  assert.match(footer,/sellerPostalAddress\?'<span>'\+esc\(cfg\.sellerPostalAddress\)/);
  assert.match(checkout,/sellerPostalAddress\?'<small>'\+esc\(cfg\.sellerPostalAddress\)/);
  assert.match(legal,/sellerPostalAddress\?'<small>'\+esc\(cfg\.sellerPostalAddress\)/);
  assert.match(legal,/sellerPostalAddress\?'<p>'\+esc\(cfg\.sellerPostalAddress\)/);
  assert.match(checkout,/esc\(cfg\.sellerName\s*\|\|/);
  assert.match(legal,/esc\(cfg\.sellerName\s*\|\|/);
});
