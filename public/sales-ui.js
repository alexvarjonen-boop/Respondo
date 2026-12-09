/* Respondo Sales: dependency-free DOM components. */
const node = (tag, className = '', text) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined && text !== null) element.textContent = String(text);
  return element;
};
function appendContent(element, content) {
  if (Array.isArray(content)) content.forEach(item => appendContent(element, item));
  else if (content !== undefined && content !== null && content !== false) {
    element.append(content instanceof Node ? content : document.createTextNode(String(content)));
  }
  return element;
}
function withClass(element, className) {
  if (className) element.classList.add(...String(className).trim().split(/\s+/).filter(Boolean));
  return element;
}
function toneOf(tone, choices) {
  return choices.includes(tone) ? tone : 'neutral';
}
function safeHref(href) {
  const value = String(href).trim();
  if (!value) throw new TypeError('A tile link cannot be empty.');
  const url = new URL(value, document.baseURI);
  if (!['http:', 'https:'].includes(url.protocol)) throw new TypeError('Unsupported tile link protocol.');
  return url.href;
}

export function Card({ children, className = '' } = {}) {
  return appendContent(withClass(node('section', 'sales-card surface-elevated hairline-top'), className), children);
}

export function CardHeader({ title, right } = {}) {
  const header = node('div', 'sales-card-header');
  header.append(node('h2', 'sales-card-title', title));
  if (right !== undefined && right !== null) header.append(appendContent(node('div', 'sales-card-header-right'), right));
  return header;
}

export function PageHeader({ title, subtitle, buttons } = {}) {
  const header = node('div', 'sales-page-header');
  const copy = node('div', 'sales-page-copy');
  copy.append(node('h1', 'sales-page-title', title));
  if (subtitle) copy.append(node('p', 'sales-page-subtitle', subtitle));
  header.append(copy);
  if (buttons && (!Array.isArray(buttons) || buttons.length)) {
    header.append(appendContent(node('div', 'sales-page-actions'), buttons));
  }
  return header;
}

export function StatTile({ label, value, hint, link, tone = 'neutral' } = {}) {
  const tile = node(link ? 'a' : 'div', 'sales-card sales-stat-tile surface-elevated hairline-top');
  tile.dataset.tone = toneOf(tone, ['neutral', 'accent', 'danger']);
  if (link) {
    tile.href = safeHref(link);
    tile.classList.add('sales-stat-link');
  }
  tile.append(node('div', 'eyebrow sales-stat-label', label), node('div', 'sales-stat-value', value));
  if (hint !== undefined && hint !== null) tile.append(node('div', 'sales-stat-hint', hint));
  return tile;
}

export function Pill({ label, tone = 'neutral' } = {}) {
  const pill = node('span', 'sales-pill', label);
  pill.dataset.tone = toneOf(tone, ['neutral', 'accent', 'danger', 'warn', 'good']);
  return pill;
}

export function EmptyState({ title, hint, button } = {}) {
  const panel = node('section', 'sales-empty-state');
  panel.append(node('h2', 'sales-empty-title', title));
  if (hint) panel.append(node('p', 'sales-empty-hint', hint));
  if (button) panel.append(appendContent(node('div', 'sales-empty-action'), button));
  return panel;
}

const aiCopy = {
  fi: ['Tekoälytoimintoa ei voitu suorittaa.', 'Jos virhe koskee käyttökiintiötä tai krediittejä, tarkista integraation asetukset tai odota kiintiön palautumista. Sovelluksen muut toiminnot ovat edelleen käytettävissä.'],
  en: ['The AI step could not run.', 'If this mentions credits, check the integration quota or wait for the reset. Everything else in the app keeps working.'],
  sv: ['AI-steget kunde inte köras.', 'Om felet gäller krediter eller en användningskvot, kontrollera integrationens inställningar eller vänta tills kvoten återställs. Appens övriga funktioner är fortfarande tillgängliga.']
};

export function AiNotice({ error, lang = 'fi' } = {}) {
  const copy = aiCopy[lang] || aiCopy.fi;
  const panel = node('div', 'sales-ai-notice');
  panel.setAttribute('role', 'alert');
  panel.append(node('div', 'sales-ai-notice-title', copy[0]));
  const detail = error && typeof error === 'object' && 'message' in error ? error.message : error;
  // Avoid exposing raw provider errors, stack traces or credentials in the UI.
  const message = /credit|quota|rate.limit|429/i.test(String(detail ?? '')) ? ({fi:'Käyttökiintiö voi olla täynnä.',en:'The usage quota may have been reached.',sv:'Användningskvoten kan vara uppnådd.'}[lang] || 'The usage quota may have been reached.') : '';
  if (message !== undefined && message !== null && String(message).trim()) {
    panel.append(node('p', 'sales-ai-notice-message', message));
  }
  panel.append(node('p', 'sales-ai-notice-hint', copy[1]));
  return panel;
}

export function LoadingSpinner({ label = 'Ladataan' } = {}) {
  const panel = node('div', 'sales-loading');
  panel.setAttribute('role', 'status');
  panel.setAttribute('aria-live', 'polite');
  const spinner = node('span', 'sales-spinner');
  spinner.setAttribute('aria-hidden', 'true');
  panel.append(spinner, node('span', 'sales-loading-label', label));
  return panel;
}
