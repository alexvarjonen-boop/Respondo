import test from 'node:test';
import assert from 'node:assert/strict';
import {PERFORMANCE_TASK,PERFORMANCE_SCHEMA,flattenPerformanceStats,makePerformancePrompt,validatePerformanceResult,generatePerformanceJson,performanceInsight} from '../sales-performance-insight.mjs';
const actor={id:'seller-a',admin:false};
const stats={calls:20,demos:4,paid:0,quoted:{monthly:250,known:1}};
const result={observations:['There were 20 calls.','There were 4 demos.','There were 0 paid conversions.'],actions:['Review call notes.','Prepare tailored demos.','Review trial follow-ups.']};
test('flatten first forty entries in order, preserving zero and nested JSON',()=>{
 const f=flattenPerformanceStats(stats);
 assert.equal(f.text,'calls: 20\ndemos: 4\npaid: 0\nquoted: {"monthly":250,"known":1}');
 assert.equal(flattenPerformanceStats(Object.fromEntries(Array.from({length:45},(_,i)=>['k'+i,i]))).text.split('\n').length,40);
 assert.throws(()=>flattenPerformanceStats({}),{message:'No stats provided.',status:400});
 assert.throws(()=>flattenPerformanceStats([]),{status:400});
 assert.throws(()=>flattenPerformanceStats({note:'x'.repeat(24001)}),{status:413});
 assert.equal(flattenPerformanceStats({'line\nkey':'value\ntext'}).text,'line key: value text');
});
test('exact requested task and recurring subscription context',()=>{
 const p=makePerformancePrompt(flattenPerformanceStats(stats).text);
 assert.ok(p.includes(PERFORMANCE_TASK));
 assert.ok(p.includes('NUMBERS\ncalls: 20'));
 assert.ok(p.includes('free trials, verified paid conversions'));
 assert.ok(p.includes('does not prove a paid or active subscription'));
});
test('valid output has six strings and observations use supplied numbers',()=>{
 const {values}=flattenPerformanceStats(stats);
 assert.deepEqual(validatePerformanceResult(result,values),result);
 assert.throws(()=>validatePerformanceResult({...result,observations:['There were 21 calls.',...result.observations.slice(1)]},values),{status:502});
 assert.throws(()=>validatePerformanceResult({...result,observations:['No number.',...result.observations.slice(1)]},values),{status:502});
 assert.throws(()=>validatePerformanceResult({...result,actions:['One']},values),{status:502});
});
test('signed-in user required and no numbers fails before model call',async()=>{
 const options={sales:actor,input:{stats},generate:async({prompt})=>{assert.ok(prompt.includes('paid: 0'));return result;}};
 assert.deepEqual(await performanceInsight(options),result);
 await assert.rejects(performanceInsight({...options,sales:null}),{status:401});
 await assert.rejects(performanceInsight({...options,input:{}}),{status:400,message:'No stats provided.'});
 await assert.rejects(performanceInsight({...options,input:{stats:{note:'unknown'}}}),{status:400,message:'No numeric stats provided.'});
});
test('local structured JSON and explicit model configuration error',async()=>{
 const out=await generatePerformanceJson({prompt:'Test',endpoint:'http://localhost:11434',model:'test',fetcher:async(url,opts)=>{
  assert.equal(url.pathname,'/api/generate');assert.deepEqual(JSON.parse(opts.body).format,PERFORMANCE_SCHEMA);return {ok:true,json:async()=>({response:JSON.stringify(result)})};
 }});
 assert.deepEqual(out,result);
 await assert.rejects(generatePerformanceJson({prompt:'Test',endpoint:null,model:null}),{status:503});
});
