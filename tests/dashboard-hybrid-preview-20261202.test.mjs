import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tenantLocalAiEnabled,publicTenantLocalAiRows,tenantPublicHybridEnabled,publicServiceCompositionQuestion,publicServiceBenefitQuestion} from '../tenant-local-ai-policy.mjs';
const source=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
const preview=source.slice(source.indexOf("app.post('/api/public/demo-chat'"),source.indexOf('const orderRecovery=',source.indexOf("app.post('/api/public/demo-chat'")));
const engine=source.slice(source.indexOf('async function generateGroundedAnswer(args='),source.indexOf('function cookies(req)'));
test('authenticated preview resolves local consent and tenant-scoped evidence from the server',()=>{
  assert.match(preview,/SELECT id,name,slug,website,sales_quote_policy,local_ai_consent_version,local_ai_accepted_at FROM tenants WHERE owner_user_id=\$1 AND id=active_tenant_for_user/);
  assert.match(preview,/SELECT id,tenant_id,approved,category,title,answer,keywords,source_type,source_url FROM knowledge WHERE tenant_id=\$1 AND approved=true/);
  assert.match(preview,/if\(body.dashboardPreview===true\)\{\s*previewModelTenantId=String\(tr.rows\[0\].id\);\s*previewLocalTenantConsent=tenantLocalAiEnabled\(tr.rows\[0\]\)/);
  assert.match(preview,/localTenantConsent:previewLocalTenantConsent/);
  assert.match(preview,/allowLocalAi:Boolean\(previewModelTenantId\)&&previewIsFirstPartyRespondo/);
  assert.equal(tenantLocalAiEnabled({id:'tenant-a'}),false);
  assert.equal(tenantLocalAiEnabled({id:'tenant-a',local_ai_consent_version:'owner-mac-public-v1',local_ai_accepted_at:'2026-12-02'}),true);
  const own={id:'a',tenant_id:'tenant-a',approved:true,source_type:'website',source_url:'https://example.com/services'};
  assert.deepEqual(publicTenantLocalAiRows([own,{...own,id:'b',tenant_id:'tenant-b'},{...own,id:'c',source_type:'manual'},{...own,id:'d',approved:false}],'tenant-a'),[own]);
});
test('verified service overview questions may use local composition without weakening guards',()=>{
  assert.match(engine,/serviceOverviewRewrite=!catalogOverviewRewrite && genericCompanyQuestion\(originalQuestion\)/);
  assert.match(engine,/needsHybridReasoning\(result\) \|\| serviceOverviewRewrite/);
  assert.match(engine,/if\(mayUseLocal && localNeedsReasoning && !result\?\.qualityFlag/);
  assert.match(engine,/publicTenantLocalAiRows\(available,args.tenantId\)/);
  assert.match(engine,/reserveTenantLocalAi\(args.tenantId\)/);
  assert.match(engine,/question:demoLocalScope\?demoCompositionQuestion\(args.lang,serviceOverviewRewrite,catalogOverviewRewrite\):publicCompositionOnly\?\(catalogOverviewRewrite\?.*publicServiceCompositionQuestion\(args.lang,benefitOverview,publicServiceRewrite\)\):message,rows:compositionRows/);
  assert.match(engine,/rankingQuestion:message,serviceOverview:serviceOverviewRewrite/);
  assert.match(engine,/catalogRows=catalogOverviewRewrite\?publicRows\.filter\(row=>citedIds\.has\(String\(row\.id\)\)\)/);
  assert.match(engine,/catalogOverview && queryTopic\(originalQuestion\)==='products'/);
  assert.match(engine,/history:\(demoLocalScope\|\|publicCompositionOnly\)\?\[\]:args.allowLocalAi===true/);
  assert.match(engine,/\(!publicCompositionOnly \|\| serviceOverviewRewrite \|\| catalogOverviewRewrite \|\| publicServiceRewrite\)/);
  assert.match(engine,/const compositionRows=demoLocalScope\?publicRows\.filter\(row=>citedIds\.has\(String\(row\.id\)\)\):catalogOverviewRewrite\?catalogRows:publicCompositionOnly&&!publicServiceRewrite\?serviceRows/);
  assert.match(engine,/if\(checked && !checked.handoff && !checked.qualityFlag && checked.answer && checked.sourceIds\?\.length\)return checked/);
  assert.match(engine,/if\(result!==rawResult\)return result/);
});

test('public-only mode is automatic, consent stays distinct and explicit off remains off',()=>{
  assert.equal(tenantPublicHybridEnabled({id:'a'}),true);
  assert.equal(tenantLocalAiEnabled({id:'a'}),false);
  assert.equal(tenantPublicHybridEnabled({id:'a',local_ai_consent_version:'owner-mac-disabled-v1'}),false);
  assert.equal(tenantPublicHybridEnabled(null),false);
  assert.equal(publicServiceCompositionQuestion('fi'),'Mitä palveluita tarjoatte?');
  assert.equal(publicServiceCompositionQuestion('en'),'What services do you offer?');
  assert.equal(publicServiceCompositionQuestion('sv'),'Vilka tjänster erbjuder ni?');
  assert.equal(publicServiceCompositionQuestion('fi',true),'Miten palvelunne auttaa asiakasta käytännössä?');
  assert.match(preview,/localPublicComposition:previewPublicHybrid/);
  assert.match(source,/localPublicComposition:tenantPublicHybridEnabled\(t\)/);
});

test('only authenticated preview exposes actual engine, worker connection and fallback reason',()=>{
  assert.match(source,/app\.get\('\/api\/app\/local-ai\/status',auth,ownerOnly,subscribed/);
  assert.match(source,/body\.dashboardPreview===true&&previewModelTenantId\?\{hybridStatus:/);
  assert.match(source,/engine:result\.intent==='Keskusteleva AI \(Ollama\)'\?'ollama'/);
  assert.match(engine,/noteHybrid\('model_requested'\)/);
  assert.match(engine,/noteHybrid\('model_unavailable_or_rejected'\)/);
  assert.match(engine,/noteHybrid\('ollama_answer'\)/);
});

test('hybrid status bootstrap in route uses an owner-only DOM control, not dashboard local scope',()=>{
  const appSource=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
  assert.match(appSource,/if\(\$\('#tenantLocalAi'\)\)api\('\/api\/app\/local-ai\/status'\)/);
  assert.doesNotMatch(appSource,/if\(!isDemo\)api\('\/api\/app\/local-ai\/status'\)/);
});

test('general service benefit questions bypass moving quote classification in preview and widget',()=>{
  for(const question of ['Miten teidän muuttopalvelunne helpottaa muuttoa käytännössä?','How does your moving service help me?','Hur underlättar er flyttjänst flytten?','Mitä palveluita tarjoatte?'])assert.equal(publicServiceBenefitQuestion(question),true,question);
  for(const question of ['Miten voin tilata muuton?','Miten teidän muuttopalvelunne auttaa ja paljonko se maksaa?','Can I book your moving service?','Muutto Turusta Helsinkiin','Miten teidän palvelunne auttaa huomenna?'])assert.equal(publicServiceBenefitQuestion(question),false,question);
  assert.match(preview,/!mainioBenefitPreview && !mainioIsSmallTalk/);
  assert.match(source,/!mainioBenefitWidget && !mainioIsSmallTalk/);
  assert.match(engine,/benefitOverview\?\{message:publicServiceCompositionQuestion\(args.lang\)\}/);
});
