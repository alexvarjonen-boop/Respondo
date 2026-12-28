import test from 'node:test';
import assert from 'node:assert/strict';
import {websiteFormRows,importedFormTurn} from '../website-forms.mjs';
import {demoFormReply} from '../demo-form-continuation.mjs';
import {extractProducts,essentialWebsiteCandidates,parseProductKnowledgeRow} from '../website-knowledge.mjs';
import {sizeColorStock} from '../store-availability.mjs';
import {servicePriceReply,staffSummary} from '../quote-quality.mjs';
import {quoteAddon,intakeCapabilityAnswer,isIntakeSideQuestion} from '../intake-interruption.mjs';
import {returnRequest,personalShipmentQuestion} from '../shop-support.mjs';

const url='https://example.test/quote';
function fields(labels){
 const schema=labels.map((v,index)=>({id:'aaaaaaaaaaaaaaaa',kind:'quote',label:v.label||v,type:v.type||'text',options:v.options||[],index,total:labels.length,required:true}));
 return websiteFormRows({url,websiteForms:[schema]});
}
for(const mode of ['widget','demo']){
 test(mode+' retains known checkbox options while clarifying only the unknown option',()=>{
  const rows=fields([{label:'Lisäpalvelut',type:'checkbox',options:['Muuttolaatikot','Kierrätyspalvelu','Piano']},'Nimi']);
  let state,token;
  const turn=message=>{
   if(mode==='demo'){const r=demoFormReply({scope:'demo',secret:'test-only',rows,token,message,lang:'fi',now:1});token=r.formToken;return r;}
   const r=importedFormTurn({state,message,rows,newId:'test',lang:'fi',now:1});state=r.state;return r;
  };
  turn('Haluan tarjouksen');
  assert.match(turn('laatikot ja tuntematon').answer,/Tunnistin: Muuttolaatikot/);
  turn('kierrätys');
  assert.match(turn('Testi').answer,/Muuttolaatikot; Kierrätyspalvelu/);
 });
}
test('route correction updates only scoped cities and leaves an explicit review step',()=>{
 const rows=fields(['Mistä – Kaupunki','Mihin – Kaupunki','Nimi']);
 let state;
 const turn=message=>{const r=importedFormTurn({state,message,rows,newId:'test',lang:'fi',now:1});state=r.state;return r;};
 for(const text of ['Haluan tarjouksen','Turku','Helsinki','Testi'])turn(text);
 const r=turn('Sori, lähtö onkin Raisiosta, Turku on määränpää');
 assert.deepEqual(r.state.values,{0:'Raisiosta',1:'Turku',2:'Testi'});
 assert.match(r.answer,/hinta-arvio/);assert.equal(r.state.phase,'confirm');assert.equal(r.lead,undefined);
});
test('city, area and preferred day are captured together',()=>{
 const rows=fields(['Kaupunki','Koko','Ajankohta','Nimi']);
 const r=importedFormTurn({message:'Haluan tarjouksen: 30 neliön terassi Turussa, mieluiten ensi tiistaina',rows,newId:'test',lang:'fi'});
 assert.equal(r.state.values[0],'Turussa');assert.equal(r.state.values[1],'30 m²');assert.match(r.state.values[2],/tiistai/);
});
test('spoken side questions preserve the form field and require service evidence',()=>{
 assert.ok(isIntakeSideQuestion('va säljer ni'));
 assert.ok(isIntakeSideQuestion('voitteks myös öljytä pesun jälkeen'));
 const row={title:'Terassin öljyäminen',answer:'Öljyämme terassit pesun jälkeen.',source_type:'website',approved:true};
 assert.equal(quoteAddon('voitteks myös öljytä pesun jälkeen',[row],'fi',{}).extra,'öljytä pesun jälkeen');
 assert.match(intakeCapabilityAnswer('voitteks myös öljytä pesun jälkeen',[row]),/öljy/i);
});
test('keep adjacent travel terms with the published starting price',()=>{
 const row={approved:true,title:'Palvelu: Terassipesu',answer:'Terassipesu alkaen 80 €; matkakulut erikseen.',source_url:url};
 assert.match(servicePriceReply('Paljonko terassipesu maksaa?',[row]).answer,/80 €.*matkakulut erikseen/);
});
test('structured color and size stock survives ingestion without mixing variants',()=>{
 const node={'@type':'ProductGroup',name:'Aava',url,hasVariant:['M','L'].map((size,i)=>({color:'Black',size,offers:{availability:'https://schema.org/'+(i?'InStock':'OutOfStock')}}))};
 const products=extractProducts('<script type="application/ld+json">'+JSON.stringify(node)+'</script>',url);
 const items=essentialWebsiteCandidates({products,finalUrl:url}).filter(x=>x.category==='Tuotteet').map(parseProductKnowledgeRow);
 const lookup=(size,list=items)=>sizeColorStock(list,'Löytyykö Aava mustana koossa '+size,[],'fi',v=>/black|musta/i.test(v)?['black']:[]).answer;
 assert.match(lookup('M'),/ei ole varastossa/);assert.match(lookup('L'),/on varastossa/);
 assert.match(lookup('S'),/En löydä/);
 assert.match(lookup('M',items.map(p=>({...p,variantStock:[]}))),/En löydä/);
});
test('shipping and returns preserve intent and handoff includes pending work first',()=>{
 assert.ok(personalShipmentQuestion('Missäs mun paketti menee?'));assert.ok(returnRequest('Voitteko aloittaa palautuksen?'));assert.equal(returnRequest('Jos haluan palauttaa tuotteen?'),false);
 assert.match(staffSummary({phase:'confirm',pendingAddon:'öljyäminen',values:{size:'30 m²'}}),/^Confirm additional work: öljyäminen[\s\S]*30 m²/);
});
test('visual estimates can request photos, declining images and general questions do not',async()=>{
 const {salesTurn}=await import('../sales-conversation.mjs');
 const start=message=>salesTurn({message,newId:'test'});
 assert.ok(start('Haluan tarjouksen terassin pesusta').state.fields.includes('photos'));
 assert.ok(!start('Haluan tarjouksen terassin pesusta ilman kuvia').state.fields.includes('photos'));
 assert.equal(start('Voitteko myös öljytä pesun jälkeen?')?.state?.fields?.includes('photos')||false,false);
});
