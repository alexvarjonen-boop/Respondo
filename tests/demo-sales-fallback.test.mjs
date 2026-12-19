import test from 'node:test';
import assert from 'node:assert/strict';
import {demoFormReply} from '../demo-form-continuation.mjs';
import {salesTurn} from '../sales-conversation.mjs';
import {extractBusinessDocument,essentialWebsiteCandidates,usableWebsiteRow} from '../website-knowledge.mjs';
const url='https://example.test/';
const html='<h1>Koti ja piha kuntoon</h1><h2>Palvelumme</h2><h3>Puskien siistiminen &amp; risujen poisvienti</h3><p>Hoidamme pensasaitojen ja pensaiden leikkaukset sekä risujen ja leikkuujätteen poisviennin.</p><h3>Ikkunanpesut</h3><p>Pesemme ikkunat huolellisesti sisältä ja ulkoa.</p><h2>Ota yhteyttä</h2><p>Ei turhia lomakkeita – ota suoraan yhteyttä.</p>';
const candidates=essentialWebsiteCandidates({finalUrl:url,pageDocuments:[extractBusinessDocument(html,url)]});
const rows=candidates.map(row=>({...row,source_type:'website',source_url:row.sourceUrl,approved:true})).filter(usableWebsiteRow);
const services=rows.filter(row=>row.category==='Palvelut');
const question='haluan tarjouksen pensasaidan leikkuusta';
const run=(token,message,extra={})=>demoFormReply({scope:'demo',secret:'test',rows:[],serviceRows:services,token,message,lang:'fi',now:1,...extra});
test('realistic no-form service card starts the hedge quote and completes the demo',()=>{
 assert.ok(services.length,JSON.stringify(rows));
 let r=run(null,question);
 assert.match(r.answer,/Kuinka pitkä pensasaita/);
 const values=['20 metriä','2 metriä','Turku, Testikatu 1','ensi viikolla','ohita','Testi Asiakas','test@example.test'];
 for(const value of values){assert.ok(r.formToken);r=run(r.formToken,value);assert.equal(r.lead,undefined);}
 assert.match(r.answer,/20 metriä/);assert.match(r.answer,/2 metriä/);
 assert.match(r.answer,/Tietoja ei lähetetä/);assert.doesNotMatch(r.answer,/Voit liittää/);
 r=run(r.formToken,'kyllä');assert.match(r.answer,/Oikeaa pyyntöä ei lähetetty/);assert.equal(r.formToken,null);assert.equal(r.lead,undefined);
});
test('does not claim unsupported services and does not intercept ordinary informational questions',()=>{
 for(const q of ['Paljonko pensasaidan leikkuu maksaa?','Tarjoatteko pensasaidan leikkuuta?','En halua tarjousta','Miten pyydän tarjouksen?']){
  assert.equal(run(null,q),null,q);
 }
 const unverified=run(null,question,{serviceRows:services.map(row=>({...row,approved:false}))});assert.equal(unverified,null);
 const negated=[{title:'Pensasaidan leikkuu',answer:'Emme tarjoa pensasaidan leikkuuta.',category:'Palvelut',approved:true,source_type:'website',source_url:url}];
 assert.doesNotMatch(salesTurn({message:question,serviceKnowledge:negated,newId:'x'}).answer,/Kuinka pitkä/);
});
test('token cannot cross imports or survive removal of service evidence',()=>{
 const r=run(null,question);assert.ok(r.formToken);
 for(const extra of [{scope:'other'},{serviceRows:[]}]){
  const next=run(r.formToken,'20 metriä',extra);assert.equal(next.formToken,null);assert.match(next.answer,/vanheni/);
 }
});
test('other explicit quote requests can start general requirements collection',()=>{
 const r=run(null,'Haluan tarjouksen terassityöstä');assert.ok(r?.formToken);assert.match(r.answer,/kohde sijaitsee/);
});

