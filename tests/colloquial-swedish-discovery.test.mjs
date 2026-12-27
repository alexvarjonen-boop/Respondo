import test from 'node:test';
import assert from 'node:assert/strict';
import {generateGroundedAnswer} from '../server.mjs';

test('va säljer ni returns a Swedish catalogue answer with approved evidence',async()=>{
  const row={id:'golf-1',title:'Nordic Golfbollar',category:'Tuotteet',approved:true,source_type:'website',
    source_url:'https://shop.example/products/nordic',answer:'Tuote: Nordic Golfbollar. Hinta: 25 EUR. Tuoteryhmä: Golf balls.'};
  for(const message of ['va säljer ni','Hej, va saljer ni?']){
    const result=await generateGroundedAnswer({companyName:'Nordic',message,lang:'sv',rows:[row],disableAIFallback:true});
    assert.equal(result.handoff,false);
    assert.match(result.answer,/golfboll/i);
    assert.ok(result.sourceIds.includes(row.id));
  }
  const empty=await generateGroundedAnswer({message:'va säljer ni',lang:'sv',rows:[{...row,approved:false}],disableAIFallback:true});
  assert.doesNotMatch(empty.answer||'',/golfboll/i);
});
