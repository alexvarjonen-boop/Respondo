import {extractDecisionMakerPhones} from './sales-decision-maker.mjs';
// Bounded, first-party PRH discovery. No invented contact data or external paid search.
const text=(v,n=100)=>typeof v==='string'?v.trim().slice(0,n):'';
export const segments={
 auto:{label:'Autoliikkeet ja korjaamot',terms:['9531','4781','4782','4511','4520','4532'],why:'Autot, hinnat, huolto ja ajanvaraus'},
 retail:{label:'Verkkokauppa ja erikoiskauppa',terms:['475','477','474','471','476','4791'],why:'Tuote-, toimitus- ja palautuskysymykset'},
 moving:{label:'Muutto ja kuljetus',terms:['4942','4941'],why:'Tarjouspyynnöt, hinnat ja palvelualueet'},
 beauty:{label:'Kauneus ja hyvinvointi',terms:['9621','9622','9623','9602','9604'],why:'Palvelut, hinnat ja ajanvaraus'},
 property:{label:'Kiinteistöt ja välitys',terms:['6831','6832','6820'],why:'Kohteet, yhteydenotot ja palvelut'},
 home:{label:'Remontti ja kotipalvelut',terms:['432','433','812'],why:'Palvelut, tarjouspyynnöt ja yhteystiedot'},
 hotel:{label:'Majoitus ja matkailu',terms:['551','552','791'],why:'Saatavuus, palvelut ja varauskysymykset'},
 food:{label:'Ravintolat ja catering',terms:['561','562'],why:'Ruokalistat, aukiolo ja varaukset'},
 education:{label:'Koulutus ja kurssit',terms:['855','856'],why:'Kurssit, hinnat ja ilmoittautuminen'},
 fitness:{label:'Liikunta ja kuntosalit',terms:['9313','9312'],why:'Jäsenyydet, hinnat ja aikataulut'},
};
const aliases={autokorjaamo:'auto',autoliike:'auto',autokauppa:'auto',autokorjaamot:'auto',verkkokauppa:'retail',verkkokaupat:'retail',muutto:'moving',muuttopalvelu:'moving',muuttofirmat:'moving',kauneushoitola:'beauty',parturi:'beauty',kampaamo:'beauty',kiinteistonvalitys:'property',remontti:'home',siivous:'home',hotelli:'hotel',ravintola:'food',ravintolat:'food',koulutus:'education',kuntosali:'fitness'};
const fold=s=>String(s||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().trim();

const industryPatterns=[
 [/roof repair|roofing contractor|takrenover|takfirma/,['4341','4391']],
 [/painting service|house painter|malare|malning/,['4334']],
 [/electrician|electric contractor|elektriker|elinstallation/,['43210']],
 [/moving service|moving compan|removal compan|flyttservice|flyttforetag/,['4942']],
 [/cleaning service|cleaners|stadforetag|stadservice/,['812']],
 [/construction compan|byggfirma|byggentrepren/,['4100','4120']],
 [/car mechanic|auto repair|bilservice|bilmekanik/,['9531','4520']],
 [/hair salon|barber shop|frisor|frisersalong/,['9621','9602']],
 [/beauty salon|skonhetssalong|skonhetsvard/,['9622','9602']],
 [/real estate agent|estate agency|fastighetsmakl|bostadsmakl/,['6831']],
 [/accountant|bookkeeping|redovisningsbyra|bokforing/,['6920']],
 [/dental clinic|tandlak|tandvard/,['86230']],
 [/animal clinic|veterinar|vet clinic/,['75000']],
 [/florist|flower shop|blomsterbutik|blomsterhandel/,['4776']],
 [/restaurant|restaurang/,['561']],
 [/fitness cent|fitness gym|traningscenter/,['9313']],
 [/online shop|online store|e commerce|e handel|webbutik|natbutik/,['475','477','474','471','476','4791']],
 [/ventilationsteknik|ventilationsinstallation|ventilationsservice|ventilationsfirma/,['4322']],
 [/autonpes|autopesul|car wash/,['9531','4520']],
 [/autovuokra|car rental|biluthyr/,['7711']],
 [/lukkosep|lukkoliik|locksmith/,['4324','8020']],
 [/rakennusliik|rakennusfirm|rakennusyrity|talonrakenn|construction compan|byggforetag/,['4100','4120']],
 [/maalausliik|maalausfirm|maalauspalvel|maalari|painting contractor|malerifirma/,['4334']],
 [/kattoremont|kattoty|kattofirm|roofing|taklagg/,['4341','4391']],
 [/lattiaasenn|lattiaremont|parkettiasenn|flooring/,['4333']],
 [/ikkunaasenn|oviasenn|kirvesmies|carpenter/,['4332']],
 [/fysioterap|fysioterapeut|physiotherap/,['8695','8690']],
 [/hieroj|hieront|massage/,['9623','9604']],
 [/laakarikesku|yleislaakar|terveysasema|medical clinic/,['8621']],
 [/optikk|opticien|optician/,['4778']],
 [/leipom|bakery|bageri/,['1071']],
 [/kahvil|cafe|coffee shop|konditori/,['5630','5611']],
 [/catering|pitopalvel/,['5621']],
 [/matkatoimist|travel agency|resebyra/,['7911']],
 [/taks|taxi/,['4933','4932']],
 [/kuljetusliik|kuljetusfirm|tavarankuljet|trucking|transportforetag/,['4941']],
 [/asianaj|lakitoimist|law firm|advokat/,['6910']],
 [/isannoits|isannoin|property management/,['6832']],
 [/mainostoimist|markkinointitoimist|advertising agency/,['7311']],
 [/ohjelmistoyrity|ohjelmistokehity|software compan|programvaru/,['6210','6201']],
 [/it konsult|ict konsult|it konsultointi/,['6220','6202']],
 [/huonekalukau|furniture shop|mobelaffar/,['4755','4759']],
 [/vaatekau|vaateliik|clothing shop|kladaffar/,['4771']],
 [/kenkakau|shoe shop|skoaffar/,['4772']],
 [/lemmikkitarvik|elainkau|pet shop/,['4776']],
 [/apteek|pharmacy|apotek/,['4773']],
 [/ruokakau|elintarvikekau|grocery store/,['4711']],
 [/puutarhur|viherraken|pihahoito|pihanhoito|maisemanhoito|puutarhapalvel|puutarhanhoito|tradgards|garden maintenance/,['81300']],
 [/hammaslaakar|hammashoito|hammasasema|dentist/,['86230']],
 [/elainlaakar|elainklin|veterinar/,['75000']],
 [/sahkoasenn|sahkomies|sahkourak|sahkoliik|sahkofirm|electrician|elinstall/,['43210']],
 [/putkimies|lvi|putkiasenn|putkiurak|putkiliik|putkifirm|plumb|vvs|rorlagg|ilmanvaih|ilmastoint|iv ?(?:asenn|huol|urak)|lampo(?:asenn|pumpp|urak|jarjestelm)|kylma(?:asenn|laite|urak)|ventilation|hvac|air conditioning/,['4322']],
 [/partur|kampaam|hairdress/,['9621','9602']],
 [/autokorja|autohuol|automekaanik|korjaamo|car repair|bilverkstad/,['9531','4520']],
 [/autoliik|autokaup/,['4781','4511']],
 [/muuttopalvel|muuttofirm|muuttoliik|muuttoyrity|muuttoapu|moving compan|moving service|flyttfirma/,['4942']],
 [/siivou|siivoo|cleaning|stadfirm|stadning/,['812']],
 [/ravintol|restaurant/,['561']],
 [/kuntosal|gym/,['9313']],
 [/hotell|hotel/,['551']],
 [/kiinteistonvalit|asunnonvalit/,['6831']],
 [/kauneushoitol|kosmetolog/,['9622','9602']],
 [/tilitoimisto|kirjanpit|accounting/,['6920']],
 [/valokuva|photograph/,['7420']],
 [/kukkakau|florist/,['4776']],
];
const industryWords=s=>fold(s).replace(/[^a-z0-9]+/g,' ').trim();
const directIndustry=s=>{
 const phrase=industryWords(s);
 const compact=phrase.replace(/\s+/g,'');
 return industryPatterns.find(([pattern])=>pattern.test(phrase))?.[1]||industryPatterns.find(([pattern])=>pattern.test(compact))?.[1];
};
const catalogUrl='https://api.stat.fi/classificationservice/open/api/classifications/v2/classifications/toimiala_1_20250101/classificationItems?content=data&format=json';
export const INDUSTRY_LANGUAGES=Object.freeze(['fi','en','sv']);
const catalogCache=new Map(),catalogJobs=new Map();
// Merge translated labels and official index entries by code. Keep one row per
// code so duplicate translations cannot consume the limited PRH query slots.
export function mergeIndustryCatalogs(catalogs){
 const merged=new Map();
 const list=v=>Array.isArray(v)?v:v==null?[]:[v];
 for(const items of catalogs){
  for(const item of Array.isArray(items)?items:[]){
   const code=String(item?.code??'');
   if(!/^\d{2,5}$/.test(code))continue;
   let target=merged.get(code);
   if(!target){target={code,classificationItemNames:[],classificationIndexEntry:[],classificationItemDescriptions:[]};merged.set(code,target);}
   target.classificationItemNames.push(...list(item.classificationItemNames));
   target.classificationIndexEntry.push(...list(item.classificationIndexEntry));
   target.classificationItemDescriptions.push(...list(item.classificationItemDescriptions??item.classificationItemDescription??item.descriptions));
  }
 }
 return [...merged.values()];
}
export async function fetchIndustryLanguage(lang,fetcher=fetch){
 if(!INDUSTRY_LANGUAGES.includes(lang))throw Error('Unsupported classification language');
 for(const meta of ['max','min']){
  try{
   const r=await fetcher(catalogUrl+'&lang='+lang+'&meta='+meta,{signal:AbortSignal.timeout(6000),redirect:'error',headers:{accept:'application/json'}});
   if(!r.ok)continue;
   const raw=await r.json();
   const items=Array.isArray(raw)?raw:raw?.classificationItems;
   if(!Array.isArray(items)||!items.some(i=>/^\d{2,5}$/.test(String(i?.code??''))))continue;
   return items;
  }catch{/* Retry using compact representation. */}
 }
 throw Error('Classification unavailable: '+lang);
}
async function loadIndustryLanguage(lang,fetcher){
 const cached=catalogCache.get(lang);
 if(cached&&Date.now()-cached.at<86400000)return cached.items;
 if(!catalogJobs.has(lang)){
  const job=fetchIndustryLanguage(lang,fetcher).then(items=>{catalogCache.set(lang,{at:Date.now(),items});return items;}).catch(e=>{if(cached?.items?.length)return cached.items;throw e;}).finally(()=>catalogJobs.delete(lang));
  catalogJobs.set(lang,job);
 }
 return catalogJobs.get(lang);
}
export function matchIndustryCatalog(input,items){
 const phrase=industryWords(input);
 const generic=new Set(['palvelut','palvelu','yritys','yritykset','toimiala','firma','firmat','liike','liikkeet','toiminta','asennus','asennukset','huolto','korjaus','myynti','kauppa','company','companies','business','businesses','service','services','activity','activities','installation','installations','contractor','contractors','repair','repairs','shop','shops','store','stores','retail','sale','sales','manufacture','manufacturing','and','the','for','of','foretag','foretagen','tjanst','tjanster','verksamhet','installationer','butik','butiker','handel','reparation','reparationer','och','av','for']);
 const words=phrase.split(' ').filter(x=>x.length>=3&&!generic.has(x));
 if(!words.length)return [];
 const stem=w=>{
 if(w.length>=7&&/(?:ing|ers|ies|are|arna|erna|ande)$/.test(w))return w.replace(/(?:ing|ers|ies|are|arna|erna|ande)$/,'');
 return w.length>=6?w.slice(0,-2):w;
};
 const compact=s=>s.replace(/\s+/g,'');
 // Finnish compounds commonly append a generic business word to a service.
 // Use the remaining specific root only, never a generic word by itself.
 const root=w=>w.replace(/(?:asennus(?:ten|ta|t|ia)?|palvelu(?:t|ita|ja)?|yritykset|yritys|firmat|firma|liikkeet|liike|urakointi|urakoitsijat?|huolto|korjaus|toiminta|myynti|installationer?|services?|companies|company|contractors?|repairs?|foretag|tjanster?|verksamhet|butiker?|handel|reparationer?)$/,'');
 const specific=words.map(w=>root(w)).filter(w=>w.length>=5&&!generic.has(w));
 const values=(v)=>typeof v==='string'?[v]:Array.isArray(v)?v.flatMap(values):v&&typeof v==='object'?Object.values(v).flatMap(values):[];
 const distanceOne=(a,b)=>{
  if(Math.abs(a.length-b.length)>1)return false;
  let i=0,j=0,errors=0;
  while(i<a.length&&j<b.length){
   if(a[i]===b[j]){i++;j++;continue;}
   if(++errors>1)return false;
   if(a.length>=b.length)i++;
   if(b.length>=a.length)j++;
  }
  return errors+(a.length-i)+(b.length-j)<=1;
 };
 const scores=[];
 for(const item of items){
  const code=String(item.code||'');
  if(!/^\d{2,5}$/.test(code))continue;
  const labels=values((item.classificationItemNames||[]).map(x=>typeof x==='string'?x:x.name)).map(industryWords);
  const indices=values((item.classificationIndexEntry||[]).map(x=>typeof x==='string'?x:x.text)).map(industryWords);
  const descriptions=values(item.classificationItemDescriptions??item.classificationItemDescription??item.descriptions).map(industryWords);
  let score=0;
  for(const label of [...labels,...indices]){
   if(!label)continue;
   const tokens=label.split(' ');
   if(label===phrase)score=Math.max(score,100);
   else if(label.includes(phrase))score=Math.max(score,80);
   else if(compact(label).includes(compact(phrase)))score=Math.max(score,75);
   else if(words.every(w=>tokens.some(t=>t===w||(w.length>=5&&(t.startsWith(stem(w))||t.includes(stem(w)))))))score=Math.max(score,60);
  }
  if(!score&&specific.length){
   const matches=(label,allowTypo)=>specific.every(w=>label.split(' ').some(t=>t.includes(w)||(w.length>=7&&allowTypo&&distanceOne(w,t))));
   for(const label of [...labels,...indices])if(matches(label,true))score=Math.max(score,50);
   // Descriptions contain multiple topics and exclusions: use them only when
   // the specific compound root is present, and prefer labels/index matches.
   for(const label of descriptions)if(matches(label,false))score=Math.max(score,35);
  }
  if(score)scores.push({code,score});
 }
 scores.sort((a,b)=>b.score-a.score||b.code.length-a.code.length||a.code.localeCompare(b.code));
 const best=scores[0]?.score||0,chosen=[];
 for(const x of scores){if(x.score<best-10||chosen.length>=8)break;if(chosen.some(c=>c.startsWith(x.code)||x.code.startsWith(c)))continue;chosen.push(x.code);}
 return chosen;
}
export async function loadIndustryCatalog(fetcher=fetch){
 // Languages load concurrently, cached independently. A failed translation
 // never makes the available translations unusable.
 const outcomes=await Promise.allSettled(INDUSTRY_LANGUAGES.map(lang=>loadIndustryLanguage(lang,fetcher)));
 const items=mergeIndustryCatalogs(outcomes.filter(x=>x.status==='fulfilled').map(x=>x.value));
 if(!items.length)throw Error('catalog unavailable');
 return {items,complete:outcomes.every(x=>x.status==='fulfilled')};
}
export async function resolveAgencyIndustry(q,fetcher=fetch){
 const industry=text(q.industry,80);
 if(!industry||/^\d{2,5}$/.test(industry)||directIndustry(industry)||aliases[fold(industry)]||segments[q.segment])return q;
 let catalog;
 try{catalog=await loadIndustryCatalog(fetcher);}catch{throw Object.assign(Error('Toimialaluokituksen palvelu ei vastaa. Kokeile tarkempaa toimialan nimeä tai TOL-koodia (2–5 numeroa).'),{upstream:true});}
 const codes=matchIndustryCatalog(industry,catalog.items);
 if(!codes.length&&!catalog.complete)throw Object.assign(Error('Toimialaluokituksen palvelu ei vastaa kaikilla kielillä. Kokeile TOL-koodia (2–5 numeroa).'),{upstream:true});
 if(!codes.length)throw Object.assign(Error('Toimialaa ei tunnistettu. Kokeile palvelun yleisempää nimeä tai TOL-koodia (2–5 numeroa).'),{invalidIndustry:true});
 return {...q,industryCodes:codes};
}

export const looseName=s=>fold(s).replace(/\b(?:oyj|oy|abp|ab|ky|ay|ltd|osuuskunta)\b/g,' ').replace(/[^a-z0-9]+/g,'').slice(0,200);
const describe=o=>text((o?.descriptions||[]).find(d=>String(d.languageCode)==='1')?.description,200);
const activeSituation=c=>(c.companySituations||[]).some(x=>!x.endDate&&['KONK','SELTILA','SANE'].includes(x.type));
const regionCities={turku:['Turku','Kaarina','Raisio','Naantali','Lieto','Rusko'],helsinki:['Helsinki','Espoo','Vantaa','Kauniainen'],tampere:['Tampere','Pirkkala','Nokia','Ylöjärvi','Kangasala','Lempäälä'],oulu:['Oulu','Kempele','Liminka','Muhos'],jyvaskyla:['Jyväskylä','Muurame','Laukaa'],kuopio:['Kuopio','Siilinjärvi'],lahti:['Lahti','Hollola','Orimattila']};
export function buildPlan(q){
 const location=text(q.location,80),industry=text(q.industry,80),name=text(q.name,100),segment=text(q.segment,30);
 const selected=segments[segment]?segment:aliases[fold(industry)]||'';
 // TOL 2025 is in active PRH records as TOIMI4; keep legacy codes as
 // secondary searches for older records. Explicit old group inputs expand too.
 const oldCodeMap={'4511':['4781','4511'],'4520':['9531','4520'],'45201':['9531','45201'],'4532':['4782','4532'],'9602':['9621','9622','9602'],'9604':['9623','9604']};
 const narrow={autokorjaamo:['9531','4520'],autokorjaamot:['9531','4520'],autoliike:['4781','4511'],autokauppa:['4781','4511'],muuttopalvelu:['4942'],muuttofirmat:['4942'],muutto:['4942'],parturi:['9621','9602'],kampaamo:['9621','9602'],kauneushoitola:['9622','9602'],siivous:['812'],kiinteistonvalitys:['6831'],hotelli:['551'],ravintola:['561'],ravintolat:['561'],kuntosali:['9313']};
 const terms=q.agency==='1'?(narrow[fold(industry)]||directIndustry(industry)||(Array.isArray(q.industryCodes)?q.industryCodes.filter(x=>/^\d{2,5}$/.test(x)).slice(0,8):null)|| (selected?segments[selected].terms:industry?(oldCodeMap[industry]||[/^\d{2,5}$/.test(industry)?industry:'']):[''])):selected?segments[selected].terms:industry?(oldCodeMap[industry]||[industry]):[''];
 const locations=!q.postcode&&q.nearby==='1'&&regionCities[fold(location)]?regionCities[fold(location)]:[location];
 const postcode=text(q.postcode,5),form=text(q.form,8);
 if(postcode&&!/^\d{5}$/.test(postcode))throw Error('Postinumero on viisinumeroinen.');
 if(form&&!['OY','OYJ','KY','AY','OK'].includes(form))throw Error('Virheellinen yritysmuoto.');
 if(!location&&!industry&&!name&&!selected&&!postcode&&!form)throw Error('Valitse ainakin yksi hakuehto.');
 const queries=[];
 for(const city of locations)for(const term of terms){
  const p={};if(city)p.location=city;if(term)p.mainBusinessLine=term;if(name)p.name=name;if(postcode)p.postCode=postcode;if(form)p.companyForm=form;
  queries.push(p);
 }
 return {queries:queries.slice(0,36),selected,websiteOnly:q.websiteOnly==='1'};
}
export function enrichCompany(c,base){
 const address=(c.addresses||[]).find(a=>Number(a.type)===1)||(c.addresses||[])[0];
 const city=text((address?.postOffices||[]).find(p=>String(p.languageCode)==='1')?.city||(address?.postOffices||[])[0]?.city,80);
 const companyForm=(c.companyForms||[]).find(f=>Number(f.version)===1&&!f.endDate);
 const formCode=text(companyForm?.type,12);
 const form=({'16':'OY','17':'OYJ','13':'KY','5':'AY','14':'OK','2':'AOY','10':'KOY','18':'SÄÄ'})[formCode]||formCode;
 const matching=Object.values(segments).find(s=>s.terms.some(t=>base.industry.startsWith(t)));
 const reasons=[];let score=0;
 if(base.website){score+=40;reasons.push('Ilmoitettu verkkosivu');}
 if(matching){score+=35;reasons.push(matching.why);}
 if(form==='OY'||form==='OYJ'){score+=10;reasons.push('Osakeyhtiö');}
 if(city){score+=5;}
 if(String(c.tradeRegisterStatus)==='1'){score+=10;}
 return {...base,city,postcode:text(address?.postCode,5),industryLabel:describe(c.mainBusinessLine),form,registrationDate:text(c.registrationDate||c.businessId?.registrationDate,10),score,reasons};
}
export function eligibleCompany(c){
 return !c.endDate&&!activeSituation(c)&&String(c.tradeRegisterStatus)==='1'&&(!c.status||String(c.status)==='2');
}
const cache=new Map(),inflight=new Map(),recentSites=new Map();
const inspections=new Map(),inspectionInflight=new Map();
async function fetchPage(query,page,fetcher){
 const params=new URLSearchParams({...query,page:String(page)}),key=params.toString();
 const old=cache.get(key);if(old&&Date.now()-old.at<300000)return old.data;
 if(inflight.has(key))return inflight.get(key);
 if(inflight.size>=12)throw Error('Yrityshaku on ruuhkautunut.');
 const job=(async()=>{
  const r=await fetcher('https://avoindata.prh.fi/opendata-ytj-api/v3/companies?'+params,{signal:AbortSignal.timeout(6000),redirect:'error',headers:{accept:'application/json'}});
  if(!r.ok)throw Error('PRH '+r.status);
  const data=await r.json();if(!Array.isArray(data.companies)||!Number.isFinite(Number(data.totalResults)))throw Error('Virheellinen PRH-vastaus');
  if(cache.size>=100)cache.delete(cache.keys().next().value);
  cache.set(key,{at:Date.now(),data});return data;
 })();
 inflight.set(key,job);try{return await job;}finally{inflight.delete(key);}
}
// A cursor is a bounded query-task offset, not a PRH page number. Each task group
// searches three independent PRH pages in parallel; the last page is never repeated.
async function discoverBatch({q,pool,parse,fetcher=fetch,agency=false}){
 const plan=buildPlan(q),offset=Number(q.offset||0);
 if(!Number.isInteger(offset)||offset<0||offset>360)throw Error('Virheellinen hakusivu.');
 const tasks=[];
 for(let page=1;page<=10;page++)for(const query of plan.queries)tasks.push({query,page});
 const batch=[];let cursor=offset;
 while(cursor<tasks.length&&batch.length<3){
  const task=tasks[cursor++];
  const first=cache.get(new URLSearchParams({...task.query,page:'1'}).toString());
  if(task.page>1&&first&&Date.now()-first.at<300000&&(task.page-1)*100>=Number(first.data.totalResults))continue;
  batch.push(task);
 }
 const answers=await Promise.allSettled(batch.map(async t=>{
  // PRH returns page 1 for out-of-range pages; consult first page before later requests.
  if(t.page>1){const first=await fetchPage(t.query,1,fetcher);if((t.page-1)*100>=Number(first.totalResults))return {companies:[],totalResults:0};}
  return fetchPage(t.query,t.page,fetcher);
 }));
 if(answers.length&&answers.every(x=>x.status==='rejected'))throw Object.assign(Error('PRH:n yrityshaku ei ole juuri nyt käytettävissä.'),{upstream:true});
 const unique=new Map();let scanned=0,eligible=0;
 for(const a of answers){if(a.status!=='fulfilled')continue;for(const c of a.value.companies.slice(0,100)){
  scanned++;if(!eligibleCompany(c))continue;
  const parsed=parse({companies:[c]})[0];if(!parsed)continue;
  eligible++;if(!unique.has(parsed.id))unique.set(parsed.id,enrichCompany(c,parsed));
 }}
 const candidates=[...unique.values()];
 if(!candidates.length)return {results:[],scanned,eligible,excluded:0,withoutWebsite:0,partial:answers.some(x=>x.status==='rejected'),nextOffset:cursor<tasks.length?cursor:null,source:'PRH / YTJ, CC BY 4.0'};
 const keys=candidates.flatMap(c=>c.keys),ids=candidates.map(c=>c.id),loose=candidates.flatMap(c=>c.keys.map(looseName)).filter(Boolean);
 const result=await pool.query(
 "SELECT company_name_key,business_id FROM respondo_crm.companies WHERE company_name_key=ANY($1::text[]) OR business_id=ANY($2::text[]) OR regexp_replace(regexp_replace(lower(translate(company_name_key,'äöå','aoa')),'\\m(oyj|oy|abp|ab|ky|ay|ltd|osuuskunta)\\M',' ','g'),'[^a-z0-9]+','','g')=ANY($3::text[]) UNION ALL SELECT CASE WHEN kind='name' THEN key ELSE NULL END, CASE WHEN kind='business' THEN key ELSE NULL END FROM respondo_crm.contact_exclusions WHERE (kind='business' AND key=ANY($2::text[])) OR (kind='name' AND key=ANY($3::text[])) UNION ALL SELECT CASE WHEN kind='name' THEN key ELSE NULL END, CASE WHEN kind='business' THEN key ELSE NULL END FROM respondo_crm.pipeline_search_exclusions WHERE (kind='business' AND key=ANY($2::text[])) OR (kind='name' AND key=ANY($3::text[]))",[keys,ids,loose]);
 const knownIds=new Set(result.rows.map(c=>c.business_id)),knownNames=new Set(result.rows.map(c=>looseName(c.company_name_key)).filter(Boolean)),knownExact=new Set(result.rows.map(c=>c.company_name_key));
 const fresh=candidates.filter(c=>!knownIds.has(c.id)&&!c.keys.some(k=>knownExact.has(k)||knownNames.has(looseName(k))));
 const agencyCandidates=agency?candidates.filter(c=>c.website).sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name,'fi')||a.id.localeCompare(b.id)).map(c=>({id:c.id,known:!fresh.includes(c)})):undefined;
 const results=fresh.filter(c=>!plan.websiteOnly||c.website).sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name,'fi')).map(({keys,...c})=>c);
 for(const c of results){if(c.website){if(recentSites.size>=1500)recentSites.delete(recentSites.keys().next().value);recentSites.set(c.id,{website:c.website,name:c.name,city:c.city,keys:fresh.find(x=>x.id===c.id)?.keys||[],at:Date.now()});}}
 return {results,...(agency?{agencyCandidates}:{}),scanned,eligible,excluded:candidates.length-fresh.length,withoutWebsite:fresh.filter(c=>!c.website).length,partial:answers.some(x=>x.status==='rejected'),nextOffset:cursor<tasks.length?cursor:null,source:'PRH / YTJ, CC BY 4.0'};
}

