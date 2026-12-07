import test from 'node:test';
import assert from 'node:assert/strict';
import { createLocalAiBridge } from '../local-ai-bridge.mjs';
import { isRespondoCustomerValueQuestion } from '../respondo-capability-intent.mjs';
import { conversationalFacts } from '../conversational-ai.mjs';

const token = 'a'.repeat(48);
function harness(options = {}) {
  const bridge = createLocalAiBridge({ token, timeoutMs: 25, ...options });
  let handler;
  bridge.register({ post(path, fn) { if (path === '/api/internal/local-ai/poll') handler = fn; } });
  assert.equal(typeof handler, 'function');
  function poll(body = {}, authorization = 'Bearer ' + token) {
    let output;
    handler({ body, headers: { authorization } }, {
      set() {}, sendStatus(status) { output = { status }; return output; },
      json(data) { output = data; return data; },
    });
    return output;
  }
  return { bridge, poll };
}
test('disabled and unauthorized workers cannot receive jobs', async () => {
  const { bridge, poll } = harness({ token: '' });
  assert.equal(poll().status, 404);
  assert.equal(await bridge.choose('What is included?', ['one','two']), null);
  const active = harness();
  assert.equal(active.poll({}, 'Bearer invalid').status, 401);
  assert.equal(await active.bridge.choose('What is included?', ['one','two']), null);
});
test('online worker selects only a valid candidate and cannot double-claim', async () => {
  const { bridge, poll } = harness();
  assert.deepEqual(poll(), { job: null });
  const result = bridge.choose('What is included?', ['one','two']);
  const { job } = poll();
  assert.deepEqual(job.candidates, ['one','two']);
  assert.deepEqual(poll(), { job: null });
  poll({ id: job.id, index: 1 });
  assert.equal(await result, 1);
});
test('offline, busy, timeout and invalid index fall back', async () => {
  let clock = 0;
  const { bridge, poll } = harness({ now: () => clock });
  poll();
  clock = 5000;
  assert.equal(await bridge.choose('What is included?', ['one','two']), null);
  poll();
  const first = bridge.choose('What is included?', ['one','two']);
  assert.equal(await bridge.choose('Another question?', ['one','two']), null);
  assert.equal(await first, null);
  const second = bridge.choose('What is included?', ['one','two']);
  const { job } = poll();
  poll({ id: job.id, index: 999 });
  assert.equal(await second, null);
});
test('possible identifiers are rejected before creating a job', async () => {
  const { bridge, poll } = harness();
  poll();
  assert.equal(await bridge.choose('My email is a@example.com', ['one','two']), null);
  assert.equal(await bridge.choose('My order is 123456', ['one','two']), null);
  assert.deepEqual(poll(), { job: null });
});

test('conversation jobs require an upgraded authenticated worker and return a bounded response',async()=>{
  const {bridge,poll}=harness();
  const messages=[{role:'system',content:'Respond with JSON.'},{role:'user',content:'Test only.'}];
  const schema={type:'object',properties:{answer:{type:'string'}}};
  poll();
  assert.equal(bridge.modelReady(),false);
  assert.equal(await bridge.generate(messages,schema),null);
  poll({protocol:2});
  assert.equal(bridge.modelReady(),true);
  const pending=bridge.generate(messages,schema);
  assert.equal(await bridge.generate(messages,schema),null);
  assert.deepEqual(poll({protocol:1}),{job:null});
  const {job}=poll({protocol:2});
  assert.equal(job.kind,'generate');
  assert.deepEqual(job.messages,messages);
  assert.equal(poll({id:job.id,output:'wrong'},'Bearer wrong').status,401);
  poll({protocol:2,id:job.id,output:'{"answer":"OK"}'});
  assert.equal(await pending,'{"answer":"OK"}');
});
test('conversation abort clears pending work and oversized replies are rejected',async()=>{
  const {bridge,poll}=harness();
  const messages=[{role:'system',content:'Test'},{role:'user',content:'Test'}];
  const schema={type:'object'};
  poll({protocol:2});
  const controller=new AbortController();
  const p=bridge.generate(messages,schema,controller.signal);
  controller.abort();
  assert.equal(await p,null);
  assert.deepEqual(poll({protocol:2}),{job:null});
  const q=bridge.generate(messages,schema);
  const {job}=poll({protocol:2});
  poll({protocol:2,id:job.id,output:'a'.repeat(3001)});
  assert.equal(await q,null);
});

