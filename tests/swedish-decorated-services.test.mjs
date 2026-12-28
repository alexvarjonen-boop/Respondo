import test from 'node:test';
import assert from 'node:assert/strict';
import {verifiedServiceOverview} from '../service-overview.mjs';

test('decorated window-cleaning headings produce Swedish service names',()=>{
  const label='Ikkunanpesut 🪟';
  const row={title:'Palvelut: '+label,category:'Palvelut',answer:label+': Pesemme ikkunat huolellisesti sisältä ja ulkoa.',source_type:'website',source_url:'https://example.test/palvelut',approved:true};
  const overview=verifiedServiceOverview([row],{lang:'sv'});
  assert.match(overview.answer,/fönsterputsning/i);
  assert.doesNotMatch(overview.answer,/ikkunanpesu|oljning|🪟/i);
  assert.deepEqual(overview.selected,[row]);
});
