// Production read-only configuration and synthetic chatbot smoke. No account
// creation, lead submission, actual checkout, customer traffic or tokens in logs.
import assert from 'node:assert/strict';
const origin='https://respondoai.fi';
const slug=process.env.RESPONDO_SMOKE_WIDGET_SLUG||'aa-790593';
assert.match(slug,/^[a-z0-9-]+$/);
const base='/api/public/'+slug;
async function request(path,{method='GET',body,status=200,headers={}}={}){
  const res=await fetch(new URL(path,origin),{method,redirect:'error',headers:{origin,'content-type':'application/json','user-agent':'Respondo-Release-Verification/1.0',...headers},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(20000)});
  assert.equal(res.status,status,method+' '+path+' expected '+status+', received '+res.status);
  return status===200?await res.json():null;
}
const health=await request('/api/health');
assert.equal(health.ok,true);assert.equal(health.database,true);
const config=await request('/api/public/config');
assert.equal(config.brand,'RESPONDO AI');assert.equal(config.monthlyNet,250);assert.equal(config.yearlyNet,200);
const init=await request(base+'/widget-token?lang=fi');
assert.ok(typeof init.token==='string'&&init.token.length>30);
await request(base+'/chat',{method:'POST',body:{message:'Paljonko Respondo AI maksaa?',lang:'fi'},status:403});
const checks=[];
for(const [lang,message] of [['fi','Paljonko Respondo AI maksaa kuukaudessa?'],['sv','Vad kostar Respondo AI per månad?'],['en','What does Respondo AI cost per month?']]){
  const body={lang,message,widgetToken:init.token,pageContext:{url:origin+'/',title:'Respondo automated release smoke'}};
  const result=await request(base+'/chat',{method:'POST',body});
  assert.equal(result.handoff,false,lang+' chatbot handed off a published price');
  assert.match(String(result.answer),/\b250\b/,lang+' did not give verified monthly price');
  const publicResult=await request('/api/public/respondo-assistant/chat',{method:'POST',body:{lang,message}});
  assert.equal(publicResult.handoff,false,lang+' public assistant handed off');
  assert.match(String(publicResult.answer),/\b250\b/);
  checks.push(lang);
}
console.log('Production chatbot smoke PASS: actual first-party widget and public assistant, languages '+checks.join(', ')+', valid widget token, invalid token rejected, billing config unchanged.');
