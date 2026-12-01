import { serviceQuestionAnswer } from './respondo-service-questions.mjs';
import { subscriptionContentsAnswer } from './respondo-faq.mjs';
import { isRespondoCapabilityQuestion } from './respondo-capability-intent.mjs';
// Public Respondo website navigation: explicit, same-site destinations only.
// The marketing assistant uses this directory to guide visitors without a
// separate "Site pages" list in the footer. Customer widgets never use it.
const normalize=(value)=>String(value||'').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s-]/g,' ')
  .replace(/\s+/g,' ').trim();
const tr=(lang,fi,sv,en)=>lang==='sv'?sv:lang==='en'?en:fi;
const pages=[
  {type:'site_login',path:'/kirjaudu',
   match:/\b(kirjau[dt]\w*|sisaan kirjaut\w*|logga in|logga in|inloggn\w*|login|log in|sign in|my account|mitt konto)\b/,
   labels:['Avaa kirjautuminen','Öppna inloggning','Open sign in']},
  {type:'site_signup',path:'/tilaus',ids:['respondo-faq-buy','respondo-faq-trial'],
   match:/\b(luo tili|luoda tili|luoda tilin|luo tilin|uusi tili|rekistero\w*|tilaa\b|ostaa\b|osta\b|aloita kokeilu|aloittaa kokeilu|kokeile ilmaiseksi|free trial|start trial|start free|sign up|create (?:an? )?account|register|registrera|prova gratis|borja prova|starta prov|get started|getting started|start using|how (?:do|can) i start|kom igang|hur kommer jag igang|miten aloitan|aloittaminen)\b/,
   labels:['Luo tili ja aloita','Skapa konto och börja','Create account and start']},
  {type:'site_demo',path:'/yhteystiedot?intent=demo',ids:['respondo-faq-preview'],
   match:/\b(kokeile bottia|kokeilla bottia|testaa bottia|testa bottia|testibotti|kokeile demo|kokeilla demoa|kokeile demoa|testa botten|prova botten|try the bot|test the bot|try a demo|try respondo|demo\w*|demobotti|testata bottia|testa den|prova respondo)\b/,
   labels:['Pyydä ilmainen demo','Begär en gratis demo','Request a free demo']},
  {type:'site_features',path:'/ominaisuudet',ids:['respondo-faq-features-overview','respondo-faq-customer-value','respondo-faq-benefits','respondo-faq-knowledge-base','respondo-faq-appearance'],
   match:/\b(ominaisu\w*|toiminnall\w*|mit[a]? kaikkea|mita osaa|tietopohj\w*|features?|capabilit\w*|functions?|funktioner|egenskaper|kunskapsbas\w*)\b/,
   labels:['Tutustu ominaisuuksiin','Se funktionerna','Explore features']},
  {type:'site_pricing',path:'/hinnat',ids:['respondo-faq-cheapest-pricing','respondo-faq-pricing','respondo-faq-monthly-pricing','respondo-faq-annual-pricing','respondo-faq-basic','respondo-faq-advanced','respondo-faq-business'],
   match:/\b(hinta\w*|hinnat|hinnoittel\w*|paljonko maks\w*|maksaa\b|maksavat\b|paket\w*|price\w*|pricing|cost\w*|priser|prisplan\w*|kostar|abonnemang\w*)\b/,
   labels:['Katso hinta','Se priset','View pricing']},
  {type:'site_contact',path:'/yhteystiedot',ids:['respondo-faq-company-contact'],
   match:/\b(yhteystied\w*|yhteytt\w*|sahkopost\w*|tavoittaa|ota yhteytta|contact|kontakt\w*|kontakta|reach you|email address)\b/,
   labels:['Yhteystiedot ja yhteydenotto','Kontaktuppgifter','Contact details']},
  {type:'site_ecommerce',path:'/verkkokauppa-chatbot',
   match:/\b(verkkokaup\w*|tuotetied\w*|tuotekatalog\w*|ecommerce|e commerce|webshop\w*|natbutik\w*|online store\w*|webbutik\w*)\b/,
   labels:['Respondo verkkokaupoille','Respondo för webbutiker','Respondo for online stores']},
  {type:'site_booking',path:'/ajanvaraus-chatbot',
   match:/\b(ajanvarau\w*|varaa aika|varata ajan|ajan varaamin\w*|booking\w*|appointment\w*|boka tid|tidsbokning\w*)\b/,
   labels:['Tutustu ajanvarauksiin','Utforska bokningar','Explore bookings']},
  {type:'site_security',path:'/tietoturva',ids:['respondo-faq-security'],
   match:/\b(tietoturv\w*|turvallisuu\w*|gdpr|security|secure|datasakerhet\w*|sakerhet\w*)\b/,
   labels:['Tietoturva','Datasäkerhet','Security']},
  {type:'site_privacy',path:'/tietosuoja',
   match:/\b(tietosuoj\w*|henkilotie\w*|privacy|privacy policy|integritet\w*|personuppgift\w*)\b/,
   labels:['Tietosuojaseloste','Integritetspolicy','Privacy policy']},
  {type:'site_terms',path:'/kayttoehdot',
   match:/\b(kayttoehdo\w*|sopimusehdo\w*|ehdot\b|terms|terms of service|villkor|anvandarvillkor\w*)\b/,
   labels:['Käyttöehdot','Användarvillkor','Terms of service']},
  {type:'site_cookies',path:'/evasteet',
   match:/\b(evaste\w*|cookies?\b|kakor\b)/,
   labels:['Evästekäytäntö','Cookiepolicy','Cookie policy']},
  {type:'site_dpa',path:'/dpa',
   match:/\b(tietojenkasittel\w*|dpa\b|data processing agreement|personuppgiftsbitrade\w*)\b/,
   labels:['Tietojenkäsittelysopimus','Personuppgiftsbiträdesavtal','Data processing agreement']},
  {type:'site_industries',path:'/kenelle-sopii',
   match:/\b(kenelle sopii|toimial\w*|sopii yrityks\w*|millaisille yrityksille|industry|industries|who is it for|vilka foretag\w*)\b/,
   labels:['Kenelle Respondo sopii','Vem passar Respondo för','Who Respondo is for']},
  {type:'site_product',path:'/asiakaspalvelubotti',
   match:/\b(tuote\b|tuotteeseen|miten respondo toimii|kayttoonott\w*|asenn\w*|upot\w*|product\b|how it works|installation|installera|hur fungerar respondo\b|embed\w*)\b/,
   labels:['Näin Respondo toimii','Så fungerar Respondo','How Respondo works']},
  {type:'site_guides',path:'/guides',
   match:/\b(oppaa\w*|oppaat|ohjeet|guide\w*|guider|tutorial\w*)\b/,
   labels:['Oppaat','Guider','Guides']},
  {type:'site_home',path:'/',
   match:/\b(etusivu\w*|takaisin alkuun|startsida\w*|homepage|home page)\b/,
   labels:['Etusivu','Startsida','Home']},
];
const genericPages=/\b(sivut\b|sivusto\w*|linkit\b|linkkilista\w*|valikko\w*|navigointi\w*|page list|site pages|menu\b|navigation\b|webbplatsens sidor|webbsidor\w*)\b/;

