import test from 'node:test';
import assert from 'node:assert/strict';
import {extractBusinessDocument,essentialWebsiteCandidates,usableWebsiteRow} from '../website-knowledge.mjs';
import {extractWebsiteForms,completeWebsiteForms,importedFormTurn} from '../website-forms.mjs';
const url='https://example.fi/tarjouspyynto';
const html='<h1>Pyydä tarjous muutosta</h1><form id="quote"><input type="hidden" name="csrf" value="x"><label for="from">Lähtöosoite *</label><input id="from" required><label>Kohdeosoite<input required></label><label for="floor">Kerros</label><select id="floor" required><option value="">Valitse</option><option value="1">1</option><option value="2">2</option></select><fieldset><legend>Onko hissi?</legend><label><input type="radio" name="lift" required value="1">Kyllä</label><label><input type="radio" name="lift" value="0">Ei</label></fieldset><label>Lisätiedot<textarea></textarea></label><label>Sähköposti<input type="email" required></label><button>Lähetä</button></form>';
const rows=()=>essentialWebsiteCandidates({finalUrl:url,pageDocuments:[extractBusinessDocument(html,url)]}).map(x=>({...x,source_type:'website',approved:true}));
test('website scan persists exact ordered quote fields and options',()=>{
 const r=rows(),form=completeWebsiteForms(r)[0];
 assert.deepEqual(form.map(f=>f.label),['Lähtöosoite','Kohdeosoite','Kerros','Onko hissi?','Lisätiedot','Sähköposti']);
 assert.deepEqual(form[2].options,['1','2']);
 assert.deepEqual(form[3].options,['Kyllä','Ei']);
 assert.equal(form[4].required,false);
 assert.ok(r.filter(x=>x.category==='Lomakekentät').every(usableWebsiteRow));
});
test('quote is completed in imported order without links, validates and requires consent',()=>{
 let state=null;
 const turn=(message,preview=false)=>{const r=importedFormTurn({state,message,rows:rows(),lang:'fi',newId:'test',preview});state=r.state;return r;};
 assert.match(turn('Haluan tarjouksen muutosta').answer,/Lähtöosoite/);
 assert.match(turn('ohita').answer,/Lähtöosoite/);
 assert.match(turn('Turku').answer,/Kohdeosoite/);
 assert.match(turn('Helsinki').answer,/Kerros/);
 assert.match(turn('9').answer,/Kerros/);
 assert.match(turn('2').answer,/Onko hissi/);
 assert.match(turn('Ei').answer,/Lisätiedot/);
 assert.match(turn('ohita').answer,/Sähköposti/);
 assert.match(turn('bad email').answer,/Sähköposti/);
 const confirm=turn('test@example.fi');
 assert.match(confirm.answer,/Turku/);assert.match(confirm.answer,/Helsinki/);assert.equal(confirm.lead,undefined);
 const done=turn('kyllä');
 assert.equal(done.lead.contact,'test@example.fi');assert.match(done.lead.message,/Kerros: 2/);
});
test('unapproved, truncated, unsupported or unrelated forms never start a collection',()=>{
 const r=rows().filter(x=>x.category==='Lomakekentät');
 assert.equal(completeWebsiteForms(r.slice(1)).length,0);
 assert.equal(completeWebsiteForms(r.map(x=>({...x,approved:false}))).length,0);
 assert.equal(extractWebsiteForms('<form id="newsletter"><input type="email" placeholder="Email"><button>Subscribe</button></form>',url).length,0);
 assert.equal(extractWebsiteForms(html.replace('<button>','<input type="file" required><button>'),url).length,0);
 assert.equal(importedFormTurn({rows:r,message:'Mikä on hinta?',newId:'t'}),null);
});
test('public demo never creates a real lead',()=>{
 let state=null;
 for(const message of ['Haluan tarjouksen','Turku','Helsinki','2','Ei','ohita','test@example.fi','kyllä']){
  const result=importedFormTurn({state,rows:rows(),message,newId:'test',preview:true});
  state=result.state;assert.equal(result.lead,undefined);
 }
 assert.equal(state.phase,'done');
});

 test('invalid calendar dates are rejected and leap dates are accepted',()=>{
 const html='<form id="quote"><label>Desired date<input type="date" required></label><label>Email<input type="email" required></label></form>';
 const rows=essentialWebsiteCandidates({finalUrl:url,pageDocuments:[extractBusinessDocument(html,url)]}).map(x=>({...x,source_type:'website',approved:true}));
 let state=null;const turn=message=>{const r=importedFormTurn({state,message,rows,lang:'en',newId:'test'});state=r.state;return r;};
 assert.match(turn('I want a quote').answer,/Desired date/);
 assert.match(turn('2027-02-29').answer,/Desired date/);
 assert.match(turn('2028-02-29').answer,/Email/);
 });
 test('ambiguous and mismatched forms never silently collect the wrong request',()=>{
 const rowsFor=(html)=>essentialWebsiteCandidates({finalUrl:url,pageDocuments:[extractBusinessDocument(html,url)]}).map(x=>({...x,source_type:'website',approved:true}));
 const first='<form id="quote"><label>Address<input required></label></form>',second='<form id="quote2"><label>Email<input required type="email"></label></form>';
 const rows=rowsFor(first+second);
 const menu=importedFormTurn({rows,message:'I want a quote',lang:'en',newId:'t'});
 assert.equal(menu.state.phase,'route');
 assert.deepEqual(menu.state.values,{});
 assert.equal(menu.formChoices.labels.length,2);
 const selected=importedFormTurn({rows,state:menu.state,message:menu.formChoices.labels[1],lang:'en'});
 assert.equal(selected.state.schema[0].label,'Email');
 assert.deepEqual(selected.state.values,{});
 assert.equal(importedFormTurn({rows:rowsFor(first),message:'What is a quote?',lang:'en',newId:'t'}),null);
 });