test('local conversational context excludes private, unapproved and non-first-party seed facts',()=>{
  const rows=[
    {id:'web',source_type:'website',source_url:'https://example.com/services',approved:true,title:'Window cleaning',answer:'We clean residential windows.'},
    {id:'private',source_type:'manual',approved:true,title:'Private knowledge',answer:'Internal service details are not public.'},
    {id:'draft',source_type:'website',source_url:'https://example.com',approved:false,title:'Draft service',answer:'We offer unapproved services.'},
    {id:'seed',source_type:'respondo_seed',approved:true,title:'Chatbot',answer:'The assistant uses approved website information.'},
    {id:'personal',source_type:'website',source_url:'https://example.com',approved:true,title:'Employee contact',answer:'Email example@example.com for more information.'}
  ];
  const env={RESPONDO_LOCAL_AI_PROVIDER:'1',RESPONDO_CONVERSATIONAL_AI_INCLUDE_MANUAL:'1'};
  assert.deepEqual(conversationalFacts(rows,'How does window cleaning work?',env).map(f=>f.row.id),['web']);
  assert.deepEqual(new Set(conversationalFacts(rows,'How does the chatbot work?',{...env,RESPONDO_LOCAL_AI_FIRST_PARTY:'1'}).map(f=>f.row.id)),new Set(['web','seed']));
});

test('hybrid protocol v3 provides bounded fast and deep job budgets',async()=>{
 const {bridge,poll}=harness();poll({protocol:3});assert.equal(bridge.modelReady(),true);
 const messages=[{role:'system',content:'Test'},{role:'user',content:'Test'}];const schema={type:'object'};
 for(const [tier,budgetMs] of [['fast',12000],['deep',16000]]){
 const pending=bridge.generate(messages,schema,undefined,tier);const {job}=poll({protocol:3});assert.equal(job.tier,tier);assert.equal(job.budgetMs,budgetMs);poll({protocol:3,id:job.id,output:'{}'});assert.equal(await pending,'{}');}
});
test('colloquial business benefit questions match first-party customer value',()=>{
 assert.equal(isRespondoCustomerValueQuestion('Miten teijän botti käytännös auttais mun yritystä?'),true);
 assert.equal(isRespondoCustomerValueQuestion('How would the bot help my business?'),true);
 assert.equal(isRespondoCustomerValueQuestion('Paljonko botti maksaa mun yritykselle?'),false);
});

test('three invalid worker replies open a circuit and healthy retry closes it',async()=>{
 let clock=100;
 const {bridge,poll}=harness({now:()=>clock});
 const messages=[{role:'system',content:'Test'},{role:'user',content:'Test'}],schema={type:'object'};
 poll({protocol:3});
 for(let i=0;i<3;i++){const p=bridge.generate(messages,schema);const {job}=poll({protocol:3});assert.ok(job);poll({protocol:3,id:job.id,output:''});assert.equal(await p,null);}
 assert.equal(bridge.status().coolingDown,true);
 const diagnostics={};assert.equal(await bridge.generate(messages,schema,undefined,'fast',diagnostics),null);assert.equal(diagnostics.bridge,'worker_cooldown');
 assert.deepEqual(poll({protocol:3}),{job:null});
 clock+=30000;poll({protocol:3});const retry=bridge.generate(messages,schema);const {job}=poll({protocol:3});poll({protocol:3,id:job.id,output:'{}'});
 assert.equal(await retry,'{}');assert.equal(bridge.status().coolingDown,false);
});
test('client cancellations do not penalize the shared worker',async()=>{
 const {bridge,poll}=harness();
 const messages=[{role:'system',content:'Test'},{role:'user',content:'Test'}],schema={type:'object'};
 poll({protocol:3});
 for(let i=0;i<4;i++){const controller=new AbortController();const p=bridge.generate(messages,schema,controller.signal);controller.abort();assert.equal(await p,null);}
 assert.equal(bridge.status().coolingDown,false);
});
