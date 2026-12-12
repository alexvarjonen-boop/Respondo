import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('embedded customer chatbot has no provider footer or generic provider name',()=>{
 const widget=readFileSync(new URL('../public/widget.js',import.meta.url),'utf8');
 const server=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
 assert.doesNotMatch(widget, /class="powered"/);
 assert.doesNotMatch(widget, />RESPONDO AI</);
 assert.doesNotMatch(widget, /mailto:info@respondoai\.fi/);
 assert.match(widget, /String\(data\.companyName\|\|''\)/);
 assert.match(widget, /name\.textContent = botDisplayName/);
 assert.match(server, /companyName: tenant\.name/);
});
