import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const widget=readFileSync(new URL('../public/widget.js',import.meta.url),'utf8');
const server=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');

test('floating chat launcher is a single message bubble while tenant identity stays in the conversation header',()=>{
  assert.match(widget,/class="launcher-avatar"/);
  assert.match(widget,/class="launcher-name"/);
  assert.match(widget,/class="launcher-subtitle"/);
  assert.match(widget,/launcherName\.textContent = botDisplayName/);
  assert.doesNotMatch(widget,/launcherAvatar\.innerHTML\s*=\s*botAvatar/);
  assert.match(widget,/\.wrap \.launcher\{width:56px;height:56px/);
  assert.match(widget,/\.wrap \.launcher \.launcher-copy,[^\n]+display:none!important/);
  assert.match(widget,/<span class="launcher-avatar" aria-hidden="true"><svg viewBox="0 0 24 24"/);
  assert.match(widget,/name\.textContent = botDisplayName/);
  assert.match(widget,/mark\.innerHTML = botAvatar/);
  assert.doesNotMatch(widget,/class="launcher-label"/);
  assert.doesNotMatch(widget,/class="launcher-dot"/);
});

test('launcher branding comes from active tenant settings, not hardcoded Viheri metadata',()=>{
  assert.match(server,/name: tenant\.bot_name \|\| 'RESPONDO AI'/);
  assert.match(server,/avatar: tenant\.bot_avatar \|\| 'robot-1'/);
  assert.match(widget,/widgetAvatarMarkup\(data\.avatar \|\| 'robot-1'\)/);
  assert.ok(widget.includes('data:image') && widget.includes('base64'), 'uploaded profile images must be supported');
  assert.doesNotMatch(widget,/launcherName\.textContent = ['"]viheri/i);
});

test('launcher is accessible, keyboard operable, responsive and exposes open state',()=>{
  assert.match(widget,/aria-controls="respondo-chat-panel"/);
  assert.match(widget,/aria-expanded="false"/);
  assert.match(widget,/launcher\.setAttribute\('aria-expanded',String\(open\)\)/);
  assert.match(widget,/launcher:focus-visible/);
  assert.match(widget,/\.launcher-avatar svg,\.launcher-avatar img/);
  assert.match(widget,/max-width:min\(290px,calc\(100vw - 36px\)\)/);
  assert.match(widget,/prefers-reduced-motion/);
});

test('launcher status reflects active and inactive chat sessions',()=>{
  assert.match(widget,/launcher\.classList\.add\('ready'\)/);
  assert.match(widget,/launcher\.classList\.remove\('ready'\)/);
  assert.match(widget,/launcherSubtitle\.textContent = t\('Valmis auttamaan'/);
  assert.match(widget,/launcherSubtitle\.textContent = t\('Ei käytettävissä'/);
});
