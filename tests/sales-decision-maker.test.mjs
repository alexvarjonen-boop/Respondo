import test from 'node:test';
import assert from 'node:assert/strict';
import {extractDecisionMakerPhones} from '../sales-decision-maker.mjs';
test('only explicit public business-role phone evidence is accepted',()=>{
 const html='<footer>Customer service <a href="tel:+35821234567">Call</a></footer><div><h3>Test Person</h3><p>Toimitusjohtaja</p><p><a href="tel:+358401234567">+358 40 1234567</a></p></div><div>Asiakaspalvelu <a href="tel:+358409876543">Call</a></div>';
 const r=extractDecisionMakerPhones(html,'https://example.test/team');
 assert.equal(r.length,1);assert.equal(r[0].value,'+358401234567');assert.equal(r[0].name,'Test Person');assert.equal(r[0].source,'https://example.test/team');
});
test('unrelated role and multiple numbers do not yield a direct phone',()=>{
 assert.deepEqual(extractDecisionMakerPhones('<div>CEO <a href="tel:+358401234567">one</a><a href="tel:+358409876543">two</a></div>','https://example.test'),[]);
 assert.deepEqual(extractDecisionMakerPhones('<div>CEO</div><div><a href="tel:+358401234567">Call</a></div>','https://example.test'),[]);
 assert.deepEqual(extractDecisionMakerPhones('<div>CEO <a href="tel:+358401234567">Switchboard</a></div>','https://example.test'),[]);
});
