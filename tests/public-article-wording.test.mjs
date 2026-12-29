import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {generateGroundedAnswer,respondoProductFaqMatch} from '../server.mjs';
import {localAiBridge} from '../local-ai-bridge.mjs';
import {articlePlan,fitsFocus} from '../conversation-focus.mjs';
import {publicWordingKey,readWording,rememberWording} from '../public-article-cache.mjs';
import {observeReplies,noteCached} from '../answer-routing-metrics.mjs';

const intro='Tarjoamme yrityksille verkkosivuille asennettavan AI-asiakaspalvelubotin, joka vastaa asiakkaiden kysymyksiin.';
const article=respondoProductFaqMatch('mitä teette','fi',[]);
const plan=articlePlan(article,'fi','mitä teette',[]);
function pilot(t,output){
 const old=process.env.RESPONDO_LOCAL_AI_PUBLIC_PILOT;
 process.env.RESPONDO_LOCAL_AI_PUBLIC_PILOT='true';
 t.after(()=>{if(old===undefined)delete process.env.RESPONDO_LOCAL_AI_PUBLIC_PILOT;else process.env.RESPONDO_LOCAL_AI_PUBLIC_PILOT=old;});
 t.mock.method(localAiBridge,'modelReady',()=>true);
 return t.mock.method(localAiBridge,'generate',async()=>JSON.stringify({answer:output()}));
}
function ask(tenantId,previewHybridTrace={},allowLocalAi=true){
 return generateGroundedAnswer({lang:'fi',tenantId,message:'mitä teette',article,rows:[],previewHybridTrace,allowLocalAi,
 history:[{question:'private visitor name',answer:'private address'}]});
}
test('only canonical public evidence can be reused within the same tenant and locale',()=>{
 const key=publicWordingKey(plan,'fi','cache-test');
 assert.ok(key);
 rememberWording(key,intro,1000);
 assert.equal(readWording(key,1001),intro);
 assert.equal(readWording(publicWordingKey(plan,'sv','cache-test'),1001),'');
 assert.equal(readWording(publicWordingKey(plan,'fi','other'),1001),'');
 assert.equal(readWording(publicWordingKey({...plan,row:{...plan.row,answer:'Uusi kuvaus.'}},'fi','cache-test'),1001),'');
 assert.equal(readWording(key,601000),'');
 for(const changes of [{approved:false},{source_type:'website'},{source_type:'manual'},{id:'respondo-faq-pricing'},{answer:'999 €'},{answer:'https://example.org'}]){
  assert.equal(publicWordingKey({...plan,row:{...plan.row,...changes}},'fi','cache-test'),'');
 }
});
test('repeated approved claim avoids generation, without replaying metadata or private text',async t=>{
 const generate=pilot(t,()=>intro);
 const r=await ask('approved');
 assert.equal(r.answer,intro);
 assert.equal(r.intent,'Keskusteleva AI (Ollama)');
 const prompts=generate.mock.calls[0].arguments[0];
 assert.match(prompts[0].content,/suomeksi/);
 assert.doesNotMatch(JSON.stringify(prompts),/private|visitor|address/i);
 r.selected[0].answer='corrupt saved object';
 const trace={};
 const cached=await ask('approved',trace);
 assert.equal(trace.reason,'verified_wording_cache');
 assert.equal(cached.answer,intro);
 assert.deepEqual(cached.sourceIds,[article.id]);
 assert.doesNotMatch(cached.selected[0].answer,/corrupt/);
 assert.equal(generate.mock.callCount(),1);
 assert.notEqual((await ask('approved',{},false)).answer,intro);
 assert.equal((await ask('independent')).intent,'Keskusteleva AI (Ollama)');
 assert.equal(generate.mock.callCount(),2);
});
test('neither rejected model answers nor the offline fallback are cached as model wording',async t=>{
 let answer='Tilaus maksaa 888 €.';
 const generate=pilot(t,()=>answer);
 const r=await ask('rejected');
 assert.doesNotMatch(r.answer,/888/);
 answer=intro;
 assert.equal((await ask('rejected')).answer,intro);
 assert.equal(generate.mock.callCount(),2);
});
test('time available and time spent are different claims in all three languages',()=>{
 for(const [lang,anchor,why,wrong,right] of [
  ['sv','Vad gör ni?','Varför?','ditt team har mindre tid','ditt team lägger mindre tid'],
  ['en','What do you do?','Why?','your team has less time','your team spends less time'],
  ['fi','mitä teette','miksi','tiimilläsi on vähemmän aikaa','tiimiltäsi kuluu vähemmän aikaa']
 ]){
  const history=[{question:anchor,answer:''}];
  const p=articlePlan(respondoProductFaqMatch(why,lang,history),lang,why,history);
  assert.ok(p.result.answer.includes(right));
  assert.equal(fitsFocus(p.result.answer,p,lang),true);
  assert.equal(fitsFocus(p.result.answer.replace(right,wrong),p,lang),false);
 }
});
test('a cache hit is reported separately from a new Ollama call',async t=>{
 const old=process.env.NODE_ENV;
 process.env.NODE_ENV='production';
 t.after(()=>{process.env.NODE_ENV=old;});
 const info=t.mock.method(console,'info',()=>{});
 for(const answer of [intro,'replacement']){
  const res=Object.assign(new EventEmitter(),{statusCode:200,json(){this.emit('finish');}});
  await observeReplies({method:'POST',path:'/api/public/respondo-assistant/chat'},res,async()=>{
   noteCached(intro);
   res.json({answer});
  });
 }
 assert.deepEqual(info.mock.calls.map(x=>x.arguments[0]),['RESPONDO_REPLY channel=site engine=cached','RESPONDO_REPLY channel=site engine=bypass']);
});
