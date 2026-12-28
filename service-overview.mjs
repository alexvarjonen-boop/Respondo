// Evidence-first service overview for both public demos and subscribed tenants.
// Never infer an offering from a job title, news item, project reference or a
// company name. Source URLs are provenance, not a reason to invent a service.
import { isConcreteServiceLabel } from './website-knowledge.mjs';

const fold = value => String(value ?? '').normalize('NFD')
  .replace(/[\u0300-\u036f]/g,'').toLowerCase()
  .replace(/&(?:amp|nbsp);/gi,' ').replace(/[^a-z0-9]+/g,' ').trim()
  .replace(/\s+/g,' ');

const nonServiceUrl=/(?:^|\/)(?:news|blog|blogs|uutiset?|ajankohtaista|articles?|referenssit?|references?|case-studies|stories|project(?:s)?|projektit|tyopaikat|rekrytointi|careers?|jobs|team|henkilosto|henkilöstö|people|staff|author|tag|category)(?:\/|$)/i;
const serviceUrl=/(?:^|\/)(?:palvelut?|services?|tjanster|tjänster|purkutyot|purkutyöt|kierratys|kierrätys|huolto|korjaus|remontit?|asennus|hoidot|treatments|siivous|kuljetukset|tuotteet-ja-palvelut)(?:\/|$)/i;
const staff=/(?:^|\b|[-])(?:toimiala|liiketoiminta|alue|projekti|tyo|työ|myynti|tuotanto|talous|hankinta)?(?:paallikko|päällikkö|johtaja|asiantuntija|insinoori|insinööri|tyonjohtaja|työnjohtaja)(?:\b|\w*)|\b(?:toimitusjohtaja|tarjouslaskenta|tyopaikka|työpaikka|henkilosto|henkilöstö|rekrytointi|rekry|careers?|recruit\w*|manager|director|ceo|staff|employee|team member)\b/i;
const pastEvent=/\b(?:jarjesti|järjesti|toteutti|toteutettiin|jarjestettiin|järjestettiin|valmistui|avattiin|avasi|aloitti|kaynnisti|käynnisti|palkittiin|julkisti|tiedotti|osallistui|voitti|organized|organised|completed|announced|launched|sponsored|hosted)\b/i;
const salesNoise=/\b(?:lue lisa|lue lisää|read more|katso|see more|ota yhteytta|ota yhteyttä|click|contact us|varaa|book now|rekrytoimme|haemme|etsimme|tietoa meista|tietoa meistä)\b/i;
const reportFormat=/(?:\b\d{1,2}\.\d{1,2}\.\d{4}\b|\b20\d{2}\b)/;
const generic=/^(?:palvelut?|palvelumme|kaikki palvelut|services?|our services|what we do|mitä teemme|mita teemme|tjanster|tjänster|meidan palvelut|meidän palvelut)$/i;
const manualType = row => !['website','demo_import'].includes(String(row?.source_type||row?.sourceType||'').toLowerCase());

export function serviceOverviewQuestion(question) {
  const q=fold(question).replace(/[?!.,]/g,'');
  // Broad discovery questions only: never intercept prices, availability,
  // particular service confirmations, booking or delivery policies.
  if (/\b(?:hinta|hintaa|maksaa|maksavat|paljonko|price|cost|pris|kostar|ajanvaraus|booking|book|aika|when|milloin)\b/.test(q)) return false;
  return /^(?:mita (?:teette|te oikein teette|palveluita|palveluja|palveluja teilla on|palveluita tarjoatte|palveluja tarjoatte|palveluja teette|palveluita teette|tarjoatte)|millaisia palveluja (?:teilla on|tarjoatte)|mitka ovat palvelunne|kerro palveluistanne|mitka palvelut|what (?:do you do|services do you (?:offer|provide)|do you offer)|which services do you offer|tell me about your services|vad (?:gor ni|erbjuder ni)|vilka tjanster (?:har ni|erbjuder ni)|beratta om era tjanster)(?:\b|$)/.test(q);
}

