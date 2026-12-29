import test from 'node:test';
import assert from 'node:assert/strict';
import {extractWebsiteForms,websiteFormRows,completeWebsiteForms,importedFormTurn} from '../website-forms.mjs';
const url='https://moving.example.test/yhteystiedot/';
const field=(id,label,type='text',extra='')=>`<div class="field"><label for="${id}">${label}</label><input id="${id}" name="${id}" type="${type}" required ${extra}></div>`;
const pick=(id,label,options)=>`<div class="field"><label for="${id}">${label}</label><select id="${id}" required><option disabled value="">Valitse</option>${options.map(o=>`<option value="${o}">${o}</option>`).join('')}</select></div>`;
const step=body=>`<div class="stepper-step" data-stepper-step>${body}</div>`;
const services=(branch,label)=>`<div class="field checkboxes" data-move-type="${branch}" ${branch==='yritys'?'hidden':''}><p class="label">${label}</p>${['Muuttolaatikot','Kantoapu'].map((name,i)=>`<div><input name="extra_${i}" type="checkbox" id="${branch}-${i}" ${branch==='yritys'?'disabled':''}><label for="${branch}-${i}">${name}</label></div>`).join('')}</div>`;
const address=(side,heading)=>`<h3>${heading}</h3><div class="fields">${field(side+'-address','Katuosoite')}${field(side+'-postcode','Postinumero')}${field(side+'-city','Kaupunki')}<div data-move-type="koti">${field(side+'-residents','Asukkaat','number')}</div>${pick(side+'-home','Talotyyppi',['Kerrostalo','Rivitalo','Toimisto'])}${pick(side+'-lift','Hissi',['Kyllä','Ei'])}${field(side+'-size','Pinta-ala (m²)','number')}${pick(side+'-floor','Kerros',['Maantasa','1','2','3'])}</div>`;
const html='<h1>Yhteystiedot</h1><h2>Pyydä tarjousta</h2><div class="stepper"><form class="stepper-form form">'+step(`<div class="field" role="radiogroup" aria-labelledby="move-label"><p id="move-label" class="label">Muuttotyyppi</p><div><input name="move_type" id="home" type="radio" value="koti" required><label for="home">Kotimuutto</label><input name="move_type" id="business" type="radio" value="yritys" required><label for="business">Yritysmuutto</label></div></div><div data-move-type="yritys" hidden>${field('company','Yrityksen nimi','text','disabled')}</div>${field('name','<span data-move-type="koti">Nimi</span><span data-move-type="yritys" hidden>Yhteyshenkilö</span>')}${field('phone','Puhelin')}${field('email','Sähköposti')}`)+step(address('from','Mistä')+address('to','Mihin'))+step(field('date','<span data-move-type="koti">Toivottu muuttoajankohta</span><span data-move-type="yritys">Arvioitu muuttoajankohta</span>','date')+pick('cover','Käytävien suojaus',['Kyllä','Ei'])+`<div data-move-type="koti">${pick('pets','Eläintalous',['Kyllä','Ei'])}</div><div data-move-type="yritys" hidden><label for="scope">Muuton laajuus</label><textarea id="scope" required disabled maxlength="500"></textarea></div>`+services('koti','Lisäpalvelut')+services('yritys','Tarvittavat palvelut')+`<label for="notes">Lisätiedot</label><textarea id="notes"></textarea>${field('ref','Mistä kuulit meistä?')}<label for="consent">Hyväksyn tietojen käsittelyn</label><input id="consent" type="checkbox" required>`)+step('<p>Valmis</p>')+'</form></div>';
const rows=websiteFormRows({url,websiteForms:extractWebsiteForms(html,url)});
const turn=(state,message,extra={})=>importedFormTurn({state,message,lang:'fi',rows,newId:'regression',...extra});
const start=()=>turn(null,'haluan tarjouksen muutosta');
test('quote on contact page: explicit stepper with home/business branches asks the real first question',()=>{
 assert.equal(completeWebsiteForms(rows).length,1);
 assert.match(start().answer,/Muuttotyyppi/);assert.match(start().answer,/Kotimuutto \/ Yritysmuutto/);
 assert.equal(turn(start().state,'Kotimuutto').state.schema[turn(start().state,'Kotimuutto').state.index].label,'Nimi');
 assert.match(turn(start().state,'Yritysmuutto').answer,/Yrityksen nimi/);
});
for(const choice of ['Kotimuutto','Yritysmuutto'])test(choice+' collects only relevant real fields in order; demo sends nothing',()=>{
 let t=turn(start().state,choice),seen=[];
 for(let i=0;t.state.phase==='collect'&&i<80;i++){
  const f=t.state.schema[t.state.index];seen.push(f.label);
  const value=f.options.length?f.options[0]:({email:'tester@example.test',tel:'+358 401234567',number:'2',date:'2027-01-02',checkbox:'kyllä',textarea:'Testi',text:'Testi'})[f.type];
  t=turn(t.state,value);assert.equal(t.lead,undefined);
 }
 assert.equal(t.state.phase,'confirm');assert.equal(seen.indexOf('Mistä – Katuosoite')<seen.indexOf('Mihin – Katuosoite'),true);
 assert.equal(seen.includes('Yrityksen nimi'),choice==='Yritysmuutto');assert.equal(seen.includes('Mistä – Asukkaat'),choice==='Kotimuutto');
 assert.equal(seen.includes('Muuton laajuus'),choice==='Yritysmuutto');assert.equal(seen.includes('Eläintalous'),choice==='Kotimuutto');
 assert.equal(seen.includes(choice==='Kotimuutto'?'Lisäpalvelut':'Tarvittavat palvelut'),true);
 assert.equal(turn(t.state,'kyllä',{preview:true}).lead,undefined);
 const edit=turn(t.state,'korjaa 1');const changed=turn(edit.state,choice==='Kotimuutto'?'Yritysmuutto':'Kotimuutto');
 assert.deepEqual(Object.keys(changed.state.values),['0']);
 const sent=turn(t.state,'kyllä');assert.equal(sent.lead.contact,'tester@example.test');assert.equal(sent.lead.name,'Testi');
});
test('unknown branch, unsupported sensitive control, and partial knowledge fail closed',()=>{
 assert.equal(extractWebsiteForms(html.replace('data-move-type="yritys" hidden','data-move-type="unknown" hidden'),url).length,0);
 assert.equal(extractWebsiteForms(html.replace('name="company"','name="company"').replace('id="company" name="company" type="text"','id="company" name="company" type="password"'),url).length,0);
 assert.equal(completeWebsiteForms(rows.slice(1)).length,0);
});
test('identical quote schema on two pages does not make quote intent ambiguous',()=>{
 const duplicates=websiteFormRows({url:url+'copy/',websiteForms:extractWebsiteForms(html,url+'copy/')});
 assert.match(turn(null,'haluan tarjouksen muutosta',{rows:[...rows,...duplicates]}).answer,/Muuttotyyppi/);
});
test('short moving choices retain the canonical values without guessing other words',()=>{
 for(const [choice,label] of [['koti','Kotimuutto'],['Yritys','Yritysmuutto']]){
  const t=turn(start().state,choice);
  assert.equal(t.state.values[0],label);
  assert.match(t.answer,choice==='koti'?/Mikä on nimesi/:/Yrityksen nimi/);
 }
 assert.equal(turn(start().state,'ehkä').state.index,0);
});
