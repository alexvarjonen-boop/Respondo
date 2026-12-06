import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateHoldout } from '../scripts/benchmark-answer-holdout.mjs';

const fixture = lang => ({
  id:'fixture-'+lang, lang, kind:'fact', message:'Synthetic question', rows:[{id:'one'}],
  expect:{handoff:false,sourceIds:['one'],contains:['49 €'],excludes:['59 €']},
});

test('holdout checks explicit facts and tenant-local sources and reports each observed language',async()=>{
  const results = await evaluateHoldout(['fi','sv','en'].map(fixture),async ({lang}) => ({
    answer:lang==='en'?'49 € or 59 €':'49 €',
    sourceIds:lang==='sv'?['one','foreign']:['one'],
  }));
  assert.equal(results.tested,3);
  assert.equal(results.passed,1);
  assert.deepEqual(results.failures.map(item=>item.failures),[['sources'],['excluded_fact']]);
  assert.equal(results.byLanguage.en.tested,1);
  assert.equal(results.byKind.complex.p95Ms,null);
});

test('holdout validates the entire fixture before executing and suppresses raw errors',async()=>{
  let called=false;
  await assert.rejects(evaluateHoldout([fixture('fi'),fixture('fi')],()=>{called=true;}), /index 1/);
  assert.equal(called,false);
  const report=await evaluateHoldout([fixture('en')],()=>{throw Error('private fixture content');});
  assert.deepEqual(report.failures,[{id:'fixture-en',failures:['answer_error']}]);
  assert.doesNotMatch(JSON.stringify(report),/private fixture content|Synthetic question/);
});

test('bounded parallel holdout keeps results ordered and isolates fixture objects',async()=>{
 const cases=['fi','sv','en'].map(fixture);
 let active=0,peak=0;
 const result=await evaluateHoldout(cases,async input=>{
  active++;peak=Math.max(peak,active);input.rows[0].id='changed';
  await new Promise(resolve=>setTimeout(resolve,10));
  active--;return {answer:'49 €',sourceIds:['one']};
 },{concurrency:2});
 assert.equal(peak,2);assert.equal(result.passed,3);assert.equal(result.concurrency,2);
 assert.equal(cases[0].rows[0].id,'one');
 await assert.rejects(evaluateHoldout(cases,()=>({}),{concurrency:9}),/Concurrency/);
});
