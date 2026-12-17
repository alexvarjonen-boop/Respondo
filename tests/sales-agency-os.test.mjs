import test from 'node:test';
import assert from 'node:assert/strict';
import {buildPlan,discoverAgency,agencyCandidate,matchIndustryCatalog,resolveAgencyIndustry,mergeIndustryCatalogs,fetchIndustryLanguage,INDUSTRY_LANGUAGES} from '../sales-discovery.mjs';

test('agency search narrows repair shops and uses the requested city',()=>{
 const plan=buildPlan({agency:'1',industry:'autokorjaamo',location:'Turku',websiteOnly:'1'});
 assert.deepEqual(plan.queries.map(q=>q.mainBusinessLine),['9531','4520']);
 assert.ok(plan.queries.every(q=>q.location==='Turku'));
});

test('verified website results, contacts and pagination after reserving a lead',async()=>{
 const companies=Array.from({length:12},(_,i)=>({id:String(i),name:'Yritys '+String(i).padStart(2,'0'),website:i===11?'':'https://test'+i+'.example',tradeRegisterStatus:'1',status:'2',addresses:[{type:1,postOffices:[{languageCode:'1',city:'Turku'}]}]}));
 let known=[];
 const pool={query:async(sql)=>{assert.match(sql,/respondo_crm\.contact_exclusions/);return {rows:known.map(id=>({business_id:id,company_name_key:'yritys '+id.padStart(2,'0')}))};}};
 const parse=d=>d.companies.map(c=>({id:c.id,name:c.name,keys:[c.name.toLowerCase()],industry:'9531',website:c.website}));
 const fetcher=async()=>({ok:true,json:async()=>({companies,totalResults:companies.length})});
 const fetchPublicHtml=async url=>{
  if(url.includes('test1.example'))throw Error('unreachable');
  if(url.includes('test2.example'))return {finalUrl:'https://other.example',html:'<html></html>'};
  if(url.includes('test3.example'))return {finalUrl:url,html:'<html><div>Asiakaspalvelu <a href="tel:+35821234567">Soita</a></div></html>'};
  return {finalUrl:url,html:'<html><div><h3>Test Person</h3><p>Toimitusjohtaja</p><p><a href="tel:+358401234567">Soita</a></p></div><div>Asiakaspalvelu <a href="tel:+35821234567">Soita</a></div></html>'};
 };
 const opts={q:{agency:'1',industry:'autokorjaamo',location:'Turku',offset:'0'},pool,parse,fetcher,fetchPublicHtml};
 const first=await discoverAgency(opts);
 assert.equal(first.results.length,7);
 assert.ok(first.results.every(x=>x.verified&&x.website));
 assert.deepEqual(first.results.find(x=>x.id==='3').phones,[],'generic customer service number must not become a direct contact');
 assert.ok(first.results.filter(x=>x.id!=='3').every(x=>x.phones.length===1&&x.phones[0].value==='+358401234567'&&x.phones[0].role==='CEO / toimitusjohtaja'&&new URL(x.phones[0].source).hostname===new URL(x.website).hostname));
 assert.ok(first.results.every(x=>!x.phones.some(p=>p.value==='+35821234567')));
 assert.ok(!first.results.some(x=>['1','2','11'].includes(x.id)));
 assert.equal(first.nextOffset,0);assert.equal(first.nextSiteOffset,9);
 assert.equal(agencyCandidate('0')?.name,'Yritys 00');
 assert.equal(agencyCandidate('1'),null);assert.equal(agencyCandidate('2'),null);
 known=['0'];
 const next=await discoverAgency({...opts,q:{...opts.q,siteOffset:'9'}});
 assert.deepEqual(next.results.map(x=>x.id),['9','10']);
 const afterDeletion=await discoverAgency(opts);
 assert.ok(!afterDeletion.results.some(c=>c.id==='0'),'permanently excluded business must not return');
});

