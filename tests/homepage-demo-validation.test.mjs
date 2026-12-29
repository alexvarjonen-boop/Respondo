import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeDemoWebsite} from '../public/marketing-lead.mjs';

test('homepage demo uses the shared website validator before importing',()=>{
 const source=readFileSync(new URL('../public/apple-home.js',import.meta.url),'utf8');
 assert.ok(source.includes("import { normalizeDemoWebsite } from './marketing-lead.mjs'"));
 assert.ok(source.includes('website=normalizeDemoWebsite(form.elements.website.value)'));
 assert.equal(normalizeDemoWebsite('example.fi/palvelut#info'),'https://example.fi/palvelut');
 for(const url of ['http://127.0.0.1','http://192.168.1.1','http://host.internal','https://user:pass@example.fi','https://example.fi:444','ftp://example.fi']){
  assert.equal(normalizeDemoWebsite(url),'',url);
 }
});
