// Deterministic, source-locked retail price-ceiling questions.
// Prices and card destinations are selected only from approved tenant products.

export function isPhysicalClubProduct(product={}) {
  const text=String((product.name||'')+' '+(product.productType||'')).toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  // A brand such as "JAG Putters" can appear on a gift card or headcover.
  if (/\b(?:gift\s*cards?|giftcards?|presentkort\w*|lahjakort\w*|head\s*covers?|headcovers?|mailansuoj\w*|grips?|towels?|pyyh\w*|handduk\w*|accessor\w*|tarvik\w*|pallot|balls?|bags?|bagit|cover)\b/i.test(text)) return false;
  return /\b(?:putter\w*|golf\s*clubs?|golfmail\w*|maila\w*|mailo\w*|clubs?|klubbor|golfklubb\w*|driver\w*|wedges?|irons?|hybrids?|fairway\s*woods?|hockey\s*sticks?|racquets?|rackets?)\b/i.test(text);
}

const fold=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const colorPatterns={
 black:/\b(?:black|mustat?|mustia|svart[at]?)\b/,
 white:/\b(?:white|valkoinen|valkoiset|valkoisia|vit[at]?)\b/,
 blue:/\b(?:blue|sininen|siniset|sinisia|bla[at]?)\b/,
 red:/\b(?:red|punainen|punaiset|punaisia|rod[at]?)\b/,
 green:/\b(?:green|vihrea|vihreat|vihreita|gron[at]?)\b/
};
export function productBudgetRequest(message='') {
  const raw=String(message||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\u00a0/g,' ').replace(/\balle satas(?:ella|en)\b/g,'alle 100 €');
  const m=raw.match(/\b(alle|under|below|less\s+than|cheaper\s+than|billigare\s+an|enintaan|korkeintaan|up\s+to|at\s+most|hogst|max(?:imum)?)\s*(€|\$|£)?\s*(\d{1,6}(?:[.,]\d{1,2})?)\s*(€|eur(?:o|oa|os)?|\$|usd|dollars?|£|gbp|sek|kr)?/i);
  if(!m)return null;
  const amount=Number(m[3].replace(',','.'));
  if(!Number.isFinite(amount)||amount<=0)return null;
  const unit=(m[4]||m[2]||'').toLowerCase();
  const currency= /^(?:€|eur)/.test(unit)?'EUR':/^(?:\$|usd|dollar)/.test(unit)?'USD':/^(?:£|gbp)/.test(unit)?'GBP':/^(?:sek|kr)/.test(unit)?'SEK':'';
  const inclusive=!/^(?:alle|under|below|less|cheaper|billigare)/.test(m[1]);
  const family=/\bputter\w*\b/.test(raw)?'putter'
    :/\b(?:maila\w*|mailo\w*|golfmail\w*|clubs?|golfklubb\w*|klubbor)\b/.test(raw)?'club'
    :/\b(?:shoes?|sneakers?|trainers?|keng\w*|kenk\w*|skor|sko)\b/.test(raw)?'shoe'
    :/\b(?:shirts?|clothing|clothes|jackets?|vaatt\w*|paita\w*|takki\w*|klader|kläder|jackor)\b/.test(raw)?'clothing'
    :/\b(?:tuot\w*|product\w*|produkt\w*|valikoima\w*|sortiment\w*|selection\w*|items?|products?)\b/.test(raw)?'product':'';
  if(!family)return null; // service-price questions belong to the service engine.
  const color=Object.keys(colorPatterns).find(key=>colorPatterns[key].test(raw));
  const sizeMatch=raw.match(/\b(?:size|koko|storlek)\s*:?\s*(\d{1,3}(?:[.,]\d)?|xxs|xs|s|m|l|xl|xxl|xxxl)\b/i);
  const forRain=/sateeseen|sadekel|vedenpita|waterproof|for rain|vattentat|for regn/.test(raw);
  return {amount,currency,inclusive,family,...(forRain?{forRain:true}:{}),...(color?{color}:{}),...(sizeMatch?.[1]?{size:sizeMatch[1]}:{})};
}

