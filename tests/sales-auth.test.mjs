import test from 'node:test';
import assert from 'node:assert/strict';
import {isPrivateSalesAsset,validSellerPassword,pageAccess,salesAuthSql,mountSellerReset} from '../sales-auth.mjs';
test('private static sales files are gated',()=>{
 for(const p of ['/sales.html','/sales.js','/sales-dashboard.js','/sales-design-system.css','/sales%2ehtml','/sales-assistant.js.map'])assert.equal(isPrivateSalesAsset(p),true,p);
 assert.equal(isPrivateSalesAsset('/app.js'),false);assert.equal(isPrivateSalesAsset('/sales/ref/token'),false);
});
test('password constraints use bytes',()=>{assert.equal(validSellerPassword('abcdefghijkL'),true);assert.equal(validSellerPassword('a'.repeat(73)),false);assert.equal(validSellerPassword(null),false);});
test('page authentication redirects 401 and 403 before content',()=>{
 for(const [status,target] of [[401,'/sales/sign-in'],[403,'/sales/no-access']]){
  let redirected=false;const res={statusCode:status,set(){},json(){assert.fail('JSON exposed');},redirect(code,url){assert.equal(code,303);assert.equal(url,target);redirected=true;}};
  pageAccess((req,res)=>res.json({error:'auth'}))({},res,()=>assert.fail('unauthenticated next'));
  assert.ok(redirected);
 }
});
test('reset token storage has RLS and no public grant',()=>{assert.match(salesAuthSql,/ENABLE ROW LEVEL SECURITY/);assert.match(salesAuthSql,/REVOKE ALL/);});

test('page authentication never swallows errors or passes denied requests',()=>{
 const err=Error('database unavailable');let forwarded=false;
 const res={statusCode:200,set(){},json(){}};
 pageAccess((req,res,next)=>next(err))({},res,e=>{assert.equal(e,err);forwarded=true;});
 assert.equal(forwarded,true);
});

test('seller registration requires a server-verified invitation and supports chosen usernames',async()=>{
 const {readFile}=await import('node:fs/promises');
 const server=await readFile(new URL('../sales-crm.mjs',import.meta.url),'utf8');
 const html=await readFile(new URL('../public/sales-auth.html',import.meta.url),'utf8');
 assert.ok(server.includes("router.get('/register',async"));
 assert.ok(server.includes('if(!await invitationExists(cookie(req,invitationCookie)))'));
 assert.ok(server.includes("api.post('/invitation/open',limiter"));
 assert.ok(server.includes("const token=cookie(req,invitationCookie),username="));
 assert.ok(server.includes('invite_hash=NULL,invite_until=NULL'));
 assert.ok(server.includes('CREATE UNIQUE INDEX IF NOT EXISTS sellers_username_unique'));
 assert.ok(server.includes('(email=$1 OR username=$1)'));
 assert.ok(server.includes("invite:'/sales/sign-in#invite='+token"));
 assert.ok(!html.includes('href="/sales/register"'));
 assert.ok(!html.includes('name="token"'));
 assert.ok(html.includes('name="username"'));
 assert.ok(html.includes("api('/invitation/open',{token:invite})"));
});


test('seller reset matches identifiers without redirecting delivery',async()=>{
 const prior=process.env.RESEND_API_KEY;process.env.RESEND_API_KEY='mock-key';
 try{
  const handlers={};let matched=[],delivery=[],queries=[],responses=[];
  const pool={query:async(sql,args)=>{queries.push({sql,args});return {rows:[]};}};
  mountSellerReset({post:(path,limiter,fn)=>{handlers[path]=fn;}},{pool,limiter:()=>{},transaction:async(p,fn)=>fn({query:async(sql,args)=>{queries.push({sql,args});return {rows:sql.startsWith('SELECT')?matched:[]};}}),sendReset:async(payload)=>{delivery.push(payload);return {sent:true};},clearSession:()=>{}});
  const request=async(body)=>handlers['/password-reset/request']({body},{json:x=>responses.push(x),status(){return this;}},e=>{throw e;});
  matched=[{id:'seller-1',email:'registered@example.com'}];
  await request({identifier:'  Seller.One  ',email:'other@example.com'});
  assert.equal(queries[0].args[0],'seller.one');assert.match(queries[0].sql,/lower\(trim\(username\)\)/);
  assert.equal(delivery.length,1);assert.equal(delivery[0].email,'registered@example.com');assert.equal(delivery[0].sales,true);assert.match(delivery[0].token,/^[a-f0-9]{64}$/);
  assert.ok(queries.some(q=>q.sql.startsWith('INSERT')&&q.args[0]!==delivery[0].token));
  matched=[];await request({email:'unknown@example.com'});assert.equal(delivery.length,1);
  matched=[{id:'1',email:'a@example.com'},{id:'2',email:'b@example.com'}];await request({identifier:'ambiguous'});assert.equal(delivery.length,1);
  assert.deepEqual(responses[0],responses[1]);assert.deepEqual(responses[1],responses[2]);
 }finally{if(prior===undefined)delete process.env.RESEND_API_KEY;else process.env.RESEND_API_KEY=prior;}
});
