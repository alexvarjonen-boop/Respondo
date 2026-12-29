import test from 'node:test';
import assert from 'node:assert/strict';
import {buildPlan,eligibleCompany,looseName,enrichCompany,discover,extractSiteEvidence,inspectCompanySite} from '../sales-discovery.mjs';
import {prhCompanies} from '../sales-growth.mjs';
const parse=data=>prhCompanies(data,s=>String(s).trim().toLowerCase());
const company=(id,name,extra={})=>({businessId:{value:id},names:[{name,type:'1',version:1}],tradeRegisterStatus:'1',status:'2',mainBusinessLine:{type:'45201',descriptions:[{languageCode:'1',description:'Autokorjaus'}]},website:{url:'https://example.com'},addresses:[{type:1,postCode:'20100',postOffices:[{languageCode:'1',city:'Turku'}]}],companyForms:[{type:'OY',version:1}],...extra});
test('segment aliases and nearby places expand into bounded relevant queries',()=>{
 const a=buildPlan({industry:'autokorjaamo',location:'Turku',nearby:'1',websiteOnly:'1'});
 assert.equal(a.selected,'auto');assert.equal(a.websiteOnly,true);assert.equal(a.queries.length,36);
 assert.ok(a.queries.some(q=>q.location==='Kaarina'&&q.mainBusinessLine==='9531'));
 assert.deepEqual(a.queries.slice(0,3).map(q=>q.mainBusinessLine),['9531','4781','4782']);
 assert.ok(buildPlan({industry:'45201'}).queries.some(q=>q.mainBusinessLine==='9531'));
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

test('current PRH TOIMI4 auto search and numeric company form produce usable results',async()=>{
 const rows=[company('5555556-6','Nykyinen Autohuolto Oy',{mainBusinessLine:{type:'95312',typeCodeSet:'TOIMI4',descriptions:[{languageCode:'1',description:'Muu moottoriajoneuvojen huolto ja korjaus'}]},companyForms:[{type:'16',version:1}],website:{url:'https://example.com'}})];
 const calls=[];
 const r=await discover({q:{segment:'auto',location:'Regressio2025',websiteOnly:'1'},pool:{query:async()=>({rows:[]})},parse,fetcher:async url=>{calls.push(url);const code=new URL(url).searchParams.get('mainBusinessLine');return {ok:true,json:async()=>({totalResults:code==='9531'?1:0,companies:code==='9531'?rows:[]})};}});
 assert.equal(r.results.length,1);assert.equal(r.results[0].form,'OY');assert.equal(r.results[0].score,100);
 assert.ok(calls.some(url=>new URL(url).searchParams.get('mainBusinessLine')==='9531'));
});
test('empty first group automatically advances to later relevant source groups',async()=>{
 const calls=[];
 const r=await discover({q:{segment:'auto',location:'EmptyThenMatch',websiteOnly:'1'},pool:{query:async()=>({rows:[]})},parse,fetcher:async url=>{const code=new URL(url).searchParams.get('mainBusinessLine');calls.push(code);const rows=code==='4520'?[company('5555557-7','Legacy Autohuolto Oy')]:[];return {ok:true,json:async()=>({totalResults:rows.length,companies:rows})};}});
 assert.equal(r.results.length,1);assert.ok(calls.includes('4520'));
});
