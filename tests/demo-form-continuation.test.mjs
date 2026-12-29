import test from 'node:test';
import assert from 'node:assert/strict';
import {demoFormReply} from '../demo-form-continuation.mjs';
import {websiteFormRows,extractWebsiteForms} from '../website-forms.mjs';
const url='https://moving.example.test/yhteystiedot';
const html='<h2>Tarjouspyyntö</h2><form id="quote">'+Array.from({length:80},(_,i)=>'<label>Item '+i+'<input required></label>').join('')+'</form>';
const rows=websiteFormRows({url,websiteForms:extractWebsiteForms(html,url)});
const opts={secret:'unit-only',scope:'preview-A',rows,lang:'fi',now:1};
const run=(token,message,extra={})=>demoFormReply({...opts,token,message,...extra});
const start=()=>run(null,'haluan tarjouksen muutosta');
test('the public demo retains all 80 fields without sending history or a real lead',()=>{
 let r=start();
 for(let i=0;i<80;i++){
  assert.ok(r.answer.includes('Item '+i+'?'),r.answer);
  assert.ok(r.formToken);
  assert.ok(!r.formToken.includes('Testivastaus'));
  assert.equal(r.lead,undefined);
  r=run(r.formToken,'Testivastaus '+i);
 }
 assert.match(r.answer,/80\. Item 79: Testivastaus 79/);
 r=run(r.formToken,'korjaa 2');
 r=run(r.formToken,'Uusi arvo');
 assert.ok(r.answer.includes('Item 1: Uusi arvo'));
 r=run(r.formToken,'kyllä');
 assert.equal(r.formToken,null);
 assert.equal(r.lead,undefined);
 assert.match(r.answer,/ei lähetetty/);
});
test('a different import, expiry, revoked fields and invalid tokens never reuse answers',()=>{
 const token=run(start().formToken,'Private value').formToken;
 for(const extra of [{scope:'preview-B'},{now:1800002},{rows:rows.slice(1)},{token:token+'xx'},{secret:'other'}]){
  const r=run(token,'yes',extra);
  assert.equal(r.formToken,null);
  assert.doesNotMatch(r.answer,/Private value/);
  assert.match(r.answer,/Mitään ei lähetetty/);
 }
 assert.equal(run(token,'peruuta').formToken,null);
 assert.equal(run(null,'Miten tarjous toimii?'),null);
});
