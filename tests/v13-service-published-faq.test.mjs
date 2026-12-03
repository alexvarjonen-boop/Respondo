import test from 'node:test';
import assert from 'node:assert/strict';
import {generateGroundedAnswer} from '../server.mjs';

const message='Teettekö vanhojen kellotaulujen konservointia?';
const answer='Arvioimme kellotaulujen konservointitarpeen kuvien perusteella.';
const row={id:'published',category:'Usein kysytyt',title:message,answer,
  source_type:'website',source_url:'https://clock.example/faq',approved:true};
const ask=rows=>generateGroundedAnswer({companyName:'Fixture',rows,message,lang:'fi',disableAIFallback:true});

test('direct service questions can use an exact approved merchant FAQ',async()=>{
  const result=await ask([row]);
  assert.equal(result.handoff,false);
  assert.match(result.answer,/kuvien perusteella/i);
  assert.deepEqual(result.sourceIds,['published']);
});

test('a different service, an unapproved fact and a contradicted FAQ retain handoff',async()=>{
  for(const rows of [
    [{...row,title:'Teettekö uusien kellotaulujen konservoititöitä?'}],
    [{...row,approved:false}],
    [row,{...row,id:'opposite',answer:'Emme tee kellotaulujen konservointia.'}],
  ]){
    const result=await ask(rows);
    assert.equal(result.handoff,true);
    assert.deepEqual(result.sourceIds,[]);
  }
});
