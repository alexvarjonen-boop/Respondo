import test from 'node:test';
import assert from 'node:assert/strict';
import {generateGroundedAnswer} from '../server.mjs';

const row = (id, title, answer, approved, category='Hinnat') => ({
  id, title, answer, approved, category, source_type:'manual',
});

test('unpublished contact facts never reach direct contact answers', async () => {
  const hidden = row('hidden','Puhelinnumero','040 1234567',false,'Yhteystiedot');
  const result = await generateGroundedAnswer({rows:[hidden],message:'Mikä on puhelinnumeronne?',lang:'fi'});
  assert.equal(result.handoff,true);
  assert.doesNotMatch(result.answer,/040 1234567/);
  assert.deepEqual(result.sourceIds,[]);
});

test('unpublished prices cannot override approved facts', async () => {
  const hidden = {...row('hidden','Hinnat','Ikkunanpesu maksaa 999 €.',false),source_type:'website',source_url:'https://example.fi/prices'};
  const approved = {...row('public','Hinnat','Ikkunanpesu maksaa 49 €.',true),source_type:'website',source_url:'https://example.fi/prices'};
  const result = await generateGroundedAnswer({rows:[hidden,approved],message:'Paljonko ikkunanpesu maksaa?',lang:'fi'});
  assert.equal(result.handoff,false,JSON.stringify(result));
  assert.match(result.answer,/49/);
  assert.doesNotMatch(result.answer,/999/);
  assert.deepEqual(result.sourceIds,['public']);
});

test('empty or invalid knowledge inputs fail safely', async () => {
  for (const rows of [null, {}, [null]]) {
    const result = await generateGroundedAnswer({rows,message:'Mikä on puhelinnumeronne?',lang:'fi'});
    assert.equal(result.handoff,true);
    assert.deepEqual(result.sourceIds,[]);
  }
});
