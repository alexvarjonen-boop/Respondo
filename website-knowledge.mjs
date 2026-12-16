import { extractWebsiteForms } from './website-form-schema.mjs';
import { quoteSchemaFromRow } from './imported-quote-flow.mjs';
// Conservative, dependency-free business fact extraction. Page headings supply
// context only; they are never stored as answers. No remote code is executed.
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const clean = (s) => String(s || '')
  // Some CMS builders serialize line breaks into visible "\\n" text. Treat
  // those escape sequences as whitespace before anything can reach knowledge.
  .replace(/\\(?:r\\n|n|r|t)/gi, ' ')
  // Soft hyphens and zero-width formatting characters must never leak into
  // customer-facing text or split search tokens.
  .replace(/[\u00ad\u200b-\u200d\u2060\ufeff]/g, '')
  .replace(/\s+/g, ' ')
  .trim();
const review = /arvostel|asiakaskokem|asiakaspalaut|testimonial|review|rating|omdomen|recension|kundberatt|aggregateRating/i;
const junk = /cookie|evaste|privacy|tietosuoja|integritet|copyright|all rights reserved|kayttoeh|terms of|skip to|toggle nav|add to cart|ostoskori|kirjaudu|log in|sign in|uutiskirje|newsletter|localstorage|queryselector|javascript|webpack|more to (?:enjoy|get|unlock|qualify for) free shipping|away from free shipping|unlock free shipping|(?:spend|add).{0,40}more.{0,40}free shipping|^(?:regular price|unit price|select option|choose option|product description|product description shipping (?:&|and) return)$/i;
const service = /palvel|tarjoamme|teemme|service|we (?:offer|provide)|tjanst|vi erbjuder|pesu|siivou|puhdist|maalaus|raivaus|leikkaus|huolto|asennu|korjau|kuljet|muutto|poisvienti|purku|kartoit|kierrat|murske|asbesti|haitta.?aine|saneeraus|linjasaneeraus/;
const hours = /auki|opening|hours|oppet|maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai|monday|tuesday|wednesday|thursday|friday|saturday|sunday|mandag|tisdag|onsdag|torsdag|fredag|lordag|sondag|\b(?:ma|ti|ke|to|pe|la|su|mon|tue|wed|thu|fri|sat|sun|man|tis|ons|tor|fre|lor|son)(?:\b|–|-)/;
const clock = /\b\d{1,2}(?:[:.]\d{2})?\s*(?:–|-|—|to|till)\s*\d{1,2}(?:[:.]\d{2})?\b|\b\d{1,2}:\d{2}\b|\b(?:closed|suljettu|stangt|24\/7)\b/i;
const price = /(?:\d[\d\s.,]*\s*(?:€|eur\b|usd\b|sek\b|kr\b|\$|£)|[€$£]\s*\d)|(?:hinta|hinnoittelu|price|pris).*(?:sopim|tarjous|quote|offert|contact|yhtey|avtal)/i;
const delivery = /toimitus|toimitusaika|toimitamme|toimitetaan|seurant|lahetys|lähetys|\bship(?:s|ped|ping)?\b|delivery|shipment|tracking|track(?:ing)?\s+(?:code|number|order)|nouto|pickup|leverans|sparning|spårning|forsand|försänd/i;
const returns = /palaut|vaihto|hyvitys|return|refund|exchange|retur|aterbetal|återbetal|byte\b/i;
const warranty = /takuu|reklamaatio|warranty|guarantee|garanti|reklamation/i;
const payment = /maksutapa|maksaminen|maksuvaihtoeh|korttimaks|lasku\b|klarna|paypal|mobilepay|apple\s*pay|google\s*pay|payment|payment method|pay\s+(?:with|by)|betalning|betalningsmetod|faktura/i;

// Policy headings and marketing badges are context, not customer-answer facts.
// Keep short concrete rules ("Return within 45 days", "3 month warranty") and
// real payment-method lists, but reject slogans such as "Hassle Free Returns".
function policyHeadingOnly(value, kind = '') {
  const raw=clean(value);
  const n=norm(raw).replace(/[–—]/g,'-');
  if(!n) return true;
  // Theme benefit strips and accordion headings may contain policy keywords but
  // still do not state an actual customer rule.
  if(/(?:simple checkout|secure payment options?|save favorites?|track your orders)/i.test(raw)) return true;
  if(/^(?:shipping\s*(?:&|and)\s*return|product description\s+shipping\s*(?:&|and)\s*return|order processing and shipping information(?:\s+for\s*\S+|\s*for\S+)?)$/i.test(n)) return true;
  if(/\d/.test(n)) return false;
  if(kind==='payment' && /visa|mastercard|amex|american express|paypal|klarna|mobilepay|apple pay|google pay|kortti|card|lasku|invoice|faktura/.test(n)) return false;
  if(/\b(?:can|may|must|will|are|is|has|have|accept|accepted|receive|ship|shipped|return(?:ed|ing)?|refund(?:ed|s)?|exchange(?:d|s)?|voi|voidaan|saa|taytyy|täytyy|on|ovat|hyvitet|palautetaan|vaihdetaan|toimitetaan|lähetetään|lahetetaan|kan|får|far|måste|maste|är|ar|betalas|returneras|aterbetalas|återbetalas)\b/i.test(raw)) return false;
  if(/^(?:hassle[- ]?free returns?|easy returns?|free returns?|returns?\s*(?:&|and)\s*exchanges?|shipping\s*(?:&|and)\s*returns?|fast shipping|free shipping|secure payments?|safe payments?|warranty|guarantee|returns?|refunds?|shipping|delivery|payment|payments)$/i.test(n)) return true;
  const words=n.split(/\s+/).filter(Boolean);
  return words.length<=5 && !/[.!?]/.test(raw);
}
const materials = /materiaali|materiaalit|material|materials|made\s+(?:of|from)|valmistettu\s+(?:materiaalista|materiaalista|teräksestä|teraksesta|alumiinista|puusta)|stainless\s+steel|ruostumaton\s+teräs|ruostumaton\s+teras|alumiini|aluminum|aluminium|hiilikuitu|carbon\s*fib|puuvilla|cotton|polyester|nahka|leather|villa\b|wool\b|titaani|titanium/i;
const quality = /laatu|quality|quality control|valmistus|manufactur|made\s+in|handmade|käsinteht|kasinteht|cnc|precision|tolerance|testattu|tested|sertifio|certif|standard(?:i|it)?\b|durab|kestävy|kestavy|viimeistely|finish/i;
const care = /hoito-oh|käyttöoh|kayttooh|huolto-oh|pesuoh|care\s+instruction|product\s+care|maintenance\s+instruction|washing\s+instruction|cleaning\s+instruction|how\s+to\s+(?:clean|wash|care)|skötsel|skotsel|tvättråd|tvattrad/i;
const sizing = /kokotauluk|koko-opas|mitoitus|koot\b|sizes?\b|size\s+guide|sizing|fit\b|mitat\b|dimensions?\b|pituus|leveys|korkeus|halkaisija|paino\b|weight\b|length\b|width\b|height\b|storlek|mått\b|matt\b/i;
const location = /myymäl|myymala|showroom|noutopiste|pickup\s+point|store\s+location|our\s+store|butik|butiker|lagerbutik|sijaitsee|located\s+(?:at|in)|find\s+us|löydät\s+meidät|loydat\s+meidat|home\s+base\s+(?:is\s+)?(?:in|at)|based\s+(?:in|at)|headquartered\s+(?:in|at)|head\s+office\s+(?:in|at)|kotipaikka|toimipaikka|paakonttori|pääkonttori/i;
const customerQuestion = /^(?:mitä|mita|mikä|mika|miten|kuinka|voiko|saako|onko|missä|missa|milloin|paljonko|what|which|how|can|do|does|is|are|where|when|why|vad|vilken|hur|kan|har|är|ar|var|när|nar)\b/i;
const email = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
const phone = /(?:\+\d{1,3}[\s().-]*|\b0)\d(?:[\s().-]*\d){5,11}\b/;
const labels = {
  services:'Palvelut', pricing:'Hinnat', hours:'Aukioloajat', contact:'Yhteystiedot', quote:'Tarjouspyyntö',
  delivery:'Toimitus ja seuranta', returns:'Palautukset ja vaihdot', warranty:'Takuu', payment:'Maksaminen',
  materials:'Materiaalit', quality:'Laatu ja valmistus', care:'Hoito-ohjeet', sizing:'Koot ja mitat',
  location:'Sijainti ja myymälät', area:'Toimialue', booking:'Ajanvaraus', faq:'Usein kysytyt', catalog:'Verkkokauppa'
};
const keywords = {
  services:['palvelut','teette','services','tjänster'],
  pricing:['hinta','maksaa','price','pris'],
  hours:['auki','opening','hours','öppettider'],
  contact:['yhteystiedot','contact','kontakt'],
  quote:['tarjous','tarjouspyyntö','quote','offert'],
  delivery:['toimitus','toimitusaika','seuranta','seurantakoodi','lähetys','shipping','delivery','tracking','shipment','leverans','spårning'],
  returns:['palautus','palautukset','vaihto','hyvitys','return','returns','refund','exchange','retur','återbetalning'],
  warranty:['takuu','reklamaatio','warranty','guarantee','garanti','reklamation'],
  payment:['maksutapa','maksaminen','kortti','lasku','klarna','paypal','mobilepay','payment','betalning'],
  materials:['materiaali','materiaalit','material','materials'],
  quality:['laatu','valmistus','quality','manufacturing','made in'],
  care:['hoito-ohje','huolto-ohje','care','maintenance','washing'],
  sizing:['koko','koot','mitat','size','sizes','dimensions'],
  location:['sijainti','myymälä','osoite','location','store','butik'],
  area:['toimialue','palvelualue','service area','coverage area','verksamhetsområde'],
  booking:['ajanvaraus','varaa aika','booking','appointment','boka tid'],
  faq:['usein kysytyt','faq','help','ohje'],
  catalog:['tuotteet','verkkokauppa','shop','products','catalog','collection']
};

