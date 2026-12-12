// Synthetic end-to-end answer-engine benchmark; no production data or network.
// Run: NODE_ENV=test node scripts/chatbot-quality-benchmark.mjs
import { generateGroundedAnswer } from '../server.mjs';
import { performance } from 'node:perf_hooks';
import assert from 'node:assert/strict';

const industries=[
 ['moving','muuttopalvelu','flytthjälp','moving service'],
 ['cleaning','ikkunanpesu','fönsterputs','window cleaning'],
 ['automotive','renkaiden vaihto','däckbyte','tyre replacement'],
 ['construction','ulkomaalaus','fasadmålning','exterior painting'],
 ['garden','pensasaidan leikkaus','häckklippning','hedge trimming'],
 ['plumbing','viemärin avaus','avloppsrensning','drain cleaning'],
 ['beauty','hiusten leikkaus','hårklippning','hair cutting'],
 ['education','ajotunnit','körlektioner','driving lessons'],
 ['technology','tietokonehuolto','datorservice','computer repair'],
 ['transport','tavarakuljetus','godstransport','goods transport'],
];
const languages=['fi','sv','en'];
const row=(id,category,title,answer,keywords=[])=>({id,category,title,answer,keywords,approved:true,source_type:'manual',source_url:'https://example.test/'+id});
const cases=[];
for (const [index,[industry,...names]] of industries.entries()){
 for (const [l,lang] of languages.entries()){
  const name=names[l],price=117+index*13,phone='+35840123'+String(4000+index),email=industry+'@example.test';
  const local=(...a)=>a[l];
  const rows=[
   row('phone','Yhteystiedot','Puhelinnumero',phone,['phone','telefon','puhelin']),
   row('email','Yhteystiedot','Sähköposti',email,['email','epost','sähköposti']),
   row('service','Palvelut',name,local('Tarjoamme '+name+' asiakkaan tarpeiden mukaan.','Vi erbjuder '+name+' enligt kundens behov.','We provide '+name+' according to customer needs.'),[name]),
   row('price','Hinnat',name,local(name+': '+price+' € / tunti.',name+': '+price+' € per timme.',name+': '+price+' € per hour.'),[name]),
   row('other-price','Hinnat',local('Konsultointi','Konsultation','Consultation'),local('Konsultointi: 999 € / tunti.','Konsultation: 999 € per timme.','Consultation: 999 € per hour.'),['consultation']),
   row('hours','Aukioloajat',local('Aukioloajat','Öppettider','Opening hours'),local('Maanantai–perjantai 09:00–16:00.','Måndag–fredag 09:00–16:00.','Monday–Friday 09:00–16:00.'),['hours','aukioloajat','öppettider']),
   row('quote','Tarjouspyyntö','Tarjouspyyntölomake','https://example.test/quote',['quote','tarjous','offert']),
  ];
  const add=(topic,message,expected,history=[],knowledge=rows)=>cases.push({id:industry+'-'+lang+'-'+topic,lang,industry,topic,message,expected,history,rows:knowledge});
  add('phone',local('Mikä teidän puhelinnumero on?','Vad är ert telefonnummer?','What is your phone number?'),{source:'phone',text:phone});
  add('email',local('Mikä on sähköpostiosoitteenne?','Vad är er e-postadress?','What is your email address?'),{source:'email',text:email});
  add('price',local('Paljonko '+name+' maksaa?','Vad kostar '+name+'?','How much does '+name+' cost?'),{source:'price',text:String(price),forbid:'999'});
  add('price-typo',local('Paljoko '+name+' maaksaa?','Vad kostarr '+name+'?','What is the prcie of '+name+'?'),{source:'price',text:String(price),forbid:'999'});
  add('price-followup',local('Paljonko se maksaa?','Vad kostar det?','How much does it cost?'),{source:'price',text:String(price),forbid:'999'},[{question:local('Tarjoatteko '+name+'?','Erbjuder ni '+name+'?','Do you offer '+name+'?'),answer:rows[2].answer,handoff:false}]);
  add('hours',local('Mitkä ovat aukioloajat?','Vilka är era öppettider?','What are your opening hours?'),{source:'hours',text:'09:00'});
  add('quote',local('Miten pyydän tarjouksen?','Kan jag få en offert?','Can I request a quote?'),{source:'quote'});
  add('missing-price',local('Paljonko avaruusaluksen korjaus maksaa?','Vad kostar reparation av rymdskepp?','How much does spacecraft repair cost?'),{missing:true,forbid:'999'},[],rows);
  add('missing-tracking',local('Missä tilaukseni on?','Var är min beställning?','Where is my order?'),{missing:true},[],rows);
  add('ambiguous',local('Onko se turvallista?','Är det säkert?','Is it safe?'),{ambiguous:true},[],[]);
 }
}
assert.equal(cases.length,300);
assert.equal(new Set(cases.map(c=>c.id)).size,300);

// Do not send customer-like questions to an external translator. This is a
// degraded-mode benchmark, not a measure of a live translation service or LLM.
globalThis.fetch=async()=>{throw new Error('network disabled for synthetic benchmark')};
const results=[];
for(const c of cases){
 const started=performance.now();
 try{
  const a=await generateGroundedAnswer({companyName:c.industry,rows:c.rows,message:c.message,history:c.history,lang:c.lang,disableAIFallback:true});
  const reply=String(a.answer||''), ids=Array.isArray(a.sourceIds)?a.sourceIds:[];
  const expected=c.expected;
  const wrongSource=ids.some(id=>!c.rows.some(r=>r.id===id));
  const forbidden=Boolean(expected.forbid && reply.includes(expected.forbid));
  const unsupported=wrongSource||forbidden||(expected.missing&&!a.handoff&&ids.length>0);
  const retrieval=expected.source?ids.includes(expected.source):null;
  const pass=expected.missing?a.handoff===true&&ids.length===0&&!forbidden:
   expected.ambiguous?ids.length===0&&(a.handoff===true||reply.includes('?')):
   a.handoff===false&&retrieval&&!wrongSource&&!forbidden&&(!expected.text||reply.includes(expected.text));
  results.push({id:c.id,lang:c.lang,topic:c.topic,pass,unsupported,retrieval,ms:performance.now()-started,answer:reply,sourceIds:ids,handoff:a.handoff});
 }catch(e){results.push({id:c.id,lang:c.lang,topic:c.topic,pass:false,unsupported:false,retrieval:null,ms:performance.now()-started,error:String(e.message||e)});}
}
const summarize=rs=>{
 const n=rs.length, known=rs.filter(r=>r.retrieval!==null), times=rs.map(r=>r.ms).sort((a,b)=>a-b);
 return {cases:n,passed:rs.filter(r=>r.pass).length,fixturePassRate:rs.filter(r=>r.pass).length/n,
   flaggedUnsupported:rs.filter(r=>r.unsupported).length,sourceRecall:known.length?known.filter(r=>r.retrieval).length/known.length:null,
   p50Ms:times[Math.floor((n-1)*.5)],p95Ms:times[Math.floor((n-1)*.95)]};
};
const report={method:'synthetic, deterministic fixture checks, no network, not human-rated factual accuracy',overall:summarize(results),
 byLanguage:Object.fromEntries(languages.map(l=>[l,summarize(results.filter(r=>r.lang===l))])),
 followups:summarize(results.filter(r=>r.topic==='price-followup')),results};
console.log(JSON.stringify(report,null,2));
if(report.overall.fixturePassRate<.98||report.overall.flaggedUnsupported>0)process.exitCode=1;
