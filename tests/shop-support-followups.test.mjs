import test from 'node:test';
import assert from 'node:assert/strict';
import {returnRequest,wooShipments,shipmentLinks} from '../shop-support.mjs';
import {nextTroubleshootingStep,referencedOffer,conversationClosed,noticeReply} from '../service-followups.mjs';
import {salesTurn} from '../sales-conversation.mjs';
test('return action requires intent; an informational question stays informational',()=>{
 assert.ok(returnRequest('Haluan palauttaa kengät'));assert.equal(returnRequest('Mikä palautusaika on?'),false);
 assert.equal(salesTurn({message:'Haluan palauttaa kengät',newId:'test'}),null);
 assert.deepEqual(wooShipments({meta_data:[{key:'_wc_shipment_tracking_items',value:[{tracking_number:'AA1',tracking_provider:'Posti',custom_tracking_link:'https://example.fi/track'}]}]}),[{company:'Posti',number:'AA1',url:'https://example.fi/track'}]);
 assert.deepEqual(shipmentLinks([{url:'javascript:alert(1)'},{url:'https://user:pass@example.com/'}]),[]);
});
test('referenced offers use grounded prices; identical prices require clarification',()=>{
 const rows=[{id:'a',name:'Blue One',price:30,currency:'EUR'},{id:'b',name:'Blue Two',price:40,currency:'EUR'}],history=[{answer:'Blue Two or Blue One'}];
 assert.deepEqual(referencedOffer('sitä edullisempaa',history,rows,r=>r,'fi').sourceIds,['a']);
 assert.equal(referencedOffer('sininen',history,rows,r=>r,'fi').intent,'Tarkennus');
});
test('support follows the completed check and expires dated advice',()=>{
 const row={id:'a',title:'Tilausvahvistus',answer:'Tarkista roskaposti. Tarkista maksutapahtuma.'};
 assert.equal(nextTroubleshootingStep('Tarkistin jo roskapostin',[{question:'En saanut tilausvahvistusta',answer:'Tarkista roskaposti.'}],[row],'fi').answer,'Tarkista maksutapahtuma.');
 assert.ok(conversationClosed('Kiitti, tää selvis'));
 assert.equal(noticeReply('Noutopiste?', [{source_type:'owner_notice',keywords:['nouto'],answer:'Sivuovi',valid_until:'2020-01-01'}]),null);
});
import {currentProductHelp,channelPolicy,catalogPriceConflicts,formatPrevious,colloquialQuestion} from '../service-followups.mjs';
test('page-scoped compatibility, channel-specific returns and conflicting prices',()=>{
 const row={id:'adapter'},parse=r=>({name:'Adapter',url:'https://shop.example/p/a',specs:[{name:'Supported models',value:'X-32'}],row:r});
 const args={message:'Sopiiko tämä laitteeseeni?',rows:[row],parse,lang:'fi',pageUrl:'https://shop.example/p/a'};
 assert.match(currentProductHelp(args).answer,/X-32/);assert.equal(currentProductHelp({...args,pageUrl:'https://another.example/p/a'}),null);
 const rows=[{id:'a',title:'Verkkokaupan palautukset',answer:'Käytä palautusportaalia.'},{id:'b',title:'Myymälän palautukset',answer:'Tuo kuitti.'}];
 const question='Voinko palauttaa tämän myymälään?';
 const choose=channelPolicy(question,[],rows,'fi');assert.equal(choose.intent,'Tarkennus');
 assert.equal(channelPolicy('Ostin verkosta',[{question,answer:choose.answer}],rows,'fi').answer,rows[0].answer);
 const prices=[89,99].map(n=>({approved:true,source_type:'website',source_url:'https://shop.example/'+n,answer:'Pesu: '+n+' €'}));assert.equal(catalogPriceConflicts(prices).length,1);
 assert.equal(colloquialQuestion('Onko nouto maksuton?'),'Onks nouto maksuton?');
 const steps={id:'s',answer:'Täytä lomake. Lähetä se meille.'};
 assert.match(formatPrevious('vaiheittain',[{answer:steps.answer}],[steps]).answer,/2\. Lähetä/);
});
