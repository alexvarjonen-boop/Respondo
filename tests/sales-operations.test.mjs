import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mountOperations,operationsPeriod,validateOperation,operationsSql,registryCursor} from '../sales-operations.mjs';
test('tasks validate real calendar dates, agreement and optimistic revision',()=>{
 const valid={kind:'send_link',due:'2026-12-08',notes:' Test ',revision:0,agreed:true};
 assert.deepEqual(validateOperation(valid),{kind:'send_link',due:'2026-12-08',notes:'Test',revision:0});
 for(const change of [{due:'2026-02-31'},{agreed:false},{kind:'call_again'},{revision:-1},{revision:'0'},{notes:'a'.repeat(1001)},{due:'2101-01-01'}])assert.equal(validateOperation({...valid,...change}),null);
 assert.ok(validateOperation({...valid,kind:'',due:''}));
 assert.equal(validateOperation({...valid,kind:'',due:'2026-12-08'}),null);
 assert.equal(operationsPeriod('7'),7);assert.equal(operationsPeriod('90'),90);assert.equal(operationsPeriod('10000'),30);
});
test('operations routes scope queries and only update eligible records atomically',async()=>{
 const routes=new Map(),api={get:(p,f)=>routes.set('GET '+p,f),patch:(p,f)=>routes.set('PATCH '+p,f)};
 const queries=[];let changed=false;
 const pool={query:async(sql,args)=>{queries.push({sql,args});return {rows:changed?[{ops_revision:1}]:[],rowCount:changed?1:0};}};
 mountOperations(api,{pool});
 const seller={admin:false,id:'seller-a'},response=()=>({code:200,status(c){this.code=c;return this;},json(data){this.data=data;return this;}});
 let res=response();await routes.get('GET /operations/overview')({sales:seller,query:{days:'7'}},res);
 assert.equal(queries.length,2);
 for(const q of queries){assert.match(q.sql,/\(\$1::boolean OR c\.seller_id=\$2\)/);assert.deepEqual(q.args,[false,'seller-a',7]);}
 res=response();await routes.get('GET /operations/queue')({sales:seller,query:{offset:'-1'}},res);assert.equal(res.code,400);
 res=response();await routes.get('GET /operations/queue')({sales:seller,query:{offset:'0',due:'1'}},res);assert.equal(res.data.nextOffset,null);assert.deepEqual(queries.at(-1).args,[false,'seller-a',true,41,0]);
 const body={kind:'internal_review',due:'2026-12-08',notes:'',revision:0};
 res=response();await routes.get('PATCH /operations/queue/:id')({sales:seller,params:{id:'other'},body},res);assert.equal(res.code,409);
 assert.match(queries.at(-1).sql,/c\.status IN \('callback','trial'\) AND c\.ops_revision=\$7/);
 assert.match(queries.at(-1).sql,/INSERT INTO respondo_crm\.history/);
 assert.deepEqual(queries.at(-1).args,[false,'seller-a','internal_review','2026-12-08','','other',0]);
 changed=true;res=response();await routes.get('PATCH /operations/queue/:id')({sales:seller,params:{id:'mine'},body},res);assert.equal(res.data.revision,1);
 assert.match(operationsSql,/ADD COLUMN IF NOT EXISTS ops_revision/);
});
test('workbench UI is linked, accessible and does not render external content as HTML',()=>{
 const html=readFileSync(new URL('../public/sales.html',import.meta.url),'utf8'),js=readFileSync(new URL('../public/sales-operations.js',import.meta.url),'utf8');
 for(const id of ['operations','opsEditDialog','opsQueue','opsMetrics','opsTrend','opsSellerBlock'])assert.ok(html.includes('id="'+id+'"'));
 assert.doesNotMatch(js,/\.innerHTML\s*=/);
 assert.match(js,/Ei uutta kylmäsoittoa/);
});

test('registry keyset cursor retains microseconds and rejects malformed timestamps and ids',()=>{
 assert.deepEqual(registryCursor({}),{at:null,id:null});
 const at='2026-12-07T12:20:12.123456Z';
 assert.deepEqual(registryCursor({before:at,beforeId:'lead-id'}),{at,id:'lead-id'});
 for(const q of [{before:at},{beforeId:'lead-id'},{before:'2026-02-31T12:20:12.123456Z',beforeId:'x'},{before:at,beforeId:'x'.repeat(201)},{before:at,beforeId:'x\0y'}])assert.equal(registryCursor(q),null);
 assert.match(operationsSql,/CREATE TRIGGER sync_sales_task_state BEFORE UPDATE/);
 assert.match(operationsSql,/NEW\.next_action := ''/);
 const source=readFileSync(new URL('../sales-crm.mjs',import.meta.url),'utf8');
 assert.match(source,/\(c\.updated_at,c\.id\)<\(\$5::timestamptz,\$6::text\)/);
 assert.match(source,/contacted_at=coalesce\(contacted_at,now\(\)\)/);
});
