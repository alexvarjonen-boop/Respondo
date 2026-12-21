import test from 'node:test';import assert from 'node:assert/strict';import {UNIVERSE_IDS,discoverSecret,gameMove} from '../public/reno-universe.mjs';
test('collection deduplicates and ignores unknown achievements',()=>{assert.equal(UNIVERSE_IDS.length,18);assert.deepEqual(discoverSecret(['lab','fake','lab'],'room'),['lab','room']);});
test('arcade is bounded to eight turns and does not permit negative score',()=>{let s={turn:0,score:0,target:1,hazard:6};assert.equal(gameMove(s,6).score,0);for(let n=0;n<8;n++)s=gameMove(s,s.target);assert.equal(s.score,8);assert.equal(gameMove(s,0),s);});
