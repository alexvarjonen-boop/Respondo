import test from 'node:test';
import assert from 'node:assert/strict';
import {buildPlan,eligibleCompany,looseName,enrichCompany,discover,extractSiteEvidence,inspectCompanySite} from '../sales-discovery.mjs';
import {prhCompanies} from '../sales-growth.mjs';
const parse=data=>prhCompanies(data,s=>String(s).trim().toLowerCase());
const company=(id,name,extra={})=>({businessId:{value:id},names:[{name,type:'1',version:1}],tradeRegisterStatus:'1',status:'2',mainBusinessLine:{type:'45201',descriptions:[{languageCode:'1',description:'Autokorjaus'}]},website:{url:'https://example.com'},addresses:[{type:1,postCode:'20100',postOffices:[{languageCode:'1',city:'Turku'}]}],companyForms:[{type:'OY',version:1}],...extra});
test('segment aliases and nearby places expand into bounded relevant queries',()=>{
 const a=buildPlan({industry:'autokorjaamo',location:'Turku',nearby:'1',websiteOnly:'1'});
 assert.equal(a.selected,'auto');assert.equal(a.websiteOnly,true);assert.equal(a.queries.length,18);
 assert.ok(a.queries.some(q=>q.location==='Kaarina'&&q.mainBusinessLine==='4520'));
 assert.equal(buildPlan({location:'Turku',nearby:'1',postcode:'20100'}).queries.length,1);
 assert.throws(()=>buildPlan({}));
 assert.throws(()=>buildPlan({postcode:'bad'}));
 assert.throws(()=>buildPlan({form:'bad'}));
});
test('active status and name normalization exclude unsafe matches',()=>{
 assert.equal(looseName('Ääni-Testi Oy'),'aanitesti');
 assert.equal(looseName('Ääni Testi AB'),'aanitesti');
 assert.equal(eligibleCompany(company('1234567-1','Valid Oy')),true);
 assert.equal(eligibleCompany(company('1234567-1','Ended',{tradeRegisterStatus:'4'})),false);
 assert.equal(eligibleCompany(company('1234567-1','Pending',{status:'1'})),false);
 assert.equal(eligibleCompany(company('1234567-1','Bankrupt',{companySituations:[{type:'KONK'}]})),false);
 assert.equal(eligibleCompany(company('1234567-1','Ended',{endDate:'2026-01-01'})),false);
 const a=company('1234567-1','Valid Oy');
 const enriched=enrichCompany(a,parse({companies:[a]})[0]);
 assert.equal(enriched.score,100);assert.equal(enriched.city,'Turku');assert.equal(enriched.industryLabel,'Autokorjaus');
});
test('discovery deduplicates companies and aliases, filters registry and avoids repeated out-of-range PRH pages',async()=>{
 const data={totalResults:5,companies:[
 company('1111111-1','Already Oy'),
 company('2222222-2','Fresh Oy'),
 company('2222222-2','Fresh Oy'),
 company('3333333-3','No site Oy',{website:undefined}),
 company('4444444-4','Ended Oy',{tradeRegisterStatus:'4'})
 ]};
 const calls=[];
 const fetcher=async url=>{calls.push(url);return {ok:true,json:async()=>data};};
 const pool={query:async(sql,args)=>{assert.match(sql,/company_name_key/);assert.ok(args[2].includes('already'));return {rows:[{company_name_key:'already ab',business_id:null}]};}};
 const first=await discover({q:{location:'Testikaupunki',websiteOnly:'1'},pool,parse,fetcher});
 assert.equal(first.results.length,1);assert.equal(first.results[0].name,'Fresh Oy');assert.equal(first.excluded,1);assert.equal(first.withoutWebsite,1);
 assert.ok(calls.every(u=>new URL(u).searchParams.get('page')==='1'));
 if(first.nextOffset!==null){
 const next=await discover({q:{location:'Testikaupunki',websiteOnly:'1',offset:String(first.nextOffset)},pool,parse,fetcher});
 assert.equal(next.results.length,0);assert.equal(next.nextOffset,null);
 }
 assert.equal(calls.length,1);
});
test('public contact extraction includes only explicit telephone and shared mailbox links',()=>{
 const e=extractSiteEvidence('<a href="tel:+358 2 1234567">Vaihteemme</a><a href="mailto:info@example.com">Info</a><a href="mailto:firstname.lastname@example.com">Person</a><a href="/yhteystiedot">Yhteystiedot</a><a href="https://elsewhere.test/contact">External</a><script src="https://cdn.shopify.com/a.js"></script><script src="https://embed.tawk.to/a"></script>','https://example.com/');
 assert.deepEqual(e.phones,['+35821234567']);
 assert.deepEqual(e.emails,['info@example.com']);
 assert.deepEqual(e.contacts,['https://example.com/yhteystiedot']);
 assert.ok(e.signals.includes('Mahdollinen verkkokauppa'));
 assert.ok(e.signals.includes('Tunnetun chat-palvelun tekninen viite'));
});
test('inspection only accepts recently discovered company IDs and checks source domain',async()=>{
 const notFound=await inspectCompanySite('9999999-9',async()=>{throw Error('must not fetch')});
 assert.equal(notFound.status,404);
 const a=company('5555555-5','Inspection Oy',{website:{url:'https://testsite.example'}});
 await discover({q:{name:'Inspection Test'},pool:{query:async()=>({rows:[]})},parse,fetcher:async()=>({ok:true,json:async()=>({totalResults:1,companies:[a]})})});
 const calls=[];
 const r=await inspectCompanySite('5555555-5',async url=>{calls.push(url);return {html:url.endsWith('/contact')?'<a href="mailto:info@testsite.example">Info</a>':'<a href="/contact">Contact</a>',finalUrl:url};});
 assert.equal(r.reachable,true);assert.equal(r.emails[0].value,'info@testsite.example');assert.equal(r.emails[0].source,'https://testsite.example/contact');assert.equal(calls.length,2);
});
