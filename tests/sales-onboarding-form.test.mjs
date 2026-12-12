import test from 'node:test';
import assert from 'node:assert/strict';
import {ONBOARDING_METHOD,ONBOARDING_RESPONSE_SCHEMA,describeOnboardingClient,makeOnboardingPrompt,validateOnboardingResult,generateOnboardingJson,saveGeneratedOnboardingForm,onboardingForm} from '../sales-onboarding-form.mjs';
import {HOUSE_STYLE_RULES} from '../sales-brand-context.mjs';
const actor={id:'seller-a',admin:false},id='11111111-2222-4333-8444-555555555555',leadId='22222222-3333-4444-8555-666666666666';
const project={id,client_name:'Test Oy',contact_name:'Anna Test',lead_id:leadId,deal_value:'200.00',subscription_plan:'yearly',notes:'x'.repeat(700)};
const form=()=>({intro:'Hei Anna. Täytä assistentin tiedot 15 minuutissa.',sections:Array.from({length:6},(_,i)=>({title:'Section '+i,why:'Confirm public information.',questions:['Question one?','Question two?','Question three?','Question four?']})),assets_needed:['Public website','Price list','FAQ','Contact details','Lead destination']});
test('client context uses existing website and optional lead; notes capped',()=>{
 const s=describeOnboardingClient(project,{niche:'Moving',location:'Turku',website:'https://example.test',demo_url:'https://example.test/demo'});
 assert.ok(s.includes('Niche: Moving')&&s.includes('Location: Turku')&&s.includes('Current website: https://example.test'));
 assert.ok(s.includes('Existing assistant demo: https://example.test/demo'));assert.ok(s.includes('/mo · Annual subscription'));
 assert.equal(s.split('Owner notes: ')[1].length,600);
 assert.ok(describeOnboardingClient(project).includes('Current website: none'));
 assert.ok(describeOnboardingClient({...project,niche:'Repair',site_url:'https://client.test'},{niche:'Moving',website:'https://old.test'}).includes('Niche: Repair'));
 const p=makeOnboardingPrompt({context:'Brand',project});
 assert.ok(p.includes(ONBOARDING_METHOD)&&p.includes(HOUSE_STYLE_RULES)&&p.includes('under 15 minutes')&&p.includes('existing website'));
});
test('schema validates shape, caps lists and rejects sensitive requests',()=>{
 const f=form();f.sections.push(f.sections[0]);f.assets_needed.push('Hours','Services','Logo','Extra');
 const out=validateOnboardingResult(f);assert.equal(out.sections.length,6);assert.equal(out.assets_needed.length,8);
 assert.throws(()=>validateOnboardingResult({...form(),sections:[]}),{status:502});
 const bad=form();bad.sections[0].questions[0]='Send your admin password.';assert.throws(()=>validateOnboardingResult(bad),{status:502});
 const short=form();short.sections[0].questions=['One?'];assert.throws(()=>validateOnboardingResult(short),{status:502});
});
test('authenticated project lookup, missing error, optional lead failures and persistence',async()=>{
 const expected=form();let saved=false;
 const options={sales:actor,input:{project_id:id},loadProject:async(p,s,k)=>{assert.equal(s,actor);assert.equal(k,id);return project;},loadLead:async()=>{throw Error('Unavailable');},loadContext:async()=>({context:'Brand'}),generate:async({prompt})=>{assert.ok(prompt.includes('Test Oy'));return expected;},save:async(p,s,k,value,prior)=>{assert.equal(s,actor);assert.equal(k,id);assert.deepEqual(value,expected);assert.equal(prior,null);saved=true;return value;}};
 assert.deepEqual(await onboardingForm(options),expected);assert.equal(saved,true);
 await assert.rejects(onboardingForm({...options,sales:null}),{status:401});
 await assert.rejects(onboardingForm({...options,loadProject:async()=>null}),{message:'Project not found.',status:404});
});
test('Ollama receives structured form schema',async()=>{
 const expected=form();const result=await generateOnboardingJson({prompt:'Test',endpoint:'http://localhost:11434',model:'test',fetcher:async(url,opts)=>{assert.equal(url.pathname,'/api/generate');assert.deepEqual(JSON.parse(opts.body).format,ONBOARDING_RESPONSE_SCHEMA);return {ok:true,json:async()=>({response:JSON.stringify(expected)})};}});
 assert.deepEqual(result,expected);
 await assert.rejects(generateOnboardingJson({prompt:'Test',endpoint:null,model:null}),{status:503});
});
function mock({missing=false,conflict=false}={}){
 const calls=[],pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});
  if(sql.startsWith('SELECT id FROM respondo_crm.client_projects'))return {rows:missing?[]:[{id}]};
  if(sql.startsWith('UPDATE respondo_crm.client_projects'))return {rows:conflict?[]:[{onboarding_form:JSON.parse(params[3])}]};
  return {rows:[]};
 },release(){}})};return {pool,calls};
}
test('save changes only the form under actor scope; concurrent change rolls back',async()=>{
 const m=mock(),f=form();assert.deepEqual(await saveGeneratedOnboardingForm(m.pool,actor,id,f),f);
 assert.match(m.calls[2].sql,/FOR UPDATE/);
 const u=m.calls.find(c=>c.sql.startsWith('UPDATE '));assert.match(u.sql,/SET onboarding_form=\$4::jsonb/);assert.match(u.sql,/IS NOT DISTINCT FROM \$5::jsonb/);assert.deepEqual(u.params.slice(0,3),['seller-a',false,id]);assert.equal(m.calls.at(-1).sql,'COMMIT');
 const conflict=mock({conflict:true});await assert.rejects(saveGeneratedOnboardingForm(conflict.pool,actor,id,f),{status:409});assert.equal(conflict.calls.at(-1).sql,'ROLLBACK');
 const missing=mock({missing:true});await assert.rejects(saveGeneratedOnboardingForm(missing.pool,actor,id,f),{status:404,message:'Project not found.'});
});