test('checkbox groups accept multiple canonical choices and enforce each required choice',()=>{
 const form='<form id="quote"><fieldset><legend>Services</legend><label><input type="checkbox" name="services" required>Moving</label><label><input type="checkbox" name="services">Packing</label><label><input type="checkbox" name="services">Cleaning</label></fieldset><label>Email<input type="email" required></label></form>';
 const rows=essentialWebsiteCandidates({finalUrl:url,pageDocuments:[extractBusinessDocument(form,url)]}).map(x=>({...x,source_type:'website',approved:true}));
 let state=null;const turn=message=>{const r=importedFormTurn({state,rows,message,lang:'en',newId:'checkbox-test'});state=r.state;return r;};
 assert.match(turn('I want a quote').answer,/Services/);
 assert.match(turn('Packing').answer,/Services/);
 assert.match(turn('Moving; Unknown').answer,/Services/);
 assert.match(turn('Packing; Moving; Packing').answer,/Email/);
 assert.match(turn('test@example.fi').answer,/Moving; Packing/);
 assert.match(turn('yes').lead.message,/Services: Moving; Packing/);
});
test('review corrections are validated and return to consent without repeating other fields',()=>{
 let state=null;const turn=message=>{const r=importedFormTurn({state,rows:rows(),message,newId:'edit-test'});state=r.state;return r;};
 for(const message of ['Haluan tarjouksen','Turku','Helsinki','2','Ei','ohita','test@example.fi'])turn(message);
 assert.match(turn('korjaa 3').answer,/Kerros/);
 assert.match(turn('99').answer,/Kerros/);
 const revised=turn('1');
 assert.match(revised.answer,/Kerros: 1/);
 assert.match(revised.answer,/test@example.fi/);
 assert.equal(revised.lead,undefined);
 assert.match(turn('kyllä').lead.message,/Kerros: 1/);
});
test('conflicting duplicate schema fields fail closed while identical duplicates are accepted',()=>{
 const r=rows().filter(x=>x.category==='Lomakekentät');
 assert.equal(completeWebsiteForms([...r,{...r[0]}]).length,1);
 const first=JSON.parse(r[0].answer);
 assert.equal(completeWebsiteForms([...r,{...r[0],answer:JSON.stringify({...first,label:'Different question'})}]).length,0);
});


test('revoked or changed form schema cancels active collection before consent',()=>{
 const r=rows();
 const start=importedFormTurn({rows:r,message:'Haluan tarjouksen',newId:'revoked'});
 const next=importedFormTurn({state:start.state,rows:r.map(x=>({...x,approved:false})),message:'Turku'});
 assert.equal(next.state,null);
 assert.equal(next.lead,undefined);
 assert.match(next.answer,/muuttuneet/);
});
test('oversized answers are rejected without silently truncating customer information',()=>{
 const r=rows();
 const start=importedFormTurn({rows:r,message:'Haluan tarjouksen',newId:'long'});
 const next=importedFormTurn({state:start.state,rows:r,message:'x'.repeat(1201)});
 assert.equal(next.state.index,0);
 assert.deepEqual(next.state.values,{});
});
test('readonly and unquoted password controls prevent unsafe partial form imports',()=>{
 for(const control of ['<input type=password>','<label>Fixed value<input readonly value="fixed"></label>']){
  assert.equal(extractWebsiteForms(html.replace('<button>',control+'<button>'),url).length,0);
 }
});

test('demo and widget reject oversized submissions before truncation or persistence',async()=>{
 const {readFileSync}=await import('node:fs');
 const source=readFileSync(new URL('../server.mjs',import.meta.url),'utf8');
 for(const route of ["/api/public/demo-chat","/api/public/:slug/chat"]){
  const start=source.indexOf("app.post('"+route+"'");
  assert.ok(start>=0);
  const boundary=source.slice(start,start+2500);
  assert.match(boundary,/const message = String\(body\.message \|\| ''\)\.trim\(\);/);
  assert.match(boundary,/if\(message\.length>1200\)return res\.status\(400\)/);
  assert.doesNotMatch(boundary,/const message = String\(body\.message \|\| ''\)\.trim\(\)\.slice/);
 }
 assert.match(source,/message:String\(entry\?\.question\|\|''\),lang:detectedLang,rows:trustedFormRows/);
});


test('declining a quote does not start a form in any supported language',()=>{
 for(const [lang,message] of [['fi','En halua tarjousta'],['sv','Jag vill inte ha en offert'],['en',"I don't want a quote"]]){
  assert.equal(importedFormTurn({rows:rows(),message,lang,newId:'declined'}),null);
 }
});
test('explicit cancellation wins even when the form was revoked during collection',()=>{
 const r=rows();
 const start=importedFormTurn({rows:r,message:'Haluan tarjouksen',newId:'cancel-revoked'});
 const next=importedFormTurn({state:start.state,rows:[],message:'peruuta'});
 assert.equal(next.state,null);
 assert.equal(next.lead,undefined);
 assert.match(next.answer,/ei lähetetty/);
});
