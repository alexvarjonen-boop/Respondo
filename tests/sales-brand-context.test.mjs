import test from 'node:test';
import assert from 'node:assert/strict';
import {HOUSE_STYLE_RULES,assembleBrandContext,buildBrandContext} from '../sales-brand-context.mjs';

test('style rules are verbatim',()=>{
 assert.equal(HOUSE_STYLE_RULES,"Style rules: sentence case only, no all caps, no emojis, no exclamation marks, no hype words, no gradients of enthusiasm. Direct, specific, human. Short sentences. Never start with 'I hope this finds you well'.");
});
test('all populated fields, ordering, voice and pillars',()=>{
 const profile={agency_name:'Respondo AI',owner_name:'Owner',niche:'IT',main_offer:'Chatbot',mission:'Better service',dream_client:'Local business',brand_enemy:'Unreliable service',tone_description:'Direct',voice_samples:'  Original sample.\nSecond line.  ',pillars:[{name:'Service',description:'Practical advice'},{name:'Sales',description:'Examples'},{name:' ',description:''}]};
 assert.equal(assembleBrandContext(profile),['Agency: Respondo AI','Owner: Owner','Niche served: IT','Main offer: Chatbot','Mission: Better service','Dream client: Local business','What we stand against: Unreliable service','Tone: Direct','Voice samples (match this style closely):\n  Original sample.\nSecond line.  ','Content pillars: Service — Practical advice; Sales — Examples'].join('\n'));
});
test('empty profiles and whitespace fields use fallback; story bank appended',()=>{
 const fallback='No agency profile filled in yet. Write in a calm, direct, professional voice.';
 assert.equal(assembleBrandContext(null),fallback);
 assert.equal(assembleBrandContext({id:'metadata',agency_name:'  ',voice_samples:'\n',pillars:[{name:'',description:' '}] }),fallback);
 assert.equal(assembleBrandContext({agency_name:'A',owner_name:null,niche:' ' }),'Agency: A');
 assert.equal(assembleBrandContext(null,[{title:'Real story',text:'Original\nstory.'}]),fallback+'\n\nStory bank (use one only if it genuinely fits, and name which one you used):\n[Real story] Original story.');
});
test('story bank contains at most twenty entries in supplied order',()=>{
 const stories=Array.from({length:25},(_,i)=>({title:'Story '+i,text:'Text '+i}));
 const result=assembleBrandContext(null,stories);
 assert.equal(result.split('\n').filter(l=>l.startsWith('[Story ')).length,20);
 assert.ok(result.includes('[Story 19] Text 19'));assert.ok(!result.includes('[Story 20]'));
});
test('read current owner only even for admin, ordered by latest update',async()=>{
 const profile={agency_name:'Respondo AI'},stories=[{title:'One',text:'True story'}],calls=[];
 const pool={connect:async()=>({query:async(sql,params)=>{
  calls.push({sql,params});return {rows:sql.includes('FROM respondo_crm.brand_profiles')?[profile]:sql.includes('FROM respondo_crm.stories')?stories:[]};
 },release(){}})};
 const result=await buildBrandContext(pool,{id:'admin',admin:true});
 assert.equal(result.profile,profile);assert.equal(result.context,assembleBrandContext(profile,stories));
 assert.deepEqual(calls[2].params,['admin']);assert.deepEqual(calls[3].params,['admin']);
 assert.match(calls[2].sql,/WHERE created_by=\$1 ORDER BY updated_at DESC,id LIMIT 1/);
 assert.match(calls[3].sql,/WHERE created_by=\$1 ORDER BY updated_at DESC,id LIMIT 20/);
 assert.equal(calls.at(-1).sql,'COMMIT');
 await assert.rejects(buildBrandContext(pool,null));
});
