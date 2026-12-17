import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const server=fs.readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
const app=fs.readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const widget=fs.readFileSync(new URL('../public/widget.js',import.meta.url),'utf8');
const styles=fs.readFileSync(new URL('../public/styles.css',import.meta.url),'utf8');

test('unanswered preview chats offer and save localized customer messages',()=>{
  const start=server.indexOf("app.post('/api/public/demo-chat'");
  const end=server.indexOf("app.post('/api/public/demo-lead'",start);
  const demoBlock=server.slice(start,end);
  assert.ok(start>=0&&end>start);
  assert.match(demoBlock,/Jätä alle nimesi ja puhelinnumerosi tai sähköpostisi/);
  assert.match(demoBlock,/canLeaveContact:\s*Boolean\(handoff\)/);
  assert.doesNotMatch(demoBlock,/Lisää oikea vastaus kerran/);

  assert.match(server,/app\.post\('\/api\/public\/demo-lead'/);
  assert.match(server,/INSERT INTO leads\(id,tenant_id,visitor_ref,name,email,phone,message,status\)/);

  assert.match(app,/function showPreviewLeadForm\(chat, question, answerLang=currentLang\(\)\)/);
  const calls=app.match(/showPreviewLeadForm\(chat/g)||[];
  assert.ok(calls.length>=2,'legacy demo keeps its contact form');
  assert.match(app,/script\.dataset\.previewTarget=previewHost\.id/);
  assert.match(widget,/previewHost\.appendChild\(root\)/);
  assert.match(widget,/if\(!isPreview\)return nativeFetch\(url,options\)/);
  assert.match(widget,/endpoint==='\/action-request'\|\|endpoint==='\/lead'/);
  assert.match(server,/app\.get\('\/api\/app\/widget-preview\/:slug\/widget-token',auth,ownerOnly,subscribed,publicReadLimiter/);
  assert.match(server,/t\.owner_user_id=\$1 AND t\.id=active_tenant_for_user\(\$1\) AND t\.slug=\$2/);
  assert.match(app,/result\.language\|\|currentLang\(\)/);
  assert.match(app,/textarea name="message"/);
  assert.match(app,/\/api\/public\/demo-lead/);
  assert.match(styles,/\.preview-leadbox\{/);
});
