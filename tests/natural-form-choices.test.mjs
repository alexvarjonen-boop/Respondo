import test from 'node:test';
import assert from 'node:assert/strict';
import {extractWebsiteForms,websiteFormRows,importedFormTurn} from '../website-forms.mjs';
import {demoFormReply} from '../demo-form-continuation.mjs';
const url='https://example.test/quote';
const makeRows=(home,options,required=[])=>websiteFormRows({url,websiteForms:extractWebsiteForms(
 '<form id="quote"><label for="house">Mihin – Talotyyppi</label><select required id="house">'+home.map(o=>'<option>'+o+'</option>').join('')+'</select>'+
 '<fieldset><legend>Lisäpalvelut</legend>'+options.map((o,i)=>'<label><input type="checkbox" name="extra" value="'+i+'" '+(required.includes(o)?'required':'')+'>'+o+'</label>').join('')+'</fieldset>'+
 '<label>Sähköposti<input type="email" required></label></form>',url)});
const recycling='Kalusteiden hävitys- tai kierrätyspalvelu';
const rows=makeRows(['Kerrostalo','Rivitalo','Omakotitalo','Toimisto'],['Muuttolaatikot','Muut pakkausmateriaalit (esim. pakkauspaperi, kuplamuovi)',recycling,'Muu, mitä?']);
const run=(state,message,extra={})=>importedFormTurn({state,message,rows,newId:'regression',lang:'fi',...extra});
const start=()=>run(null,'Haluan tarjouksen');
test('the exact customer screenshot answers advance and retain canonical options',()=>{
 let t=start();assert.match(t.answer,/Millaiseen rakennukseen muutat/);
 t=run(t.state,'omakoti');
 assert.equal(t.state.index,1);assert.equal(t.state.values[0],'Omakotitalo');
 assert.match(t.answer,/Mitä lisäpalveluita tarvitset/);
 t=run(t.state,'muuttolaatikot, kierrätyspalvelu');
 assert.equal(t.state.index,2);assert.equal(t.state.values[1],'Muuttolaatikot; '+recycling);
 t=run(t.state,'test@example.test');assert.equal(t.state.phase,'confirm');
 assert.match(t.answer,/Omakotitalo/);assert.match(t.answer,/kierrätyspalvelu/);
 assert.equal(t.lead,undefined);
 t=run(t.state,'kyllä',{preview:true});assert.equal(t.lead,undefined);
});
test('public demo continuation accepts the same answers without losing preceding fields',()=>{
 const turn=(token,message)=>demoFormReply({scope:'demo',secret:'test-only',rows,token,message,lang:'fi',now:1});
 let t=turn(null,'Haluan tarjouksen');
 t=turn(t.formToken,'omakoti');assert.match(t.answer,/lisäpalveluita/);
 t=turn(t.formToken,'muuttolaatikot ja kierrätyspalvelu');assert.match(t.answer,/Sähköposti/);
 t=turn(t.formToken,'test@example.test');assert.match(t.answer,/Omakotitalo/);assert.match(t.answer,/Muuttolaatikot; Kalusteiden/);
 t=turn(t.formToken,'kyllä');assert.match(t.answer,/ei lähetetty/);assert.equal(t.lead,undefined);
});
test('literal commas and question marks remain accepted; optional services can be declined',()=>{
 const t=run(start().state,'omakotitalo');
 for(const [input,expected] of [
  ['Muut pakkausmateriaalit (esim. pakkauspaperi, kuplamuovi)','Muut pakkausmateriaalit (esim. pakkauspaperi, kuplamuovi)'],
  ['Muu, mitä?','Muu, mitä?'],['ei',''],['ohita',''],
  ['kierrätyspalvelu; muuttolaatikot','Muuttolaatikot; '+recycling],
 ])assert.equal(run(t.state,input).state.values[1],expected,input);
});
test('ambiguous and negated selections do not silently advance or save partial choices',()=>{
 const data=makeRows(['Omakotitalo A','Omakotitalo B'],['Muuttolaatikot','Kalusteiden kierrätyspalvelu','Elektroniikan kierrätyspalvelu']);
 const opt={rows:data};let t=run(null,'Haluan tarjouksen',opt);
 let retry=run(t.state,'omakoti',opt);assert.equal(retry.state.index,0);assert.match(retry.answer,/tarkentaa/);
 t=run(t.state,'Omakotitalo A',opt);
 for(const input of ['kierrätyspalvelu','Muuttolaatikot, tuntematon','Muuttolaatikot, ei kierrätyspalvelua','ilman muuttolaatikoita']){
  retry=run(t.state,input,opt);assert.equal(retry.state.index,1);assert.deepEqual(retry.state.values,{0:'Omakotitalo A'});
 }
});
test('English and Swedish separators and unique options work with original labels',()=>{
 for(const [lang,ask,home,options,input] of [
  ['en','I want a quote','Detached house',['Moving boxes','Furniture recycling service'],'Moving boxes and recycling service'],
  ['sv','Jag vill ha en offert','Fristående hus',['Flyttlådor','Möbler återvinningstjänst'],'Flyttlådor, återvinningstjänst'],
 ]){
  const data=makeRows([home,'Apartment'],options);const opt={rows:data,lang};
  let t=run(null,ask,opt);t=run(t.state,home,opt);t=run(t.state,input,opt);
  assert.equal(t.state.index,2);assert.equal(t.state.values[1],options.join('; '));
 }
});
test('required checkbox choices cannot be skipped or replaced with another option',()=>{
 const data=makeRows(['Omakotitalo'],['Muuttolaatikot',recycling],['Muuttolaatikot']);
 const opt={rows:data};let t=run(null,'Haluan tarjouksen',opt);t=run(t.state,'omakoti',opt);
 for(const input of ['ei','ohita','kierrätyspalvelu'])assert.equal(run(t.state,input,opt).state.index,1);
 assert.equal(run(t.state,'muuttolaatikot, kierrätyspalvelu',opt).state.index,2);
});
