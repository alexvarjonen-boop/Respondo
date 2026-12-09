import test from 'node:test';
import assert from 'node:assert/strict';
import {QA_ITEMS,PROJECT_PHASES,projectBlockers,projectCreateInput} from '../public/sales-logic.js';
import {qaSql,validateQA} from '../sales-delivery-qa.mjs';
test('assistant QA has independent checks; legacy passes are not assistant passes',()=>{
 assert.equal(QA_ITEMS.length,12);assert.ok(QA_ITEMS.every(x=>x.id.startsWith('assistant_')));
 assert.match(qaSql,/legacy_qa_status=qa_status,qa_status='in_progress'/);assert.match(qaSql,/RENAME COLUMN items_passed TO legacy_items_passed/);
 assert.throws(()=>validateQA({pages_load:true}));
 assert.equal(validateQA({assistant_answers_grounded:true}).assistant_answers_grounded,true);
 assert.equal(PROJECT_PHASES.find(x=>x.id==='complete').label,'Setup complete');
});
test('existing website is the setup target; no developer is required',()=>{
 const p=projectCreateInput({id:'11111111-2222-4333-8444-555555555555',company:'Test',website:'https://example.test'});
 assert.equal(p.site_url,'https://example.test');
 assert.equal(projectBlockers({site_url:p.site_url,brief_status:'delivered'}),'Nothing blocking');
});
