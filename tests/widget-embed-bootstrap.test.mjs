import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../public/embed.js',import.meta.url),'utf8');

function fixture(now=1000,existing=false){
 const scripts=[];
 const attrs={company:'fixture',lang:'sv',experience:'smart',sitesKey:'fixture-key'};
 const window={};
 const document={
  currentScript:{src:'https://respondoai.fi/embed.js',dataset:attrs,nonce:'fixture-nonce'},
  getElementById:()=>existing?{}:null,
  createElement:()=>({dataset:{},addEventListener(type,callback){this[type]=callback;}}),
  head:{appendChild(script){scripts.push(script);}}
 };
 const run=()=>runInNewContext(source,{window,document,URL,Date:{now:()=>now},Object});
 return {scripts,attrs,window,run};
}

test('stable embed requests fresh widget and preserves all installation attributes',()=>{
 const first=fixture(1000), second=fixture(2000);
 first.run();second.run();
 const script=first.scripts[0];
 assert.equal(new URL(script.src).origin,'https://respondoai.fi');
 assert.equal(new URL(script.src).pathname,'/widget.js');
 assert.notEqual(script.src,second.scripts[0].src);
 assert.deepEqual(script.dataset,first.attrs);
 assert.equal(script.nonce,'fixture-nonce');
 assert.equal(script.async,true);
});

test('stable embed prevents duplicate loading and permits retry after failure',()=>{
 const f=fixture();f.run();f.run();assert.equal(f.scripts.length,1);
 f.scripts[0].error();f.run();assert.equal(f.scripts.length,2);
 const mounted=fixture(1000,true);mounted.run();assert.equal(mounted.scripts.length,0);
});
