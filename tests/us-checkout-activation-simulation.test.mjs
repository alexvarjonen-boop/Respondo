import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Synthetic payment-flow integration suite. No Stripe network calls, payments,
// live customers, live database writes, or external emails are made.
const server=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
function extract(start,end) {
 const a=server.indexOf(start),b=server.indexOf(end,a);
 assert.ok(a>=0 && b>a,'missing server segment '+start);
 return server.slice(a,b);
}
const policies=extract("const TAX_CHECKOUT_COUNTRIES = new Set(['FI','US']);","// Applies only to newly created, verified Finnish B2B subscriptions.");
const startCheckout=extract("app.post('/api/auth/start-checkout', checkoutLimiter, async (req, res) => {","app.get('/api/auth/checkout-success', async (req, res) => {");
const checkoutSuccess=extract("app.get('/api/auth/checkout-success', async (req, res) => {","app.post('/api/auth/agent-login', loginLimiter, async (req,res) => {");
const source=policies+'\n'+startCheckout+'\n'+checkoutSuccess;

function harness({country='US',state='CA',taxStatus='active',subscriptionStatus='trialing',salesCrm=false}={}) {
  const handlers=new Map(),activity={sql:[],createArgs:null,subscriptionCanceled:[],login:[],taxChecks:0,invoiceTemplate:null,checkoutUpdate:null};
  const stored={userId:null,tenantId:null,email:null,company:null};
  let ids=0,finished=null;
  const trialEnd=1794000000;
  const stateValue={status:taxStatus,defaults:{tax_code:'txcd_10103001'}};
  const stripe={
    tax:{settings:{retrieve:async()=>{activity.taxChecks++;return stateValue;}}},
    taxRates:{list:async()=>({data:[{id:'txr_test_fi',active:true,country:'FI',inclusive:true,percentage:25.5,display_name:'ALV'}]})},
    checkout:{sessions:{
      create:async(args)=>{
        activity.createArgs=args;
        return {id:'cs_test_us_b2b_simulated_001',url:'https://checkout.stripe.com/c/test/simulated'};
      },
      retrieve:async(id)=>{assert.equal(id,'cs_test_us_b2b_simulated_001');return finished;},
      update:async(id,args)=>{activity.checkoutUpdate={id,args};finished.metadata={...finished.metadata,...args.metadata};}
    }},
    subscriptions:{
      retrieve:async(id)=>{
        assert.equal(id,'sub_test_us_b2b_simulated_001');
        return {id,status:subscriptionStatus,current_period_end:trialEnd};
      },
      cancel:async(id)=>{activity.subscriptionCanceled.push(id);}
    }
  };
  async function query(sql,params=[]){
    activity.sql.push({sql,params});
    if(sql.includes('SELECT id,status,stripe_customer_id,stripe_subscription_id FROM users')) return {rowCount:0,rows:[]};
    if(sql.includes('SELECT 1 FROM tenants WHERE slug='))return {rowCount:0,rows:[]};
    if(sql.includes('INSERT INTO users(')){stored.userId=params[0];stored.email=params[1];return {rowCount:1,rows:[]};}
    if(sql.includes('INSERT INTO tenants(')){stored.tenantId=params[0];stored.company=params[3];return {rowCount:1,rows:[]};}
    if(sql.includes('UPDATE users')&&sql.includes('RETURNING id,email,status,subscription_status')) {
      assert.equal(params[4],stored.userId);
      return {rowCount:1,rows:[{id:stored.userId,email:stored.email,status:'active',subscription_status:subscriptionStatus}]};
    }
    if(sql.includes('UPDATE tenants')&&sql.includes('active=TRUE')){
      assert.equal(params[4],stored.tenantId);
      return {rowCount:1,rows:[]};
    }
    if(sql.includes('UPDATE tenants SET dpa_version=')){assert.equal(params[0],'2026-11-30-v1');assert.equal(params[1],stored.tenantId);return {rowCount:1,rows:[]};}
    if(sql.includes('UPDATE users SET active_tenant_id='))return {rowCount:1,rows:[]};
    if(['BEGIN','COMMIT','ROLLBACK'].includes(sql))return {rowCount:0,rows:[]};
    throw new Error('Unexpected SQL in US subscription simulation: '+sql.slice(0,110));
  }
  const fakeClient={query,release(){}};
  const ctx={
    process:{env:{NODE_ENV:'test',...(salesCrm?{SALES_CRM_ENABLED:'1'}:{})}},
    salesCheckoutMetadata:async(req,client,businessId,plan,free)=>{activity.salesCrmLookups=(activity.salesCrmLookups||0)+1;return {sales_company_id:'lead-test',sales_seller_id:'seller-test'};},
    app:{
      post(path,...args){handlers.set('POST '+path,args.at(-1));},
      get(path,...args){handlers.set('GET '+path,args.at(-1));}
    },
    checkoutLimiter:()=>{},pool:{connect:async()=>fakeClient},
    stripe, console:{error(){},warn(){}},
    q:query,uid:()=>('simulated-id-'+(++ids)),
    slug:x=>x.toLowerCase().replace(/[^a-z0-9]+/g,'-'),
    normalizeCheckoutPlan:x=>x,normalizeReferralCode:code=>String(code||'').trim().toUpperCase(),isFreeReferralCode:()=>false,
    US_FIRST_YEAR_CAMPAIGN_CODE:'US20YEAR',
    isUSFirstYearCampaign:code=>code==='US20YEAR',
    isXmasCampaign:code=>code==='XMAS26',
    validXmasCampaign:plan=>plan==='respondo_monthly',
    xmasCheckoutDiscounts:enabled=>enabled?{discounts:[{promotion_code:'promo_test_xmas'}]}:{},
    xmasCheckoutLineItem:async()=>({price:'price_test_respondo_monthly',quantity:1}),
    XMAS_CAMPAIGN_CODE:'XMAS26',
    usFirstYearCheckoutDiscounts:enabled=>enabled?{discounts:[{promotion_code:'promo_1UaYwqV05brJ7mTPYIVaciD1'}]}:{},
    assertUSFirstYearCheckoutPrice:async item=>assert.ok(item.price?.startsWith('price_test_')),
    planAllowsReferral:()=>true,
    setupServiceWebsiteUrl:()=>'',setupGreetingInput:()=>'',validateSetupImageToken:async()=>'',bindSetupImageToSession:async()=>{},
    cleanEmail:x=>String(x||'').trim().toLowerCase(),
    getOauthProfile:()=>null,customerPasswordValid:x=>x==='StrongPass1!',
    signupEmailVerificationReady:()=>false,validSignupVerificationProof:()=>true,
    bcrypt:{hash:async()=> 'simulated-hash'},
    crypto:{randomBytes:()=>({toString:()=> '001122'})},
    ownerTestPlanEnabled:async()=>false,validOwnerTestAccessToken:()=>false,
    stripeCheckoutLineItem:async(plan)=>({price:'price_test_'+plan,quantity:1}),
    ASSISTED_SETUP_CUSTOMER_TRIAL_DAYS:7,
    assistedSetupCheckoutTrial:(setup)=>setup?{trial_period_days:365}:{trial_period_days:7},
    ownerFreeSetupCheckoutLineItem:()=>null,setupServiceCheckoutLineItem:()=>({price_data:{currency:'eur',unit_amount:20000},quantity:1}),
    checkoutTaxExemptionMessage:()=> 'Seller is not VAT-registered',
    assistedSetupCheckoutNotice:()=> 'Setup charge',
    BASE:'https://www.respondoai.fi',
    SIGNUP_VERIFY_PROOF_COOKIE:'verify',SIGNUP_CHECKOUT_COOKIE:'checkout',OAUTH_PROFILE_COOKIE:'oauth',
    JWT:'unit-test-secret',COOKIE:'session',
    jwt:{sign:x=>JSON.stringify(x),verify:x=>JSON.parse(x)},
    cookies:req=>req.testCookies||{},
    setSession:(res,user)=>{activity.login.push(user);},
    resolveSignupCheckoutTarget:async session=>({userId:stored.userId,tenantId:stored.tenantId,user:{}}),
    ensureReferralCode:async()=>{},
    applyReferralDiscountIfEligible:async()=>{},
    sendWelcomeEmailOnce:async()=>{},
    notifySetupServiceAfterCheckout:async()=>({customerSent:true}),
    closeOwnerTestPlan:async()=>{},
    consumeOwnerFreeCode:async()=>{}
  };
  vm.runInNewContext(source,ctx,{timeout:3000});
  function res() {
    return {statusCode:200,body:null,to:null,setCookies:{},cleared:[],
      status(n){this.statusCode=n;return this;},
      json(body){this.body=body;return this;},
      cookie(name,value){this.setCookies[name]=value;return this;},
      clearCookie(name){this.cleared.push(name);return this;},
      redirect(dest){this.to=dest;return this;}
    };
  }
  const buyer={
    email:'us-b2b-simulated@example.invalid',fullName:'Simulation',
    companyName:'Simulation LLC',businessId:'12-3456789',
    password:'StrongPass1!',plan:'respondo_monthly',acceptedTerms:true,dpaVersion:'2026-11-30-v1',
    billingCountry:country,billingState:state,businessPurchase:true,
    setupService:false,language:'en'
  };
  async function begin(override={}) {
    const response=res();
    await handlers.get('POST /api/auth/start-checkout')({body:{...buyer,...override}},response);
    return response;
  }
  function complete({actualCountry=country,actualState=state,autoTax,customerId='cus_test_simulated',status='complete'}={}) {
    assert.ok(activity.createArgs,'Must start a simulated checkout before completing it');
    finished={
      id:'cs_test_us_b2b_simulated_001',mode:'subscription',status,
      customer:customerId,subscription:'sub_test_us_b2b_simulated_001',
      customer_details:{address:{country:actualCountry,state:actualState}},
      automatic_tax:{enabled:autoTax===undefined?activity.createArgs.automatic_tax.enabled:autoTax},
      metadata:{...activity.createArgs.metadata}
    };
    return finished;
  }
  async function activate(responseCookies) {
    const response=res();
    const req={query:{session_id:'cs_test_us_b2b_simulated_001'},
      testCookies:{checkout:responseCookies.checkout}};
    await handlers.get('GET /api/auth/checkout-success')(req,response);
    return response;
  }
  return {activity,stored,begin,complete,activate};
}

