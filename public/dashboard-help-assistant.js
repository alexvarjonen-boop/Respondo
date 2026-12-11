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
    style.textContent=[
      '#respondoWorkspace .rs-dashboard-help{--help-ink:#f4f4f5;--help-muted:#a1a1aa;--help-border:#303038;--help-accent:#b9a9fc;box-sizing:border-box;width:100%;max-width:980px;margin:0 auto;min-width:0;color:var(--help-ink);font-family:inherit}',
      '#respondoWorkspace .rs-dashboard-help *{box-sizing:border-box}#respondoWorkspace .rs-dashboard-help [hidden]{display:none!important}',
      '#respondoWorkspace .rs-help-shell{position:relative;display:flex;flex-direction:column;min-height:510px;background:#141417;border:1px solid var(--help-border);border-radius:20px;overflow:hidden;isolation:isolate}',
      '#respondoWorkspace .rs-help-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:15px 20px;border-bottom:1px solid #29292f;background:#18181c}',
      '#respondoWorkspace .rs-help-brand{display:flex;align-items:center;gap:10px;min-width:0}#respondoWorkspace .rs-help-brand-icon{width:32px;height:32px;border:1px solid #484257;background:#24212e;color:#cbbaff;border-radius:10px;display:grid;place-items:center;flex:none}',
      '#respondoWorkspace .rs-dashboard-help svg{width:19px;height:19px;flex:none}#respondoWorkspace .rs-help-brand strong{display:block;color:#f5f5f6!important;font-size:13px;font-weight:650;line-height:1.3}#respondoWorkspace .rs-help-brand small{display:block;color:#a1a1aa!important;font-size:11px;line-height:1.4;margin-top:3px}',
      '#respondoWorkspace .rs-help-new{display:flex;align-items:center;gap:7px;white-space:nowrap;border:1px solid #3b3b44!important;background:#222227!important;color:#e5e5e8!important;border-radius:8px;padding:8px 11px;font:inherit;font-size:12px;font-weight:550;cursor:pointer}#respondoWorkspace .rs-help-new svg{width:15px;height:15px}',
      '#respondoWorkspace .rs-help-main{display:flex;flex:1;flex-direction:column;min-height:0}#respondoWorkspace .rs-help-welcome{position:relative;max-width:680px;width:100%;margin:auto;padding:40px 24px 24px;text-align:center}',
      '#respondoWorkspace .rs-help-emblem{display:grid;place-items:center;width:58px;height:58px;margin:0 auto 20px;border-radius:18px;border:1px solid #564d70;background:radial-gradient(circle at 30% 15%,#403653,#24202e 75%);box-shadow:0 12px 42px #0005,0 0 35px #9879ff16;color:#d4c7ff}#respondoWorkspace .rs-help-emblem svg{width:29px;height:29px}',
      '#respondoWorkspace .rs-help-eyebrow{display:block;color:#b5a6ed!important;letter-spacing:.14em;text-transform:uppercase;font-size:10px;font-weight:650;margin-bottom:10px}',
      '#respondoWorkspace .rs-help-welcome h2{color:#f5f5f7!important;font-size:clamp(25px,3vw,34px)!important;font-weight:570!important;letter-spacing:-.045em!important;line-height:1.16!important;margin:0 0 10px!important}',
      '#respondoWorkspace .rs-help-intro{max-width:480px;margin:0 auto 27px!important;color:#a9a9b3!important;font-size:14px!important;line-height:1.6!important}',
      '#respondoWorkspace .rs-help-suggestions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;text-align:left}',
      '#respondoWorkspace .rs-help-suggestions button{display:flex;align-items:center;gap:12px;text-align:left;min-width:0;padding:13px!important;border:1px solid #34343c!important;background:#1c1c21!important;color:#ededf0!important;border-radius:12px;font:inherit;cursor:pointer;transition:background .16s,border-color .16s,transform .16s}',
      '#respondoWorkspace .rs-help-suggestions button:hover{background:#24232b!important;border-color:#62577e!important;transform:translateY(-1px)}#respondoWorkspace .rs-help-suggestion-icon{display:grid;place-items:center;width:34px;height:34px;flex:none;background:#2c2936;border:1px solid #433c52;border-radius:9px;color:#c4b5fd}#respondoWorkspace .rs-help-suggestion-copy{display:grid;gap:4px;flex:1;min-width:0}#respondoWorkspace .rs-help-suggestion-copy strong{color:#f1f1f3!important;font-size:13px;font-weight:600;line-height:1.35}#respondoWorkspace .rs-help-suggestion-copy small{color:#a1a1aa!important;font-size:11px;line-height:1.4}#respondoWorkspace .rs-help-suggestions button>svg{width:15px;height:15px;color:#8e8e9b}',
      '#respondoWorkspace .rs-help-chat{display:flex;flex-direction:column;gap:23px;min-height:300px;max-height:54vh;overflow-y:auto;overscroll-behavior:contain;padding:28px clamp(16px,5vw,56px);scrollbar-width:thin;scrollbar-color:#41414b transparent}',
      '#respondoWorkspace .rs-help-message{display:flex;gap:11px;align-items:flex-start;max-width:100%;color:#e9e9ee!important;line-height:1.65;font-size:14px;overflow-wrap:anywhere;align-self:stretch}',
      '#respondoWorkspace .rs-help-message.user{align-self:flex-end;max-width:86%;background:#27272f!important;border:1px solid #3a3a44;border-radius:15px 15px 5px 15px;padding:11px 15px;color:#fff!important}',
      '#respondoWorkspace .rs-help-message-icon{width:31px;height:31px;border:1px solid #49425b;background:#282431;border-radius:10px;color:#c6b6ff;display:grid;place-items:center;flex:none}#respondoWorkspace .rs-help-message-icon svg{width:17px;height:17px}#respondoWorkspace .rs-help-message-body{flex:1;min-width:0;padding-top:1px}#respondoWorkspace .rs-help-message-name{display:block;color:#d5c9fb!important;font-weight:600;font-size:11px;margin:0 0 5px}#respondoWorkspace .rs-help-message-text{white-space:pre-wrap;color:inherit!important}',
      '#respondoWorkspace .rs-help-actions{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}#respondoWorkspace .rs-help-actions button{display:flex;align-items:center;gap:8px;font:inherit;font-size:12px;font-weight:550;border:1px solid #49425d!important;background:#252130!important;color:#d9ceff!important;padding:8px 11px;border-radius:9px;cursor:pointer;white-space:normal;text-align:left}#respondoWorkspace .rs-help-actions button:hover{border-color:#a48cfa!important;background:#332b44!important}#respondoWorkspace .rs-help-actions button svg{width:14px;height:14px}',
      '#respondoWorkspace .rs-help-composer{width:100%;max-width:730px;padding:8px 24px 16px;margin:auto auto 0}#respondoWorkspace .rs-help-form{display:flex;align-items:center;gap:10px;padding:7px 8px 7px 14px;border:1px solid #44444f;border-radius:14px;background:#202025;box-shadow:0 8px 24px #0002;transition:border-color .15s,box-shadow .15s}#respondoWorkspace .rs-help-form:focus-within{border-color:#9b83e5;box-shadow:0 0 0 3px #a78bfa14}',
      '#respondoWorkspace .rs-help-form input{flex:1;width:0;min-width:0;padding:10px 0!important;margin:0!important;border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;color:#f5f5f7!important;font:inherit;font-size:16px!important;-webkit-text-fill-color:#f5f5f7!important}#respondoWorkspace .rs-help-form input::placeholder{color:#9999a4!important;-webkit-text-fill-color:#9999a4!important}',
      '#respondoWorkspace .rs-help-form button{display:grid;place-items:center;width:38px;height:38px;flex:none;background:#e8e2fa!important;color:#242031!important;border:0!important;border-radius:10px;padding:0!important;cursor:pointer;transition:background .15s}#respondoWorkspace .rs-help-form button:hover{background:#fff!important}#respondoWorkspace .rs-help-form button:disabled{opacity:.42;cursor:default}',
      '#respondoWorkspace .rs-help-note{display:flex;justify-content:center;align-items:flex-start;gap:6px;color:#9b9ba6!important;font-size:11px!important;text-align:center;margin:10px 0 0!important;line-height:1.45!important}#respondoWorkspace .rs-help-note svg{width:13px;height:13px;margin-top:1px}#respondoWorkspace .rs-help-pending{color:#a1a1aa;font-size:12px;display:flex;align-items:center;gap:8px}#respondoWorkspace .rs-help-pending:before{content:"";width:7px;height:7px;border-radius:50%;background:#bca9fa;animation:rs-help-pulse 1.1s ease-in-out infinite alternate}@keyframes rs-help-pulse{to{opacity:.3}}',
      '#respondoWorkspace .rs-dashboard-help button:focus-visible{outline:2px solid #bca9fa!important;outline-offset:3px}#respondoWorkspace .rs-dashboard-help button:disabled{cursor:default}',
      '@media(max-width:600px){#respondoWorkspace .rs-help-shell{min-height:460px;border-radius:15px}#respondoWorkspace .rs-help-top{padding:12px}#respondoWorkspace .rs-help-welcome{padding:27px 12px 16px}#respondoWorkspace .rs-help-emblem{width:48px;height:48px;margin-bottom:15px}#respondoWorkspace .rs-help-emblem svg{width:24px;height:24px}#respondoWorkspace .rs-help-suggestions{grid-template-columns:1fr;gap:7px}#respondoWorkspace .rs-help-suggestions button{padding:10px!important}#respondoWorkspace .rs-help-intro{margin-bottom:20px!important}#respondoWorkspace .rs-help-chat{min-height:240px;padding:19px 13px}#respondoWorkspace .rs-help-composer{padding:8px 12px 13px}#respondoWorkspace .rs-help-message.user{max-width:94%}#respondoWorkspace .rs-help-new{padding:7px 9px}}@media(prefers-reduced-motion:reduce){#respondoWorkspace .rs-dashboard-help *{animation:none!important;transition:none!important}}'
    ].join('\n');
    document.head.append(style);
  }
  const shell=make('div','rs-help-shell');
  const top=make('header','rs-help-top'),brand=make('div','rs-help-brand'),brandIcon=make('span','rs-help-brand-icon'),brandText=make('div');
  brandIcon.append(glyph('spark'));brandText.append(make('strong','','Respondo Assistant'),make('small','',t('Dashboard-avustaja','Kontrollpanelens assistent','Workspace assistant')));brand.append(brandIcon,brandText);
  const reset=make('button','rs-help-new');reset.type='button';reset.append(glyph('plus'),make('span','',t('Uusi keskustelu','Ny konversation','New chat')));top.append(brand,reset);
  const main=make('div','rs-help-main'),welcome=make('div','rs-help-welcome'),emblem=make('div','rs-help-emblem');emblem.append(glyph('spark'));
  const intro=make('p','rs-help-intro',t('Löydä oikea toiminto, opi käyttämään bottia ja saat vastauksia dashboardin käyttöön.','Hitta rätt funktion, lär dig använda botten och få hjälp med kontrollpanelen.','Find the right feature, learn how your bot works and get help with your workspace.'));
  const suggestions=make('div','rs-help-suggestions');
  welcome.append(emblem,make('span','rs-help-eyebrow','RESPONDO AI'),make('h2','',t('Miten voin auttaa?','Hur kan jag hjälpa?','How can I help?')),intro,suggestions);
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
    if(role!=='user'){const mark=make('span','rs-help-message-icon');mark.append(glyph('spark'));bubble.append(mark);body.append(make('span','rs-help-message-name','Respondo Assistant'));}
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
    const pending=make('div','rs-help-pending',t('Etsitään oikeaa toimintoa…','Hittar rätt funktion…','Finding the right feature…'));chat.append(pending);chat.scrollTop=chat.scrollHeight;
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
    const button=make('button');button.type='button';const mark=make('span','rs-help-suggestion-icon');mark.append(glyph(icon));const copy=make('span','rs-help-suggestion-copy');copy.append(make('strong','',title[idx]),make('small','',description[idx]));button.append(mark,copy,glyph('arrow'));button.onclick=()=>void ask(prompt[idx]);suggestions.append(button);
  }
  form.addEventListener('submit',e=>{e.preventDefault();void ask(input.value);});
  return root;
}
