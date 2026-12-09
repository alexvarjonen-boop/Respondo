import test from 'node:test';
import assert from 'node:assert/strict';
import {isPrivateSalesAsset,validSellerPassword,pageAccess,salesAuthSql} from '../sales-auth.mjs';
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