function sourcePath(row){
  try { const u=new URL(String(row?.source_url||row?.sourceUrl||''));return u.pathname; }
  catch { return ''; }
}

export function credibleServiceName(value) {
  const raw=String(value??'').replace(/<[^>]*>/g,' ')
    .replace(/\\(?:n|r|t)/gi,' ').replace(/^[\s\u2022*•✓–—-]+|[\s.!,;:]+$/g,'')
    .replace(/\s+/g,' ').trim();
  if(!raw || raw.length>78 || raw.split(/\s+/).length>7) return '';
  if(generic.test(raw) || staff.test(raw) || pastEvent.test(raw) || salesNoise.test(raw) || reportFormat.test(raw)) return '';
  if(!isConcreteServiceLabel(raw)) return '';
  // No bare corporate references, page headings or job roles in a customer list.
  if(/\b(?:oy|ab|ltd|inc)\b/i.test(raw) || /[:;|]/.test(raw)) return '';
  return raw;
}

// Canonicalize only established translations of the *same imported offering*.
// This is evidence normalization, not a list of services any company is assumed
// to provide. Unknown service names remain as the business published them.
const multilingualServiceNames=[
  {id:'windows',pattern:/^(?:ikkunanpesu[t]?|fönsterputsning|window cleaning)$/i,labels:['Ikkunanpesu','Fönsterputsning','Window cleaning']},
  {id:'shrubs-branches',pattern:/^(?:puskien siistiminen (?:&|ja) risujen poisvienti|buskbeskärning och bortforsling av ris|shrub trimming and branch removal)$/i,labels:['Puskien siistiminen ja risujen poisvienti','Buskbeskärning och bortforsling av ris','Shrub trimming and branch removal']},
  {id:'metal-roofs-gutters',pattern:/^(?:peltikattojen pesut? (?:&|ja) rännit|rengöring av plåttak och hängrännor|metal roof and gutter cleaning)$/i,labels:['Peltikattojen pesut ja rännit','Rengöring av plåttak och hängrännor','Metal roof and gutter cleaning']},
  {id:'terrace-washing-oiling',pattern:/^(?:terassin pesut? (?:ja|&) öljyämiset|tvätt och oljning av terrasser|deck washing and oiling)$/i,labels:['Terassin pesut ja öljyämiset','Tvätt och oljning av terrasser','Deck washing and oiling']},
  {id:'minor-painting',pattern:/^(?:pienet maalaustyöt|mindre målningsarbeten|minor painting work)$/i,labels:['Pienet maalaustyöt','Mindre målningsarbeten','Minor painting work']},
  {id:'clearing',pattern:/^(?:raivaustyöt|röjningsarbeten|clearing work)$/i,labels:['Raivaustyöt','Röjningsarbeten','Clearing work']},
  {id:'scrap-removal',pattern:/^(?:romun poisvienti|bortforsling av skrot|scrap removal)$/i,labels:['Romun poisvienti','Bortforsling av skrot','Scrap removal']},
  {id:'lawn',pattern:/^(?:nurmikonleikkuu|nurmikon leikkaus|lawn mowing|gräsklippning)$/i,labels:['Nurmikonleikkuu','Gräsklippning','Lawn mowing']},
  {id:'hedges',pattern:/^(?:pensasaitojen leikkaus|hedge trimming|häckklippning)$/i,labels:['Pensasaitojen leikkaus','Häckklippning','Hedge trimming']},
  {id:'leaves',pattern:/^(?:lehtien haravointi|leaf raking|lövkrattning)$/i,labels:['Lehtien haravointi','Lövkrattning','Leaf raking']},
  {id:'terrace',pattern:/^(?:terassin pesu|terrace washing|terrassrengöring)$/i,labels:['Terassin pesu','Terrassrengöring','Terrace washing']},
  {id:'paving',pattern:/^(?:pihalaattojen pesu|paving cleaning|rengöring av marksten)$/i,labels:['Pihalaattojen pesu','Rengöring av marksten','Paving cleaning']},
  {id:'snow',pattern:/^(?:lumenluonti|snow removal|snöröjning)$/i,labels:['Lumenluonti','Snöröjning','Snow removal']},
  {id:'lifting-equipment',pattern:/^(?:nostopalvelut\s+ja\s+[-–]?kalusto|lifting services? and equipment|lyfttjänster och lyftutrustning)$/i,
    labels:['Nostopalvelut ja -kalusto','Lyfttjänster och lyftutrustning','Lifting services and equipment']},
  {id:'transport',pattern:/^(?:kuljetuspalvelut|transport services?|transporttjänster)$/i,
    labels:['Kuljetuspalvelut','Transporttjänster','Transport services']},
  {id:'projects',pattern:/^(?:projektipalvelut|project services?|projekttjänster)$/i,
    labels:['Projektipalvelut','Projekttjänster','Project services']},
  {id:'construction-installation',pattern:/^(?:rakentamisen asennukset|construction installations?|bygginstallationer)$/i,
    labels:['Rakentamisen asennukset','Bygginstallationer','Construction installations']},
  {id:'hauling-jacking',pattern:/^(?:haalaus ja tunkkaus|hauling and jacking|intransport och domkraftslyft)$/i,
    labels:['Haalaus ja tunkkaus','Intransport och domkraftslyft','Hauling and jacking']},
  {id:'personnel-lifts',pattern:/^(?:henkilönostimet|personnel lifts?|personlyftar)$/i,
    labels:['Henkilönostimet','Personlyftar','Personnel lifts']},
];
function serviceIdentity(name,lang){
  const lookup=String(name).replace(/[\p{Extended_Pictographic}\uFE0F\u200D\s]+$/gu,'').trim();
  const match=multilingualServiceNames.find(item=>item.pattern.test(lookup));
  if(!match) return {key:fold(name),label:name};
  return {key:'service:'+match.id,label:match.labels[lang==='sv'?1:lang==='en'?2:0]};
}
function isBrandOnlyServiceLabel(name,row,companyName=''){
  const cleaned=fold(name).replace(/\s+/g,'');
  const business=fold(companyName).replace(/\b(?:oy|ab|ltd|inc)\b/g,'').replace(/\s+/g,'');
  if(business && cleaned===business) return true;
  // A website title that is just its own domain's business name is not a
  // service: e.g. "Nostokonepalvelu" on nostokonepalvelu.fi.
  try {
    const host=new URL(String(row?.source_url||row?.sourceUrl||'')).hostname
      .replace(/^www\./,'').split('.')[0].replace(/[-_]/g,'').toLowerCase();
    return !!host && cleaned===host;
  } catch { return false; }
}