test('US first signup constructs a 7-day trial with Stripe Tax and both jurisdiction metadata copies',async()=>{
  const h=harness();
  const response=await h.begin();
  assert.equal(response.statusCode,200);
  assert.match(response.body.url,/checkout\.stripe\.com/);
  const p=h.activity.createArgs;
  assert.equal(p.mode,'subscription');
  assert.equal(p.automatic_tax.enabled,true);
  assert.equal(p.subscription_data.trial_period_days,7);
  assert.equal(p.tax_id_collection.enabled,true);
  assert.equal(p.billing_address_collection,'required');
  assert.equal(p.line_items.length,1);
  assert.equal(p.line_items[0].quantity,1);
  assert.equal(p.metadata.tax_country_policy,'us-b2b-tax-20261103');
  assert.equal(p.metadata.billing_country,'US');
  assert.equal(p.metadata.billing_state,'CA');
  assert.equal(p.subscription_data.metadata.billing_state,'CA');
  assert.equal(p.subscription_data.metadata.business_purchase,'1');
  assert.equal(h.activity.taxChecks,1);
  assert.equal(h.activity.sql.some(x=>x.sql.includes('INSERT INTO users(')),true);
  assert.equal(h.activity.sql.some(x=>x.sql.includes('INSERT INTO tenants(')),true);
});

