import test from 'node:test';
import assert from 'node:assert/strict';
import {estimateMissedRevenue,normalizeSavedDemo,writeSavedDemo,readSavedDemo,clearSavedDemo,SAVED_DEMO_TTL,makeFunnelTracker} from '../public/public-demo-tools.mjs';
test('missed revenue uses scenario inputs and clamps invalid ranges',()=>{
 assert.equal(estimateMissedRevenue(20,25,400),2000);
 assert.equal(estimateMissedRevenue(-20,25,400),0);
 assert.equal(estimateMissedRevenue(20,200,400),8000);
 assert.equal(estimateMissedRevenue(Infinity,25,400),0);
});
test('saved demo keeps only safe setup and expires after seven days',()=>{
 const now=1000000000,setup={website:'https://example.com/?secret=1#private',name:'Reno',avatar:1,chat:'private',savedAt:now};
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 assert.equal(writeSavedDemo(storage,setup,now),true);
 assert.deepEqual(readSavedDemo(storage,now),{website:'https://example.com/',name:'Reno',avatar:1,savedAt:now});
 assert.equal(readSavedDemo(storage,now+SAVED_DEMO_TTL+1),null);
 assert.equal(normalizeSavedDemo({...setup,website:'javascript:alert(1)'},now),null);
 assert.equal(normalizeSavedDemo({...setup,name:'<script>'},now),null);
 writeSavedDemo(storage,setup,now);clearSavedDemo(storage);assert.equal(readSavedDemo(storage,now),null);
});
test('funnel requires analytics consent, deduplicates and never sends content',()=>{
 const calls=[],win={crypto:{randomUUID:()=> '96e647ad-5aa5-4db4-b085-6f4770e262b2'},document:{cookie:''},fetch:(url,opts)=>{calls.push([url,JSON.parse(opts.body)]);return Promise.resolve({ok:true})}};
 const track=makeFunnelTracker({win});track('website');assert.equal(calls.length,0);
 win.document.cookie='respondo_analytics_consent=all';track('website');track('website');track('private prompt');track('chat_ready');assert.equal(calls.length,2);
 assert.deepEqual(calls[0],['/api/public/demo-funnel',{sessionId:'96e647ad-5aa5-4db4-b085-6f4770e262b2',stage:'website'}]);
 win.document.cookie='respondo_analytics_consent=necessary';track('plans');assert.equal(calls.length,2);
});
