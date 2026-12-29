import test from 'node:test';
import assert from 'node:assert/strict';
import {app,respondoProductFaqMatch} from '../server.mjs';
import {ASSISTED_SETUP_CUSTOMER_TRIAL_DAYS as days} from '../assisted-setup-billing.mjs';
const cases=[
 ['fi','Miten pitkä ilmainen kokeilu on?',days+' päivää'],
 ['sv','Hur lång är provperioden?',days+' dagar'],
 ['en','How long is the free trial?',days+' days']
];
for(const [lang,message,term] of cases){
 test('trial term survives the demo signup action in '+lang,async()=>{
  const faq=respondoProductFaqMatch(message,lang);
  assert.equal(faq.id,'respondo-faq-trial');
  assert.ok(faq.answer.includes(term),faq.answer);
  const route=app.router.stack.find(l=>l.route?.path==='/api/public/demo-chat'&&l.route.methods.post).route;
  const handler=route.stack.at(-1).handle;
  let result,status=200;
  const req={body:{publicDemo:true,profile:{website:'https://respondoai.fi'},message,lang},get:()=>''};
  const res={status(n){status=n;return this;},json(data){result=data;}};
  await handler(req,res);
  assert.equal(status,200);
  assert.equal(result.answer,faq.answer);
  assert.equal(result.actions[0].type,'site_signup');
  assert.equal(result.canLeaveContact,false);
 });
}
