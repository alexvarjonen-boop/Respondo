import test from 'node:test';
import assert from 'node:assert/strict';
import {getCallQueue} from '../sales-call-queue.mjs';
import {phoneLinks,websiteLink,isQueueOverdue} from '../public/sales-call-queue.js';
const now=new Date('2026-12-09T12:00:00Z');
test('phone links and safe website links',()=>{
 assert.deepEqual(phoneLinks('+358 40 123 4567'),{tel:'tel:+358401234567',whatsapp:'https://wa.me/358401234567'});
 assert.equal(phoneLinks('040 1234567').whatsapp,'https://wa.me/358401234567');
 assert.equal(phoneLinks(''),null);assert.equal(phoneLinks('123;*#'),null);
 assert.equal(websiteLink('example.com'),'https://example.com/');assert.equal(websiteLink('javascript:alert(1)'),null);assert.equal(websiteLink('https://user:pass@example.com'),null);
});
test('overdue strictly before Helsinki today',()=>{
 assert.equal(isQueueOverdue({next_action_date:'2026-12-08'},'2026-12-09'),true);
 assert.equal(isQueueOverdue({next_action_date:'2026-12-09'},'2026-12-09'),false);
 assert.equal(isQueueOverdue({},'2026-12-09'),false);
});
test('query scope, sorting, fresh cap, global exclusions and real date count',async()=>{
 const calls=[];const pool={connect:async()=>({query:async(sql,params)=>{calls.push({sql,params});return {rows:sql.startsWith('SELECT count')?[{count:3}]:sql.startsWith('SELECT l.id')?[{id:'sample'}]:[]};},release(){}})};
 const result=await getCallQueue(pool,{id:'seller-a',admin:false},now);
 assert.equal(result.calls_today,3);assert.equal(result.date,'2026-12-09');
 const [due,fresh,count]=calls.filter(x=>x.sql.startsWith('SELECT l.id')||x.sql.startsWith('SELECT count'));
 assert.deepEqual(due.params,['seller-a',false,'2026-12-09']);
 assert.match(due.sql,/next_action_date <= \$3::date ORDER BY l.next_action_date ASC/);
 assert.match(due.sql,/WHEN 'hot' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3/);
 assert.match(due.sql,/NOT IN \('closed_won','closed_lost'\)/);
 assert.match(fresh.sql,/next_action_date IS NULL AND l.last_contacted IS NULL/);
 assert.match(fresh.sql,/NOT EXISTS .*contact_exclusions/);assert.match(fresh.sql,/LIMIT 20/);
 assert.deepEqual(fresh.params,['seller-a',false]);assert.match(count.sql,/called_date=\$3::date/);
 assert.equal(calls.at(-1).sql,'COMMIT');
 await assert.rejects(getCallQueue(pool,null,now));
});
