import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=(name)=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const app=read('public/app.js');
const workspace=read('public/workspace-continuation-v24.js');
const orbit=read('public/workspace-orbit-v28.js');
const sidebar=read('public/workspace-customer-sidebar.js');
const drawer=read('public/dashboard-drawer.js');
const guide=read('public/integration-onboarding.js');
const native=read('public/native-ai-operations.js');
const server=read('server.mjs');

const part=(source,start,end)=>{
  const a=source.indexOf(start),b=source.indexOf(end,a+start.length);
  assert.ok(a>=0 && b>a,'Unable to locate '+start+' block');
  return source.slice(a,b);
};
const pages=part(workspace,'const pages={','const tabs={');
const tabs=part(workspace,'const tabs={','const primary={');
const pageIds=new Set([...pages.matchAll(/^\s*([a-z]+):translate\(/gm)].map(m=>m[1]));
const orbitLists=part(orbit,'const sections=owner?[','const orb=document.createElement').split(']:[');
const [ownerOrbitIds,orbitIds]=orbitLists.map(list=>[...list.matchAll(/\{id:'([a-z-]+)',label:translate\(/g)].map(m=>m[1]));
const tabTargets=[...tabs.matchAll(/\['([a-z0-9-]+)',translate\(/g)].map(m=>m[1]);

test('customer sidebar and twelve demo orbit buttons are mapped to real workspace destinations',()=>{
  assert.equal(orbitIds.length,12);
  assert.deepEqual(ownerOrbitIds,['overview','bot','customers','automation','settings']);
  assert.match(workspace,/else customerSidebar=createCustomerSidebar\(/);
  assert.match(workspace,/navigate:navigateOwner/);
  assert.match(sidebar,/isAvailable\(entry\)/);
  assert.match(sidebar,/navigate\(k\)/);
  assert.match(workspace,/const byKey=new Map\(catalog\.map/);
  for(const destination of [...orbitIds,...ownerOrbitIds]){
    assert.ok(pageIds.has(destination),'Orbit destination missing: '+destination);
  }
  assert.match(orbit,/icons\.forEach\(\(item,index\)=>item\.addEventListener\('click'/);
  assert.match(orbit,/navigateTo\(section\.id\)/);
  assert.match(workspace,/navigate:selectView/);
  assert.match(workspace,/if\(demo\)orbit=createWorkspaceOrbit/);
});

test('every workspace module tab points to an actual DOM panel',()=>{
  assert.ok(tabTargets.length>=17);
  assert.ok(!tabTargets.includes('native-mail-connections'),'Withdrawn mailbox module must not be navigable');
  for(const id of tabTargets){
    assert.match(app,new RegExp('id="'+id+'"'),'Missing module panel: '+id);
  }
  assert.match(workspace,/const tab=event\.target\.closest\?\.\('\[data-workspace-tab\]'\)/);
  assert.match(workspace,/showModuleTab\(tab\.dataset\.workspaceTab\)/);
  assert.match(workspace,/activePlaceholder\.replaceWith\(activePanel\)/);
});

test('dashboard deep links resolve to correct sections (including setup)',()=>{
  const match=app.match(/const legacySectionAliases=\{([\s\S]*?)\};\s*const view=legacySectionAliases\[section\]\|\|section\|\|'overview';/);
  assert.ok(match,'Expected canonical workspace deep-link mapping');
  const resolve=new Function('section',
    "const legacySectionAliases={"+match[1]+"};return legacySectionAliases[section]||section||'overview';");
  const expected={
    setup:'setup',account:'profile',integrations:'integrations',
    automation:'automation',calendar:'calendar',customers:'customers',answers:'answers',
    install:'install',overview:'overview',conversations:'conversations',
    team:'team',billing:'billing',settings:'settings',profile:'profile',
    'business-profile':'settings','live-preview':'bot',
    knowledge:'answers',unanswered:'answers',leads:'customers',actions2:'automation'
  };
  for(const [input,output] of Object.entries(expected)){
    assert.equal(resolve(input),output,'Wrong target for ?section='+input);
    assert.ok(pageIds.has(output),'Unrecognized normalized workspace page '+output);
  }
  assert.equal(resolve(null),'overview');
  const drawerViews=drawer.match(/const views = \[([^\]]+)\]/)?.[1]||'';
  for(const view of drawerViews.match(/'([a-z]+)'/g)?.map(v=>v.slice(1,-1))||[]){
    assert.ok(pageIds.has(resolve(view)),'Drawer link points to missing page: '+view);
  }
});

test('all visible integration categories have modules and locked tabs explain access',()=>{
  for(const id of [
    'native-operations','crm-integration','business-integrations','commerce-integration',
    'booking-calendar','stripe-connect','meta-native-connections'
  ])assert.ok(tabTargets.includes(id),'Missing integration category '+id);
  assert.match(workspace,/dataset\.respondoPlanLocked==='yes'/);
  assert.match(workspace,/Feature unavailable/);
  assert.match(workspace,/requires Enterprise access/);
});

test('every dashboard button with an ID has at least one runtime reference',()=>{
  const buttons=[...app.matchAll(/<button\b[^>]*>/gi)].map(m=>m[0]);
  assert.ok(buttons.length>=130,'Significant button markup lost');
  const ids=[...new Set(buttons.map(markup=>markup.match(/\bid="([a-zA-Z0-9_-]+)"/)?.[1]).filter(Boolean))];
  assert.ok(ids.length>=35);
  for(const id of ids){
    const occurrences=app.split(id).length-1;
    assert.ok(occurrences>=2,'Button ID lacks an apparent binding: '+id);
  }
  assert.match(app,/document\.querySelectorAll\('\[data-dashboard-nav\]'\)/);
  assert.match(app,/document\.querySelectorAll\('\[data-dashboard-open\]'\)/);
  assert.match(app,/document\.querySelectorAll\('\[data-dashboard-jump\]'\)/);
  assert.match(workspace,/workspace\.addEventListener\('click'/);
});

test('built-in tools bind every tab and use a real render path',()=>{
  const match=native.match(/const kinds=\[([^\]]+)\]/);
  assert.ok(match);
  const kinds=[...match[1].matchAll(/'([a-z]+)'/g)].map(m=>m[1]);
  assert.equal(kinds.length,14);
  for(const kind of kinds){
    assert.match(native,new RegExp('\\b'+kind+':'),'Missing translation for native tab '+kind);
  }
  assert.match(native,/b\.addEventListener\('click'/);
  assert.match(native,/b\.dataset\.tab=kind/);
});

test('integration OAuth entrypoints use implemented backend routes',()=>{
  for(const id of ['google_calendar','google_drive']){
    assert.match(guide,new RegExp("id:'"+id+"'.*?href:'/api/app/"));
  }
  assert.doesNotMatch(guide,/\{id:'(?:gmail|outlook)',group:'mail'/);
  for(const route of [
    "/api/app/native/cloud/:provider/start",
    "/api/app/google-calendar/start"
  ])assert.ok(server.includes(route),'Missing OAuth route: '+route);
  assert.match(guide,/oauthAvailable/);
  assert.match(guide,/not_configured/);
});

test('destructive account actions remain confirmation-gated',()=>{
  assert.match(app,/const openDeletionModal=\(target\)=>/);
  assert.match(app,/deletionForm\?\.addEventListener\('submit'/);
  assert.match(app,/password/);
  assert.match(app,/deleteModalBackdrop/);
});

test('Respondo Calendar uses real workspace routing and refreshes when mounted',()=>{assert.match(workspace,/calendar:'booking-calendar'/);assert.match(workspace,/respondo:calendar-open/);assert.match(app,/root\.addEventListener\('respondo:calendar-open',\(\)=>\{if\(!creating\)refresh\(\)\}\)/);assert.match(sidebar,/names:\['Respondo Calendar','Respondo Calendar','Respondo Calendar'\]/);});

test('online store route reveals the actual Shopify/WooCommerce form without the generic guide',()=>{
  const css=read('public/integration-onboarding.css');
  assert.match(workspace,/workspace\.dataset\.currentTab=id/);
  assert.match(guide,/ws\.dataset\.currentTab!=='commerce-integration'/);
  assert.match(guide,/attributeFilter:\['data-current-view','data-current-tab'\]/);
  assert.match(css,/:not\(\[data-current-tab="commerce-integration"\]\):not\(\.rs-integration-configuring\)/);
  assert.match(css,/\[data-current-tab="commerce-integration"\] #respondoIntegrationOnboarding\{display:none!important\}/);
  const panel=part(app,'id="commerce-integration"','</article>');
  assert.match(panel,/id="commerceForm"/);
  assert.match(panel,/value="shopify"/);
  assert.match(panel,/value="woocommerce"/);
  assert.doesNotMatch(panel,/respondoNativeOperationsMount/);
});
test('founder feature override requires the explicitly configured active database owner and preserves billing',async()=>{
  const code=part(server,'async function effectiveTenantPlan(','async function activeTenantPlan(');
  const base={code:'basic_monthly',tier:'basic',billing:'monthly',agentSeats:2,websiteImport:true,googleCalendar:false,allCurrentFeatures:false};
  const calls=[];
  const owners={founder:{email:'founder@example.test',status:'active'},other:{email:'customer@example.test',status:'active'},inactive:{email:'founder@example.test',status:'disabled'}};
  const readOwner=async(sql,args)=>{calls.push(args[0]);return {rows:owners[args[0]]?[owners[args[0]]]:[]};};
  const make=(env)=>new Function('planEntitlements','cleanEmail','process','q',code+';return effectiveTenantPlan;')(()=>({...base}),x=>String(x||'').trim().toLowerCase(),{env},readOwner);
  const effective=make({OWNER_EMAIL:'founder@example.test'});
  const founder=await effective({owner_user_id:'founder',subscription_plan:'basic_monthly'});
  assert.equal(founder.allCurrentFeatures,true);
  assert.equal(founder.googleCalendar,true);
  assert.equal(founder.agentSeats,20);
  assert.equal(founder.code,base.code);assert.equal(founder.billing,base.billing);
  for(const id of ['other','inactive','unknown'])assert.deepEqual(await effective({owner_user_id:id,subscription_plan:'basic_monthly'}),base);
  assert.deepEqual(await make({SUPPORT_EMAIL:'founder@example.test'})({owner_user_id:'founder'}),base);
  assert.deepEqual(await effective({}),base);
  assert.deepEqual(calls,['founder','other','inactive','unknown']);
});
