import test from 'node:test';
import assert from 'node:assert/strict';
import {extractBusinessDocument,essentialWebsiteCandidates,usableWebsiteRow} from '../website-knowledge.mjs';
import {quoteSchemaFromRow,selectImportedQuoteSchema,importedQuoteTurn} from '../imported-quote-flow.mjs';
const url='https://example.com/quote';
const html='<form id="quote"><label>Nimi<input required></label><label>Lähtöosoite<input required></label><fieldset><legend>Hissi</legend><label><input type="radio" name="lift" required>Kyllä</label><label><input type="radio" name="lift">Ei</label></fieldset><label>Lisätiedot<textarea></textarea></label><label>Sähköposti<input type="email" required></label></form>';
function candidate(source=html,sourceUrl=url){
 const doc=extractBusinessDocument(source,sourceUrl);
 return essentialWebsiteCandidates({finalUrl:sourceUrl,pageDocuments:[doc]}).find(r=>r.category==='Lomakerakenteet');
}
function row(source=html,sourceUrl=url){
 const item=candidate(source,sourceUrl);
 return item&&{...item,source_type:'website',source_url:sourceUrl,approved:true};
}
test('scanner retains ordered schema outside ordinary fact retrieval',()=>{
 const r=row();assert.ok(r);assert.equal(usableWebsiteRow(r),false);
 const schema=quoteSchemaFromRow(r);assert.ok(schema);
 assert.deepEqual(schema.fields.map(f=>f.label),['Nimi','Lähtöosoite','Hissi','Lisätiedot','Sähköposti']);
 assert.deepEqual(schema.fields[2].options,['Kyllä','Ei']);
 assert.equal(schema.fields[3].required,false);
});
test('incomplete, unsafe and ambiguous forms do not activate',()=>{
 assert.equal(candidate(html.replace('</form>','<input name="unknown" required></form>')),undefined);
 assert.equal(candidate(html.replace('</form>','<label>Henkilötunnus<input required></label></form>')),undefined);
 assert.equal(candidate(html+html.replace('Lähtöosoite','Kohdeosoite')),undefined);
 const a=row(),b=row(html.replace('Lähtöosoite','Kohdeosoite'),'https://example.com/quote-b');
 assert.ok(b);assert.equal(selectImportedQuoteSchema([a,b]),null);
 assert.equal(selectImportedQuoteSchema([a,b],b.source_url).fields[1].label,'Kohdeosoite');
 assert.equal(quoteSchemaFromRow({...a,source_url:'https://other.example/quote'}),null);
 assert.equal(quoteSchemaFromRow({...a,approved:false}),null);
});
test('collect in order, validate values, skip optional, confirm exactly once',()=>{
 const schema=quoteSchemaFromRow(row());let state;
 const send=message=>{const t=importedQuoteTurn({state,message,lang:'fi',schema,newId:'id-1',now:1000});state=t?.state;return t;};
 assert.equal(send('haluan tarjouksen').state.phase,'offer');
 assert.match(send('joo').answer,/Nimi/);
 assert.match(send('Matti').answer,/Lähtöosoite/);
 assert.match(send('Turku').answer,/Hissi/);
 assert.equal(send('ehkä').state.index,2);
 assert.match(send('Ei').answer,/Lisätiedot/);
 assert.match(send('ohita').answer,/Sähköposti/);
 assert.equal(send('invalid').state.index,4);
 assert.equal(send('matti@example.com').state.phase,'confirm');
 const t=send('kyllä');assert.equal(t.lead.contact,'matti@example.com');assert.match(t.lead.message,/Hissi: Ei/);assert.equal(t.state.phase,'done');
 assert.equal(send('kyllä').lead,undefined);
});
test('cancel and required-field skip never create a lead',()=>{
 const schema=quoteSchemaFromRow(row());let state;
 const send=message=>{const t=importedQuoteTurn({state,message,schema,newId:'id-2',now:1000});state=t?.state;return t;};
 assert.equal(send('haluan tarjouksen').state.phase,'offer');send('joo');
 assert.equal(send('ohita').state.index,0);const t=send('peruuta');assert.equal(t.state,null);assert.equal(t.lead,undefined);
});

test('explicit multi-field replies retain sequence and reject an invalid field',()=>{
 const schema=quoteSchemaFromRow(row());let state;
 const send=message=>{const t=importedQuoteTurn({state,message,schema,newId:'id-3',now:1000});state=t?.state;return t;};
 send('haluan tarjouksen');send('joo');
 assert.equal(send('Nimi: Matti\nLähtöosoite: Turku\nHissi: ehkä').state.index,2);
 assert.equal(state.values[0],'Matti');assert.equal(state.values[1],'Turku');
 assert.equal(send('Hissi: Ei\nLisätiedot: ohita\nSähköposti: matti@example.com').state.phase,'confirm');
 assert.equal(send('kyllä').lead.contact,'matti@example.com');
});
test('editing a confirmed draft requires a fresh confirmation and preserves other fields',()=>{
 const schema=quoteSchemaFromRow(row());let state;
 const send=message=>{const t=importedQuoteTurn({state,message,schema,newId:'id-4',now:1000});state=t?.state;return t;};
 send('haluan tarjouksen');send('joo');
 send('Nimi: Matti\nLähtöosoite: Turku\nHissi: Ei\nLisätiedot: ohita\nSähköposti: matti@example.com');
 assert.equal(state.phase,'confirm');assert.match(send('korjaa Lähtöosoite').answer,/Lähtöosoite/);
 const revised=send('Kaarina');assert.equal(revised.state.phase,'confirm');assert.equal(revised.lead,undefined);
 assert.match(revised.answer,/Lähtöosoite: Kaarina/);assert.match(revised.answer,/Nimi: Matti/);
 assert.match(send('kyllä').lead.message,/Lähtöosoite: Kaarina/);
});
test('restart discards old answers and cannot produce a lead',()=>{
 const schema=quoteSchemaFromRow(row());let state;
 const send=message=>{const t=importedQuoteTurn({state,message,schema,newId:'id-5',now:1000});state=t?.state;return t;};
 send('haluan tarjouksen');send('joo');send('Matti');const restarted=send('aloita alusta');
 assert.equal(restarted.state.index,0);assert.deepEqual(restarted.state.values,{});assert.equal(restarted.lead,undefined);
});
test('required checkbox must be accepted and optional contact fields may be skipped',()=>{
 const schema=quoteSchemaFromRow(row(html.replace('<label>Sähköposti','<label>Toinen sähköposti<input type="email"></label><label>Vahvista tiedot<input type="checkbox" required></label><label>Sähköposti')));
 let state;
 const send=message=>{const t=importedQuoteTurn({state,message,schema,newId:'id-6',now:1000});state=t?.state;return t;};
 send('haluan tarjouksen');send('joo');send('Matti');send('Turku');send('Ei');send('ohita');send('ohita');
 assert.equal(send('ei').state.index,5);send('kyllä');send('matti@example.com');
 assert.equal(send('kyllä').lead.contact,'matti@example.com');
});