// Automatically skip up to two additional empty batches within one request.
export async function discover(options){
 let result=await discoverBatch(options);
 for(let i=0;i<2&&result.results.length===0&&result.nextOffset!==null;i++){
  const next=await discoverBatch({...options,q:{...options.q,offset:String(result.nextOffset)}});
  result={...next,scanned:result.scanned+next.scanned,eligible:result.eligible+next.eligible,excluded:result.excluded+next.excluded,withoutWebsite:result.withoutWebsite+next.withoutWebsite,partial:result.partial||next.partial};
 }
 return result;
}

const websiteHost=u=>new URL(u).hostname.replace(/^www\./i,'').toLowerCase();
const decode=s=>String(s||'').replace(/&amp;/gi,'&').replace(/&#(?:x([a-f0-9]+)|(\d+));/gi,(_,hex,dec)=>{const n=hex?parseInt(hex,16):Number(dec);return n>=32&&n<=126?String.fromCharCode(n):' ';});
export function extractSiteEvidence(html,url){
 const clean=String(html||'').slice(0,800000);
 const contacts=[],phones=new Set(),emails=new Set();
 const links=[...clean.matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]{0,300}?)<\/a>/gi)].slice(0,1500);
 for(const m of links){
  const href=decode(m[1]).trim(),label=decode(m[2].replace(/<[^>]+>/g,' ')).trim();
  if(/^tel:/i.test(href)){
   const raw=href.slice(4).split(';')[0],phone=raw.replace(/[()\s.-]/g,'');
   if(/^(?:\+358|00358|0)\d{6,12}$/.test(phone))phones.add(phone);
  }else if(/^mailto:/i.test(href)){
   const address=href.slice(7).split('?')[0].trim();
   // Only shared business role inboxes, not individual staff email addresses.
   if(/^(?:info|myynti|sales|asiakaspalvelu|customer\.?service|support|office|toimisto|contact|hello|varaukset|booking|reservations|huolto|service|asiakastuki|tilaukset|orders|kontakt|kundservice)@[a-z0-9.-]+\.[a-z]{2,}$/i.test(address))emails.add(address.toLowerCase());
  }else{
   try{const u=new URL(href,url);if(!['http:','https:'].includes(u.protocol)||u.username||u.password||websiteHost(u)!==websiteHost(url)||u.port||u.href.length>500)continue;
    if(/(?:yhteystiedot|ota-yhteytta|ota-yhteyttä|contact|kontakt|asiakaspalvelu|customer.service|henkilöstö|henkilosto|henkilökunta|henkilokunta|tiimi|team|staff|people|management|johtoryhmä|johtoryhma|johto|meistä|meista|about|om-oss|om oss|ledning|personal)/i.test(u.pathname+' '+label)){u.hash='';u.search='';if(!contacts.includes(u.href))contacts.push(u.href);}
   }catch{}
  }
 }
 const signals=[];
 if(/(?:tawk\.to|crisp\.chat|intercomcdn\.com|widget\.intercom\.io|livechatinc\.com|tidio\.co|tidiochat\.com|zendesk\.com\/embeddable_framework|smartsupp\.com|respondoai\.fi\/.*widget)/i.test(clean))signals.push('Tunnetun chat-palvelun tekninen viite');
 if(/(?:woocommerce|cdn\.shopify\.com|shopify-section|add.to.cart|ostoskori|checkout)/i.test(clean))signals.push('Mahdollinen verkkokauppa');
 if(/(?:ajanvaraus|appointment.booking|varaa-aika|boka-tid|book-an-appointment)/i.test(clean))signals.push('Ajanvaraukseen liittyvää sisältöä');
 if(/(?:tarjouspyyntö|pyydä tarjous|request.a.quote|offertförfrågan)/i.test(clean))signals.push('Tarjouspyyntöihin liittyvää sisältöä');
 if(/(?:usein kysytyt kysymykset|frequently asked questions|vanliga frågor|FAQPage)/i.test(clean))signals.push('Usein kysyttyihin kysymyksiin liittyvää sisältöä');
 if(/(?:Service|Product)["']\s*[,}]/i.test(clean)||links.filter(m=>/(?:\/palvelut\/|\/services\/|\/tuotteet\/|\/products\/)/i.test(m[1])).length>=3)signals.push('Palvelu- tai tuotevalikoimaan liittyvää sisältöä');
 return {phones:[...phones].slice(0,5),emails:[...emails].slice(0,5),contacts:contacts.slice(0,12),decisionMakers:extractDecisionMakerPhones(clean,url),signals};
}
export async function inspectCompanySite(id,fetchPublicHtml){
 const record=recentSites.get(id);
 if(!record||Date.now()-record.at>1800000)return {error:'Hae yritys uudelleen ennen verkkosivun tarkistamista.',status:404};
 if(typeof fetchPublicHtml!=='function')return {error:'Verkkosivutarkistus ei ole käytössä.',status:503};
 const website=record.website,key=id+'|'+website,old=inspections.get(key);
 if(old&&Date.now()-old.at<300000)return old.value;
 if(inspectionInflight.has(key))return inspectionInflight.get(key);
 if(inspectionInflight.size>=3)return {error:'Verkkosivutarkistus on ruuhkautunut. Yritä uudelleen.',status:429};
 const job=(async()=>{
  try{
   const url=new URL(website);if(url.port||url.username||url.password||!['https:','http:'].includes(url.protocol))throw Error('URL');
   const home=await fetchPublicHtml(url.href,5000,600000);
   const final=home.finalUrl||url.href;
   if(websiteHost(final)!==websiteHost(url))return {reachable:true,redirected:true,source:final,phones:[],emails:[],signals:[],message:'Sivu ohjautui toiseen verkkotunnukseen. Tarkista yrityksen henkilöllisyys käsin.'};
   const evidence=extractSiteEvidence(home.html,final),sources=[final];
   const phones=evidence.phones.map(value=>({value,source:final})),emails=evidence.emails.map(value=>({value,source:final})),signals=new Set(evidence.signals),signalSources=Object.fromEntries(evidence.signals.map(s=>[s,[final]])),decisionMakers=[...evidence.decisionMakers];
   const nextPages=evidence.contacts.filter(u=>u!==final&&u!==url.href).sort((a,b)=>Number(/(?:team|tiimi|henkil|johto|management|ledning|staff|people)/i.test(b))-Number(/(?:team|tiimi|henkil|johto|management|ledning|staff|people)/i.test(a))).slice(0,3);
   for(const next of nextPages)try{
    const contact=await fetchPublicHtml(next,4000,400000),source=contact.finalUrl||next;
    if(websiteHost(source)===websiteHost(final)){
     const found=extractSiteEvidence(contact.html,source);sources.push(source);
     decisionMakers.push(...found.decisionMakers);
     for(const value of found.phones)if(!phones.some(p=>p.value===value))phones.push({value,source});
     for(const value of found.emails)if(!emails.some(p=>p.value===value))emails.push({value,source});
     for(const signal of found.signals){signals.add(signal);(signalSources[signal]??=[]).push(source);}
    }
   }catch{}
   const value={reachable:true,source:final,sources,phones:phones.slice(0,6),decisionMakers:[...new Map(decisionMakers.sort((a,b)=>a.score-b.score).map(p=>[p.value,p])).values()].sort((a,b)=>b.score-a.score).slice(0,6),emails:emails.slice(0,6),signals:[...signals],signalSources,message:'Julkisilta sivuilta löydetyt linkit. Varmista, että ne kuuluvat oikealle yritykselle; chat-viitteen puuttuminen ei todista chatbotin puuttumista.'};
   if(inspections.size>=150)inspections.delete(inspections.keys().next().value);
   inspections.set(key,{at:Date.now(),value});return value;
  }catch{return {reachable:false,phones:[],emails:[],signals:[],message:'Sivua ei voitu tarkistaa. Se voi olla estetty, hidas tai tilapäisesti poissa käytöstä.'};}
 })();
 inspectionInflight.set(key,job);try{return await job;}finally{inspectionInflight.delete(key);}
}

// Agency search: verify a bounded slice, preserving the underlying PRH cursor.
async function discoverAgencyPage({q,pool,parse,fetchPublicHtml,fetcher=fetch}){
 const start=Number(q.offset||0), within=Number(q.siteOffset||0);
 if(!Number.isInteger(within)||within<0||within>300)throw Error('Virheellinen verkkosivuhakusivu.');
 if(typeof fetchPublicHtml!=='function')throw Object.assign(Error('Verkkosivujen varmennus ei ole käytössä.'),{upstream:true});
 const {agencyCandidates:ordered=[],...base}=await discoverBatch({q:{...q,websiteOnly:'1'},pool,parse,fetcher,agency:true});
 const slice=ordered.slice(within,within+9), fresh=new Map(base.results.map(c=>[c.id,c]));
 const candidates=slice.filter(c=>!c.known).map(c=>fresh.get(c.id)).filter(Boolean), results=[];
 for(let i=0;i<candidates.length;i+=3){
  const checked=await Promise.all(candidates.slice(i,i+3).map(async c=>{
   const evidence=await inspectCompanySite(c.id,fetchPublicHtml);
   if(!evidence.reachable||evidence.redirected)return null;
   return {...c,verified:true,phones:evidence.decisionMakers||[],decisionMakers:evidence.decisionMakers||[],emails:evidence.emails||[],signals:evidence.signals||[],signalSources:evidence.signalSources||{},siteSource:evidence.source};
  }));
  results.push(...checked.filter(Boolean));
 }
 const more=within+slice.length<ordered.length;
 return {...base,results,scanned:within?0:base.scanned,excluded:within?0:base.excluded,withoutWebsite:within?0:base.withoutWebsite,checkedSites:candidates.length,unverified:candidates.length-results.length,nextOffset:more?start:base.nextOffset,nextSiteOffset:more?within+slice.length:0};
}
export async function discoverAgency(options){
 const q=await resolveAgencyIndustry(options.q,options.catalogFetcher||fetch);
 let result=await discoverAgencyPage({...options,q});
 for(let i=0;i<2&&result.results.length===0&&result.checkedSites===0&&result.nextOffset!==null;i++){
  const next=await discoverAgencyPage({...options,q:{...q,offset:String(result.nextOffset),siteOffset:String(result.nextSiteOffset)}});
  result={...next,scanned:result.scanned+next.scanned,excluded:result.excluded+next.excluded,withoutWebsite:result.withoutWebsite+next.withoutWebsite,checkedSites:result.checkedSites+next.checkedSites,unverified:result.unverified+next.unverified,partial:result.partial||next.partial};
 }
 return result;
}
export function agencyCandidate(id){
 const record=recentSites.get(id);
 if(!record||Date.now()-record.at>1800000)return null;
 const checked=inspections.get(id+'|'+record.website);
 return checked&&Date.now()-checked.at<1800000&&checked.value.reachable&&!checked.value.redirected?record:null;
}
