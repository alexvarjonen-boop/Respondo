import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import { runInNewContext } from 'node:vm';
import {runFreeQualitySuite,evaluateFreeQualityScenario} from '../respondo-free-quality-gates.mjs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('widget restores only bounded same-visitor same-tab conversations',()=>{
  const code=read('public/widget.js');
  assert.match(code,/SESSION_HISTORY_KEY/);
  assert.match(code,/encodeURIComponent\(serviceOrigin\)/);
  assert.match(code,/encodeURIComponent\(company\)/);
  assert.match(code,/saved\.visitorRef!==visitorRef/);
  assert.match(code,/saved\.savedAt>Date\.now\(\)\+60000/);
  assert.match(code,/SESSION_HISTORY_TTL_MS/);
  assert.match(code,/sessionTranscript=sessionTranscript\.slice\(-12\)/);
  assert.match(code,/restoreSessionTranscript\(\)/);
  assert.match(code,/rememberSessionMessage\(shownAnswer,'bot'\)/);
  assert.doesNotMatch(code,/localStorage\.setItem\(SESSION_HISTORY_KEY/);
});

test('critical website assets are checked during production smoke',()=>{
  const code=read('scripts/production-smoke.mjs');
  for(const path of ['/widget.js','/instant-website-demo-ui.js',
    '/integration-onboarding.js','/owner-growth-center.js','/reliability-console.js',
    '/owner-growth-center.css','/operational-clarity.css','/reliability-console.css','/respondo-symbol.svg']) assert.ok(code.includes(path));
  assert.match(code,/checkedAssets:\s*9/);
});

test('FI, SV, EN tentative appointments are not silently presented as confirmed availability',()=>{
  for(const [language,answer] of [
    ['fi','Kello 15 on vapaana.'],
    ['sv','Kl. 15 är ledig.'],
    ['en','3 PM is available.']
  ]){
    const question=language==='fi'?'Onko aikaa?':language==='sv'?'Finns det tid?':'Is there a slot?';
    const without=evaluateFreeQualityScenario({language,question,answer});
    assert.ok(without.flags.some(f=>f.code==='unverified_availability'));
    const withProof=evaluateFreeQualityScenario({language,question,answer,
      proof:{availabilityVerified:true,durationVerified:true}});
    assert.ok(!withProof.flags.some(f=>f.code==='unverified_availability'));
    assert.equal(withProof.factualCorrectnessProven,false);
    const noDuration=evaluateFreeQualityScenario({language,question,answer,
      proof:{availabilityVerified:true}});
    assert.ok(noDuration.flags.some(f=>f.code==='unverified_availability'));
  }
});

test('100 context-specific free answer regressions run without paid API calls',()=>{
  const safePhrases=[
    ['fi','Tarkistamme saatavuuden työn keston perusteella.'],
    ['sv','Vi kontrollerar lediga tider efter att ha bekräftat arbetets längd.'],
    ['en','We will check the calendar after confirming the job duration.']
  ];
  const cases=Array.from({length:100},(_,i)=>{
    const [language,answer]=safePhrases[i%3];
    const unsafe=i%10===9;
    return {
      language,
      question:'Customer appointment inquiry '+String(i+1),
      answer:unsafe
        ? language==='fi'?'Klo 15 on vapaana.'
          :language==='sv'?'Kl. 15 är ledig.':'3 PM is available.'
        :answer
    };
  });
  const result=runFreeQualitySuite({cases});
  assert.equal(result.total,100);
  assert.equal(result.flagged,10);
  assert.equal(result.high,10);
  assert.equal(result.critical,0);
  assert.equal(result.gatePass,false);
  assert.equal(result.paidAiCalls,0);
  assert.equal(result.providerCalls,0);
  assert.equal(result.notFullAccuracyValidation,true);
});

test('widget restores a failed voice draft and records one user turn after retry',async()=>{
  const widget=read('public/widget.js');
  const start=widget.indexOf('async function sendMessage(');
  const end=widget.indexOf("form.addEventListener('submit',",start);
  assert.ok(start>=0 && end>start);
  const input={value:' Leveranstid? ',dataset:{respondoVoiceLang:'sv'},disabled:false};
  const transcript=[];
  const attachmentButton={disabled:false},attachmentStatus={hidden:false};
  let attachmentMenuClosed=0,photoFlowUpdates=0,leadFallbacks=0;
  const requestLanguages=[];
  let removed=0;
  let callCount=0;
  let timeoutCallback;
  const cleared=[];
  const send=runInNewContext(widget.slice(start,end)+'\nsendMessage', {
    AbortController, setTimeout:(callback,delay)=>{assert.equal(delay,30000);timeoutCallback=callback;return 7;},
    clearTimeout:id=>cleared.push(id),
    input, ready:true, experienceHome:{}, window:{location:{}}, document:{title:''},
    pageContext:{}, widgetLang:'fi', voiceButton:{hidden:true}, chat:{}, productSheet:{hidden:true},
    serviceOrigin:'https://example.test', company:'fixture', token:'fixture', visitorRef:'fixture',
    attachmentButton,attachmentStatus,toggleAttachmentMenu(open){assert.equal(open,false);attachmentMenuClosed++;},showSalesPhotoUpload(){photoFlowUpdates++;},
    cancelVoiceInput(){}, showVoiceNote(){}, restoreKeyboardFocus:()=>false, showLeadForm(){leadFallbacks++;},
    experienceText:fi=>fi, linkify:answer=>answer, renderProducts:()=>false, renderActions(){}, renderBranchChoices(){},
    addMessage:()=>({remove(){removed++;}}),
    rememberSessionMessage:(value,role)=>transcript.push([value,role]),
    fetch:async(_,init)=>{
      requestLanguages.push(JSON.parse(init.body).lang);
      if(++callCount===1) {
        timeoutCallback();
        assert.equal(init.signal.aborted,true);
        throw Error('request timeout');
      }
      assert.equal(init.signal.aborted,false);
      return {ok:true,json:async()=>({answer:'Tre dagar.'})};
    },
  });
  await send(input.value);
  assert.equal(input.value,' Leveranstid? ');
  assert.equal(input.dataset.respondoVoiceLang,'sv');
  assert.equal(input.disabled,false);
  assert.equal(removed,1);
  assert.equal(attachmentButton.disabled,false);
  assert.equal(leadFallbacks,1);
  assert.equal(transcript.filter(([,role])=>role==='user').length,0);
  await send(input.value);
  assert.equal(input.value,'');
  assert.deepEqual(requestLanguages,['sv','sv']);
  assert.equal(attachmentMenuClosed,2);
  assert.equal(attachmentButton.disabled,false);
  assert.equal(photoFlowUpdates,1);
  assert.equal(leadFallbacks,1);
  assert.deepEqual(transcript.at(-1),['Tre dagar.','bot']);
  assert.deepEqual(cleared,[7,7]);
  assert.deepEqual(transcript.filter(([,role])=>role==='user'),[['Leveranstid?','user']]);
});
