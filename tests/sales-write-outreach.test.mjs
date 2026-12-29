import test from 'node:test';
import assert from 'node:assert/strict';
import {FORMAT_RULES,normalizeOutreachRequest,describeLead,makeOutreachPrompt,validateOutreachResult,generateOutreachJson,writeOutreach,OUTREACH_RESPONSE_SCHEMA} from '../sales-write-outreach.mjs';
import {HOUSE_STYLE_RULES} from '../sales-brand-context.mjs';
const actor={id:'seller-a',admin:false},id='11111111-2222-4333-8444-555555555555';
const lead={id,company:'Test Oy',name:'Contact',niche:'Moving',location:'Turku',website:'https://example.test',current_site_weaknesses:'Quote request content observed',demo_url:'https://example.test/demo',touch_count:2};
test('format fallback and angle clamp',()=>{
 assert.deepEqual(normalizeOutreachRequest({lead_id:id,format:'bad',angle:'  '+ 'x'.repeat(600)+'  '}),{leadId:id,format:'cold_dm',angle:'x'.repeat(500)});
 assert.throws(()=>normalizeOutreachRequest({lead_id:'bad'}),{status:404});
 assert.equal(Object.keys(FORMAT_RULES).length,4);
});
test('lead description, ordered sections and shared style rules',()=>{
 assert.equal(describeLead(lead),['Company: Test Oy','Contact: Contact','Niche: Moving','Location: Turku','Website: https://example.test','Verified customer service observation: Quote request content observed','Existing assistant demo: https://example.test/demo','Previous touches: 2'].join('\n'));
 assert.equal(describeLead({company:'Test'}),'Company: Test\nWebsite: none found\nThis is the first contact');
 const p=makeOutreachPrompt({context:'Agency: Respondo AI',lead,format:'cold_email',angle:'Quote requests'});
 assert.ok(p.indexOf('\n\nAGENCY\n\n')<p.indexOf('\n\nLEAD\n\n'));
 assert.ok(p.indexOf('\n\nLEAD\n\n')<p.indexOf('\n\nTASK\n\n'));
 assert.ok(p.includes(FORMAT_RULES.cold_email)&&p.includes(HOUSE_STYLE_RULES)&&p.includes("Owner's requested angle: Quote requests"));
});
test('structured output validates lengths, subject, links and story titles',()=>{
 assert.deepEqual(validateOutreachResult({content:' Hei. ',story_used:'Real'},'cold_dm',['Real']),{content:'Hei.',story_used:'Real'});
 assert.throws(()=>validateOutreachResult({content:'Hello',story_used:'Fake'},'cold_dm',[]),{status:502});
 assert.throws(()=>validateOutreachResult({content:'Visit https://example.test',story_used:''},'cold_dm'),{status:502});
 assert.throws(()=>validateOutreachResult({content:'word '.repeat(60),story_used:''},'follow_up'),{status:502});
 assert.throws(()=>validateOutreachResult({content:'No subject',story_used:''},'cold_email'),{status:502});
 assert.equal(validateOutreachResult({content:'Subject: Demo\n\nHei.',story_used:''},'cold_email').content,'Subject: Demo\n\nHei.');
});
test('auth and lead ACL precede generation, exact output returned',async()=>{
 const opts={sales:actor,input:{lead_id:id,format:'cold_dm'},loadLead:async(p,s,leadId)=>{assert.equal(s,actor);assert.equal(leadId,id);return lead;},loadContext:async(p,s)=>{assert.equal(s,actor);return {context:'Agency: Respondo',storyTitles:['Real']};},generate:async({prompt})=>{assert.ok(prompt.includes('Test Oy'));return {content:'Hei. Sopisiko lyhyt demo?',story_used:'Real'};}};
 assert.deepEqual(await writeOutreach(opts),{content:'Hei. Sopisiko lyhyt demo?',story_used:'Real'});
 await assert.rejects(writeOutreach({...opts,sales:null}),{status:401});
 await assert.rejects(writeOutreach({...opts,loadLead:async()=>null,generate:async()=>{throw Error('not called');}}),{status:404,message:'Lead not found.'});
 await assert.rejects(writeOutreach({...opts,generate:async()=>{throw Error('offline');}}),{status:502});
});
test('Ollama receives structured schema, no external fallback',async()=>{
 let body;
 const result=await generateOutreachJson({prompt:'Test',endpoint:'http://localhost:11434',model:'test',fetcher:async(url,options)=>{assert.equal(url.href,'http://localhost:11434/api/generate');body=JSON.parse(options.body);return {ok:true,json:async()=>({response:'{"content":"Hello","story_used":""}'})};}});
 assert.deepEqual(body.format,OUTREACH_RESPONSE_SCHEMA);assert.deepEqual(result,{content:'Hello',story_used:''});
 await assert.rejects(generateOutreachJson({prompt:'Test',endpoint:null,model:null}),{status:503});
 await assert.rejects(generateOutreachJson({prompt:'x'.repeat(32001),endpoint:'http://localhost:11434',model:'test'}),{status:413});
});
