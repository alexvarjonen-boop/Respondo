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
  if(!document.getElementById('rs-dashboard-help-css')){
    const style=document.createElement('style');style.id='rs-dashboard-help-css';
    style.textContent='.rs-dashboard-help{max-width:880px;margin:0 auto;width:100%;min-width:0;color:#f5f6f8}.rs-help-intro{color:#b9c0cc!important;line-height:1.55!important;margin:0 0 18px!important}.rs-help-chat{background:#191d24!important;border:1px solid #383e48;border-radius:16px;padding:20px;min-height:320px;max-height:58vh;overflow:auto;display:flex;flex-direction:column;gap:14px}.rs-help-message{max-width:88%;padding:12px 15px;border-radius:15px;background:#282e38!important;color:#f5f6f8!important;line-height:1.55;font-size:14px;white-space:pre-wrap;overflow-wrap:anywhere;align-self:flex-start}.rs-help-message.user{background:#185dc0!important;color:#fff!important;align-self:flex-end}.rs-help-actions,.rs-help-suggestions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.rs-help-actions button,.rs-help-suggestions button{font:inherit;font-size:13px;border:1px solid #526178!important;background:#222b39!important;color:#c5dfff!important;padding:8px 11px;border-radius:9px;cursor:pointer;white-space:normal;text-align:left}.rs-help-form{display:flex;gap:10px;margin-top:14px;align-items:stretch}.rs-help-form input{flex:1;min-width:0;padding:13px 15px!important;border-radius:11px!important;border:1px solid #48505c!important;background:#181b22!important;color:#fff!important;font-size:16px!important;-webkit-text-fill-color:#fff!important}.rs-help-form input::placeholder{color:#a8afbb!important;-webkit-text-fill-color:#a8afbb!important}.rs-help-form button{background:#e8edf5!important;color:#161b22!important;border:0;border-radius:11px;padding:0 18px;font:inherit;font-weight:650;cursor:pointer}.rs-help-form button:disabled{opacity:.55;cursor:default}.rs-help-note{color:#a8afbb!important;font-size:12px!important;margin:12px 0!important;line-height:1.5}.rs-dashboard-help button:focus-visible,.rs-dashboard-help input:focus-visible{outline:2px solid #a8d1ff!important;outline-offset:3px}@media(max-width:600px){.rs-help-chat{padding:12px;min-height:280px}.rs-help-message{max-width:96%}.rs-help-form button{padding:0 12px}}';
    document.head.append(style);
  }
  const intro=document.createElement('p');intro.className='rs-help-intro';intro.textContent=t('Kysy Respondon hallintapaneelista, botin asetuksista tai siitä, mistä löydät jonkin toiminnon.','Fråga om kontrollpanelen, botens inställningar eller var du hittar en funktion.','Ask about the dashboard, bot settings or where to find a feature.');
  const chat=document.createElement('div');chat.className='rs-help-chat';chat.setAttribute('role','log');chat.setAttribute('aria-live','polite');
  const suggestions=document.createElement('div');suggestions.className='rs-help-suggestions';
  const form=document.createElement('form');form.className='rs-help-form';
  const input=document.createElement('input');input.type='text';input.maxLength=500;input.required=true;input.autocomplete='off';input.placeholder=t('Kysy mitä tahansa dashboardista…','Fråga om kontrollpanelen…','Ask about your dashboard…');input.setAttribute('aria-label',input.placeholder);
  const send=document.createElement('button');send.type='submit';send.textContent=t('Lähetä','Skicka','Send');form.append(input,send);
  const note=document.createElement('p');note.className='rs-help-note';note.textContent=t('Avustaja neuvoo ja tarjoaa linkkejä. Se ei muuta asetuksia, lähetä viestejä tai poista tietoja. Älä kirjoita henkilötietoja tai salasanoja.','Assistenten ger råd och länkar. Den ändrar inga inställningar, skickar inga meddelanden eller raderar uppgifter. Skriv inte personuppgifter eller lösenord.','The assistant provides guidance and links. It does not change settings, send messages or delete data. Do not enter personal information or passwords.');
  root.append(intro,chat,suggestions,form,note);
  let previous='',busy=false;
  function message(text,role='assistant',keys=[]){
    const bubble=document.createElement('div');bubble.className='rs-help-message '+role;bubble.textContent=text;
    const actions=document.createElement('div');actions.className='rs-help-actions';
    for(const key of keys){
      if(!available().includes(key))continue;
      const topic=topics.find(row=>row[0]===key);if(!topic)continue;
      const b=document.createElement('button');b.type='button';b.textContent=t('Avaa ','Öppna ','Open ')+topic[1][idx]+' →';
      b.onclick=()=>{if(available().includes(key))navigate(key);};actions.append(b);
    }
    if(actions.children.length)bubble.append(actions);chat.append(bubble);chat.scrollTop=chat.scrollHeight;return bubble;
  }
  message(t('Hei! Miten voin auttaa? Voin esimerkiksi kertoa, miten botti asennetaan, mistä liidit löytyvät tai miten yrityksen tietoja muokataan.','Hej! Hur kan jag hjälpa? Jag kan visa hur botten installeras, var du hittar leads eller hur du ändrar företagsuppgifter.','Hi! How can I help? I can show you how to install the bot, find your leads or edit company settings.'));
  async function ask(raw){
    const question=raw.trim();if(!question||busy)return;
    busy=true;send.disabled=true;input.value='';message(question,'user');
    const ranked=rankDashboardTopics(question,available(),previous);
    if(!ranked.length){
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
      previous=row[0];
      const related=ranked.filter(x=>x.row[0]!==row[0]).slice(0,2).map(x=>x.row[0]);
      message(row[3][idx],'assistant',[row[0],...related]);
    }
    busy=false;send.disabled=false;input.focus({preventScroll:true});
  }
  const prompts=[['Miten asennan botin?','Hur installerar jag botten?','How do I install the bot?'],['Mistä löydän liidit?','Var hittar jag leads?','Where are my leads?'],['Miten muokkaan botin vastauksia?','Hur ändrar jag botens svar?','How do I edit bot answers?'],['Mistä näen tilastot?','Var hittar jag statistik?','Where are my statistics?']];
  for(const prompt of prompts){const b=document.createElement('button');b.type='button';b.textContent=prompt[idx];b.onclick=()=>void ask(prompt[idx]);suggestions.append(b);}
  form.addEventListener('submit',e=>{e.preventDefault();void ask(input.value);});
  return root;
}