test('correct US Checkout completion activates the pending user and company without a real payment',async()=>{
  const h=harness();
  const started=await h.begin();
  h.complete();
  const result=await h.activate(started.setCookies);
  assert.equal(result.to,'/app?welcome=1');
  assert.equal(h.activity.login.length,1);
  assert.equal(h.activity.login[0].status,'active');
  assert.equal(h.activity.sql.some(x=>x.sql.includes('UPDATE tenants')&&x.sql.includes('active=TRUE')),true);
  assert.equal(h.activity.checkoutUpdate.args.metadata.auto_login_used,'1');
  assert.equal(h.activity.subscriptionCanceled.length,0);
});

test('US state mismatch cancels simulated subscription and never activates account',async()=>{
  const h=harness();
  const started=await h.begin();
  h.complete({actualState:'NY'});
  const result=await h.activate(started.setCookies);
  assert.equal(result.to,'/tilaus?country_not_supported=1');
  assert.deepEqual(h.activity.subscriptionCanceled,['sub_test_us_b2b_simulated_001']);
  assert.equal(h.activity.login.length,0);
  assert.equal(h.activity.sql.some(x=>x.sql.includes('UPDATE tenants')&&x.sql.includes('active=TRUE')),false);
});

test('US unavailable tax engine blocks checkout before any pending account is created',async()=>{
  const h=harness({taxStatus:'pending'});
  const result=await h.begin();
  assert.notEqual(result.statusCode,200);
  assert.equal(h.activity.createArgs,null);
  assert.equal(h.activity.sql.some(x=>x.sql.includes('INSERT INTO users(')),false);
});

test('invalid EIN and state cannot create US sessions',async()=>{
  const h=harness();
  for(const override of [{businessId:'wrong'},{billingState:'XX'},{businessPurchase:false}]) {
    const result=await h.begin(override);
    assert.equal(result.statusCode,422);
  }
  assert.equal(h.activity.createArgs,null);
  assert.equal(h.activity.taxChecks,0);
});

