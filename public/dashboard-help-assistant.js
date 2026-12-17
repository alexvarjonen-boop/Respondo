import {checkpointApi} from './dashboard-reno-business.js?v=1';
import {commandRoute} from './dashboard-os-intelligence.js?v=1';
// Dashboard help is separate from the company's customer-facing bot.
const topics=[
 ['overview',['Yleiskatsaus','Översikt','Overview'],'yleiskats dashboard overview etusiv home start hem aloitus',['Avaa Yleiskatsaus. Näet keskeiset toiminnot ja tilastot yhdestä paikasta.','Öppna Översikt för genvägar och viktig statistik.','Open Overview for shortcuts and key dashboard metrics.']],
 ['metrics',['Tilastot','Statistik','Statistics'],'tilast analyti kävij kavij visitor traffic statistics analytics besok statistik antal conversations määrä maara',['Avaa Tilastot. Näet keskustelujen ja yhteydenottojen tunnuslukuja. Respondon omistajalle näkyy myös verkkosivuston kävijähistoria.','Öppna Statistik för samtals- och kontaktmått. Respondos ägare ser även webbplatsens besökshistorik.','Open Statistics for conversation and contact metrics. The Respondo owner also has access to website visitor history.']],
 ['bot',['Kokeile bottia','Testa botten','Try the bot'],'test kokeil kokei bot bott botten chatbot chatbotti testa preview',['Avaa Bot ja kokeile asiakaspalvelubottia kysymällä siltä samaa kuin asiakas kysyisi.','Öppna Bot och testa kundbotten med en vanlig kundfråga.','Open Bot and test the customer-facing chatbot with a typical customer question.']],
 ['setup',['Muokkaa bottia','Redigera botten','Edit the bot'],'muokk edit namn nimi name avatar logo icon kuvake appearance ulkoasu färg color vari variäri asetuk bot',['Avaa Muokkaa bottia Bot-valikosta. Tarkista yrityksen ja botin asetukset ja tallenna muutokset.','Öppna Redigera botten under Bot. Kontrollera inställningarna och spara ändringarna.','Open Edit the bot under Bot. Review the company and bot settings, then save your changes.']],
 ['knowledge',['Tietopohja ja vastaukset','Kunskapsbas och svar','Knowledge base and answers'],'tietopoh knowledge kunskap faq vastaus vastauk kysym question svar answer opet train opeta hint price information tieto',['Avaa Tietopohja ja vastaukset. Tarkista botin käyttämät tiedot ja lisää tai korjaa vastauksia. Testaa muutos Bot-näkymässä.','Öppna Kunskapsbas och svar. Granska uppgifterna, lägg till eller korrigera svar och testa botten.','Open Knowledge base and answers. Review the information the bot uses, add or correct answers, then test in Bot.']],
 ['unanswered',['Puuttuvat vastaukset','Saknade svar','Unanswered questions'],'puutt unanswered saknad väär väärin vaarin virhe wrong incorrect miss osaa tiedä tieda hallucin',['Avaa Puuttuvat vastaukset. Tarkista kysymykset, joihin botti ei osannut vastata, ja lisää oikea vastaus tietopohjaan.','Öppna Saknade svar. Granska obesvarade frågor och lägg till rätt svar i kunskapsbasen.','Open Unanswered questions, review the questions the bot missed and add the correct answer to its knowledge base.']],
 ['imported-information',['Tuodut tiedot','Importerade uppgifter','Imported information'],'import tuod haet hae haku scan crawl skann sivust website webbplats indekso refresh päivit paivit',['Avaa Tuodut tiedot Bot-valikosta. Tarkista verkkosivulta löydetty sisältö ja hyväksy oikeat tiedot tietopohjaan. Jos haku pitää käynnistää uudelleen, käytä Botin tiedonhakutoimintoa.','Öppna Importerade uppgifter under Bot, granska webbplatsinnehållet och godkänn rätt uppgifter. Använd Bot för en ny hämtning vid behov.','Open Imported information under Bot. Review scanned website content and approve correct information. Use the bot’s scan function if a new scan is needed.']],
 ['install',['Asennus ja asennustarkistus','Installation och kontroll','Installation and verification'],'asenn install embed widget script koodi code upota upot integraatio hemsida verkkosiv',['Avaa Asennus ja asennustarkistus. Kopioi yrityskohtainen asennuskoodi verkkosivustolle ja tarkista asennus.','Öppna Installation och kontroll. Kopiera företagets installationskod till webbplatsen och kontrollera installationen.','Open Installation and verification. Copy the company-specific installation code to your website and verify the installation.']],
 ['conversations',['Keskusteluhistoria','Samtalshistorik','Conversation history'],'keskust keskusteluhist conversation history historik samtal chatlog viesti messages',['Avaa Keskustelut. Keskusteluhistoriasta voit tarkistaa asiakkaiden kysymykset ja botin vastaukset.','Öppna Konversationer. Historiken visar kundfrågor och botens svar.','Open Conversations to review customer questions and the bot’s responses.']],
 ['live-inbox',['Live-asiakaspalvelu','Livekundservice','Live customer support'],'live takeover human ihmi henkilo henkilö agent asiakaspalvel support kundservice personal vastata itse',['Avaa Live-asiakaspalvelu. Käytä live-näkymää asiakaskeskustelujen käsittelyyn ja ihmisen vastaamiseen.','Öppna Livekundservice för att hantera samtal och låta en människa svara.','Open Live customer support to manage conversations and respond as a human.']],
 ['leads',['Liidit ja yhteydenotot','Leads och kontakter','Leads and contacts'],'liid lead yhteydenot yhteystied contact kontakt puhelinnum email sähköpost sahkopost',['Avaa Liidit ja yhteydenotot kohdasta Liidit ja tarjouspyynnöt. Näet asiakkaiden jättämät yhteystiedot ja viestit.','Öppna Leads och kontakter för kundernas kontaktuppgifter och meddelanden.','Open Leads and contacts under Leads & quotes to see submitted contact information and messages.']],
 ['actions2',['Asiakaspyynnöt','Kundförfrågningar','Customer requests'],'tarjous tarjouspyyn quote offert pyyntö pyynt request kundforfrag',['Avaa Asiakaspyynnöt kohdasta Liidit ja tarjouspyynnöt. Tarkista asiakkaiden pyynnöt ja käsittele ne.','Öppna Kundförfrågningar under Leads och offertförfrågningar för att granska kundernas ärenden.','Open Customer requests under Leads & quotes to review and handle customer requests.']],
 ['booking-calendar',['Ajanvarauksen asetukset','Bokningsinställningar','Booking settings'],'ajanvar varaus kalenter calendar booking boka bokning appointment aika slot',['Avaa ajanvarauksen asetukset ja määritä tarjottavat ajat sekä käytettävissä olevat varausasetukset.','Öppna bokningsinställningarna och ange tillgängliga tider och inställningar.','Open Booking settings to configure available time slots and booking options.']],
 ['support-team',['Henkilökunta','Personal','Team members'],'henkilökun henkilokun employee team member työntekij tyontekij personal invite kutsu tiimi',['Avaa Asetukset → Henkilökunta. Hallitse työntekijöiden profiileja ja asiakaspalvelun käyttöoikeuksia.','Öppna Inställningar → Personal för att hantera medarbetarprofiler och behörigheter.','Open Settings → Team members to manage employee profiles and support access.']],
 ['billing',['Laskutus ja tilaus','Fakturering och abonnemang','Billing and subscription'],'lask invoice billing subscription tilaus maks payment abonnemang faktur pris plan stripe peruu cancel kuitti receipt',['Avaa Asetukset → Laskutus ja tilaus. Näet tilaukseesi liittyvät tiedot ja käytettävissä olevat laskutustoiminnot.','Öppna Inställningar → Fakturering och abonnemang för abonnemangsuppgifter och faktureringsalternativ.','Open Settings → Billing and subscription to review your subscription and available billing options.']],
 ['workspaces',['Yritystilien hallinta','Hantera företag','Manage companies'],'yritystili yrityksiä yrityksia company companies företag foretag workspace add lisää lisaa vaihd switch poista delete',['Avaa Asetukset → Yritystilien hallinta. Voit lisätä yrityksen tai vaihtaa aktiivista yritystä. Poistaminen on pysyvä toiminto; tarkista valittu yritys ennen vahvistamista.','Öppna Inställningar → Hantera företag för att lägga till eller byta företag. Kontrollera valt företag innan permanent radering.','Open Settings → Manage companies to add or switch companies. Verify the selected company before confirming permanent deletion.']],
 ['account-security',['Tilin tietoturva','Kontosäkerhet','Account security'],'salasan password lösenord losenord security tietotur kirjaut login email osoite account tili profiil profile',['Avaa Asetukset → Tilin tietoturva. Tarkista tilisi kirjautumis- ja turvallisuusasetukset.','Öppna Inställningar → Kontosäkerhet för konto- och inloggningsinställningar.','Open Settings → Account security to review your account and sign-in security settings.']],
];
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const knownHints=new Set(topics.flatMap(row=>normalize(row[2]).split(/\s+/)));
export function dashboardAssistantHints(question){
  const words=normalize(question).split(/[^a-z]+/).filter(w=>w.length>=3);
  return [...knownHints].filter(k=>words.some(w=>w.startsWith(k)||(w.length>=5&&k.startsWith(w)))).slice(0,20);
}
export function dashboardAssistantSafeHints(hints){
  return (Array.isArray(hints)?hints:[]).filter(h=>typeof h==='string'&&knownHints.has(h)).slice(0,20);
}
export function dashboardAssistantRouteOptions(keys){
  return (Array.isArray(keys)?keys:[]).slice(0,4).flatMap(key=>{const row=topics.find(r=>r[0]===key);return row?[{key,label:row[1][2],description:row[3][2]}]:[];});
}
// Match the language of the current message, not just the dashboard UI.
export function dashboardReplyLanguage(question,fallback='en'){
  const q=normalize(question);
  const words=q.match(/[a-z]+/g)||[];
  const patterns={
    fi:/^(moi|moikka|hei|heippa|morjens|moro|terve|terveis|kiitos|kiitti|kiitoksia|joo|jep|kylla|okei|selva|hyva|nakemiin|mita|mites|miten|missa|mista|mis|miks|miksi|mink[a-z]*|kuinka|voiko|voinko|voitko|pystytko|haluun|haluan|tarviin|tarvitsen|oon|olen|saan|loyda[a-z]*|loytaa|loytyy|naen|naky[a-z]*|nayta|mulle|mul|mun|tanne|tassa|tuolla|tuol|lisaa|poista|vaihda|asenn[a-z]*|tilast[a-z]*|liid[a-z]*|botti[a-z]*|tietopoh[a-z]*|laskut[a-z]*|vastau[a-z]*|asetuk[a-z]*|yrity[a-z]*|auta|apua|kuka|sa|sina|olet|oot|osaat|kuuluu|menee|pystyt)$/,
    sv:/^(hej|hejsan|tack|tjena|okej|bra|vem|hall[a-z]*|hur|var|vad|varfor|vilken|vilka|hittar|hitta|kan|jag|mitt|min|mina|vill|behover|hjalp[a-z]*|installera|botten|kunskapsbas[a-z]*|foretag[a-z]*|faktura[a-z]*|installningar|uppgifter|andra|bokning[a-z]*)$/,
    en:/^(hi|hello|hey|thanks|thank|bye|goodbye|okay|great|how|where|what|why|which|can|could|would|please|the|my|your|you|need|want|find|see|show|open|change|edit|install|billing|subscription|settings|company|companies|leads|statistics|help|dashboard|password)$/
  };
  const scores=Object.entries(patterns).map(([lang,p])=>[lang,words.filter(w=>p.test(w)).length]).sort((a,b)=>b[1]-a[1]);
  return scores[0][1]>0&&scores[0][1]>scores[1][1]?scores[0][0]:fallback;
}
// Social turns do not trigger route guessing or navigation buttons.
export function dashboardSocialReply(question,lang){
  const q=normalize(question).trim().replace(/[!?.…,]+$/g,'').trim();
  const i=lang==='fi'?0:lang==='sv'?1:2;
  const replies={
    greeting:['Moi! Miten voin auttaa?','Hej! Hur kan jag hjälpa dig?','Hi! How can I help?'],
    thanks:['Ole hyvä! Kysy ihmeessä, jos tarvitset vielä apua.','Varsågod! Fråga gärna om du behöver mer hjälp.','You’re welcome! Let me know if you need anything else.'],
    identity:['Olen Reno, Respondon dashboard-avustaja. Autan löytämään toimintoja ja neuvon niiden käytössä.','Jag är Reno, Respondos kontrollpanelsassistent. Jag hjälper dig att hitta och använda funktioner.','I’m Reno, Respondo’s workspace assistant. I help you find and use dashboard features.'],
    capabilities:['Voin auttaa esimerkiksi botin asennuksessa, vastausten muokkaamisessa, liidien löytämisessä, tilastoissa ja tilin asetuksissa. Mitä haluaisit tehdä?','Jag kan hjälpa med installation, botsvar, leads, statistik och kontoinställningar. Vad vill du göra?','I can help with bot installation, editing answers, finding leads, statistics and account settings. What would you like to do?'],
    confirm:['Selvä. Tarvitsetko vielä apua jossain?','Okej. Behöver du hjälp med något mer?','Got it. Need help with anything else?'],
    goodbye:['Moikka!','Hej då!','See you!'],
    wellbeing:['Hyvin, kiitos! Miten voin auttaa sinua?','Bra, tack! Hur kan jag hjälpa dig?','Doing well, thanks! How can I help you?']
  };
  const match=[
    ['greeting',/^(moi|moikka|hei|heippa|morjens|moro|terve|hey(?: there)?|hi(?: there)?|hello(?: there)?|hej|hejsan|tjena|god morgon|hyvaa huomenta|good morning)$/],
    ['thanks',/^(kiitos(?: paljon| sulle)?|kiitti|kiitoksia|thanks(?: a lot)?|thank you(?: so much)?|tack(?: sa mycket)?|stort tack)$/],
    ['identity',/^(kuka (?:sa|sina|olet|oot)(?: olet| oot)?|who are you|vem ar du|mika olet)$/],
    ['capabilities',/^(mita (?:sa |sina )?(?:osaat|voit tehda|pystyt tekemaan|teet|voit auttaa)|missa voit auttaa|miten voit auttaa|mihin pystyt|what can you do|what do you do|how can you help(?: me)?|vad kan du gora|hur kan du hjalpa(?: mig)?)$/],
    ['confirm',/^(ok|okei|okay|selva|joo|jep|hyva|jes|great|alright|bra|okej)$/],
    ['goodbye',/^(heippa sitten|moi moi|nakemiin|moikka sitten|bye|goodbye|see you|hej da)$/],
    ['wellbeing',/^(mita kuuluu|mites menee|miten menee|how are you|how's it going|hur mar du)$/]
  ].find(([,p])=>p.test(q));
  return match?replies[match[0]][i]:null;
}
export function rankDashboardTopics(question,available,previous=''){
  const words=normalize(question).split(/[^a-z]+/).filter(w=>w.length>=3);
  const allow=new Set(available);
  const normalized=normalize(question);
  const explicit=[
    ['install',/asenn|install|embed|upot|widget|installera/],
    ['imported-information',/\b(?:scan|crawl|skann)|hae.*(?:sivu|tieto)|tuodut tiedot|imported information/],
    ['unanswered',/puuttu|unanswered|saknade svar|ei osaa|vastaa vaarin|wrong answer/],
    ['knowledge',/tietopoh|knowledge base|kunskapsbas|(?:muokk|edit|andra|korjaa).{0,35}(?:vastau|answer|svar)|opeta/],
    ['live-inbox',/live|takeover|vastata itse|human support/],
    ['metrics',/tilast|statistik|statistics|analytics|kavij|visitor/],
    ['billing',/lasku|invoice|billing|subscription|abonnemang|receipt/],
    ['workspaces',/yritystil|manage companies|hantera foretag|add company|lisaa yrity|switch company/]
  ].find(([key,pattern])=>allow.has(key)&&pattern.test(normalized))?.[0];
  const scored=topics.filter(row=>allow.has(row[0])).map(row=>{
    const tokens=normalize(row[2]).split(/\s+/);
    const matches=words.filter(w=>tokens.some(k=>w.startsWith(k)||(w.length>=5&&k.startsWith(w))));
    const score=matches.reduce((n,w)=>n+Math.min(w.length,9),0)+(row[0]===explicit?40:0);
    return {row,score};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
  if(!scored.length&&previous&&allow.has(previous)&&/^(miten|entä|enta|kuinka|how|what next|hur|och|vad)/i.test(question.trim())){
    const row=topics.find(r=>r[0]===previous);if(row)return [{row,score:1}];
  }
  return scored;
}
export function createDashboardAssistant({translate,lang,navigate,available}){
  const t=translate,idx=lang==='fi'?0:lang==='sv'?1:2;
  const root=document.createElement('section');root.className='rs-dashboard-help';
  const make=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
  const icons={
    spark:'M3 17l6-6 4 4 8-11m-6 0h6v6',
    arrow:'M7 17L17 7M7 7h10v10',
    send:'M12 19V5m-6 6 6-6 6 6',
    plus:'M12 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M15 5l4 4M10 14l-1 4 4-1L22 8l-3-3-9 9z',
    install:'M8 6l-6 6 6 6m8-12 6 6-6 6m-2-15-4 18',
    leads:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm10-2v6m-3-3h6',
    book:'M4 19V5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1 0-4h14M8 7h8m-8 4h6',
    chart:'M3 3v18h18M7 15l4-4 4 3 6-7',
    lock:'M6 11V8a6 6 0 0 1 12 0v3M5 11h14v10H5z'
  };
  const glyph=(key)=>{const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.65');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');p.setAttribute('d',icons[key]);svg.append(p);return svg;};
  if(!document.getElementById('rs-dashboard-help-css')){
    const style=document.createElement('style');style.id='rs-dashboard-help-css';
    style.textContent=
      '#respondoWorkspace .rs-dashboard-help{width:100%;max-width:920px;margin:0 auto;min-width:0;color:#17171b!important;color-scheme:light;font-family:-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;--im-bg:#fff;--im-blue:#007aff;--im-gray:#e9e9eb;--im-muted:#74747c}'+
      '#respondoWorkspace .rs-dashboard-help *{box-sizing:border-box}#respondoWorkspace .rs-dashboard-help [hidden]{display:none!important}'+
      '#respondoWorkspace .rs-dashboard-help .rs-help-shell{position:relative;display:flex;flex-direction:column;height:clamp(460px,74dvh,780px);max-height:900px;min-width:0;background:#fff!important;color:#17171b!important;border:1px solid #e4e4e8!important;border-radius:26px;overflow:hidden;isolation:isolate;box-shadow:0 12px 40px #00000014!important}'+
      '#respondoWorkspace .rs-dashboard-help .rs-help-top{position:relative;display:flex;align-items:center;justify-content:center;min-height:91px;gap:12px;padding:12px 20px;border-bottom:1px solid #e9e9ec!important;background:#f8f8fa!important;flex:none}'+
      '#respondoWorkspace .rs-dashboard-help .rs-help-brand{display:flex;flex-direction:column;align-items:center;gap:5px;min-width:0;text-align:center}#respondoWorkspace .rs-dashboard-help .rs-help-brand-icon{width:44px;height:44px;border:0!important;background:linear-gradient(145deg,#8b8b92,#55555d)!important;color:#fff!important;border-radius:50%;display:grid;place-items:center;flex:none}'+
      '#respondoWorkspace .rs-dashboard-help svg{width:19px;height:19px;flex:none}#respondoWorkspace .rs-dashboard-help .rs-help-brand strong{display:block;color:#18181c!important;-webkit-text-fill-color:#18181c!important;font-size:13px;font-weight:650;line-height:1.35}#respondoWorkspace .rs-dashboard-help .rs-help-brand small{display:none}'+
      '#respondoWorkspace .rs-dashboard-help .rs-help-new{position:absolute;right:17px;top:14px;display:flex;align-items:center;gap:6px;white-space:nowrap;border:0!important;box-shadow:none!important;background:transparent!important;color:#0069dc!important;-webkit-text-fill-color:#0069dc!important;border-radius:9px;padding:9px 10px;font:inherit;font-size:13px;font-weight:550;cursor:pointer}#respondoWorkspace .rs-dashboard-help .rs-help-new:hover{background:#e8f1ff!important}#respondoWorkspace .rs-help-new svg{width:18px;height:18px}'+
      '#respondoWorkspace .rs-dashboard-help .rs-help-main{display:flex;flex:1;flex-direction:column;min-height:0;min-width:0;background:#fff!important}#respondoWorkspace .rs-dashboard-help .rs-help-welcome{width:100%;display:flex;flex:1;min-height:0;flex-direction:column;overflow:auto;padding:24px clamp(16px,4vw,36px) 18px;gap:12px;background:#fff!important}'+
      '#respondoWorkspace .rs-dashboard-help .rs-help-date{color:#777780!important;-webkit-text-fill-color:#777780!important;font-size:11px;font-weight:550;text-align:center;margin:0 0 10px}#respondoWorkspace .rs-dashboard-help .rs-help-greeting{align-self:flex-start;background:#e9e9eb!important;color:#19191d!important;-webkit-text-fill-color:#19191d!important;border-radius:20px 20px 20px 5px;padding:11px 15px;max-width:min(86%,510px);font-size:15px;line-height:1.5;overflow-wrap:anywhere;position:relative}'+
      '#respondoWorkspace .rs-dashboard-help .rs-help-suggestions{display:flex;flex-direction:column;align-items:flex-end;gap:8px;margin:10px 0 0}#respondoWorkspace .rs-dashboard-help .rs-help-suggestions button{display:inline-flex;align-items:center;gap:9px;text-align:left;max-width:100%;padding:10px 14px!important;border:1px solid #d5e6ff!important;background:#f0f6ff!important;color:#0065ce!important;-webkit-text-fill-color:#0065ce!important;border-radius:20px;font:inherit;font-size:13px;font-weight:500;line-height:1.4;cursor:pointer;white-space:normal;overflow-wrap:anywhere;box-shadow:none!important;transition:background .16s}#respondoWorkspace .rs-dashboard-help .rs-help-suggestions button:hover{background:#e1eeff!important}#respondoWorkspace .rs-help-suggestions button>svg{width:13px;height:13px;color:#007aff!important}'+
      '#respondoWorkspace .rs-dashboard-help .rs-help-chat{display:flex;flex:1;flex-direction:column;gap:13px;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:22px clamp(16px,4vw,36px);scrollbar-width:thin;scrollbar-color:#d4d4d9 transparent;background:#fff!important}'+
      '#respondoWorkspace .rs-dashboard-help .rs-help-message{position:relative;display:flex;align-items:flex-start;max-width:min(82%,540px);width:fit-content;flex:none;color:#18181b!important;-webkit-text-fill-color:#18181b!important;line-height:1.5;font-size:15px;overflow-wrap:anywhere;align-self:flex-start;background:#e9e9eb!important;border:0!important;border-radius:20px 20px 20px 5px;padding:11px 15px;box-shadow:none!important}'+
      '#respondoWorkspace .rs-dashboard-help .rs-help-message.user{align-self:flex-end;background:#007aff!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-radius:20px 20px 5px 20px}#respondoWorkspace .rs-dashboard-help .rs-help-message-body{flex:1;min-width:0}#respondoWorkspace .rs-dashboard-help .rs-help-message-text{white-space:pre-wrap;color:inherit!important;-webkit-text-fill-color:inherit!important}'+
      '#respondoWorkspace .rs-dashboard-help .rs-help-message:after,#respondoWorkspace .rs-dashboard-help .rs-help-greeting:after{content:"";position:absolute;bottom:0;left:-5px;width:13px;height:13px;background:#e9e9eb;border-radius:0 0 12px 0;z-index:0;pointer-events:none}#respondoWorkspace .rs-dashboard-help .rs-help-message.user:after{left:auto;right:-5px;background:#007aff;border-radius:0 0 0 12px}'+
      '#respondoWorkspace .rs-dashboard-help .rs-help-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}#respondoWorkspace .rs-dashboard-help .rs-help-actions button{display:flex;align-items:center;gap:6px;font:inherit;font-size:12px;font-weight:600;border:1px solid #d7d7dc!important;background:#fff!important;color:#0065ce!important;-webkit-text-fill-color:#0065ce!important;padding:7px 10px;border-radius:12px;cursor:pointer;white-space:normal;text-align:left;max-width:100%;box-shadow:none!important}#respondoWorkspace .rs-dashboard-help .rs-help-actions button:hover{background:#edf4ff!important;border-color:#accfff!important}#respondoWorkspace .rs-help-actions button svg{width:13px;height:13px}'+
      '#respondoWorkspace .rs-dashboard-help .rs-help-composer{width:100%;flex:none;padding:12px clamp(12px,3vw,24px) 14px;background:#fff!important;border-top:1px solid #f0f0f2!important;margin-top:auto}#respondoWorkspace .rs-dashboard-help .rs-help-form{display:flex;align-items:center;gap:8px;padding:4px 5px 4px 16px;border:1px solid #d5d5da!important;border-radius:999px;background:#fff!important;box-shadow:none!important;transition:border-color .15s}#respondoWorkspace .rs-dashboard-help .rs-help-form:focus-within{border-color:#007aff!important}'+
      '#respondoWorkspace .rs-dashboard-help .rs-help-form input{flex:1;width:0;min-width:0;padding:9px 0!important;margin:0!important;border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;color:#18181b!important;font:inherit;font-size:16px!important;-webkit-text-fill-color:#18181b!important}#respondoWorkspace .rs-dashboard-help .rs-help-form input::placeholder{color:#92929a!important;-webkit-text-fill-color:#92929a!important}'+
      '#respondoWorkspace .rs-dashboard-help .rs-help-form button{display:grid;place-items:center;width:34px;height:34px;flex:none;background:#007aff!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border:0!important;border-radius:50%;padding:0!important;cursor:pointer;box-shadow:none!important;transition:background .15s}#respondoWorkspace .rs-dashboard-help .rs-help-form button:hover{background:#0067d9!important}#respondoWorkspace .rs-dashboard-help .rs-help-form button:disabled{background:#e3e3e8!important;color:#7e7e87!important;-webkit-text-fill-color:#7e7e87!important;cursor:default}#respondoWorkspace .rs-help-form button svg{width:20px;height:20px;stroke-width:2.4}'+
      '#respondoWorkspace .rs-dashboard-help .rs-help-note{display:flex;justify-content:center;align-items:flex-start;gap:5px;color:#75757e!important;-webkit-text-fill-color:#75757e!important;font-size:10px!important;text-align:center;margin:8px 0 0!important;line-height:1.4!important}#respondoWorkspace .rs-help-note svg{width:12px;height:12px;flex:none}'+
      '#respondoWorkspace .rs-dashboard-help .rs-help-pending{align-self:flex-start;display:flex;align-items:center;gap:4px;border-radius:19px 19px 19px 5px;background:#e9e9eb!important;padding:13px 15px;min-height:38px}#respondoWorkspace .rs-help-pending i{display:block;width:7px;height:7px;background:#92929a!important;border-radius:50%;animation:rs-im-typing 1s ease-in-out infinite alternate}#respondoWorkspace .rs-help-pending i:nth-child(2){animation-delay:.15s}#respondoWorkspace .rs-help-pending i:nth-child(3){animation-delay:.3s}@keyframes rs-im-typing{to{opacity:.35;transform:translateY(-2px)}}'+
      '#respondoWorkspace .rs-dashboard-help button:focus-visible{outline:2px solid #007aff!important;outline-offset:3px}#respondoWorkspace .rs-dashboard-help button:disabled{cursor:default}'+
      '@media(max-width:600px){#respondoWorkspace .rs-dashboard-help .rs-help-shell{height:clamp(430px,72dvh,720px);border-radius:20px}#respondoWorkspace .rs-dashboard-help .rs-help-top{padding:10px 8px;min-height:84px}#respondoWorkspace .rs-dashboard-help .rs-help-brand-icon{width:38px;height:38px}#respondoWorkspace .rs-dashboard-help .rs-help-welcome{padding:18px 16px 12px}#respondoWorkspace .rs-dashboard-help .rs-help-chat{padding:17px 16px}#respondoWorkspace .rs-dashboard-help .rs-help-message{max-width:90%;font-size:14px}#respondoWorkspace .rs-dashboard-help .rs-help-composer{padding:8px 10px 10px}#respondoWorkspace .rs-dashboard-help .rs-help-new{right:7px;top:9px;padding:7px 4px;font-size:11px;gap:3px}#respondoWorkspace .rs-dashboard-help .rs-help-new svg{width:14px;height:14px}#respondoWorkspace .rs-dashboard-help .rs-help-suggestions button{font-size:12px}}@media(prefers-reduced-motion:reduce){#respondoWorkspace .rs-dashboard-help *{animation:none!important;transition:none!important}}';
    style.textContent += "\n/* This white Messages composer must not inherit the global dark form theme. */\n#app #respondoWorkspace.respondo-workspace[data-demo=\"false\"] #respondoWorkspaceCardBody .rs-dashboard-help .rs-help-form input[type=\"text\"] {\n  background:#fff!important;color:#18181b!important;-webkit-text-fill-color:#18181b!important;\n  caret-color:#18181b!important;color-scheme:light!important;\n  border:0!important;border-radius:0!important;outline:none!important;\n  box-shadow:none!important;text-shadow:none!important;\n  padding:9px 0!important;min-height:0!important;opacity:1!important;\n}\n#app #respondoWorkspace.respondo-workspace[data-demo=\"false\"] #respondoWorkspaceCardBody .rs-dashboard-help .rs-help-form input[type=\"text\"]:focus {border:0!important;outline:none!important;box-shadow:none!important;}\n#app #respondoWorkspace.respondo-workspace[data-demo=\"false\"] #respondoWorkspaceCardBody .rs-dashboard-help .rs-help-form input[type=\"text\"]::placeholder {color:#767680!important;-webkit-text-fill-color:#767680!important;opacity:1!important;}\n#app #respondoWorkspace.respondo-workspace[data-demo=\"false\"] #respondoWorkspaceCardBody .rs-dashboard-help .rs-help-form input[type=\"text\"]::selection {background:#d4e7ff!important;color:#18181b!important;-webkit-text-fill-color:#18181b!important;}\n#app #respondoWorkspace.respondo-workspace[data-demo=\"false\"] #respondoWorkspaceCardBody .rs-dashboard-help .rs-help-form input[type=\"text\"]:-webkit-autofill {box-shadow:0 0 0 1000px #fff inset!important;-webkit-box-shadow:0 0 0 1000px #fff inset!important;-webkit-text-fill-color:#18181b!important;caret-color:#18181b!important;}\n";
    document.head.append(style);
  }
  const shell=make('div','rs-help-shell');
  const top=make('header','rs-help-top'),brand=make('div','rs-help-brand'),brandIcon=make('span','rs-help-brand-icon'),brandText=make('div');
  const renoAvatar=make('img');renoAvatar.src='/respondo-mascot.svg';renoAvatar.alt='Reno';renoAvatar.style.cssText='width:100%;height:100%;object-fit:contain';brandIcon.append(renoAvatar);brandText.append(make('strong','','Reno'),make('small','',t('Dashboard-avustaja','Kontrollpanelens assistent','Workspace assistant')));brand.append(brandIcon,brandText);
  const reset=make('button','rs-help-new');reset.type='button';reset.append(glyph('plus'),make('span','',t('Uusi keskustelu','Ny konversation','New chat')));top.append(brand,reset);
  const main=make('div','rs-help-main'),welcome=make('div','rs-help-welcome');
  const suggestions=make('div','rs-help-suggestions');
  welcome.append(make('div','rs-help-date',t('Uusi keskustelu','Ny konversation','New conversation')),make('div','rs-help-greeting',t('Hei! Miten voin auttaa? Voin näyttää, mistä löydät toimintoja ja miten käytät Respondoa.','Hej! Hur kan jag hjälpa? Jag kan visa var du hittar funktioner och hur du använder Respondo.','Hi! How can I help? I can show you where to find things and how to use Respondo.')),suggestions);
  const chat=make('div','rs-help-chat');chat.setAttribute('role','log');chat.setAttribute('aria-live','polite');chat.hidden=true;
  const composer=make('div','rs-help-composer'),form=make('form','rs-help-form');
  const input=document.createElement('input');input.type='text';input.className='rs-help-input';input.maxLength=500;input.required=true;input.autocomplete='off';input.placeholder=t('Kysy dashboardista…','Fråga om kontrollpanelen…','Ask anything about your workspace…');input.setAttribute('aria-label',input.placeholder);
  for(const [property,value] of Object.entries({'background':'#fff','color':'#18181b','-webkit-text-fill-color':'#18181b','caret-color':'#18181b','color-scheme':'light','border':'0','border-radius':'0','outline':'none','box-shadow':'none','padding':'9px 0'}))input.style.setProperty(property,value,'important');
  const send=make('button');send.type='submit';send.setAttribute('aria-label',t('Lähetä','Skicka','Send'));send.title=t('Lähetä','Skicka','Send');send.append(glyph('send'));send.disabled=true;form.append(input,send);
  const Recognition=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
  if(Recognition){const mic=make('button');mic.type='button';mic.textContent='🎙';mic.setAttribute('aria-label',t('Sanele komento','Diktera kommando','Dictate command'));mic.title=t('Sanelu selaimen puheentunnistuksella','Diktering via webbläsaren','Dictation via browser speech recognition');mic.onclick=()=>{try{const speech=new Recognition();speech.lang=lang==='fi'?'fi-FI':lang==='sv'?'sv-SE':'en-US';speech.onresult=e=>{input.value=String(e.results[0][0].transcript).slice(0,500);syncSend();};speech.start();}catch{}};form.insertBefore(mic,send);}
  const note=make('p','rs-help-note');note.append(glyph('lock'),make('span','',t('Avustaja antaa ohjeita eikä muuta asetuksia. Älä jaa henkilötietoja tai salasanoja.','Assistenten ger råd utan att ändra inställningar. Dela inte personuppgifter eller lösenord.','Guidance only. Never share personal information or passwords.')));
  composer.append(form,note);main.append(welcome,chat,composer);shell.append(top,main);root.append(shell);
  let checkpointTenant=null,transcript=[],restoring=false;let previous='',busy=false,replyLang=lang==='fi'||lang==='sv'?lang:'en';
  function message(text,role='assistant',keys=[],answerLang=replyLang){
    if(!restoring)transcript.push({role,text:String(text).slice(0,2000)});if(transcript.length>40)transcript=transcript.slice(-40);
    const answerIndex=answerLang==='fi'?0:answerLang==='sv'?1:2;
    const bubble=make('div','rs-help-message '+role);
    const body=make('div','rs-help-message-body');
    body.append(make('div','rs-help-message-text',text));bubble.append(body);
    const actions=make('div','rs-help-actions');
    for(const key of keys){
      if(!available().includes(key))continue;
      const topic=topics.find(row=>row[0]===key);if(!topic)continue;
      const button=make('button');button.type='button';button.append(make('span','',['Avaa ','Öppna ','Open '][answerIndex]+topic[1][answerIndex]),glyph('arrow'));
      button.onclick=()=>{if(available().includes(key))navigate(key);};actions.append(button);
    }
    if(actions.children.length)body.append(actions);
    chat.append(bubble);chat.scrollTop=chat.scrollHeight;return bubble;
  }
  const checkpointBar=make('div','rs-help-checkpoint');checkpointBar.style.cssText='display:flex;flex-wrap:wrap;justify-content:center;gap:8px;padding:4px 8px;font-size:11px';const checkpointStatus=make('span','','');checkpointStatus.setAttribute('role','status');
  const checkpointButton=(title,fn)=>{const b=make('button','',title);b.type='button';b.style.cssText='background:transparent!important;color:#0065ce!important;border:0!important;padding:5px!important;font:inherit;cursor:pointer';b.onclick=async()=>{if(busy)return;busy=true;syncSend();try{await fn();}catch{checkpointStatus.textContent=t('Toiminto epäonnistui.','Åtgärden misslyckades.','Could not complete action.');}finally{busy=false;syncSend();}};return b;};
  const getCheckpoint=async()=>{if(!checkpointTenant)throw Error('No workspace');return checkpointApi(checkpointTenant);};
  checkpointBar.append(checkpointButton(t('Tallenna keskustelu','Spara konversation','Save conversation'),async()=>{if(!transcript.length)return;if(!confirm(t('Tallennetaanko viimeiset 40 viestiä yritys- ja käyttäjäkohtaisesti? Älä tallenna arkaluonteisia tietoja.','Spara de senaste 40 meddelandena för ditt företag och konto? Spara inte känsliga uppgifter.','Save the latest 40 messages for this workspace and account? Do not save sensitive information.')))return;await getCheckpoint();await checkpointApi(checkpointTenant,'PUT',transcript);checkpointStatus.textContent=t('Tallennettu','Sparat','Saved');}),checkpointButton(t('Jatka tallennettua','Fortsätt sparad','Resume saved'),async()=>{const d=await getCheckpoint();if(!d.messages.length){checkpointStatus.textContent=t('Ei tallennettua keskustelua','Ingen sparad konversation','No saved conversation');return;}if(transcript.length&&!confirm(t('Korvataanko nykyinen näkymä?','Ersätta aktuell vy?','Replace current view?')))return;chat.replaceChildren();chat.hidden=false;welcome.hidden=true;transcript=d.messages;restoring=true;for(const x of transcript)message(x.text,x.role);restoring=false;previous='';checkpointStatus.textContent=t('Palautettu','Återställt','Restored');}),checkpointButton(t('Poista tallenne','Radera sparad','Delete saved'),async()=>{if(!confirm(t('Poistetaanko tallennettu keskustelu?','Radera sparad konversation?','Delete saved conversation?')))return;await getCheckpoint();await checkpointApi(checkpointTenant,'PUT',[]);checkpointStatus.textContent=t('Poistettu','Raderat','Deleted');}),checkpointStatus);composer.insertBefore(checkpointBar,note);
  const syncSend=()=>{send.disabled=busy||!input.value.trim();reset.disabled=busy;for(const b of checkpointBar.querySelectorAll('button'))b.disabled=busy||!checkpointTenant;};syncSend();checkpointApi(null).then(d=>{checkpointTenant=d.tenantId;syncSend();}).catch(()=>{});
  input.addEventListener('input',syncSend);
  reset.addEventListener('click',()=>{if(busy)return;previous='';transcript=[];replyLang=lang==='fi'||lang==='sv'?lang:'en';chat.replaceChildren();chat.hidden=true;welcome.hidden=false;input.value='';syncSend();input.focus({preventScroll:true});});
  async function ask(raw){
    const question=raw.trim();if(!question||busy)return;
    busy=true;welcome.hidden=true;chat.hidden=false;input.value='';syncSend();message(question,'user');
    const pending=make('div','rs-help-pending');pending.setAttribute('role','status');pending.setAttribute('aria-label',t('Etsitään oikeaa toimintoa…','Hittar rätt funktion…','Finding the right feature…'));for(let i=0;i<3;i++){const dot=make('i');dot.setAttribute('aria-hidden','true');pending.append(dot);}chat.append(pending);chat.scrollTop=chat.scrollHeight;
    replyLang=dashboardReplyLanguage(question,replyLang);
    const answerIndex=replyLang==='fi'?0:replyLang==='sv'?1:2;
    const social=dashboardSocialReply(question,replyLang);
    if(social){pending.remove();message(social);busy=false;syncSend();if(root.isConnected)input.focus({preventScroll:true});return;}
    const command=commandRoute(question,available());
    if(command){pending.remove();previous=command;message(['Avataan näkymä.','Öppnar vyn.','Opening the view.'][answerIndex],'assistant',[command]);navigate(command);busy=false;syncSend();return;}
    const ranked=rankDashboardTopics(question,available(),previous);
    if(!ranked.length){
      pending.remove();
      message(['Voitko tarkentaa, mitä haluaisit tehdä dashboardissa?','Kan du förtydliga vad du vill göra i kontrollpanelen?','Could you clarify what you’d like to do in your dashboard?'][answerIndex]);
    }else{
      let row=ranked[0].row;
      // Only fixed route IDs and allowlisted vocabulary leave the browser. The original question stays here.
      // An online local model may resolve an ambiguous intent; offline guidance remains functional.
      if(ranked.length>1&&ranked[1].score>=ranked[0].score*0.65){
        const candidates=ranked.slice(0,4).map(x=>x.row[0]);
        try{
          const r=await fetch('/api/app/dashboard-assistant/route',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({candidates,hints:dashboardAssistantHints(question)})});
          if(r.ok){const data=await r.json();if(candidates.includes(data.route))row=topics.find(x=>x[0]===data.route)||row;}
        }catch{}
      }
      pending.remove();
      previous=row[0];
      message(row[3][answerIndex],'assistant',[row[0]]);
    }
    busy=false;syncSend();if(root.isConnected)input.focus({preventScroll:true});
  }
  const prompts=[
    ['install',['Asenna botti','Installera botten','Install your bot'],['Lisää verkkosivustolle','Lägg till på webbplatsen','Add it to your website'],['Miten asennan botin?','Hur installerar jag botten?','How do I install the bot?']],
    ['leads',['Löydä liidit','Hitta leads','Find your leads'],['Asiakkaiden yhteydenotot','Kundernas kontaktuppgifter','Customer contact requests'],['Mistä löydän liidit?','Var hittar jag leads?','Where are my leads?']],
    ['book',['Muokkaa vastauksia','Ändra svar','Edit bot answers'],['Hallitse tietopohjaa','Hantera kunskapsbasen','Manage the knowledge base'],['Miten muokkaan botin vastauksia?','Hur ändrar jag botens svar?','How do I edit bot answers?']],
    ['chart',['Katso tilastot','Visa statistik','View statistics'],['Seuraa botin käyttöä','Följ botens användning','Track bot performance'],['Mistä näen tilastot?','Var hittar jag statistik?','Where are my statistics?']]
  ];
  for(const [icon,title,description,prompt] of prompts){
    const button=make('button');button.type='button';button.append(make('span','',prompt[idx]),glyph('arrow'));button.onclick=()=>void ask(prompt[idx]);suggestions.append(button);
  }
  form.addEventListener('submit',e=>{e.preventDefault();void ask(input.value);});
  return root;
}
