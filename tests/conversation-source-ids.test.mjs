import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import {conversationSourceIds} from '../conversation-source-ids.mjs';
import {readFileSync} from 'node:fs';
const id='2c098f2d-3d9b-4918-a519-2e13852d18cc';
test('symbolic first-party FAQ references do not enter UUID array storage',()=>{
  assert.deepEqual(conversationSourceIds(['respondo-faq-monthly-pricing',id,id,null,42,'invalid']),[id]);
  assert.deepEqual(conversationSourceIds(['respondo-faq-monthly-pricing']),[]);
  assert.deepEqual(conversationSourceIds(undefined),[]);
  const server=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
  assert.equal((server.match(/conversationSourceIds\(result\.sourceIds\)/g)||[]).length,2);
});
test('mixed FAQ and knowledge references persist in actual PostgreSQL UUID array',async()=>{
  const url=process.env.SALES_RLS_TEST_DATABASE_URL;
  if(!url)return; // Local unit runs do not provision a database; CI always does.
  const u=new URL(url);
  assert.ok(['localhost','127.0.0.1','[::1]'].includes(u.hostname)&&u.pathname.endsWith('_test'));
  const pool=new pg.Pool({connectionString:url,max:1});
  try {
    const {rows}=await pool.query('SELECT $1::uuid[] AS ids',[conversationSourceIds(['respondo-faq-monthly-pricing',id])]);
    assert.deepEqual(rows[0].ids,[id]);
  } finally {await pool.end();}
});