// Answer questions about money BEFORE showing a checkout-only instruction.
// "How much does your cheapest package cost?" is a price enquiry, not an
// instruction to start a purchase. Kept first-party only by its call sites.
export function respondoPricingQuestion(message='') {
  const q=normalize(message);
  return /\b(?:prices?|pricing|costs?|costing|cheapest|least expensive|most affordable|lowest\s+(?:price|cost)|how much|hinnat|hinta\w*|hinnoittel\w*|maksaa|maksavat|paljonko|halvin|halvimm\w*|edullis\w*|priser|pris\w*|kostar|vad kostar|hur mycket|billigast\w*|billig\w*|formanligast\w*)\b/.test(q);
}
function localPath(page,lang){
  if(page.path==='/ominaisuudet')return lang==='sv'?'/funktioner':lang==='en'?'/features':'/ominaisuudet';
  return page.path;
}

/** First-party-only checkout link. Never call this for customer or merchant widgets. */
export function respondoCheckoutAction(message,lang='fi',faqId='',origin='https://respondoai.fi'){
  const language=['fi','sv','en'].includes(lang)?lang:'fi';
  const q=normalize(message);
  const buying=/(?:\b(?:tilaa\w*|tilat\w*|tilau\w*|ostaa|osta|ostaminen|hankkia|hanki|kayttoon|kayttoonotto|kokeilujakso|aloita kokeilu|aloittaa|aloitan|rekisteroidy|register|signup|sign up|subscribe|subscription|order|purchase|buy|trial|start using|get started|borja|bestall\w*|kop\w*|abonnera|prenumerera|skaffa)\b|how (?:can|do) i (?:start|order|buy|get)|hur (?:kan|gor) jag (?:bestall|kop|borja)|miten (?:saan|voin|paasen|otan) (?:sen |taman |respondo\w* )?kayttoon)/.test(q);
  const pricing=/(?:\b(?:hinta\w*|hinnat|hinna\w*|hinnoittel\w*|maksaa|maksavat|paket\w*|price\w*|pricing|cost\w*|priser|prisplan\w*|kostar|abonnemang\w*)\b|paljonko maks\w*)/.test(q);
  const faqBuying=new Set([
    'respondo-faq-buy','respondo-faq-trial','respondo-faq-cheapest-pricing','respondo-faq-pricing',
    'respondo-faq-monthly-pricing','respondo-faq-annual-pricing',
    'respondo-faq-basic','respondo-faq-advanced','respondo-faq-business'
  ]).has(faqId);
  if(!buying && !pricing && !faqBuying)return null;
  const url=new URL('/tilaus',origin);
  url.searchParams.set('lang',language);
  return {type:'site_signup',label:tr(language,'Tilaa Respondo','Beställ Respondo','Subscribe to Respondo'),url:url.href};
}

