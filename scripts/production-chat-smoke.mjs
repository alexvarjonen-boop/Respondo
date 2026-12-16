// Production read-only configuration and synthetic chatbot smoke. No account
// creation, lead submission, actual checkout, customer traffic or tokens in logs.
import {randomUUID} from 'node:crypto';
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
// Only use Respondo's own smoke widget. Its follow-ups must work with
// server-side history alone. The website receives the prior browser turns.
for(const client of ['site','widget'])for(const [lang,...dialogue] of [
  ['fi',['mitä teette',/asiakaspalvelubot/i],['miksi',/samoihin|iltaisin|viikonloppui|vähemmän/i]],
  ['sv',['Vad gör ni?',/kundtjänstbot/i],['Varför?',/samma|mindre tid|kvällar|helger/i]],
  ['en',['What do you do?',/chatbot/i],['Why?',/less time|same questions|evenings|weekends|repetitive/i]]
]){
  const history=[],visitorRef='release-'+randomUUID();
  for(const [message,pattern] of dialogue){
    const widget=client==='widget';
    const start=Date.now();
    const body=widget?{message,lang,visitorRef,widgetToken:init.token,pageContext:{url:origin+'/',title:'Respondo automated release smoke'}}:{message,lang,history};
    const result=await request((widget?base:'/api/public/respondo-assistant')+'/chat',{method:'POST',body});
    const {answer,handoff,intent,actions=[],products=[]}=result;
    const turn={client,lang,message,answer,intent,handoff,actions:actions.map(x=>x.type),cards:products.length,ms:Date.now()-start};
    console.log('TURN '+JSON.stringify(turn));
    assert.equal(handoff,false);
    assert.ok(answer.length<=210&&turn.ms<20000);
    assert.match(answer,pattern);
    assert.doesNotMatch(answer,/kirjoita verkkosivustosi|enter your website|ange din webbplats|https?:|@/i);
    assert.equal(turn.cards,0);
    assert.ok(!turn.actions.some(x=>x==='product'||x==='catalog'));
    history.push({question:message,answer});
  }
}
console.log('Production chatbot smoke PASS: actual first-party widget and public assistant, languages '+checks.join(', ')+', valid widget token, invalid token rejected, billing config unchanged.');