// Imported knowledge can use a business-specific category instead of the
// generic "Palvelut" heading. Accept that category only when the SAME approved
// source row explicitly states a present-tense offering. Never infer a service
// from the company name, category alone, price, question, or project history.
function evidencedServiceCategory(row){
  if(row?.approved===false || manualType(row))return '';
  const category=String(row?.category||'').trim();
  if(/^(?:yrityksen perustiedot|yritystiedot|yritys|palveluyritys|yleinen|usein kysytyt|faq|hinnat|hinnasto|tuotteet|products|products and services|asiakaspalvelu|customer service|company information)$/i.test(category))return '';
  const name=credibleServiceName(category);
  if(!name)return '';
  const title=String(row?.title||'').trim();
  const answer=String(row?.answer||'').replace(/\s+/g,' ').trim();
  if(!title || /(?:^|\b)(?:hinta|hinnasto|price|pricing|cost|maksu|takuuehto|refund|palautusehto)(?:\b|$)/i.test(title))return '';
  if(!answer || answer.length<24 || answer.length>1000)return '';
  // Inspect only the opening claim, not later unrelated mentions.
  const claim=answer.split(/(?<=[.!?])\s+/)[0].slice(0,190);
  if(/\b(?:ei|eivät|emme|not|never|inte|ej)\s+(?:\w+\s+){0,3}(?:tarjoa|tee|hoida|vuokraa|myy|asenn|offer|provide|rent|sell)\w*/i.test(claim))return '';
  const directOffer=/\b(?:tarjoaa|tarjoamme|hoitaa|hoidamme|tekee|teemme|vuokraa|vuokraamme|myy|myymme|asentaa|asennamme|kokoaa|kokoamme|järjestää|järjestämme|tarjoavat|offers?|provides?|rents?|sells?|installs?|assembles?|erbjuder|utför|hyr\s+ut)\b/i.test(claim);
  if(!directOffer)return '';
  if(pastEvent.test(claim) || staff.test(claim))return '';
  return name;
}