// A price range is not a verified variant price. Only recommend products
// whose entire documented range meets the ceiling; a different size/color
// may otherwise cost more than the customer has specified.
export function productMeetsVerifiedBudget(product,request){
  if(!product||!request||product.row?.approved===false||product.row?.refresh_pending||Number(product.row?.link_status)>=400)return false;
  if(!Number.isFinite(product.price)||product.price<0)return false;
  if(request.currency&&String(product.currency||'').toUpperCase()!==request.currency)return false;
  const max=product.maxPrice==null?product.price:product.maxPrice;
  if(!Number.isFinite(max)||max<product.price)return false;
  const availability=fold(product.availability).trim().replace(/^https?:\/\/schema\.org\//,'').replace(/[_-]+/g,' ');
  if(/^(?:ei varastossa|loppuunmyyty|tilapaisesti loppu|loppu|out ?of ?stock|sold ?out|discontinued|unavailable|slut i lager|ej i lager|utsald)$/.test(availability))return false;
  return request.inclusive?max<=request.amount:max<request.amount;
}
export function groundedBudgetProductAnswer(products,message,lang='fi') {
  const request=productBudgetRequest(message);
  if(!request)return null;
  const pool=(Array.isArray(products)?products:[]).filter((product)=>{
    if(!product?.name)return false;
    if(request.family==='putter'){
      if(!isPhysicalClubProduct(product))return false;
      const t=(String(product.name||'')+' '+String(product.productType||'')).toLowerCase();
      if(!/\bputter\w*\b/.test(t))return false;
    }
    if(request.family==='club' && !isPhysicalClubProduct(product))return false;
    const productText=fold([product.name,product.productType].join(' '));
    if(request.family==='shoe' && !/\b(?:shoes?|sneakers?|trainers?|keng\w*|kenk\w*|skor|sko)\b/i.test(productText))return false;
    if(request.family==='clothing' && !/\b(?:shirts?|clothing|clothes|jackets?|vaatt\w*|paita\w*|takki\w*|klader|kläder|jackor)\b/i.test(productText))return false;
    if(request.forRain){
      const features=fold([product.name,product.productType,product.description].filter(Boolean).join(' '));
      if(!/vedenpita|waterproof|vattentat|sadeken|rain (?:boot|shoe)|regnsko/.test(features)||/ei (?:ole )?vedenpita|not waterproof|inte vattentat/.test(features))return false;
    }
    if(request.color){
      const colors=Array.isArray(product.colors)?product.colors:[product.colors];
      if(!colorPatterns[request.color].test(fold([product.name,...colors].join(' '))))return false;
    }
    if(request.size){
      const size=fold(request.size).replace(',','.');
      const sizes=Array.isArray(product.sizes)?product.sizes:[product.sizes];
      const available=sizes.flatMap(v=>fold(v).replace(/(\d),(\d)(?!\d)/g,'$1.$2').split(/[\s,;/|]+/));
      // A model number is not a size. Require an explicit size marker in names.
      const named=fold(product.name).match(/\b(?:size|koko|storlek)\s*:?\s*(\d{1,3}(?:[.,]\d)?|xxs|xs|s|m|l|xl|xxl|xxxl)\b/);
      if(!available.includes(size)&&named?.[1].replace(',','.')!==size)return false;
    }
    return productMeetsVerifiedBudget(product,request);
  }).sort((a,b)=>a.price-b.price || String(a.name).localeCompare(String(b.name)));
  const locale=lang==='sv'?'sv-SE':lang==='en'?'en-US':'fi-FI';
  const fmt=(value,code)=>{
    if(!/^[A-Z]{3}$/.test(code||''))return new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format(value);
    return new Intl.NumberFormat(locale,{style:'currency',currency:code}).format(value);
  };
  if(!request.currency&&new Set(pool.map(p=>String(p.currency||'').toUpperCase())).size>1){
    const answer=lang==='en'?'Which currency is your budget in?':lang==='sv'?'Vilken valuta gäller din budget?':'Missä valuutassa budjettisi on?';
    return {answer,handoff:false,confidence:0.35,intent:'Tuotteet',sourceIds:[],selected:[]};
  }
  const amount=fmt(request.amount,request.currency);
  const familyWord=lang==='en'?(request.family==='club'?'clubs':request.family==='putter'?'putters':request.family==='shoe'?'shoes':request.family==='clothing'?'clothing':'products')
    :lang==='sv'?(request.family==='club'?'klubbor':request.family==='putter'?'putters':request.family==='shoe'?'skor':request.family==='clothing'?'kläder':'produkter')
    :(request.family==='club'?'mailoja':request.family==='putter'?'puttereita':request.family==='shoe'?'kenkiä':request.family==='clothing'?'vaatteita':'tuotteita');
  const bound=lang==='en'?(request.inclusive?'at or below ':'under '):lang==='sv'?(request.inclusive?'högst ':'under '):(request.inclusive?'enintään ':'alle ');
  if(!pool.length){
    const answer=lang==='en'
      ? 'I could not verify any '+familyWord+' priced '+bound+amount+' from this store’s approved product data. Check the current selection in the store.'
      :lang==='sv'
        ? 'Jag kunde inte bekräfta några '+familyWord+' för '+bound+amount+' i butikens godkända produktuppgifter. Kontrollera det aktuella sortimentet i webbutiken.'
        : 'Hyväksytyistä tuotetiedoista ei löytynyt vahvistettuja '+familyWord+' hintaan '+bound+amount+'. Tarkista ajantasainen valikoima verkkokaupasta.';
    return {answer,handoff:false,confidence:0.35,intent:'Tuotteet',sourceIds:[],selected:[]};
  }
  const chosen=pool.slice(0,4);
  const details=chosen.map(product=>{
    const low=fmt(product.price,product.currency||'');
    const high=Number.isFinite(product.maxPrice)&&product.maxPrice>product.price?fmt(product.maxPrice,product.currency||''):'';
    return product.name+' ('+low+(high?'–'+high:'')+')';
  }).join(', ');
  // The visitor's spending limit is not a product-source fact. Refer to it
  // implicitly so the numeric contradiction guard only validates sourced prices.
  const answer=lang==='en'
    ? 'Yes. These '+familyWord+' fit your budget: '+details+'.'
    :lang==='sv'
      ? 'Ja, de här alternativen passar din budget: '+details+'.'
      : 'Kyllä, esimerkiksi nämä sopivat budjettiisi: '+details+'.';
  return {answer,handoff:false,confidence:0.98,intent:'Tuotteet',
    sourceIds:chosen.map(product=>product.row?.id).filter(Boolean),
    selected:chosen.map(product=>product.row).filter(Boolean)};
}
