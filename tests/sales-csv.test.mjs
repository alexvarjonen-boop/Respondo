import test from 'node:test';
import assert from 'node:assert/strict';
import {recordsToCsv,exportCsv} from '../public/sales-logic.js';

test('field order, null and undefined, zero and false',()=>{
 assert.equal(recordsToCsv([{name:'Mäki Oy',active:false,count:0,missing:null,ignored:'x'}],['count','name','missing','undefined','active']),'count,name,missing,undefined,active\r\n0,Mäki Oy,,,false');
 assert.equal(recordsToCsv([],['name','email']),'name,email');
});
test('commas, quotes, CR and LF are escaped correctly',()=>{
 assert.equal(recordsToCsv([{company:'A, B',notes:'He said "yes"',line:'First\r\nSecond'}],['company','notes','line']),'company,notes,line\r\n"A, B","He said ""yes""","First\r\nSecond"');
 assert.equal(recordsToCsv([{x:'one\rtwo'},{x:'one\ntwo'}],['x']),'x\r\n"one\rtwo"\r\n"one\ntwo"');
});
test('formula-like strings are neutralized while numeric values remain numbers',()=>{
 assert.equal(recordsToCsv([{x:'=1+1'},{x:'+358401234567'},{x:' -cmd'},{x:'@SUM(A1)'},{x:-42}],['x']),"x\r\n'=1+1\r\n'+358401234567\r\n' -cmd\r\n'@SUM(A1)\r\n-42");
});
test('nested values serialize as JSON, inherited fields are excluded',()=>{
 const record=Object.assign(Object.create({hidden:'private'}),{tags:['one','two']});
 assert.equal(recordsToCsv([record],['tags','hidden']),'tags,hidden\r\n"[""one"",""two""]",');
 assert.throws(()=>recordsToCsv([],null),TypeError);
});
test('browser download creates UTF-8 blob, clicks anchor and cleans up',async()=>{
 const originalDocument=globalThis.document,originalCreate=URL.createObjectURL,originalRevoke=URL.revokeObjectURL,originalTimeout=globalThis.setTimeout;
 let blob,clicked=false,removed=false,appended=false,revoked=false;
 const anchor={click(){clicked=true;},remove(){removed=true;}};
 try{
  globalThis.document={createElement(tag){assert.equal(tag,'a');return anchor;},body:{append(a){assert.equal(a,anchor);appended=true;}}};
  URL.createObjectURL=b=>{blob=b;return 'blob:test';};
  URL.revokeObjectURL=u=>{assert.equal(u,'blob:test');revoked=true;};
  globalThis.setTimeout=(fn,delay)=>{assert.equal(delay,1000);fn();return 0;};
  exportCsv('liidit',[{company:'Äänekoski'}],['company']);
  assert.equal(anchor.download,'liidit.csv');assert.equal(anchor.href,'blob:test');
  assert.ok(clicked&&removed&&appended&&revoked);
  assert.equal(blob.type,'text/csv;charset=utf-8');
  assert.deepEqual([...new Uint8Array(await blob.arrayBuffer()).slice(0,3)],[239,187,191]);
  assert.equal(await blob.text(),'company\r\nÄänekoski');
 }finally{
  if(originalDocument===undefined)delete globalThis.document;else globalThis.document=originalDocument;
  URL.createObjectURL=originalCreate;URL.revokeObjectURL=originalRevoke;globalThis.setTimeout=originalTimeout;
 }
});
