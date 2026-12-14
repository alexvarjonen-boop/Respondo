import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const app = readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');

test('public header has branding, language flags and direct sign-in link', () => {
  const start=app.indexOf('function nav() {');
  const end=app.indexOf('function bindHomeHeroActions()',start);
  const nav=app.slice(start,end);
  assert.ok(start>=0 && end>start);
  assert.match(nav,/\$\{logo\(\)\}/);
  assert.match(nav,/\$\{languageSwitch\(\)\}/);
  assert.doesNotMatch(nav,/nav-home-scroll-trial|nav-login-btn|apple-menu-toggle|apple-nav-overlay/);
  assert.doesNotMatch(app,/publicFooterNavigationMarkup/);
  assert.doesNotMatch(app,/data-open-site-assistant/);
  assert.match(nav,/class="public-header-login"/);
  assert.match(nav,/href="\/kirjaudu\?lang=\$\{currentLang\(\)\}"/);
});

test('login card has no repeated welcome heading and keeps all sign-in methods', () => {
  const start = app.indexOf('function login() {');
  const end = app.indexOf('function agentLoginDialog()', start);
  const login = app.slice(start, end);
  assert.ok(start >= 0 && end > start);
  const cardStart = login.indexOf('<form class="formcard premium-form login-card"');
  const cardEnd = login.indexOf('</form>', cardStart);
  const card = login.slice(cardStart,cardEnd);
  assert.match(card, /<div class="form-head"><span>\$\{appText\('KIRJAUDU','LOGGA IN','LOG IN'\)\}<\/span><\/div>/);
  assert.doesNotMatch(card, /Tervetuloa takaisin|Välkommen tillbaka|Welcome back/);
  assert.match(card, /socialAuthButtons\('login'\)/);
  assert.match(card, /name="email"/);
  assert.match(card, /name="password"/);
  assert.match(card, /type="submit"/);
});

test('employee login card has its own column and bounded readable headings', () => {
  const css = readFileSync(new URL('../public/login-page-refinement.css', import.meta.url), 'utf8');
  const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  assert.match(html, /login-page-refinement\.css\?v=20261011-login-card-layout-v1/);
  assert.match(css, /\.login-layout > \.agent-login-card\s*\{[^}]*grid-column:\s*2/s);
  assert.match(css, /@media\s*\(max-width:\s*900px\)/);
  assert.match(css, /\.agent-login-card \.form-head\s*\{[^}]*flex-direction:\s*column/s);
  assert.match(css, /\.agent-login-card \.form-head > b\s*\{[^}]*overflow-wrap:\s*break-word/s);
  assert.match(css, /\.agent-login-card \.agent-login-fields \.checkout-button\s*\{[^}]*white-space:\s*normal/s);
});

 test('cinematic login preserves recovery and staff controls, and has isolated responsive styles',()=>{const login=app.slice(app.indexOf('function login()'),app.indexOf('function agentLoginDialog()'));assert.match(login,/respondo-auth-shell/);assert.match(login,/id="showAgentLogin" aria-expanded="false" aria-controls="agentLoginPanel"/);assert.match(login,/id="agentLoginPanel" hidden/);for(const id of ['showPasswordReset','passwordResetRequestPanel','passwordResetConfirmPanel','confirmPasswordReset','requestPasswordReset','agentUsername','agentPassword','submitAgentLogin','msg'])assert.ok(login.includes('id="'+id+'"'));assert.doesNotMatch(login,/\$\{nav\(\)\}|\$\{footer\(\)\}/);assert.match(login,/login-reset-mode/);const css=readFileSync(new URL('../public/cinematic-login.css',import.meta.url),'utf8');assert.match(css,/\.respondo-auth-shell \[hidden\]/);assert.match(css,/@media\(max-width:480px\)/);});

test('login stack is isolated from legacy grids and staff login is above the customer form',()=>{const login=app.slice(app.indexOf('function login()'),app.indexOf('function agentLoginDialog()'));assert.match(login,/class="respondo-auth-stack"/);assert.doesNotMatch(login,/class="container login-layout"|class="login-copy"/);assert.ok(login.indexOf('id="showAgentLogin"')<login.indexOf('id="login"'));assert.ok(login.indexOf('id="agentLoginPanel"')<login.indexOf('id="login"'));const css=readFileSync(new URL('../public/cinematic-login.css',import.meta.url),'utf8');assert.match(css,/\.respondo-auth-stack\{[^}]*display:flex!important;flex-direction:column!important/);assert.match(css,/max-width:440px!important/);});