test('interruption without question mark never consumes timing or name and resumes same prompt',()=>{
 const oil={title:'Terassin pesut',answer:'Terassin pesut: Pesemme ja öljyämme terassit huolellisesti.',category:'Palvelut',approved:true,source_type:'website',source_url:url};
 const serviceRows=[...services,oil];
 let r=run(null,'Haluan tarjouksen terassin pesusta',{serviceRows});
 for(const value of ['Turku, Testikatu 1','50 m2, kolme porrasta']){
  assert.ok(r.formToken);r=run(r.formToken,value,{serviceRows});
 }
 const pending=r.answer;
 for(const question of ['miten hoidatte pesun','miten hoidatte pesun?']){
  r=run(r.formToken,question,{serviceRows});assert.equal(r.sideQuestion,true);assert.equal(r.answer,pending);
 }
 r=run(r.formToken,'ensi viikolla',{serviceRows});
 assert.equal(r.requestPhotos,true);assert.match(r.answer,/kuvaa terassista/);
 r=run(r.formToken,'ohita',{serviceRows});
 assert.match(r.answer,/voimme ottaa sinuun yhteyttä/);
 r=run(r.formToken,'voitteko myös öljytä pesun jälkeen',{serviceRows});
 assert.match(r.answer,/Lisätäänkö/);
 r=run(r.formToken,'ei',{serviceRows});assert.match(r.answer,/voimme ottaa sinuun yhteyttä/);
 r=run(r.formToken,'Testi Asiakas',{serviceRows});assert.match(r.answer,/esimerkkisähköposti/);
});

test('booking and nonvisual quotes do not acquire a photo prompt from unrelated website services',()=>{
 for(const scope of ['ajokorttikurssi','hotellimajoitus','kirjanpito']){
  const start=salesTurn({message:'Haluan tarjouksen',newId:'x',simulation:true});
  const accepted=salesTurn({state:start.state,message:'kyllä',simulation:true});
  const next=salesTurn({state:accepted.state,message:scope,knowledge:['Terassin pesu: lähetä kuvia kohteesta'],simulation:true});
  assert.ok(!next.state.fields.includes('photos'),scope);
 }
});

test('multifield opening, correction and consented add-on survive the complete quote',()=>{
 const serviceRows=[...services,{title:'Terassin pesu ja öljyäminen',answer:'Pesemme ja öljyämme terassit.',category:'Palvelut',approved:true,source_type:'website',source_url:url}];
 let r=run(null,'30 m² terassi Raisiossa, pesu ensi tiistaina',{serviceRows});
 const say=message=>(r=run(r.formToken,message,{serviceRows}));
 assert.match(r.answer,/katuosoite.*Raisiossa/);
 say('Sori, se olikin 50 neliötä');assert.match(r.answer,/katuosoite/);
 say('voitteko öljytä?');assert.match(r.answer,/Lisätäänkö/);
 say('kyllä');assert.match(r.answer,/katuosoite/);
 say('Testikatu 4');assert.equal(r.requestPhotos,true);
 say('ohita');say('Testi Asiakas');say('test@example.test');
 assert.match(r.answer,/50 m²/);assert.doesNotMatch(r.answer,/30 m²/);
 for(const text of ['Raisiossa','Testikatu 4','ensi tiistaina','öljytä','pesu'])assert.ok(r.answer.includes(text),text);
 assert.equal(r.lead,undefined);
});

test('addon consent at review does not submit or consume final consent',()=>{
 const oil={source_type:'website',approved:true,title:'Terassin öljyäminen',answer:'Öljyämme terassit.'};
 const state={id:'q',lang:'fi',phase:'confirm',initial:'terassin pesu',index:4,fields:['scope','size','name','contact'],values:{scope:'terassin pesu',size:'30 m²',name:'Testi',contact:'test@example.test'},expires:100};
 const turn=(s,message)=>salesTurn({state:s,message,now:1,serviceKnowledge:[oil]});
 const offered=turn(state,'voitteko myös öljytä?');
 const accepted=turn(offered.state,'kyllä');assert.equal(accepted.state.phase,'confirm');assert.equal(accepted.lead,undefined);
 const changed=turn(accepted.state,'Sori, se olikin 50 neliötä');
 const finished=turn(changed.state,'kyllä');assert.match(finished.lead.message,/50 m²/);assert.match(finished.lead.message,/Lisätyöt: öljytä/);assert.doesNotMatch(finished.lead.message,/30 m²/);
});
