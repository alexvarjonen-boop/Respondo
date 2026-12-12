import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('account security inputs cannot stretch with the password meter',()=>{
  const css=read('public/workspace-customer-contrast.css');
  const app=read('public/app.js');
  const html=read('public/index.html');
  assert.match(app, /id="accountPasswordForm" class="formgrid"/);
  assert.match(app, /name="newPassword"[^>]+data-customer-password/);
  assert.match(css, /#account-security :is\(#accountEmailForm,#accountPasswordForm\) > \.field\s*\{[^}]*align-self:start!important/);
  assert.match(css, /#account-security :is\(#accountEmailForm,#accountPasswordForm\) > \.field > input\s*\{[^}]*height:48px!important;[^}]*max-height:48px!important;[^}]*flex:0 0 48px!important/);
  assert.match(css, /@media\(max-width:760px\)\s*\{\s*#app #account-security :is\(#accountEmailForm,#accountPasswordForm\)\s*\{\s*grid-template-columns:minmax\(0,1fr\)!important/);
  assert.match(html,/workspace-customer-contrast\.css\?v=[^"]*account-fields-v1/);
});

test('confirmation sits beside the new password rather than below the strength panel on desktop',()=>{
  const css=read('public/workspace-customer-contrast.css');
  assert.match(css, /grid-template-areas:\s*"current current"\s*"new confirm"\s*"submit submit"\s*"message message"!important/);
  assert.match(css, /input\[name="confirmPassword"\]\)\s*\{grid-area:confirm!important/);
  assert.match(css, /grid-template-areas:"current" "new" "confirm" "submit" "message"!important/);
});