export function decodeHtml(s) {
  const named = {
    amp:'&', quot:'"', apos:"'", nbsp:' ', lt:'<', gt:'>',
    auml:'ä', ouml:'ö', aring:'å', Auml:'Ä', Ouml:'Ö', Aring:'Å',
    euro:'€', ndash:'–', mdash:'—', shy:'', raquo:'»', laquo:'«',
    hellip:'…', middot:'·', copy:'©', reg:'®'
  };
  return String(s || '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, v) => {
    if (v[0] !== '#') return named[v] ?? m;
    const n = v[1].toLowerCase() === 'x' ? parseInt(v.slice(2),16) : Number(v.slice(1));
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ' ';
  });
}
// Public crawl navigation must not visit cart mutations or spend its budget
// on permutations of category filters. Keep product IDs, locale and pagination.
export function isCrawlContentUrl(value) {
  let u;
  try{u=new URL(value);}catch{return false;}
  if(!/^https?:$/.test(u.protocol)||u.username||u.password)return false;
  const keys=[...u.searchParams.keys()].map(key=>key.toLowerCase());
  if(keys.some(key=>/^(?:add-to-cart|add_to_cart|remove_item|undo_item|wc-ajax|checkout|logout|customer_logout)$/.test(key)))return false;
  const listing=/(?:^|\/)(?:collections?|categories|category|product-category|shop|kauppa|tuoteryhma|tuoteryhmät)(?:\/|$)/i.test(u.pathname);
  const individual=/(?:^|\/)(?:products?|tuotteet?)(?:\/[^/]+)(?:\/|$)/i.test(u.pathname);
  if(listing&&!individual&&keys.some(key=>/^(?:sort_by|orderby|filter(?:[._\[]|$)|min_price|max_price)$/.test(key)||key.startsWith('filter.')||key.startsWith('filter_')||key.startsWith('filter[')))return false;
  return true;
}

// Read only direct sitemap loc elements. CDATA and attributes are allowed,
// but nested image/video/news locations are never page destinations.
export function sitemapPageLocations(xml) {
  const source=String(xml||'').replace(/<!--[\s\S]*?-->/g,'');
  const index=/<(?:[\w.-]+:)?sitemapindex\b/i.test(source);
  const records=index?/<(?:[\w.-]+:)?sitemap\b[^>]*>([\s\S]*?)<\/(?:[\w.-]+:)?sitemap\s*>/gi:/<(?:[\w.-]+:)?url\b[^>]*>([\s\S]*?)<\/(?:[\w.-]+:)?url\s*>/gi;
  const locations=[];
  for(const record of source.matchAll(records)){
    let depth=0, loc=false, value='';
    for(const token of record[1].match(/<!\[CDATA\[[\s\S]*?\]\]>|<[^>]+>|[^<]+/g)||[]){
      if(token.startsWith('<![CDATA[')){if(loc&&depth===1)value+=token.slice(9,-3);continue;}
      if(token[0]!=='<'){if(loc&&depth===1)value+=decodeHtml(token);continue;}
      const tag=token.match(/^<\s*(\/?)\s*([\w.-]+(?::[\w.-]+)?)(?:\s|\/?>)/);
      if(!tag)continue;
      const name=tag[2].split(':').pop().toLowerCase();
      if(tag[1]){
        if(loc&&depth===1&&name==='loc'){if(value.trim())locations.push(value.trim());break;}
        depth=Math.max(0,depth-1);
      }else if(!/\/\s*>$/.test(token)){
        if(depth===0&&name==='loc'){loc=true;value='';}
        depth++;
      }
    }
    if(locations.length>=50000)break;
  }
  return {index,locations};
}

function attrs(tag) {
  const a = {};
  for (const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) a[m[1].toLowerCase()] = decodeHtml(m[2] ?? m[3] ?? m[4]);
  return a;
}
function httpUrl(raw, base) {
  if(typeof raw!=='string'||!raw.trim()||raw.trim().startsWith('#')) return '';
  try { const u = new URL(raw, base); return /^https?:$/.test(u.protocol) && !u.username && !u.password ? u.href : ''; } catch { return ''; }
}

export function isConcreteServiceLabel(value) {
  const raw=clean(decodeHtml(value)).replace(/[»›→]+\s*$/,'').trim();
  const n=norm(raw);
  if (!raw || raw.length<3 || raw.length>80) return false;
  const words=raw.split(/\s+/).filter(Boolean);
  if (words.length>7) return false;

  // Navigation CTAs, slogans, location links and blog/date links often contain
  // a service word (for example a company name containing "muuttopalvelu").
  // They are not service names and must not be listed as company offerings.
  if (/[.!?]/.test(raw)) return false;
  // Reject slogans even when the crawler joined a heading and its tagline.
  if (/(?:ilman\s+(?:turhaa|vaivaa|stressia)|turhaa\s+saatoa|utan\s+(?:krangel|stress)|without\s+(?:the\s+)?(?:hassle|stress)|no\s+hassle)/.test(n)) return false;
  if (/\b(?:tutustu|lue|katso|tilaa|varaa|pyyda|pyydä|ota\s+yhtey|contact|kontakt|sijainti|kartalla|location|map|hyppaa|hyppää|mukaan|ajankohtaista|uutis|news|blog|tietopank|etusivu|home)\b/.test(n)) return false;
  if (/\b(?:hyvasti|hyvästi|vastarinn|paras|mainioit|helppo|nopea|reippaasti|sujuvat|taydella|täydellä)\b/.test(n)) return false;
  if (/\b(?:oy|ab|ltd|inc|llc)\b/.test(n) && /sijaint|kart|location|map/.test(n)) return false;
  if (/\b\d{1,2}[.:]\d{2}\b|\b\d{1,2}\.\s*(?:tammi|helmi|maalis|huhti|touko|kesa|kesä|heina|heinä|elo|syys|loka|marras|joulu)/.test(n)) return false;

  // Require a concrete service noun/stem instead of accepting every marketing
  // phrase from a card that happens to mention "service".
  return /(?:palvelu|service|tjanst|tjänst|pesu|siivou|puhdist|maala|raivau|leikkaus|leikkuu|haravointi|lumenluonti|parturi|kampaamo|huolto|asennu|korjau|kuljet|muut(?:to|ot|toa|toja|tojen)|varastointi|vuokraus|poisvienti|purku|kartoit|kierrat|kierrät|murske|asbesti|saneeraus|remont|rakennus|hiero|fysioter|hoito|koulutus|konsult|suunnittel|valokuva|catering|siirto|pakkaus)/.test(n);
}

function stripProductHtml(value) {
  return clean(decodeHtml(String(value || '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi,' ')
    .replace(/<[^>]+>/g,' ')));
}
function productNumber(value) {
  if (typeof value === 'number') return Number.isFinite(value) && value>=0 ? value : null;
  if(value==null) return null;
  const raw=String(value).trim().replace(/^(?:EUR|USD|GBP|SEK|€|\$|£)\s*/i,'').replace(/\s*(?:EUR|USD|GBP|SEK|€|\$|£|kr)$/i,'').replace(',', '.');
  if(!/^\d+(?:\.\d+)?$/.test(raw)) return null;
  const number=Number(raw);
  return Number.isFinite(number) && number >= 0 ? number : null;
}
function productTypeIs(node, wanted) {
  const type=node?.['@type'];
  const values=Array.isArray(type)?type:[type];
  return values.some((value)=>norm(String(value||'').split(/[\/#]/).pop())===norm(wanted));
}
function productBrand(value) {
  if (!value) return '';
  if (typeof value === 'string') return clean(value);
  return clean(value.name || value.brand || '');
}
function productTextValues(value, limit = 24) {
  const out=[];
  const add=(item)=>{
    if (item === null || item === undefined || item === '') return;
    if (Array.isArray(item)) { item.forEach(add); return; }
    if (typeof item === 'object') {
      if ('value' in item) add(item.value);
      else if ('name' in item) add(item.name);
      else if ('text' in item) add(item.text);
      return;
    }
    const text=clean(String(item));
    if (!text || text.length>120) return;
    if (!out.some((x)=>norm(x)===norm(text))) out.push(text);
  };
  add(value);
  return out.slice(0,limit);
}
function productOptionList(value) {
  const options=[];
  const add=(name,values)=>{
    const optionName=clean(String(name||'')).slice(0,80);
    const optionValues=productTextValues(values,30);
    if (!optionName || !optionValues.length) return;
    const existing=options.find((item)=>norm(item.name)===norm(optionName));
    if (existing) {
      for (const item of optionValues) if (!existing.values.some((x)=>norm(x)===norm(item))) existing.values.push(item);
      existing.values=existing.values.slice(0,30);
      return;
    }
    options.push({name:optionName,values:optionValues});
  };
  for (const item of Array.isArray(value)?value:(value?[value]:[])) {
    if (!item) continue;
    if (typeof item === 'object') add(item.name || item.label || item.option, item.values ?? item.value ?? item.terms);
  }
  return options.slice(0,12);
}
function structuredProductSpecs(node) {
  const specs=[];
  const add=(name,value)=>{
    const label=clean(String(name||'')).slice(0,80);
    const values=productTextValues(value,8);
    if (!label || !values.length) return;
    const text=values.join(', ').slice(0,180);
    if (!specs.some((item)=>norm(item.name)===norm(label) && norm(item.value)===norm(text))) specs.push({name:label,value:text});
  };
  for (const property of Array.isArray(node?.additionalProperty)?node.additionalProperty:[]) {
    if (property && typeof property === 'object') add(property.name || property.propertyID, property.value ?? property.valueReference ?? property.description);
  }
  add('Paino',node?.weight);
  add('Leveys',node?.width);
  add('Korkeus',node?.height);
  add('Syvyys',node?.depth);
  return specs.slice(0,18);
}
function productAvailability(value) {
  const n=norm(String(value || '').split('/').pop());
  if (/outofstock|out of stock|soldout|sold out|ei varastossa|unavailable|discontinued/.test(n)) return 'ei varastossa';
  if (/preorder|pre-order|presale|ennakkotila|backorder/.test(n)) return 'ennakkotilaus';
  if (/^(?:instock|in stock|varastossa|available|limitedavailability)$/.test(n)) return 'varastossa';
  return '';
}
function productOffers(value) {
  const out=[];
  const walk=(offer)=>{
    if (!offer) return;
    if (Array.isArray(offer)) { offer.forEach(walk); return; }
    if (typeof offer !== 'object') return;
    if (Array.isArray(offer.offers)) offer.offers.forEach(walk);
    const currency=clean(offer.priceCurrency || offer.currency || '');
    const price=productNumber(offer.price ?? offer.lowPrice ?? offer.minPrice ?? offer.priceSpecification?.price);
    const maxPrice=productNumber(offer.highPrice ?? offer.maxPrice ?? offer.priceSpecification?.maxPrice ?? offer.price);
    const url=clean(offer.url || '');
    const availability=productAvailability(offer.availability);
    if (price !== null || maxPrice !== null || url || availability) out.push({price,maxPrice,currency,url,availability});
  };
  walk(value);
  return out;
}
function productFromStructuredNode(node, pageUrl) {
  if (!node || typeof node !== 'object' || (!productTypeIs(node,'Product') && !productTypeIs(node,'ProductGroup'))) return null;
  const name=clean(node.name || node.headline || '');
  if (!name) return null;
  const variants=Array.isArray(node.hasVariant)?node.hasVariant.filter((item)=>item&&typeof item==='object'):[];
  const offers=productOffers([node.offers,...variants.map((variant)=>variant.offers)]);
  // Never combine amounts in different currencies into one price range.
  const priced=offers.filter(offer=>Number.isFinite(offer.price)||Number.isFinite(offer.maxPrice));
  const currencies=new Set(priced.map(offer=>clean(offer.currency||node.priceCurrency||'').toUpperCase()).filter(Boolean));
  const prices=currencies.size>1?[]:priced.flatMap(offer=>[offer.price,offer.maxPrice]).filter(Number.isFinite);
  const price=prices.length?Math.min(...prices):null;
  const maxPrice=prices.length?Math.max(...prices):price;
  const currency=currencies.size>1?'':([...currencies][0]||clean(node.priceCurrency||''));
  const states=[...new Set(offers.map(offer=>offer.availability).filter(Boolean))];
  const availability=states.length===1 ? states[0] : states.length>1 ? '' : productAvailability(node.availability);
  const url=httpUrl(node.url,pageUrl) || offers.map(offer=>httpUrl(offer.url,pageUrl)).find(Boolean) || pageUrl;
  const description=stripProductHtml(node.description || '').slice(0,700);
  const imageUrl=productImageUrl(node.image || variants.find((variant)=>variant.image)?.image, pageUrl);
  const category=clean(node.category || node.productCategory || node.additionalType || '').slice(0,120);
  const brand=productBrand(node.brand).slice(0,120);
  const sku=clean(node.sku || node.mpn || '').slice(0,120);
  const colors=productTextValues([node.color,...variants.map((variant)=>variant.color)],30);
  const sizes=productTextValues([node.size,...variants.map((variant)=>variant.size)],30);
  const materialsList=productTextValues([node.material,...variants.map((variant)=>variant.material)],20);
  const options=productOptionList(node.additionalProperty);
  if(colors.length && !options.some((option)=>/vari|color|colour|farg|färg/.test(norm(option.name)))) options.push({name:'Väri',values:colors});
  if(sizes.length && !options.some((option)=>/koko|size|storlek/.test(norm(option.name)))) options.push({name:'Koko',values:sizes});
  if(materialsList.length && !options.some((option)=>/materia|material/.test(norm(option.name)))) options.push({name:'Materiaali',values:materialsList});
  const specs=structuredProductSpecs(node);
  return {name,url,imageUrl,price,maxPrice,currency,availability,description,category,brand,sku,colors,sizes,materials:materialsList,options:options.slice(0,12),specs};
}
function structuredProductNodes(html,{includeCatalog=false,pageUrl=''}={}) {
  const roots=[];
  for(const match of String(html||'').matchAll(/<script\b[^>]*type\s*=\s*(?:"application\/ld\+json"|'application\/ld\+json'|application\/ld\+json)[^>]*>([\s\S]*?)<\/script\s*>/gi)){
    const raw=String(match[1]||'').trim();
    if(!raw||raw.length>2_000_000||roots.length>=200) continue;
    try{roots.push(JSON.parse(raw));}
    catch{try{roots.push(JSON.parse(decodeHtml(raw)));}catch{}}
  }
  // Resolve only published, in-document references. Never fetch remote @ids.
  const index=new Map(), seen=new Set(), pending=[...roots];
  const fields=['@graph','mainEntity','hasVariant','itemListElement','item','offers','priceSpecification','image','brand','acceptedAnswer','additionalProperty','address','openingHoursSpecification','areaServed'];
  for(let i=0;i<pending.length&&i<12000;i++){
    const value=pending[i];
    if(!value||typeof value!=='object'||seen.has(value))continue;
    seen.add(value);
    if(Array.isArray(value)){for(const item of value.slice(0,2000))if(pending.length<12000)pending.push(item);continue;}
    const id=value['@id'];
    if(typeof id==='string'&&id.length<=2048&&Object.keys(value).length>1){
      const existing=index.get(id);
      // Do not merge competing entity definitions or mix their facts.
      if(!existing||Object.keys(value).length>Object.keys(existing).length)index.set(id,value);
    }
    for(const field of fields)if(value[field]&&pending.length<12000)pending.push(value[field]);
  }
  const referenceFields=fields.filter(field=>!['@graph','itemListElement','item'].includes(field));
  const resolve=(value,depth=0,ancestors=new Set(),budget={left:3000})=>{
    if(!value||typeof value!=='object')return value;
    if(depth>12||budget.left--<=0)return null;
    if(Array.isArray(value))return value.slice(0,1000).map(x=>resolve(x,depth+1,ancestors,budget)).filter(x=>x!=null);
    const id=value['@id'];
    const target=typeof id==='string'&&Object.keys(value).length===1?(index.get(id)||value):value;
    if(ancestors.has(target))return null;
    const next=new Set(ancestors);next.add(target);
    const copy={...target};
    for(const field of referenceFields)if(copy[field]&&typeof copy[field]==='object')copy[field]=resolve(copy[field],depth+1,next,budget);
    return copy;
  };
  const nodes=[], visited=new Set(), walkQueue=roots.map(value=>({value,catalog:false}));
  for(let i=0;i<walkQueue.length&&i<12000;i++){
    const {value,catalog}=walkQueue[i];
    if(!value||typeof value!=='object')continue;
    if(Array.isArray(value)){for(const item of value.slice(0,2000))if(walkQueue.length<12000)walkQueue.push({value:item,catalog});continue;}
    const target=typeof value['@id']==='string'&&Object.keys(value).length===1?(index.get(value['@id'])||value):value;
    if(visited.has(target))continue;
    visited.add(target);
    const product=productTypeIs(target,'Product')||productTypeIs(target,'ProductGroup');
    const resolved=resolve(target);
    if(!resolved)continue;
    // Listing entries without an explicit product destination are not cards
    // linking to the category page. Require a real URL or offer URL.
    if(!catalog||!product||[resolved.url,...productOffers(resolved.offers).map(o=>o.url)].some(raw=>{const url=httpUrl(raw,pageUrl);return url&&url!==pageUrl;}))nodes.push(resolved);
    const enqueue=(child,isCatalog=catalog)=>{if(child&&walkQueue.length<12000)walkQueue.push({value:child,catalog:isCatalog});};
    enqueue(target['@graph']);
    enqueue(target.mainEntity);
    enqueue(target.hasVariant);
    if(includeCatalog&&productTypeIs(target,'ItemList'))enqueue(target.itemListElement,true);
    if(includeCatalog&&catalog&&productTypeIs(target,'ListItem'))enqueue(target.item,true);
  }
  return nodes;
}
// Product images are sourced from product metadata, never guessed from names.
function productImageUrl(value, pageUrl) {
  if (Array.isArray(value)) {
    for (const item of value) { const url=productImageUrl(item,pageUrl); if(url) return url; }
    return '';
  }
  if (value && typeof value==='object') return productImageUrl(value.url || value.contentUrl || value.src || value.image || '',pageUrl);
  return typeof value==='string' ? httpUrl(value,pageUrl) : '';
}
function productMeta(html, key) {
  const wanted=norm(key);
  for (const match of String(html || '').matchAll(/<meta\b[^>]*>/gi)) {
    const a=attrs(match[0]);
    if (norm(a.property || a.name || a.itemprop)===wanted) return clean(a.content || '');
  }
  return '';
}
export function extractProducts(html, pageUrl) {
  const products=[];
  for (const node of structuredProductNodes(html,{includeCatalog:true,pageUrl})) {
    const product=productFromStructuredNode(node,pageUrl);
    if (product) products.push(product);
  }
  if (!products.length) {
    const type=productMeta(html,'og:type');
    const title=productMeta(html,'og:title') || productMeta(html,'twitter:title');
    const amount=productNumber(productMeta(html,'product:price:amount') || productMeta(html,'og:price:amount'));
    const currency=productMeta(html,'product:price:currency') || productMeta(html,'og:price:currency');
    const productish=/product/i.test(type) || /\/(?:products?|tuotteet?|shop)\//i.test(new URL(pageUrl).pathname);
    if (productish && title && (amount !== null || /^(?:og:)?product(?:\.item)?$/i.test(type))) {
      products.push({
        name:title,
        url:httpUrl(productMeta(html,'og:url') || pageUrl,pageUrl) || pageUrl,
        imageUrl:productImageUrl(productMeta(html,'og:image') || productMeta(html,'twitter:image'),pageUrl),
        price:amount,
        maxPrice:amount,
        currency,
        availability:productAvailability(productMeta(html,'product:availability')),
        description:stripProductHtml(productMeta(html,'og:description')).slice(0,700),
        category:'',brand:'',sku:'',colors:[],sizes:[],materials:[],options:[],specs:[],
      });
    }
  }
  const seen=new Set();
  return products.filter((product)=>{
    const key=norm((product.url || '')+'|'+product.name);
    if (!key || seen.has(key)) return false;
    seen.add(key); return true;
  });
}
function productMoney(value) {
  if (!Number.isFinite(value)) return '';
  return Number(value).toFixed(2);
}
function productKeywords(product) {
  const optionText=(Array.isArray(product.options)?product.options:[])
    .flatMap((option)=>[option?.name,...(Array.isArray(option?.values)?option.values:[])]);
  const specText=(Array.isArray(product.specs)?product.specs:[])
    .flatMap((spec)=>[spec?.name,spec?.value]);
  return [...new Set(clean([
    product.name,product.category,product.brand,
    ...(product.colors||[]),...(product.sizes||[]),...(product.materials||[]),
    ...optionText,...specText,'tuote product'
  ].filter(Boolean).join(' '))
    .toLowerCase().split(/[^a-z0-9åäö]+/i).filter((word)=>word.length>=3))].slice(0,32);
}
function productKnowledgeAnswer(product) {
  const parts=['Tuote: '+product.name+'.'];
  if (Number.isFinite(product.price)) {
    const range=Number.isFinite(product.maxPrice) && product.maxPrice>product.price
      ? productMoney(product.price)+'–'+productMoney(product.maxPrice)
      : productMoney(product.price);
    parts.push('Hinta: '+range+(product.currency?' '+product.currency:'')+'.');
  }
  if (product.category) parts.push('Tuoteryhmä: '+product.category+'.');
  if (product.brand) parts.push('Brändi: '+product.brand+'.');
  if (product.availability) parts.push('Saatavuus: '+product.availability+'.');
  if (Array.isArray(product.colors) && product.colors.length) parts.push('Värit: '+product.colors.slice(0,30).join(', ')+'.');
  if (Array.isArray(product.sizes) && product.sizes.length) parts.push('Koot: '+product.sizes.slice(0,30).join(', ')+'.');
  if (Array.isArray(product.materials) && product.materials.length) parts.push('Materiaalit: '+product.materials.slice(0,20).join(', ')+'.');
  if (Array.isArray(product.options) && product.options.length) {
    const text=product.options.slice(0,12).map((option)=>clean(option?.name)+': '+(option?.values||[]).slice(0,20).join(', ')).filter(Boolean).join('; ');
    if (text) parts.push('Vaihtoehdot: '+text.slice(0,420)+'.');
  }
  if (Array.isArray(product.specs) && product.specs.length) {
    const text=product.specs.slice(0,18).map((spec)=>clean(spec?.name)+': '+clean(spec?.value)).filter(Boolean).join('; ');
    if (text) parts.push('Tuotetiedot: '+text.slice(0,420)+'.');
  }
  if (product.sku) parts.push('SKU: '+product.sku+'.');
  if (product.url) parts.push('Linkki: '+product.url+'.');
  if (product.imageUrl) parts.push('Kuva: '+product.imageUrl+'.');
  if (product.description) parts.push('Kuvaus: '+product.description.slice(0,520));
  return clean(parts.join(' '));
}
export function parseProductKnowledgeRow(row) {
  const category=norm(row?.category || '');
  const answer=String(row?.answer || '');
  if (!/(?:^|\s)(?:tuotteet|tuote|products?|produkter)(?:\s|$)/.test(category+' '+norm(row?.title || '')) && !/^Tuote:\s*/i.test(answer)) return null;
  const name=clean(String(row?.title || '').replace(/^Tuote:\s*/i,'')) || clean(answer.match(/Tuote:\s*([^.]*)/i)?.[1] || '');
  if (!name) return null;
  const priceMatch=answer.match(/Hinta:\s*([0-9]+(?:[.,][0-9]+)?)(?:\s*[–-]\s*([0-9]+(?:[.,][0-9]+)?))?\s*([A-Z]{3}|€|\$|£)?/i);
  const price=priceMatch?productNumber(priceMatch[1]):null;
  const maxPrice=priceMatch&&priceMatch[2]?productNumber(priceMatch[2]):price;
  const currency=clean(priceMatch?.[3] || '').toUpperCase();
  const availability=clean(answer.match(/Saatavuus:\s*([^.]*)/i)?.[1] || '');
  const productType=clean(answer.match(/Tuoteryhmä:\s*([^.]*)/i)?.[1] || '');
  const brand=clean(answer.match(/Brändi:\s*([^.]*)/i)?.[1] || '');
  const list=(label)=>clean(answer.match(new RegExp(label+'\\s*:\\s*([^.]*)','i'))?.[1] || '')
    .split(',').map((item)=>clean(item)).filter(Boolean).slice(0,30);
  const colors=list('Värit');
  const sizes=list('Koot');
  const materialsList=list('Materiaalit');
  const optionsText=clean(answer.match(/Vaihtoehdot:\s*([^.]*)/i)?.[1] || '');
  const options=optionsText ? optionsText.split(';').map((part)=>{
    const [name,...rest]=part.split(':');
    return {name:clean(name),values:rest.join(':').split(',').map((x)=>clean(x)).filter(Boolean)};
  }).filter((item)=>item.name&&item.values.length).slice(0,12) : [];
  const specsText=clean(answer.match(/Tuotetiedot:\s*([^.]*)/i)?.[1] || '');
  const specs=specsText ? specsText.split(';').map((part)=>{
    const [name,...rest]=part.split(':');
    return {name:clean(name),value:clean(rest.join(':'))};
  }).filter((item)=>item.name&&item.value).slice(0,18) : [];
  const description=clean(answer.match(/Kuvaus:\s*([\s\S]*)$/i)?.[1] || '').slice(0,700);
  const imageMatch=answer.match(/Kuva:\s*(https?:\/\/\S+)/i);
  const imageUrl=productImageUrl(imageMatch?.[1]?.replace(/[.,;]+$/,'') || '',row?.source_url || row?.sourceUrl || undefined);
  const linkMatch=answer.match(/Linkki:\s*(https?:\/\/\S+)/i);
  const rawUrl=String(row?.source_url || row?.sourceUrl || linkMatch?.[1] || '').replace(/[.,;]+$/,'');
  const url=httpUrl(rawUrl);
  return {name,price,maxPrice,currency,availability,productType,brand,colors,sizes,materials:materialsList,options,specs,description,url,imageUrl,row};
}



// A contact form is a real customer contact route even if a site publishes no
// telephone number or public email address. Do not mistake signup/search forms
// (which commonly contain email inputs) for contact forms.
function hasContactForm(html) {
  for (const match of String(html || '').matchAll(/<form\b[^>]*>[\s\S]*?<\/form\s*>/gi)) {
    const form=match[0];
    const opening=norm(form.slice(0,form.indexOf('>')+1));
    if (/newsletter|subscribe|search|login|register|customer_login|discount|cart|product-form|klaviyo|mailchimp/.test(opening)) continue;
    const fields=[...form.matchAll(/<(?:input|textarea)\b[^>]*>/gi)].map(x=>norm(x[0])).join(' ');
    const hasReply=/email|e-mail|e.post|sahkopost|phone|puhel|telefon/.test(fields);
    const hasMessage=/<textarea\b/i.test(form) || /message|viesti|meddelande|comment|contact\[body\]/.test(fields);
    if(hasReply && hasMessage) return true;
  }
  return false;
}

function isContactPageLink(link) {
  const label=norm(clean(link?.label));
  if(/^(?:contact(?: us)?|get in touch|send us a message|contact form|ota yhteytta|yhteystiedot|laheta viesti|yhteydenotto|kontakt|kontakta oss|skicka meddelande|hor av dig)$/.test(label)) return true;
  try {
    const path=norm(decodeURIComponent(new URL(link.url).pathname)).replace(/_/g,'-');
    return /(?:^|\/)(?:contact(?:-us)?|contactus|contact-form|kontakt|kontakta-oss|ota-yhteytta|yhteystiedot|yhteydenotto)(?:\/|$)/.test(path);
  } catch { return false; }
}

// Read only explicitly first-party business metadata. Never use product brand,
// manufacturer, author, reviewer or an unrelated organization's contact details.
function structuredBusinessFacts(html,pageUrl) {
  const page=new URL(pageUrl);
  const ownHost=raw=>{
    if(typeof raw!=='string'||!raw.trim()) return false;
    try{const u=new URL(raw,pageUrl);return /^https?:$/.test(u.protocol)&&!u.username&&!u.password&&u.hostname.toLowerCase()===page.hostname.toLowerCase()&&(!raw.startsWith('#'));}catch{return false;}
  };
  const supported=['Organization','Corporation','LocalBusiness','ProfessionalService','Store','Restaurant','FoodEstablishment','HealthAndBeautyBusiness','HairSalon','BeautySalon','AutoRepair','Dentist','MedicalBusiness','LegalService','HomeAndConstructionBusiness','MovingCompany','Plumber','Electrician','RealEstateAgent','LodgingBusiness','Hotel','TravelAgency','FinancialService','InsuranceAgency'];
  const dayNames={Monday:'Ma',Tuesday:'Ti',Wednesday:'Ke',Thursday:'To',Friday:'Pe',Saturday:'La',Sunday:'Su',Mo:'Ma',Tu:'Ti',We:'Ke',Th:'To',Fr:'Pe',Sa:'La',Su:'Su'};
  const day=value=>dayNames[String(value||'').split(/[\/#]/).pop()]||'';
  const time=value=>typeof value==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d(?::00)?$/.test(value)?value.slice(0,5):'';
  const facts=[];
  const add=(kind,title,answer)=>{
    const value=clean(answer);
    if(value&&value.length<=500&&!junk.test(norm(value))&&!review.test(norm(value))) facts.push({kind,title,answer:value});
  };
  for(const node of structuredProductNodes(html)){
    if(!supported.some(type=>productTypeIs(node,type))) continue;
    if(!ownHost(node.url)&&!(typeof node['@id']==='string'&&/^https?:\/\//i.test(node['@id'])&&ownHost(node['@id']))) continue;
    if(node.url&&!ownHost(node.url)) continue;
    const types=Array.isArray(node['@type'])?node['@type']:[node['@type']];
    if(types.some(type=>/Product|Person|Brand|Review/i.test(String(type)))) continue;
    if(typeof node.email==='string'){
      const value=clean(node.email.replace(/^mailto:/i,''));
      if(new RegExp('^'+email.source+'$','i').test(value)) add('contact','Sähköposti',value);
    }
    if(typeof node.telephone==='string'){
      const value=clean(node.telephone.replace(/^tel:/i,''));
      if(/^\+?[\d ().-]{7,30}$/.test(value)&&value.replace(/\D/g,'').length>=7&&value.replace(/\D/g,'').length<=15) add('contact','Puhelinnumero',value);
    }
    if(node.address&&typeof node.address==='object'&&!Array.isArray(node.address)){
      const a=node.address;
      const street=typeof a.streetAddress==='string'?clean(a.streetAddress):'';
      const zip=typeof a.postalCode==='string'?clean(a.postalCode):'';
      const city=typeof a.addressLocality==='string'?clean(a.addressLocality):'';
      if(street&&city) add('location','Osoite',[street,[zip,city].filter(Boolean).join(' ')].join(', '));
    }
    const periods=[];
    for(const spec of (Array.isArray(node.openingHoursSpecification)?node.openingHoursSpecification:[node.openingHoursSpecification]).slice(0,50)){
      if(!spec||typeof spec!=='object'||spec.validFrom||spec.validThrough) continue;
      const days=(Array.isArray(spec.dayOfWeek)?spec.dayOfWeek:[spec.dayOfWeek]).map(day).filter(Boolean);
      const opens=time(spec.opens),closes=time(spec.closes);
      // Identical open/close times can mean either closed or open all day.
      if(days.length&&opens&&closes&&opens!==closes) periods.push(days.join(', ')+' '+opens+'–'+closes);
    }
    if(!periods.length){
      for(const value of (Array.isArray(node.openingHours)?node.openingHours:[node.openingHours]).slice(0,30)){
        if(typeof value!=='string') continue;
        const m=value.trim().match(/^((?:Mo|Tu|We|Th|Fr|Sa|Su)(?:[-,](?:Mo|Tu|We|Th|Fr|Sa|Su))*)\s+(\d{2}:\d{2})-(\d{2}:\d{2})$/);
        if(m&&time(m[2])&&time(m[3])&&m[2]!==m[3]) periods.push(m[1].replace(/Mo|Tu|We|Th|Fr|Sa|Su/g,part=>day(part))+' '+m[2]+'–'+m[3]);
      }
    }
    if(periods.length) add('hours','Aukioloajat',[...new Set(periods)].join('; '));
    const areas=(Array.isArray(node.areaServed)?node.areaServed:[node.areaServed]).map(value=>typeof value==='string'?clean(value):value&&typeof value.name==='string'?clean(value.name):'').filter(Boolean);
    if(areas.length) add('area','Toimialue',[...new Set(areas)].join(', '));
  }
  return facts;
}

export function extractBusinessDocument(html, url) {
  const products = extractProducts(html, url);
  const blocks = [], links = [];
  // FAQPage is explicit published content. Use only its own question/answer
  // pairs, not unrelated JSON, reviews, scripts or manufacturer information.
  for(const node of structuredProductNodes(html)){
    if(!productTypeIs(node,'FAQPage')) continue;
    const questions=Array.isArray(node.mainEntity)?node.mainEntity:[node.mainEntity];
    for(const q of questions.slice(0,100)){
      if(!productTypeIs(q,'Question')) continue;
      const heading=stripProductHtml(q.name || '');
      const answer=stripProductHtml(q.acceptedAnswer?.text || '');
      if(heading.length>=4&&heading.length<=180&&answer.length>=10&&answer.length<=1600) blocks.push({heading,text:answer});
    }
  }
  const stack = [];
  let buffer = '', heading = '', suppressedHeading = false;
  const sectionHeadings=[];
  const headingTag=tag=>/^(?:h[1-6]|summary|dt)$/.test(tag);
  const flush = () => {
    const text = clean(decodeHtml(buffer)); buffer = '';
    if (text && !suppressedHeading) blocks.push({text, heading, sectionHeading:sectionHeadings.map(item=>item.text).join(' / ')});
  };
  // Strip raw-text elements first, so code containing '<' cannot corrupt parsing.
  const source = String(html || '').replace(/<!--[^]*?-->/g,'').replace(/<(script|style|noscript|svg|template)\b[^>]*>[^]*?<\/\1\s*>/gi,'');
  for (const token of source.match(/<[^>]*>|[^<]+/g) || []) {
    if (token[0] !== '<') {
      if (stack.some(x => x.skip)) continue;
      const h = stack.findLast(x => headingTag(x.tag));
      const a = stack.findLast(x => x.tag === 'a');
      if (a) a.text += token;
      if (h) h.text += token;
      const cell = stack.findLast(x => x.tag === 'td' || x.tag === 'th');
      if (cell) cell.text += token;
      // Keep table rows intact: a detached price cell without its service name
      // must never become an independently retrievable business price.
      if (!stack.some(x => x.tag === 'tr') && !h && !stack.some(x => x.tag === 'nav')) buffer += token;
      continue;
    }
    const match = token.match(/^<\s*(\/?)\s*([a-z0-9]+)/i);
    if (!match) continue;
    const closing = !!match[1], tag = match[2].toLowerCase();
    const boundary = /^(?:p|div|section|article|li|tr|address|h[1-6]|nav|header|footer|aside|blockquote|summary|details|dt|dd|dl)$/.test(tag);
    if (boundary) flush();
    if (closing) {
      const i = stack.findLastIndex(x => x.tag === tag);
      if (i < 0) continue;
      const node = stack[i];
      if (headingTag(tag) && !node.skip) {
        heading = clean(decodeHtml(node.text));
        const level=/^h[1-6]$/.test(tag)?Number(tag[1]):0;
        if(level){
          while(sectionHeadings.length&&sectionHeadings.at(-1).level>=level) sectionHeadings.pop();
          sectionHeadings.push({level,text:heading});
        }
        const policyHeading=/^(?:terms(?: of (?:service|sale|use))?|terms and conditions|käyttöehdot|kayttoehdot|toimitusehdot|köpvillkor|kopvillkor|allmänna villkor|allmanna villkor)$/i.test(heading);
        suppressedHeading = review.test(norm(heading)) || (junk.test(norm(heading))&&!policyHeading);
      }
      if ((tag === 'td' || tag === 'th') && !node.skip) {
        const row = stack.findLast(x => x.tag === 'tr');
        if (row) row.cells.push(clean(decodeHtml(node.text)));
      }
      if (tag === 'tr' && !node.skip && node.cells?.length > 1) {
        const cells = node.cells.filter(Boolean);
        if (cells.length > 1) blocks.push({text:cells.join(': '), heading});
      }
      if (tag === 'a' && !node.skip && node.href) links.push({url:node.href, label:clean(decodeHtml(node.text)), context:heading});
      stack.splice(i);
      if (tag === 'section' || tag === 'article' || tag === 'details' || tag === 'dl') { heading = ''; suppressedHeading = false; if(tag==='section'||tag==='article') sectionHeadings.length=0; }
      continue;
    }
    const a = attrs(token), marker = norm([a.class,a.id,a.role,a.itemprop,a['aria-label']].filter(Boolean).join(' '));
    // Links in navigation are useful destinations but navigation text is not a fact.
    const parentSkip = stack.some(x => x.skip);
    const skip = parentSkip || /^(head|title|button|select|option|blockquote|iframe)$/.test(tag) || review.test(marker) || junk.test(marker) || a['aria-hidden'] === 'true' || /display\s*:\s*none|visibility\s*:\s*hidden/i.test(a.style || '') || /\bhidden\b/i.test(token.replace(/"[^"]*"|'[^']*'/g,''));
    const href = tag === 'a' ? httpUrl(a.href, url) : '';
    if (tag === 'a' && a.href && !skip && /^(?:mailto:|tel:)/i.test(a.href)) {
      blocks.push({text:decodeHtml(a.href.replace(/^(mailto:|tel:)/i,'').split('?')[0]), heading:'Yhteystiedot'});
    }
    if (tag === 'br' && !skip) {
      const cell = stack.findLast(x => x.tag === 'td' || x.tag === 'th');
      if (cell) cell.text += ' ';
      else buffer += ' ';
    }
    if (!/^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/.test(tag) && !/\/\s*>$/.test(token)) stack.push({tag,skip,href,text:'',cells:tag === 'tr' ? [] : undefined});
  }
  flush();
  return {url, blocks, links, products, structuredFacts:structuredBusinessFacts(html,url), contactForm:hasContactForm(html), formSchemas:extractWebsiteForms(html,url), text:blocks.map(x=>x.text).join('\n')};
}

export function businessFactKind(text, context = '') {
  const t = clean(text), n = norm(t), c = norm(context);
  if (!t || t.length > 1600 || junk.test(n) || review.test(n) || /[★⭐]|\b\d(?:[.,]\d)?\s*\/\s*5\b/.test(t)) return '';
  if (/^(?:palvelut?|services?|tjanster|hinnat|hinnasto|pricing|prices|yhteystiedot|contact|aukioloajat|opening hours|pyyda tarjous|ota yhteytta|lue lisaa|read more|las mer|etusivu|home)$/i.test(n)) return '';
  const commerce=n+' '+c;
  const commerceFact=t.length>=10 && t.split(/\s+/).length>=2;
  const areaHeading=/^(?:toimialue(?:emme|et)?|palvelualue(?:emme|et)?|service areas?|areas we serve|coverage areas?|verksamhetsomrade(?:n)?|omraden vi betjanar)$/;
  const areaStatement=/\b(?:toimialueemme on|palvelualueemme on|our service area is|vart verksamhetsomrade ar)\b/;
  const areaCTA=/^(?:varaa|ota yhteytta|lue|katso|book|contact|read|boka|kontakta)\b/;
  if((areaHeading.test(c)&&/[a-zåäö]/i.test(t)&&!price.test(t)&&!email.test(t)&&!phone.test(t)&&!areaCTA.test(n)&&t.length<=350)|| (commerceFact&&areaStatement.test(n)&&t.length<=350)) return 'area';
  // Explicit section headings win over incidental words inside the sentence.
  // Example: "CNC-koneistetaan ja tarkastetaan ennen toimitusta" belongs to
  // quality/manufacturing, not shipping merely because it mentions delivery.
  if (commerceFact && /materia|material/.test(c) && materials.test(commerce)) return 'materials';
  if (commerceFact && /laatu|quality|valmist|manufactur/.test(c) && quality.test(commerce)) return 'quality';
  if (commerceFact && /hoito|care|maintenance|pesuoh|washing/.test(c) && care.test(commerce)) return 'care';
  if (commerceFact && /koko|size|sizing|mitat|dimension|storlek/.test(c) && sizing.test(commerce)) return 'sizing';
  // Policy facts are classified from the sentence itself first. A shared
  // heading such as "Shipping & Returns" must never turn a return sentence
  // into delivery (or vice versa). Only fall back to heading context when that
  // heading identifies exactly one policy topic.
  if (commerceFact && returns.test(n) && !policyHeadingOnly(t,'returns')) return 'returns';
  if (commerceFact && warranty.test(n) && !policyHeadingOnly(t,'warranty')) return 'warranty';
  if (commerceFact && payment.test(n) && !policyHeadingOnly(t,'payment')) return 'payment';
  if (commerceFact && delivery.test(n) && !policyHeadingOnly(t,'delivery')) return 'delivery';
  if (commerceFact) {
    const contextualPolicies=[
      ['returns',returns],
      ['warranty',warranty],
      ['payment',payment],
      ['delivery',delivery],
    ].filter(([,pattern])=>pattern.test(c));
    if (contextualPolicies.length===1) {
      const kind=contextualPolicies[0][0];
      if (!policyHeadingOnly(t,kind)) return kind;
    }
  }
  if (commerceFact && care.test(commerce)) return 'care';
  if (commerceFact && sizing.test(commerce) && (/\d/.test(t) || /koko|size|mitat|dimension|fit|paino|weight|pituus|length|leveys|width|korkeus|height/.test(n))) return 'sizing';
  if (commerceFact && materials.test(commerce)) return 'materials';
  if (commerceFact && quality.test(commerce) && (
    /valmist|manufactur|made\s+in|handmade|käsinteht|kasinteht|cnc|precision|testat|certif|sertifio|standard|durab|kestä|kesta|materia|steel|teräs|teras|alumi|carbon|puuvilla|cotton|nahka|leather/.test(n)
    || /laatu|quality/.test(c)
  )) return 'quality';
  if (price.test(t)) return 'pricing';
  if (hours.test(n+' '+c) && clock.test(n)) return 'hours';
  if (email.test(t) || phone.test(t) && (/^\+\d/.test(t) || /puhel|puh\b|tel|phone|contact|yhteys|kontakt/.test(n+' '+c))) return 'contact';
  if (/\b\d{5}\s+[A-ZÅÄÖa-zåäö]/.test(t) || /(?:osoite|address|adress)\s*:?\s*\S+.*\d/.test(n)) return 'location';
  if (commerceFact && location.test(commerce)) return 'location';
  // FAQ and customer-info sections often contain useful facts that do not fit a
  // fixed category (gift cards, discount codes, customisation, pre-orders, etc.).
  // Keep the heading as retrieval context so isolated marketing copy is not imported.
  if (commerceFact && c.length>=4 && c.length<=180 && (
    /[?]$/.test(clean(context)) ||
    customerQuestion.test(c) ||
    /lahjakort|gift\s*card|alennuskood|discount\s*code|kampanjakood|promo\s*code|ennakkotila|pre-?order|tilaaminen|ordering|order\s+info|personointi|personalis|customi[sz]|räätälö|raatalo|alkuperä|alkupera|origin|turvallisuus|safety|vastuullisuus|sustainab|faq|usein kysytyt|asiakasohje|customer info/.test(c)
  )) return 'faq';
  // Require real prose or a concrete service list, not an isolated marketing heading.
  if ((service.test(n) || service.test(c)) && t.length >= 18 && (/[.!;]/.test(t) || /[,•]/.test(t) || /tarjoamme|teemme|we offer|we provide|vi erbjuder/.test(n))) return 'services';
  return '';
}

export function essentialWebsiteCandidates(bundle) {
  const out = [], seen = new Set();
  const hasCatalogProducts=Array.isArray(bundle?.products) && bundle.products.length>0;
  const add = (kind,title,answer,sourceUrl) => {
    const text = clean(answer), key = kind+':'+(kind==='faq'?norm(title)+':':'')+norm(text);
    if (!text || seen.has(key)) return;
    seen.add(key);
    const uniqueTitle = ['services','pricing'].includes(kind) ? title + ': ' + text.slice(0,110) : title;
    out.push({category:labels[kind], title:uniqueTitle, answer:text, keywords:keywords[kind], sourceUrl});
  };
  const addProduct = (product, fallbackUrl = '') => {
    if (!product?.name) return;
    const sourceUrl=httpUrl(product.url || fallbackUrl,fallbackUrl || undefined);
    if (!sourceUrl) return;
    const key='product:'+norm(sourceUrl+'|'+product.name);
    if (seen.has(key)) return;
    seen.add(key);
    out.push({
      category:'Tuotteet',
      title:clean(product.name).slice(0,180),
      answer:productKnowledgeAnswer({...product,url:sourceUrl}).slice(0,1600),
      keywords:productKeywords(product),
      sourceUrl,
    });
  };

  for (const product of Array.isArray(bundle?.products) ? bundle.products : []) addProduct(product,bundle?.finalUrl || '');

  const quoteLinks = [];
  const contactLinks = [];
  const catalogLinks = [];
  const serviceLinks = [];
  const bookingLinks = [];
  const structuredFallbacks=[];
  for (const doc of bundle?.pageDocuments || []) {
    const docPath=norm(new URL(doc.url).pathname);
    const companyInfoDoc=/about|about-us|meista|yritys|company|who-we-are|our-story/.test(docPath);
    if (/privacy|tietosuoja|integritet|arvostel|reviews|testimonial/.test(docPath)) continue;
    const policyDoc=/terms|kayttoeh|toimitusehd|kopvillkor|villkor|shipping-policy|refund-policy|return-policy/.test(docPath);
    if (!companyInfoDoc && /blog|uutis|news/.test(docPath)) continue;
    if (doc.contactForm && httpUrl(doc.url)) {
      contactLinks.push({url:doc.url,sourceUrl:doc.url,score:30,hasForm:true});
    }
    // Persist one unambiguous supported quote schema per scanned page.
    // Keep structured form data out of ordinary fact retrieval.
    const quoteForms=(doc.formSchemas||[]).filter(form=>form.kind==='quote');
    const distinctForms=new Map(quoteForms.map(form=>[JSON.stringify(form.fields),form]));
    if(distinctForms.size===1&&quoteForms.every(form=>form.complete===true)){
      const form=[...distinctForms.values()][0];
      const row={category:'Lomakerakenteet',title:'Tarjouspyynnön kysymysrakenne',answer:JSON.stringify(form),keywords:['tarjouspyyntö','quote','offert'],sourceUrl:doc.url,sourceType:'website'};
      const key='quote-schema:'+doc.url;
      if(!seen.has(key)&&quoteSchemaFromRow(row)){
        seen.add(key);out.push(row);
      }
    }
    const docProducts=Array.isArray(doc.products)?doc.products:[];
    if(!policyDoc&&!docProducts.length) for(const fact of doc.structuredFacts||[]) structuredFallbacks.push({...fact,sourceUrl:doc.url});
    for (const product of docProducts) addProduct(product,doc.url);
    const blocks = doc.blocks || String(doc.text || '').split('\n').map(text=>({text,heading:''}));
    for (const block of blocks) {
      const blockText=clean(block.text);
      const concreteHeading=clean(block.heading);
      const sectionContext=norm(block.sectionHeading||'');
      const priceSection=/(?:^|\/)\s*(?:hinnat|hinnasto|hinnoittelu|pricing|price list|prices|priser|prislista)(?:\s*\/|$)/.test(sectionContext);
      // A standalone amount needs a specific service/plan heading; a generic
      // "Pricing" heading cannot tell the bot what the number applies to.
      const amountOnly=/^(?:(?:alkaen|from|starting at|fran|från)\s+)?(?:[€$£]\s*)?\d[\d\s.,]*(?:\s*(?:€|eur|usd|sek|kr|\$|£))(?:\s*(?:\/|per\s+)(?:kk|h|kpl|vuosi|month|year|hour|mån|år|timme|st))?(?:\s*(?:sis\.?\s*alv|inkl\.?\s*moms|incl\.?\s*vat|alv\s*\d+[,.]?\d*\s*%))?$/i.test(blockText);
      const namedHeading=concreteHeading.length>=2&&concreteHeading.length<=80&&!/^(?:hinnat|hinnasto|hinnoittelu|pricing|prices|price list|priser|prislista|palvelut|services|tjanster|home|etusivu|tarjous|offer|contact|yhteystiedot)$/i.test(norm(concreteHeading))&&!price.test(concreteHeading)&&!customerQuestion.test(norm(concreteHeading));
      const boundAmount=amountOnly&&namedHeading&&(priceSection||isConcreteServiceLabel(concreteHeading));
      const kind = businessFactKind(blockText,block.heading);
      if(kind==='pricing'&&amountOnly&&!boundAmount) continue;
      if (!kind) continue;
      if(policyDoc&&!['returns','delivery','warranty','payment','faq'].includes(kind)) continue;
      // Product pages are imported as complete product records. Do not create a
      // second detached "price" fact that has lost the product name/link.
      if (kind === 'pricing' && docProducts.length) continue;
      const detachedNumericPrice=/^[€$£]?\s*\d[\d\s.,]*(?:\s*(?:€|eur|usd|sek|kr|\$|£))?$/i.test(clean(block.text));
      if (kind === 'pricing' && hasCatalogProducts && detachedNumericPrice && !boundAmount) continue;
      let title = labels[kind];
      if (kind === 'delivery') {
        // Classify the individual fact by its own sentence, not merely by a
        // shared section heading. In a "Toimitus ja seuranta" section the
        // delivery-time paragraph must not masquerade as tracking evidence.
        const factContext=norm(block.text);
        title=/seurant|tracking|sparning|spårning/.test(factContext)
          ? 'Tilausten seuranta'
          : /toimitusaika|delivery time|shipping time|leveranstid/.test(factContext)
            ? 'Toimitusaika'
            : 'Toimitus';
      }
      if (kind === 'returns') title = 'Palautukset ja vaihdot';
      if (kind === 'warranty') title = 'Takuu';
      if (kind === 'payment') title = 'Maksutavat';
      if (kind === 'materials') title = 'Materiaalit';
      if (kind === 'quality') title = 'Laatu ja valmistus';
      if (kind === 'care') title = 'Hoito-ohjeet';
      if (kind === 'sizing') title = 'Koot ja mitat';
      if (kind === 'location') title = /\b\d{5}\s+[A-Za-zÅÄÖåäö]/.test(block.text) || /(?:osoite|address|adress)\s*:?\s*\S+.*\d/i.test(block.text) ? 'Osoite' : 'Sijainti ja myymälät';
      if (kind === 'faq') title = clean(block.heading).slice(0,180) || 'Usein kysytyt';
      if (kind === 'contact') title = email.test(block.text) ? 'Sähköposti' : phone.test(block.text) ? 'Puhelinnumero' : 'Yhteystiedot';
      if (kind === 'area') title = 'Toimialue';
      if (kind === 'contact' && email.test(block.text)) {
        for(const match of block.text.matchAll(new RegExp(email.source,'gi'))) add(kind,'Sähköposti',match[0],doc.url);
      }
      if (kind === 'contact' && phone.test(block.text) && !/\b\d{5}\s+[A-Za-zÅÄÖåäö]/.test(block.text)) { for(const match of block.text.matchAll(new RegExp(phone.source,'g'))) add(kind,'Puhelinnumero',match[0],doc.url); }
      if (kind !== 'contact') {
        const hasServiceContext = concreteHeading && concreteHeading.length < 65 && service.test(norm(concreteHeading)) && !/^(?:palvelut?|services?|tjanster|hinnat|hinnasto)$/i.test(norm(concreteHeading)) && !norm(block.text).includes(norm(concreteHeading));
        const productContext = docProducts.length===1 && ['materials','quality','care','sizing'].includes(kind)
          ? clean(docProducts[0].name)
          : '';
        const contextualAnswer = productContext && !norm(block.text).includes(norm(productContext))
          ? productContext+': '+block.text
          : (hasServiceContext && ['services','pricing'].includes(kind)) || (kind==='pricing'&&boundAmount)
            ? concreteHeading+': '+block.text
            : block.text;
        const contextualTitle = productContext ? productContext+' – '+title : title;
        add(kind,contextualTitle,contextualAnswer,doc.url);
      }
    }
    for (const link of doc.links || []) {
      const parsed=new URL(link.url);
      const path=norm(parsed.pathname);
      const n = norm(link.label + ' ' + parsed.pathname);
      const bookingLabel=norm(clean(link.label)).replace(/[!?›»→]+$/,'').trim();
      const explicitBooking=/^(?:varaa (?:aika|aikasi|vastaanottoaika|palvelu)|ajanvaraus|book (?:now|an appointment|appointment|a time)|schedule (?:an appointment|appointment)|boka (?:tid|nu)|tidsbokning)$/i.test(bookingLabel);
      const bookingPath=/\/(?:ajanvaraus|tidsbokning|booking|appointments?|book-appointment)(?:\/|$)/i.test(parsed.pathname);
      if(!policyDoc && parsed.protocol==='https:' && (explicitBooking || (bookingPath&&parsed.hostname===new URL(doc.url).hostname))) bookingLinks.push({...link,sourceUrl:doc.url,score:explicitBooking?30:10});
      const explicit = /tarjous|quote|estimate|offert|prisforslag/.test(n);
      if (explicit) quoteLinks.push({...link,sourceUrl:doc.url,score:10});
      if (isContactPageLink(link)) {
        contactLinks.push({...link,sourceUrl:doc.url,score:12,hasForm:false});
      }

      const serviceLabel=clean(decodeHtml(link.label));
      const sameHost=parsed.hostname===new URL(doc.url).hostname;
      const concreteServiceLink=sameHost && isConcreteServiceLabel(serviceLabel);
      if(concreteServiceLink) serviceLinks.push({...link,label:serviceLabel,sourceUrl:doc.url,score:20});

      const individualProduct=/\/(?:products?|tuotteet?)\/[^/]+\/?$/.test(parsed.pathname.toLowerCase());
      const allProducts=/collections\/all|all[-_ ]?products|shop[-_ ]?all|kaikki[-_ ]?tuotteet|alla[-_ ]?produkter/.test(n);
      const catalogPath=/^(?:\/(?:collections|products?|tuotteet?|shop|store|kauppa)\/?$)/i.test(parsed.pathname);
      const catalogLabel=/^(?:all products|shop all|products|shop|store|tuotteet|verkkokauppa|kaikki tuotteet|produkter|alla produkter)$/i.test(clean(link.label));
      if(!individualProduct && (allProducts || catalogPath || catalogLabel)){
        catalogLinks.push({...link,sourceUrl:doc.url,score:allProducts?30:catalogLabel?20:10});
      }
    }
  }
  // Visible customer-facing text wins. Metadata is only a fallback for
  // missing fields, and conflicting branch addresses/hours are not guessed.
  for(const title of ['Sähköposti','Puhelinnumero','Osoite','Aukioloajat','Toimialue']){
    if(out.some(row=>row.title===title)) continue;
    const candidates=structuredFallbacks.filter(fact=>fact.title===title);
    const unique=new Map(candidates.map(fact=>[norm(fact.answer),fact]));
    if(unique.size!==1) continue;
    const fact=[...unique.values()][0];
    add(fact.kind,title,fact.answer,fact.sourceUrl);
  }
  bookingLinks.sort((a,b)=>b.score-a.score);
  if(bookingLinks.length) add('booking','Ajanvarauslinkki',bookingLinks[0].url,bookingLinks[0].sourceUrl);
  serviceLinks.sort((a,b)=>b.score-a.score);
  for (const link of serviceLinks) add('services','Palvelut',clean(link.label),link.sourceUrl || link.url);
  quoteLinks.sort((a,b)=>b.score-a.score);
  if (quoteLinks.length) add('quote','Tarjouspyyntölomake',quoteLinks[0].url,quoteLinks[0].sourceUrl);
  contactLinks.sort((a,b)=>b.score-a.score);
  if (contactLinks.length) {
    const link=contactLinks[0];
    add('contact',link.hasForm?'Yhteydenottolomake':'Yhteydenottosivu',link.url,link.sourceUrl);
  }
  catalogLinks.sort((a,b)=>b.score-a.score);
  if (catalogLinks.length) add('catalog','Tuotekatalogi',catalogLinks[0].url,catalogLinks[0].sourceUrl);
  // A full catalog must never crowd out the company's basic facts.
  const business=out.filter(row=>row.category!=='Tuotteet');
  const products=out.filter(row=>row.category==='Tuotteet');
  return [...business,...products].slice(0,10000);
}
export function essentialWebsiteProfile(bundle) {
  const facts = essentialWebsiteCandidates(bundle);
  const byKind = (kind) => facts.filter(x=>x.category===labels[kind]).map(x=>x.answer).join('\n').slice(0,4000);
  const byTitle = (title) => facts.find(x=>x.title===title)?.answer || '';
  return {
    website:bundle.finalUrl || '',
    services:byKind('services'),
    pricing:byKind('pricing'),
    hours:byKind('hours'),
    delivery:byKind('delivery'),
    returns:byKind('returns'),
    warranty:byKind('warranty'),
    payment:byKind('payment'),
    phone:byTitle('Puhelinnumero'),
    email:byTitle('Sähköposti'),
    address:byTitle('Osoite'),
    quoteRequestUrl:byTitle('Tarjouspyyntölomake'),
    contactUrl:byTitle('Yhteydenottolomake') || byTitle('Yhteydenottosivu'),
    bookingUrl:byTitle('Ajanvarauslinkki'),
    serviceArea:byKind('area'),
    notes:''
  };
}

export function usableWebsiteRow(row) {
  if(row?.category==='Lomakerakenteet') return false;
  if (review.test(norm([row.category,row.title,row.answer].join(' ')))) return false;
  const sourceType=String(row.source_type || row.sourceType || '');
  if (!['website','demo_import'].includes(sourceType)) return true;
  if (['Tarjouspyyntölomake','Tuotekatalogi','Yhteydenottolomake','Yhteydenottosivu','Ajanvarauslinkki'].includes(row.title)) return !!httpUrl(row.answer);
  const serviceTitle=String(row.title||'').match(/^Palvelut\s*:\s*(.+)$/i);
  if (
    serviceTitle &&
    norm(row.category||'')==='palvelut' &&
    norm(serviceTitle[1])===norm(row.answer||'') &&
    isConcreteServiceLabel(row.answer)
  ) return true;
  if (/(?:^|\s)(?:tuotteet|products?|produkter)(?:\s|$)/.test(norm(row.category || ''))) {
    const product=parseProductKnowledgeRow(row);
    // A product can still be useful factual evidence even when an individual
    // product URL is missing; the catalog CTA is handled separately.
    return !!product?.name;
  }
  if(row.title==='Toimialue' && norm(row.category)==='toimialue') return businessFactKind(row.answer,'Toimialue')==='area';
  if(row.title==='Puhelinnumero'&&norm(row.category)==='yhteystiedot') return /^\+?[\d ().-]{7,30}$/.test(row.answer)&&String(row.answer).replace(/\D/g,'').length>=7&&String(row.answer).replace(/\D/g,'').length<=15;
  if(row.title==='Osoite'&&norm(row.category)==='sijainti ja myymalat') return !!businessFactKind(row.answer,'Osoite')||/^[^,]{3,150}\d[^,]*,\s*[^,]{2,100}$/.test(row.answer);
  return !!businessFactKind(row.answer, String(row.category||'')+' '+String(row.title||''));
}