function profileNames(row) {
  const answer=String(row?.answer||'').trim();
  if(!answer || answer.length>1100) return [];
  // Only explicit manually maintained service lists can be split. Imported
  // paragraphs must never turn a random enumeration into service offerings.
  if(/\b(?:jarjesti|järjesti|toteutti|completed|sponsored)\b/i.test(answer)) return [];
  return answer.split(/\s*(?:\n|[|•;]|,(?=\s*[^,]{3,80}(?:,|$)))\s*/g)
    .slice(0,24).map(part=>credibleServiceName(part)).filter(Boolean);
}

export function verifiedServiceOverview(rows, { lang='fi', limit=7, companyName='' }={}) {
  const candidates=[];
  const entries=Array.isArray(rows)?rows:[];
  for(const row of entries){
    const category=fold(row?.category||'');
    const title=String(row?.title||'').trim();
    const answer=String(row?.answer||'').trim();
    const path=sourcePath(row);
    if(path && nonServiceUrl.test(path)) continue;
    const explicit=title.match(/^Palvelut\s*:\s*(.+)$/i);
    const fromManual=manualType(row);
    if(row?.approved===false)continue;
    // Explicit, present-tense lists in approved FAQs can also establish
    // service names. Ignore the rest of the answer (including refusals).
    if(/^(?:usein kysytyt|faq|palvelut|yrityksen perustiedot)$/.test(category)){
      const listed=answer.match(/(?:^|[.!?]\s+)(?:palveluihimme kuuluvat|palveluihimme sisaltyvat|palveluihimme sisältyvät|our services include|vara tjanster omfattar|våra tjänster omfattar)\s*:?\s+([^.!?\n]{3,360})(?:[.!?]|$)/i);
      if(listed){
        for(const item of listed[1].split(/\s*(?:,|;|\s+ja\s+|\s+and\s+|\s+och\s+)\s*/)){
          const name=credibleServiceName(item);
          if(name && !isBrandOnlyServiceLabel(name,row,companyName))candidates.push({name,row,score:62});
        }
      }
    }
    // The importer also emits "Palvelut: Label: description". The
    // service name must be explicitly present at the beginning of both
    // title and evidence; a slogan, negative claim or project is not proof.
    if(explicit && category==='palvelut' && !fromManual){
      const label=explicit[1].split(':')[0].trim();
      const card=answer.match(/^([^:]{3,78}):\s*(.{12,})$/s);
      const name=credibleServiceName(label);
      if(card && name && fold(card[1])===fold(label) &&
        !/^(?:palvelualue|toimialue|hinnat|hinnasto|yhteystiedot)$/i.test(name) &&
        !pastEvent.test(card[2]) && !staff.test(card[2]) &&
        !/^(?:emme|ei\s|not\s|we do not|vi erbjuder inte)/i.test(card[2]) &&
        !isBrandOnlyServiceLabel(name,row,companyName)){
        candidates.push({name,row,score:75+(serviceUrl.test(path)?20:0)});
      }
    }
    if(explicit && fold(explicit[1])===fold(answer)){
      const name=credibleServiceName(answer);
      if(name && !isBrandOnlyServiceLabel(name,row,companyName)) candidates.push({name,row,score:(fromManual?110:35)+(serviceUrl.test(path)?55:0)+(path==='/'?12:0)});
      continue;
    }
    // Manually entered, approved service lists have priority over scraped links.
    if(fromManual && /^(?:palvelut|services|tjänster)$/i.test(title) &&
       (category==='yrityksen perustiedot'||category==='palvelut')){
      for(const name of profileNames(row)) if(!isBrandOnlyServiceLabel(name,row,companyName)) candidates.push({name,row,score:105});
    }
    const categorizedName=evidencedServiceCategory(row);
    if(categorizedName && !isBrandOnlyServiceLabel(categorizedName,row,companyName)){
      candidates.push({name:categorizedName,row,score:18+(serviceUrl.test(path)?20:0)});
    }
  }
  candidates.sort((a,b)=>b.score-a.score);
  const chosen=[];
  const seen=new Set();
  for(const c of candidates){
    const identity=serviceIdentity(c.name,lang);
    const key=identity.key;
    if(!key || seen.has(key)) continue;
    // Generic headings add nothing when a specific variant is available.
    const tooGeneric=chosen.some(x=>fold(x.name).startsWith(key+' '));
    if(tooGeneric) continue;
    seen.add(key);
    chosen.push({...c,displayName:identity.label});
    if(chosen.length>=Math.max(1,Math.min(12,limit))) break;
  }
  if(!chosen.length){
    // Company-owned service descriptions can be factual without short menu labels.
    // Return one directly stated offering, not a collage of ranked snippets.
    const statements=[];
    for(const row of entries){
      if(fold(row?.category||'')!=='palvelut') continue;
      const path=sourcePath(row);
      if(path && nonServiceUrl.test(path)) continue;
      const raw=String(row?.answer||'').replace(/^(?:palvelumme|palvelut|services|tjänster)\s*[:–—-]\s*/i,'').trim();
      if(!raw || pastEvent.test(raw) || staff.test(raw) || salesNoise.test(raw.slice(0,75))) continue;
      const first=raw.split(/(?<=[.!?])\s+/)[0].replace(/\s+/g,' ').trim();
      if(first.length<20 || first.length>195) continue;
      const startsWithOffering=/^(?:tarjoamme|teemme|hoidamme|suoritamme|palvelemme|pesemme|korjaamme|asennamme|we offer|we provide|we do|vi erbjuder|vi utför)\b/i.test(first);
      if(!startsWithOffering || !/(?:palvel|huolto|pesu|puhdist|korja|asenn|muutto|kuljet|purku|kartoit|siivou|remont|service|repair|clean|install|transport|tjänst)/i.test(first)) continue;
      statements.push({row,answer:first,score:manualType(row)?3:serviceUrl.test(path)?2:1});
    }
    statements.sort((a,b)=>b.score-a.score);
    if(!statements.length)return null;
    const best=statements[0];
    return {answer:best.answer,selected:[best.row],names:[],confidence:best.score>=2?0.9:0.82};
  }
  const names=chosen.map(x=>x.displayName);
  const answer=naturalServiceOverview(names,lang);
  const selected=[...new Set(chosen.map(x=>x.row))];
  return {answer,selected,names,confidence:chosen.every(x=>x.score>=90)?0.96:0.89};
}

// Use everyday language even when the worker is offline and only labels exist.
export function naturalServiceOverview(names,lang='fi') {
 const summary=names.slice(0,8).map(name=>/^[A-ZÅÄÖ]{2,}/.test(name) ? name : name.charAt(0).toLocaleLowerCase(lang)+name.slice(1));
 if(!summary.length)return '';
 const and=lang==='sv'?' och ':lang==='en'?' and ':' ja ';
 const list=summary.length===1 ? summary[0] : summary.slice(0,-1).join(', ')+and+summary.at(-1);
 const opening=lang==='en'?'We can help with ':lang==='sv'?'Vi hjälper dig med ':names.length>8?'Meiltä onnistuvat esimerkiksi ':summary.length===1?'Meiltä onnistuu ':'Meiltä onnistuvat ';
 return opening+list+'.';
}
