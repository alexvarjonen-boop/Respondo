// Bounded, first-party PRH discovery. No invented contact data or external paid search.
const text=(v,n=100)=>typeof v==='string'?v.trim().slice(0,n):'';
export const segments={
 auto:{label:'Autoliikkeet ja korjaamot',terms:['4511','4520','4532'],why:'Autot, hinnat, huolto ja ajanvaraus'},
 retail:{label:'Verkkokauppa ja erikoiskauppa',terms:['4791','475','477'],why:'Tuote-, toimitus- ja palautuskysymykset'},
 moving:{label:'Muutto ja kuljetus',terms:['4942','4941'],why:'Tarjouspyynnöt, hinnat ja palvelualueet'},
 beauty:{label:'Kauneus ja hyvinvointi',terms:['9602','9604'],why:'Palvelut, hinnat ja ajanvaraus'},
 property:{label:'Kiinteistöt ja välitys',terms:['6831','6832','6820'],why:'Kohteet, yhteydenotot ja palvelut'},
 home:{label:'Remontti ja kotipalvelut',terms:['432','433','812'],why:'Palvelut, tarjouspyynnöt ja yhteystiedot'},
 hotel:{label:'Majoitus ja matkailu',terms:['551','552','791'],why:'Saatavuus, palvelut ja varauskysymykset'},
 food:{label:'Ravintolat ja catering',terms:['561','562'],why:'Ruokalistat, aukiolo ja varaukset'},
 education:{label:'Koulutus ja kurssit',terms:['855','856'],why:'Kurssit, hinnat ja ilmoittautuminen'},
 fitness:{label:'Liikunta ja kuntosalit',terms:['9313','9312'],why:'Jäsenyydet, hinnat ja aikataulut'},
};
const aliases={autokorjaamo:'auto',autoliike:'auto',autokauppa:'auto',autokorjaamot:'auto',verkkokauppa:'retail',verkkokaupat:'retail',muutto:'moving',muuttopalvelu:'moving',muuttofirmat:'moving',kauneushoitola:'beauty',parturi:'beauty',kampaamo:'beauty',kiinteistonvalitys:'property',remontti:'home',siivous:'home',hotelli:'hotel',ravintola:'food',ravintolat:'food',koulutus:'education',kuntosali:'fitness'};
const fold=s=>String(s||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().trim();
export const looseName=s=>fold(s).replace(/\b(?:oyj|oy|abp|ab|ky|ay|ltd|osuuskunta)\b/g,' ').replace(/[^a-z0-9]+/g,'').slice(0,200);
const describe=o=>text((o?.descriptions||[]).find(d=>String(d.languageCode)==='1')?.description,200);
const activeSituation=c=>(c.companySituations||[]).some(x=>!x.endDate&&['KONK','SELTILA','SANE'].includes(x.type));
const regionCities={turku:['Turku','Kaarina','Raisio','Naantali','Lieto','Rusko'],helsinki:['Helsinki','Espoo','Vantaa','Kauniainen'],tampere:['Tampere','Pirkkala','Nokia','Ylöjärvi','Kangasala','Lempäälä'],oulu:['Oulu','Kempele','Liminka','Muhos'],jyvaskyla:['Jyväskylä','Muurame','Laukaa'],kuopio:['Kuopio','Siilinjärvi'],lahti:['Lahti','Hollola','Orimattila']};
export function buildPlan(q){
 const location=text(q.location,80),industry=text(q.industry,80),name=text(q.name,100),segment=text(q.segment,30);
 const selected=segments[segment]?segment:aliases[fold(industry)]||'';
 const terms=selected?segments[selected].terms:industry?[industry]:[''];
 const locations=q.nearby==='1'&&regionCities[fold(location)]?regionCities[fold(location)]:[location];
 const postcode=text(q.postcode,5),form=text(q.form,8);
 if(postcode&&!/^\d{5}$/.test(postcode))throw Error('Postinumero on viisinumeroinen.');
 if(form&&!['OY','OYJ','KY','AY','OK'].includes(form))throw Error('Virheellinen yritysmuoto.');
 if(!location&&!industry&&!name&&!selected&&!postcode&&!form)throw Error('Valitse ainakin yksi hakuehto.');
 const queries=[];
 for(const term of terms)for(const city of locations){
  const p={};if(city)p.location=city;if(term)p.mainBusinessLine=term;if(name)p.name=name;if(postcode)p.postCode=postcode;if(form)p.companyForm=form;
  queries.push(p);
 }
 return {queries:queries.slice(0,18),selected,websiteOnly:q.websiteOnly==='1'};
}
export function enrichCompany(c,base){
 const address=(c.addresses||[]).find(a=>Number(a.type)===1)||(c.addresses||[])[0];
 const city=text((address?.postOffices||[]).find(p=>String(p.languageCode)==='1')?.city||(address?.postOffices||[])[0]?.city,80);
 const companyForm=(c.companyForms||[]).find(f=>Number(f.version)===1&&!f.endDate);
 const form=text(companyForm?.type,12);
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
const cache=new Map(),inflight=new Map();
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
export async function discover({q,pool,parse,fetcher=fetch}){
 const plan=buildPlan(q),offset=Number(q.offset||0);
 if(!Number.isInteger(offset)||offset<0||offset>180)throw Error('Virheellinen hakusivu.');
 const tasks=[];
 for(let page=1;page<=10;page++)for(const query of plan.queries)tasks.push({query,page});
 const batch=tasks.slice(offset,offset+3);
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
 const keys=candidates.flatMap(c=>c.keys),ids=candidates.map(c=>c.id),loose=candidates.flatMap(c=>c.keys.map(looseName)).filter(Boolean);
 const result=await pool.query(
 "SELECT company_name_key,business_id FROM respondo_crm.companies WHERE company_name_key=ANY($1::text[]) OR business_id=ANY($2::text[]) OR regexp_replace(regexp_replace(lower(translate(company_name_key,'äöå','aoa')),'\\m(oyj|oy|abp|ab|ky|ay|ltd|osuuskunta)\\M',' ','g'),'[^a-z0-9]+','','g')=ANY($3::text[])",[keys,ids,loose]);
 const knownIds=new Set(result.rows.map(c=>c.business_id)),knownNames=new Set(result.rows.map(c=>looseName(c.company_name_key)).filter(Boolean));
 const fresh=candidates.filter(c=>!knownIds.has(c.id)&&!c.keys.some(k=>knownNames.has(looseName(k))));
 const results=fresh.filter(c=>!plan.websiteOnly||c.website).sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name,'fi')).map(({keys,...c})=>c);
 return {results,scanned,eligible,excluded:candidates.length-fresh.length,withoutWebsite:fresh.filter(c=>!c.website).length,partial:answers.some(x=>x.status==='rejected'),nextOffset:offset+batch.length<tasks.length?offset+batch.length:null,source:'PRH / YTJ, CC BY 4.0'};
}