export function respondoSiteNavigationActions(message,lang='fi',faqId='',origin='https://www.respondoai.fi'){
  const language=['fi','sv','en'].includes(lang)?lang:'fi';
  const q=normalize(message);
  const matched=pages.filter(p=>(p.ids||[]).includes(faqId)||p.match.test(q)||(p.type==='site_features' && isRespondoCapabilityQuestion(q)));
  if(matched.length===0&&genericPages.test(q)){
    matched.push(...['site_features','site_pricing','site_demo','site_contact'].map(key=>pages.find(p=>p.type===key)));
  }
  const used=new Set();
  const actions=matched.filter(p=>{if(!p||used.has(p.path))return false;used.add(p.path);return true;})
    .slice(0,4).map(p=>{
      const url=new URL(localPath(p,language),origin);
      url.searchParams.set('lang',language);
      return {type:p.type,label:tr(language,...p.labels),url:url.href};
    });
  // Pricing is a buying path: show a real order button as well as plan details.
  const order=respondoCheckoutAction(message,language,faqId,origin);
  if(order){
    const existing=actions.findIndex(a=>a.type==='site_signup');
    if(existing>=0)actions[existing]=order;
    else{
      if(actions.length>=4)actions.pop();
      actions.push(order);
    }
  }
  return actions;
}
export function respondoSiteNavigationAnswer(message,lang='fi',origin='https://www.respondoai.fi',history=[]){
  const language=['fi','sv','en'].includes(lang)?lang:'fi';
  const serviceAnswer = serviceQuestionAnswer(message, language, history);
  if (serviceAnswer) return {answer:serviceAnswer, actions:[]};
  const q=normalize(message);
  const asksContents = /\bmita\b.{0,65}\b(?:sisalt\w*|kuuluu)\b/.test(q) && /\b(?:tilau\w*|paket\w*|hintaan|respondo\w*)\b/.test(q)
    || /\bwhat(?: s| is| comes)? included\b|\bwhat does .{0,55}\b(?:plan|subscription|respondo(?: ai)?) include\b/.test(q)
    || /\bvad (?:ingar|innehaller (?:abonnemanget|paketet|respondo))\b/.test(q);
  if (asksContents) {
    const actions = respondoSiteNavigationActions('', language, 'respondo-faq-features-overview', origin);
    return {answer:subscriptionContentsAnswer(language), actions};
  }
  let answer='';
  if(/\b(kirjau[dt]\w*|logga in|inloggn\w*|login|log in|sign in|my account|mitt konto)\b/.test(q)){
    answer=tr(language,'Voit kirjautua sisään alla olevasta painikkeesta. Jos sinulla ei vielä ole tiliä, voit luoda sen siirtymällä tilaussivulle.','Du kan logga in med knappen nedan. Om du saknar konto kan du skapa ett genom att välja ett abonnemang.','Use the button below to sign in. If you do not have an account yet, choose a plan to create one.');
  }else if(/\b(luo tili|luoda tili|luoda tilin|luo tilin|rekistero\w*|uusi tili|create (?:an? )?account|sign up|register|registrera|skapa konto)\b/.test(q)){
    answer=tr(language,'Luo uusi tili valitsemalla ensin sopiva paketti. Maksutapa lisätään turvallisesti Stripessä, ja saat seitsemän päivän maksuttoman kokeilun.','Skapa ett konto genom att först välja ett abonnemang. Betalmetoden läggs till säkert via Stripe och du får sju dagars gratis provperiod.','To create an account, first choose a plan. Add your payment method securely through Stripe and get a seven-day free trial.');
  }else if(/\b(get started|getting started|start using|how (?:do|can) i start|kom igang|hur kommer jag igang|miten aloitan|aloittaminen)\b/.test(q)){
    answer=tr(language,
      'Aloita siirtymällä tilaussivulle. Voit luoda tilin ja kokeilla Respondoa seitsemän päivää maksutta.',
      'Börja med att välja ett abonnemang. Skapa ett konto och prova Respondo gratis i sju dagar.',
      'Get started by opening the subscription page, creating your account and starting the seven-day free trial.');
  }else if(/\b(kokeile bottia|testaa bottia|kokeilla bottia|testa botten|try the bot|test the bot|try a demo|demo\w*|demobotti|testata bottia|testa den|prova botten|try respondo)\b/.test(q)){
    answer=tr(language,'Voit pyytää ilmaisen, yrityksellesi räätälöidyn demon alla olevasta painikkeesta.','Du kan begära en gratis demo anpassad för ditt företag via knappen nedan.','You can request a free demo tailored to your business using the button below.');
  }else if(genericPages.test(q)&&/\b(mita|mitka|miss[a]?|nayta|lista\w*|haluan|kaikki|where|show|list|which|what|vilka|visa|alla|var)\b/.test(q)){
    answer=tr(language,'Tällä sivulla voit kysyä suoraan chatbotilta hinnoista, ominaisuuksista, kirjautumisesta, kokeilusta ja yhteystiedoista. Vastaan kysymykseen ja näytän tarvittaessa painikkeen oikealle sivulle.','Här kan du fråga chatten om priser, funktioner, inloggning, demo och kontaktuppgifter. Jag svarar och visar en knapp till rätt sida när det behövs.','Ask this chatbot about pricing, features, sign-in, the demo or contact details. I will answer and show a button to the right page when useful.');
  }
  // A price question must reach the verified price FAQ. The page/action
  // directory still offers pricing and signup links with that answer.
  const requestsPurchase = /\b(?:tilaa\w*|tilat\w*|osta\w*|hanki|hankkia|subscribe|buy|purchase|sign up|register|bestall\w*|kopa|kop|skaffa|abonnera|start (?:a |the )?(?:free )?trial|aloita kokeilu|prova gratis)\b/.test(q)
    || /(?:otan|ottaa|saan|paasen).*kayttoon/.test(q);
  if(!answer && requestsPurchase && !respondoPricingQuestion(message) &&
     respondoCheckoutAction(message,language,'',origin)){
    answer=tr(language,
      'Voit tilata Respondon siirtymällä tilaussivulle alla olevasta painikkeesta.',
      'Du kan beställa Respondo genom att välja ett abonnemang via knappen nedan.',
      'You can subscribe to Respondo by opening the subscription page using the button below.');
  }
  if(!answer)return null;
  const actions=respondoSiteNavigationActions(message,language,'',origin);
  if(/\b(kirjau[dt]\w*|logga in|inloggn\w*|login|log in|sign in)\b/.test(q)&&!actions.some(a=>a.type==='site_signup')){
    const signup=pages.find(p=>p.type==='site_signup');const url=new URL(signup.path,origin);
    url.searchParams.set('lang',language);
    actions.push({type:signup.type,label:tr(language,...signup.labels),url:url.href});
  }
  return {answer,actions:actions.slice(0,4)};
}
