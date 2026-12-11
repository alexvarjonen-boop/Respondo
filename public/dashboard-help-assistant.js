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
 ['commerce-integration',['Verkkokauppayhteydet','Webbutiksanslutningar','Online store connections'],'verkkokaup ecommerce shopify woocommerce store webshop webbutik tuotte product',['Avaa Asetukset → Verkkokauppayhteydet. Tarkista tarjolla olevat integraatiot ja yhdistä tuettu verkkokauppasi.','Öppna Inställningar → Webbutiksanslutningar och välj en tillgänglig integration.','Open Settings → Online store connections and select an available integration for your store.']]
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
    spark:'M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8z',
    arrow:'M7 17L17 7M7 7h10v10',
    send:'M12 19V5m-6 6 6-6 6 6',
    plus:'M12 5v14M5 12h14',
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
      '#respondoWorkspace .rs-dashboard-help{width:100%;max-width:900px;margin:0 auto;min-width:0;color:#f5f5f7;font-family:inherit;--im-bg:#101012;--im-blue:#087cf5;--im-gray:#29292e;--im-muted:#a1a1aa}'+
      '#respondoWorkspace .rs-dashboard-help *{box-sizing:border-box}#respondoWorkspace .rs-dashboard-help [hidden]{display:none!important}'+
      '#respondoWorkspace .rs-help-shell{position:relative;display:flex;flex-direction:column;height:clamp(470px,74dvh,780px);max-height:900px;min-width:0;background:var(--im-bg);border:1px solid #303036;border-radius:22px;overflow:hidden;isolation:isolate}'+
      '#respondoWorkspace .rs-help-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 20px;border-bottom:1px solid #28282d;background:#18181b;flex:none}'+
      '#respondoWorkspace .rs-help-brand{display:flex;align-items:center;gap:10px;min-width:0}#respondoWorkspace .rs-help-brand-icon{width:38px;height:38px;border:1px solid #494950;background:linear-gradient(145deg,#39393e,#222227);color:#fff;border-radius:50%;display:grid;place-items:center;flex:none}'+
      '#respondoWorkspace .rs-dashboard-help svg{width:19px;height:19px;flex:none}#respondoWorkspace .rs-help-brand strong{display:block;color:#f5f5f7!important;font-size:14px;font-weight:650;line-height:1.35}#respondoWorkspace .rs-help-brand small{display:block;color:#a1a1aa!important;font-size:11px;line-height:1.4;margin-top:2px}'+
      '#respondoWorkspace .rs-help-new{display:flex;align-items:center;gap:6px;white-space:nowrap;border:0!important;background:transparent!important;color:#79b9ff!important;border-radius:9px;padding:9px 10px;font:inherit;font-size:13px;font-weight:550;cursor:pointer}#respondoWorkspace .rs-help-new:hover{background:#242a33!important}#respondoWorkspace .rs-help-new svg{width:16px;height:16px}'+
      '#respondoWorkspace .rs-help-main{display:flex;flex:1;flex-direction:column;min-height:0;min-width:0}#respondoWorkspace .rs-help-welcome{width:100%;display:flex;flex:1;min-height:0;flex-direction:column;overflow:auto;padding:28px clamp(15px,4vw,36px) 18px;gap:10px}'+
      '#respondoWorkspace .rs-help-date{color:#92929c!important;font-size:11px;font-weight:550;text-align:center;margin:0 0 12px}#respondoWorkspace .rs-help-welcome .rs-help-greeting{align-self:flex-start;background:#29292e!important;color:#f5f5f7!important;border-radius:20px 20px 20px 5px;padding:12px 16px;max-width:min(86%,540px);font-size:15px;line-height:1.5;overflow-wrap:anywhere}'+
      '#respondoWorkspace .rs-help-suggestions{display:flex;flex-direction:column;align-items:flex-end;gap:7px;margin:10px 0 0}#respondoWorkspace .rs-help-suggestions button{display:inline-flex;align-items:center;gap:10px;text-align:left;max-width:100%;padding:10px 15px!important;border:1px solid #2e5e91!important;background:#142b45!important;color:#b9daff!important;border-radius:19px 19px 5px 19px;font:inherit;font-size:13px;font-weight:500;line-height:1.4;cursor:pointer;white-space:normal;overflow-wrap:anywhere;transition:background .16s,border-color .16s}#respondoWorkspace .rs-help-suggestions button:hover{background:#1b3c60!important;border-color:#76b9ff!important}#respondoWorkspace .rs-help-suggestions button>svg{width:14px;height:14px;color:#8dc5ff}'+
      '#respondoWorkspace .rs-help-chat{display:flex;flex:1;flex-direction:column;gap:12px;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:22px clamp(15px,4vw,36px);scrollbar-width:thin;scrollbar-color:#41414b transparent}'+
      '#respondoWorkspace .rs-help-message{display:flex;align-items:flex-start;max-width:min(84%,580px);width:fit-content;flex:none;color:#f5f5f7!important;line-height:1.5;font-size:15px;overflow-wrap:anywhere;align-self:flex-start;background:#29292e!important;border:0!important;border-radius:20px 20px 20px 5px;padding:11px 15px;box-shadow:none!important}'+
      '#respondoWorkspace .rs-help-message.user{align-self:flex-end;background:#087cf5!important;color:#fff!important;border-radius:20px 20px 5px 20px}#respondoWorkspace .rs-help-message-body{flex:1;min-width:0}#respondoWorkspace .rs-help-message-text{white-space:pre-wrap;color:inherit!important}'+
      '#respondoWorkspace .rs-help-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}#respondoWorkspace .rs-help-actions button{display:flex;align-items:center;gap:6px;font:inherit;font-size:12px;font-weight:600;border:1px solid #52525d!important;background:#38383f!important;color:#a8d2ff!important;padding:7px 10px;border-radius:12px;cursor:pointer;white-space:normal;text-align:left;max-width:100%}#respondoWorkspace .rs-help-actions button:hover{border-color:#80bdff!important;background:#3c4653!important}#respondoWorkspace .rs-help-actions button svg{width:13px;height:13px}'+
      '#respondoWorkspace .rs-help-composer{width:100%;flex:none;padding:11px clamp(12px,3vw,24px) 13px;background:#141417;border-top:1px solid #25252a;margin-top:auto}#respondoWorkspace .rs-help-form{display:flex;align-items:center;gap:8px;padding:4px 5px 4px 15px;border:1px solid #494950;border-radius:999px;background:#19191d;transition:border-color .15s}#respondoWorkspace .rs-help-form:focus-within{border-color:#83baff}'+
      '#respondoWorkspace .rs-help-form input{flex:1;width:0;min-width:0;padding:9px 0!important;margin:0!important;border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;color:#f5f5f7!important;font:inherit;font-size:16px!important;-webkit-text-fill-color:#f5f5f7!important}#respondoWorkspace .rs-help-form input::placeholder{color:#91919b!important;-webkit-text-fill-color:#91919b!important}'+
      '#respondoWorkspace .rs-help-form button{display:grid;place-items:center;width:34px;height:34px;flex:none;background:#087cf5!important;color:#fff!important;border:0!important;border-radius:50%;padding:0!important;cursor:pointer;transition:background .15s}#respondoWorkspace .rs-help-form button:hover{background:#3293ff!important}#respondoWorkspace .rs-help-form button:disabled{background:#3a3a43!important;color:#adadb7!important;cursor:default}#respondoWorkspace .rs-help-form button svg{width:20px;height:20px;stroke-width:2.4}'+
      '#respondoWorkspace .rs-help-note{display:flex;justify-content:center;align-items:flex-start;gap:6px;color:#9898a3!important;font-size:10px!important;text-align:center;margin:8px 0 0!important;line-height:1.4!important}#respondoWorkspace .rs-help-note svg{width:12px;height:12px;flex:none}'+
      '#respondoWorkspace .rs-help-pending{align-self:flex-start;display:flex;align-items:center;gap:4px;border-radius:19px 19px 19px 5px;background:#29292e;padding:13px 15px;min-height:38px}#respondoWorkspace .rs-help-pending i{display:block;width:7px;height:7px;background:#aaaab4;border-radius:50%;animation:rs-im-typing 1s ease-in-out infinite alternate}#respondoWorkspace .rs-help-pending i:nth-child(2){animation-delay:.15s}#respondoWorkspace .rs-help-pending i:nth-child(3){animation-delay:.3s}@keyframes rs-im-typing{to{opacity:.35;transform:translateY(-2px)}}'+
      '#respondoWorkspace .rs-dashboard-help button:focus-visible{outline:2px solid #8cc6ff!important;outline-offset:3px}#respondoWorkspace .rs-dashboard-help button:disabled{cursor:default}'+
      '@media(max-width:600px){#respondoWorkspace .rs-help-shell{height:clamp(430px,72dvh,720px);border-radius:16px}#respondoWorkspace .rs-help-top{padding:10px 12px}#respondoWorkspace .rs-help-welcome{padding:18px 12px 12px}#respondoWorkspace .rs-help-chat{padding:17px 12px}#respondoWorkspace .rs-help-message{max-width:90%;font-size:14px}#respondoWorkspace .rs-help-composer{padding:8px 10px 10px}#respondoWorkspace .rs-help-new{padding:7px 5px}#respondoWorkspace .rs-help-suggestions button{font-size:12px}}@media(prefers-reduced-motion:reduce){#respondoWorkspace .rs-dashboard-help *{animation:none!important;transition:none!important}}';
    document.head.append(style);
  }
  const shell=make('div','rs-help-shell');
  const top=make('header','rs-help-top'),brand=make('div','rs-help-brand'),brandIcon=make('span','rs-help-brand-icon'),brandText=make('div');
  brandIcon.append(glyph('spark'));brandText.append(make('strong','',t('Tekoälyavustaja','AI-assistent','AI Assistant')),make('small','',t('Dashboard-avustaja','Kontrollpanelens assistent','Workspace assistant')));brand.append(brandIcon,brandText);
  const reset=make('button','rs-help-new');reset.type='button';reset.append(glyph('plus'),make('span','',t('Uusi keskustelu','Ny konversation','New chat')));top.append(brand,reset);
  const main=make('div','rs-help-main'),welcome=make('div','rs-help-welcome');
  const suggestions=make('div','rs-help-suggestions');
  welcome.append(make('div','rs-help-date',t('Uusi keskustelu','Ny konversation','New conversation')),make('div','rs-help-greeting',t('Hei! Miten voin auttaa? Voin näyttää, mistä löydät toimintoja ja miten käytät Respondoa.','Hej! Hur kan jag hjälpa? Jag kan visa var du hittar funktioner och hur du använder Respondo.','Hi! How can I help? I can show you where to find things and how to use Respondo.')),suggestions);
  const chat=make('div','rs-help-chat');chat.setAttribute('role','log');chat.setAttribute('aria-live','polite');chat.hidden=true;
  const composer=make('div','rs-help-composer'),form=make('form','rs-help-form');
  const input=document.createElement('input');input.type='text';input.maxLength=500;input.required=true;input.autocomplete='off';input.placeholder=t('Kysy dashboardista…','Fråga om kontrollpanelen…','Ask anything about your workspace…');input.setAttribute('aria-label',input.placeholder);
  const send=make('button');send.type='submit';send.setAttribute('aria-label',t('Lähetä','Skicka','Send'));send.title=t('Lähetä','Skicka','Send');send.append(glyph('send'));send.disabled=true;form.append(input,send);
  const note=make('p','rs-help-note');note.append(glyph('lock'),make('span','',t('Avustaja antaa ohjeita eikä muuta asetuksia. Älä jaa henkilötietoja tai salasanoja.','Assistenten ger råd utan att ändra inställningar. Dela inte personuppgifter eller lösenord.','Guidance only. Never share personal information or passwords.')));
  composer.append(form,note);main.append(welcome,chat,composer);shell.append(top,main);root.append(shell);
  let previous='',busy=false;
  function message(text,role='assistant',keys=[]){
    const bubble=make('div','rs-help-message '+role);
    const body=make('div','rs-help-message-body');
    body.append(make('div','rs-help-message-text',text));bubble.append(body);
    const actions=make('div','rs-help-actions');
    for(const key of keys){
      if(!available().includes(key))continue;
      const topic=topics.find(row=>row[0]===key);if(!topic)continue;
      const button=make('button');button.type='button';button.append(make('span','',t('Avaa ','Öppna ','Open ')+topic[1][idx]),glyph('arrow'));
      button.onclick=()=>{if(available().includes(key))navigate(key);};actions.append(button);
    }
    if(actions.children.length)body.append(actions);
    chat.append(bubble);chat.scrollTop=chat.scrollHeight;return bubble;
  }
  const syncSend=()=>{send.disabled=busy||!input.value.trim();reset.disabled=busy;};
  input.addEventListener('input',syncSend);
  reset.addEventListener('click',()=>{if(busy)return;previous='';chat.replaceChildren();chat.hidden=true;welcome.hidden=false;input.value='';syncSend();input.focus({preventScroll:true});});
  async function ask(raw){
    const question=raw.trim();if(!question||busy)return;
    busy=true;welcome.hidden=true;chat.hidden=false;input.value='';syncSend();message(question,'user');
    const pending=make('div','rs-help-pending');pending.setAttribute('role','status');pending.setAttribute('aria-label',t('Etsitään oikeaa toimintoa…','Hittar rätt funktion…','Finding the right feature…'));for(let i=0;i<3;i++){const dot=make('i');dot.setAttribute('aria-hidden','true');pending.append(dot);}chat.append(pending);chat.scrollTop=chat.scrollHeight;
    const ranked=rankDashboardTopics(question,available(),previous);
    if(!ranked.length){
      pending.remove();
      message(t('En tunnistanut vielä toimintoa. Kerro mitä haluat tehdä, esimerkiksi muokata bottia, löytää liidit tai tarkistaa tilauksen.','Jag hittade ingen säker matchning. Berätta vad du vill göra, till exempel redigera botten, hitta leads eller kontrollera abonnemanget.','I could not identify the feature yet. Tell me what you want to do, such as edit the bot, find leads or check your subscription.'),'assistant',['overview','bot','knowledge','leads','billing']);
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
      const related=ranked.filter(x=>x.row[0]!==row[0]).slice(0,2).map(x=>x.row[0]);
      message(row[3][idx],'assistant',[row[0],...related]);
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
