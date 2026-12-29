import test from 'node:test';
import assert from 'node:assert/strict';
import {parseRequestCookies} from '../request-cookies.mjs';

test('malformed cookies do not break a valid session or consent cookie',()=>{
 const cookies=parseRequestCookies('broken=%ZZ; respondo_session=valid.jwt.token; respondo_analytics_consent=all');
 assert.equal(cookies.broken,undefined);
 assert.equal(cookies.respondo_session,'valid.jwt.token');
 assert.equal(cookies.respondo_analytics_consent,'all');
});
test('ambiguous session and OAuth cookies fail closed',()=>{
 for(const header of ['session=first; session=second','session=%ZZ; session=second','session=first; %73ession=second; session=third']){
  assert.equal(parseRequestCookies(header).session,undefined);
 }
});
test('preserves encoded and literal equals and rejects control characters',()=>{
 const cookies=parseRequestCookies('a=abc==; b=encoded%3Dvalue; c=%0D%0A; d=hello%20world');
 assert.equal(cookies.a,'abc==');
 assert.equal(cookies.b,'encoded=value');
 assert.equal(cookies.c,undefined);
 assert.equal(cookies.d,'hello world');
});
test('cookie map has no inherited properties or prototype mutation',()=>{
 const cookies=parseRequestCookies('__proto__=x; constructor=y');
 assert.equal(Object.getPrototypeOf(cookies),null);
 assert.equal(cookies.__proto__,'x');
 assert.equal(cookies.toString,undefined);
});