test('gardener and garden maintenance queries use official landscaping code in Turku',async()=>{
 for(const industry of ['Puutarhuri','puutarhurit','Pihanhoito','viherrakentaminen']){
  const q={agency:'1',industry,location:'Turku',websiteOnly:'1'};
  assert.deepEqual(buildPlan(await resolveAgencyIndustry(q)).queries,[{location:'Turku',mainBusinessLine:'81300'}]);
 }
});
test('unknown industry is resolved against official classification labels and index terms',async()=>{
 const items=[{code:'12345',classificationItemNames:[{name:'Testitoimialapalvelut'}],classificationIndexEntry:[{text:['testiasiantuntija']}]},{code:'54321',classificationItemNames:[{name:'Muu toiminta'}]}];
 assert.deepEqual(matchIndustryCatalog('testiasiantuntija',items),['12345']);
 const q=await resolveAgencyIndustry({agency:'1',industry:'testiasiantuntija',location:'Turku'},async()=>({ok:true,json:async()=>items}));
 assert.equal(buildPlan(q).queries[0].mainBusinessLine,'12345');
 await assert.rejects(resolveAgencyIndustry({agency:'1',industry:'xyzxyzxyz',location:'Turku'}),/Toimialaa ei tunnistettu/);
});

test('common industry variations do not depend on a live classification or AI service',async()=>{
 for(const [industry,code] of [['putkifirmat','4322'],['sähköfirmat','43210'],['bilverkstad','9531'],['muuttoapu','4942'],['siivousfirmat','812'],['ravintolat','561'],['rakennusfirmat','4100'],['maalarit','4334'],['fysioterapeutit','8695'],['tilitoimistot','6920'],['vaatekaupat','4771'],['kahvilat','5630']]){
  const q=await resolveAgencyIndustry({agency:'1',industry,location:'Turku'},async()=>{throw Error('network must not be required');});
  assert.ok(buildPlan(q).queries.some(x=>x.mainBusinessLine===code),industry);
 }
});

test('ventilation and HVAC searches use the verified installation group without remote services',async()=>{
 for(const industry of ['ilmanvaihtoasennus','Ilmanvaihtoasennukset','ilmanvaihto asennus','ilmanvaihtohuolto','ilmastointiasennus','IV-asennus','lämpöpumppuasennus','ventilation installation','HVAC']){
  const q=await resolveAgencyIndustry({agency:'1',industry,location:'turku'},async()=>{throw Error('network must not be required');});
  assert.deepEqual(buildPlan(q).queries,[{location:'turku',mainBusinessLine:'4322'}],industry);
 }
});
test('catalog recognises specific compound roots and one-letter typos without matching arbitrary services',()=>{
 const items=[{code:'12345',classificationItemNames:[{name:'Testikoneiden huolto'}],classificationIndexEntry:[{text:['testikone']}]},{code:'54321',classificationItemNames:[{name:'Yleinen huolto'}]}];
 assert.deepEqual(matchIndustryCatalog('testikonehuolto',items),['12345']);
 assert.deepEqual(matchIndustryCatalog('testikonne',items),['12345']);
 assert.deepEqual(matchIndustryCatalog('huolto',items),[]);
 assert.deepEqual(matchIndustryCatalog('xyzxyzxyz',items),[]);
});

test('all three official languages requested and translations merged by code',async()=>{
 const labels={fi:'Soitinvalmistus',en:'Manufacture of musical instruments',sv:'Tillverkning av musikinstrument'};
 const requests=[];
 const lists=await Promise.all(INDUSTRY_LANGUAGES.map(lang=>fetchIndustryLanguage(lang,async url=>{
  const u=new URL(url);requests.push(u.searchParams.get('lang'));
  assert.equal(u.hostname,'api.stat.fi');
  return {ok:true,json:async()=>[{code:'32200',classificationItemNames:[{name:labels[lang]}]}]};
 })));
 assert.deepEqual(requests.sort(),['en','fi','sv']);
 const merged=mergeIndustryCatalogs(lists);
 assert.equal(merged.length,1);
 for(const label of Object.values(labels))assert.deepEqual(matchIndustryCatalog(label,merged),['32200'],label);
 assert.deepEqual(matchIndustryCatalog('musical instruments',merged),['32200']);
});
test('translations support common service terms without an AI model',async()=>{
 for(const [industry,code] of [['electrician','43210'],['elektriker','43210'],['ventilationsfirma','4322'],['flyttservice','4942'],['hair salon','9621'],['frisör','9621'],['accountant','6920'],['redovisningsbyrå','6920'],['stadservice','812'],['restaurang','561']]){
  const q=await resolveAgencyIndustry({agency:'1',industry,location:'Turku'},async()=>{throw Error('no network');});
  assert.ok(buildPlan(q).queries.some(x=>x.mainBusinessLine===code),industry);
 }
});