test('Finnish signup retains disabled automatic tax and does not require US state or tax engine',async()=>{
  const h=harness({country:'FI',state:'',taxStatus:'pending'});
  const result=await h.begin({businessId:'3599437-5'});
  assert.equal(result.statusCode,200);
  assert.equal(h.activity.createArgs.automatic_tax.enabled,false);
  assert.deepEqual(Array.from(h.activity.createArgs.line_items[0].tax_rates),['txr_test_fi']);
  assert.equal(h.activity.createArgs.subscription_data.trial_period_days,7);
  assert.equal(h.activity.taxChecks,0);
});

test('retired assisted setup is rejected before checkout or pending account creation in FI and US',async()=>{
  for(const options of [{},{country:'FI',state:''}]){
    const h=harness(options);
    const result=await h.begin({setupService:true,...(options.country==='FI'?{businessId:'3599437-5'}:{})});
    assert.equal(result.statusCode,410);
    assert.equal(h.activity.createArgs,null);
    assert.equal(h.activity.sql.some(x=>x.sql.includes('INSERT INTO users(')),false);
    assert.equal(h.activity.taxChecks,0);
  }
});

test('a completed checkout cannot be auto-logged in again using the consumed session metadata',async()=>{
  const h=harness();
  const started=await h.begin();
  h.complete();
  const first=await h.activate(started.setCookies);
  assert.equal(first.to,'/app?welcome=1');
  const second=await h.activate(started.setCookies);
  assert.equal(second.to,'/kirjaudu?checkout_error=1');
});

test('US20YEAR gives a 12-month campaign discount on both monthly and yearly checkout',async()=>{
  for(const plan of ['respondo_monthly','respondo_yearly']){
    const h=harness();
    const result=await h.begin({referralCode:'US20YEAR',plan});
    assert.equal(result.statusCode,200,plan+' promotion signup should succeed');
    assert.equal(h.activity.createArgs.discounts[0].promotion_code,'promo_1UaYwqV05brJ7mTPYIVaciD1');
    assert.equal(h.activity.createArgs.metadata.campaign_code,'US20YEAR');
    assert.equal(h.activity.createArgs.subscription_data.metadata.campaign_code,'US20YEAR');
    assert.equal(h.activity.createArgs.allow_promotion_codes,false);
    assert.equal(h.activity.sql.some(x=>x.sql.includes('referral_redemptions')),false);
  }
});

test('US20YEAR is rejected for Finnish checkout, without creating a customer',async()=>{
  const h=harness({country:'FI',state:''});
  const result=await h.begin({referralCode:'US20YEAR',businessId:'3599437-5'});
  assert.equal(result.statusCode,400);
  assert.equal(h.activity.createArgs,null);
  assert.equal(h.activity.sql.some(x=>x.sql.includes('INSERT INTO users(')),false);
});

test('no campaign never opens Checkout generic promotion-code field',async()=>{
  const h=harness();
  const result=await h.begin();
  assert.equal(result.statusCode,200);
  assert.equal(h.activity.createArgs.allow_promotion_codes,false);
  assert.equal(h.activity.createArgs.discounts,undefined);
});

 test('checkout rejects absent or obsolete DPA version before creating an account',async()=>{for(const dpaVersion of [null,'old']){const h=harness();const response=await h.begin({dpaVersion});assert.equal(response.statusCode,400);assert.equal(h.activity.createArgs,null);assert.equal(h.activity.sql.some(x=>x.sql.includes('INSERT INTO users(')),false);}});

test('Finnish sales CRM attribution is copied to both Stripe metadata fields without changing prices',async()=>{
 const h=harness({country:'FI',state:'',salesCrm:true});
 const result=await h.begin({businessId:'1234567-1'});
 assert.equal(result.statusCode,200);assert.equal(h.activity.salesCrmLookups,1);
 assert.equal(h.activity.createArgs.metadata.sales_company_id,'lead-test');
 assert.equal(h.activity.createArgs.subscription_data.metadata.sales_seller_id,'seller-test');
 assert.equal(h.activity.createArgs.subscription_data.trial_period_days,7);
});
test('US checkout never calls Finnish sales CRM even when enabled',async()=>{
 const h=harness({salesCrm:true});const result=await h.begin();
 assert.equal(result.statusCode,200);assert.equal(h.activity.salesCrmLookups,undefined);
 assert.equal(h.activity.createArgs.metadata.sales_company_id,undefined);
});
