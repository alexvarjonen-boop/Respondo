import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Card, CardHeader, PageHeader, StatTile, Pill, EmptyState, AiNotice, LoadingSpinner } from '../public/sales-ui.js';

// Lightweight DOM contract double. Browser layout is verified separately.
class MockNode {
  constructor(tag, text = '') {
    this.tagName = tag;
    this.className = '';
    this.children = [];
    this.dataset = {};
    this.attributes = {};
    this.textContent = text;
    this.classList = { add: (...classes) => { this.className += ' ' + classes.join(' '); } };
  }
  append(...items) { this.children.push(...items); }
  setAttribute(name, value) { this.attributes[name] = value; }
}
globalThis.Node = MockNode;
globalThis.document = {
  baseURI: 'https://respondoai.fi/sales',
  createElement: tag => new MockNode(tag),
  createTextNode: text => new MockNode('#text', text)
};
test('card supports text, DOM slots and both shared effects', () => {
  const content = new MockNode('button');
  const card = Card({ children: ['<img onerror=alert(1)>', content], className: 'extra' });
  assert.match(card.className, /surface-elevated hairline-top/);
  assert.match(card.className, /extra/);
  assert.equal(card.children[0].tagName, '#text');
  assert.equal(card.children[1], content);
  const header = CardHeader({ title: 'Liidit', right: content });
  assert.equal(header.children[0].textContent, 'Liidit');
  assert.equal(header.children[1].children[0], content);
});
test('headers support optional fields and actions', () => {
  const button = new MockNode('button');
  assert.equal(PageHeader({ title: 'Myynti' }).children.length, 1);
  const header = PageHeader({ title: 'Myynti', subtitle: 'Tänään', buttons: [button] });
  assert.equal(header.children[0].children[0].tagName, 'h1');
  assert.equal(header.children[0].children[1].textContent, 'Tänään');
  assert.equal(header.children[1].children[0], button);
});
test('stat tiles preserve zero and support safe native links and tones', () => {
  const stat = StatTile({ label: 'Liidit', value: 0, hint: 'Tänään', tone: 'danger' });
  assert.equal(stat.tagName, 'div');
  assert.equal(stat.children[1].textContent, '0');
  assert.equal(stat.dataset.tone, 'danger');
  const link = StatTile({ label: 'Kaupat', value: 10, link: '#companies', tone: 'accent' });
  assert.equal(link.tagName, 'a');
  assert.equal(link.href, 'https://respondoai.fi/sales#companies');
  assert.throws(() => StatTile({ link: 'javascript:alert(1)' }), /Unsupported/);
  assert.equal(StatTile({ tone: 'unknown' }).dataset.tone, 'neutral');
});
test('pill tones and empty state actions', () => {
  for (const tone of ['neutral', 'accent', 'danger', 'warn', 'good']) {
    assert.equal(Pill({ label: 'Tila', tone }).dataset.tone, tone);
  }
  const button = new MockNode('button');
  const empty = EmptyState({ title: 'Ei liidejä', hint: 'Lisää yritys', button });
  assert.equal(empty.children[2].children[0], button);
  assert.equal(EmptyState({ title: 'Ei liidejä' }).children.length, 1);
});
test('AI notice and loading have accessible semantics', () => {
  const notice = AiNotice({ error: new Error('<script>'), lang: 'en' });
  assert.equal(notice.attributes.role, 'alert');
  assert.equal(notice.children[0].textContent, 'The AI step could not run.');
  assert.ok(notice.children.every(child => !child.textContent.includes('<script>')));
  assert.match(notice.children[1].textContent, /credits/);
  assert.match(AiNotice({error:'429 quota exceeded',lang:'en'}).children[1].textContent,/quota/);
  assert.equal(AiNotice({ error: 'Kiintiö' }).children[0].textContent, 'Tekoälytoimintoa ei voitu suorittaa.');
  const loading = LoadingSpinner();
  assert.equal(loading.attributes.role, 'status');
  assert.equal(loading.children[0].attributes['aria-hidden'], 'true');
});
test('shared styles are loaded and cover every primitive and reduced motion', async () => {
  const css = await readFile(new URL('../public/sales-design-system.css', import.meta.url), 'utf8');
  const html = await readFile(new URL('../public/sales.html', import.meta.url), 'utf8');
  assert.match(html, /sales-design-system\.css/);
  for (const selector of ['sales-card', 'sales-card-header', 'sales-page-header', 'sales-stat-tile', 'sales-pill', 'sales-empty-state', 'sales-ai-notice', 'sales-loading']) assert.ok(css.includes('.' + selector));
  assert.match(css, /prefers-reduced-motion/);
});
