(() => {
  const script = document.currentScript;
  const company = script?.dataset?.company;
  if (!company) return;
  // Google Sites embeds receive an installation identifier owned by this
  // specific Respondo tenant. The iframe's random Google hostname is not
  // treated as a stable license identity.
  const googleSitesKey = String(script?.dataset?.sitesKey || '').trim();

  const serviceOrigin = new URL(script.src).origin;
  // Only the authenticated first-party dashboard may mount a preview.
  const previewHost=serviceOrigin===location.origin && location.pathname.replace(/\/+$/,'')==='/app' && script.dataset.previewTarget
    ? document.getElementById(script.dataset.previewTarget) : null;
  const isPreview=Boolean(previewHost && typeof previewHost.respondoPreviewChat==='function');
  const nativeFetch=window.fetch.bind(window);
  const testResult=()=>widgetLang==='sv'?'Test klart – ingenting skickades.':widgetLang==='en'?'Test complete – nothing was sent.':'Testi valmis – mitään ei lähetetty.';
  let previewPhotoCount=0;
  // Intercept all visitor writes in preview. No production widget token.
  const fetch=async (url,options={})=>{
    if(!isPreview)return nativeFetch(url,options);
    const target=new URL(url,serviceOrigin);
    const prefix='/api/public/'+encodeURIComponent(company);
    if(target.origin!==serviceOrigin || !target.pathname.startsWith(prefix+'/'))throw Error('Invalid preview endpoint');
    const endpoint=target.pathname.slice(prefix.length);
    const reply=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json'}});
    if(endpoint==='/widget-token')return nativeFetch(serviceOrigin+'/api/app/widget-preview/'+encodeURIComponent(company)+'/widget-token?lang='+encodeURIComponent(widgetLang),{credentials:'same-origin',cache:'no-store'});
    if(endpoint==='/chat'){
      const body=JSON.parse(options.body||'{}');
      return reply(await previewHost.respondoPreviewChat({...body,signal:options.signal}));
    }
    if(endpoint==='/booking-slots')return nativeFetch(serviceOrigin+'/api/app/widget-preview/'+encodeURIComponent(company)+'/booking-slots',{credentials:'same-origin',cache:'no-store'});
    if(endpoint==='/sales-photo'){
      if(previewPhotoCount>=3)return reply({ok:false,error:testResult()},400);
      return reply({ok:true,count:++previewPhotoCount,atPhotoStep:false});
    }
    if(endpoint==='/action-request'||endpoint==='/lead')return reply({ok:true,customerMessage:testResult()});
    if(endpoint==='/handoff')return reply({requested:true,availableNow:false,preview:true});
    if(endpoint==='/action-event'||endpoint==='/feedback')return reply({ok:true});
    if(endpoint==='/issue-report')return reply({recorded:true,preview:true});
    return reply({error:testResult()},400);
  };
  const side = script.dataset.side === 'left' ? 'left' : 'right';
  // Existing embeds automatically receive Smart Assist; Classic and
  // Immersive can be selected with data-experience on the same script.
  const requestedExperience = String(script.dataset.experience || 'smart').toLowerCase();
  const experienceMode = ['classic','smart','immersive'].includes(requestedExperience)
    ? requestedExperience : 'smart';
  const fallbackAccent = script.dataset.accent || '#111113';
  const normalizeLang = (value) => {
    const lang = String(value || '').toLowerCase().split('-')[0];
    return ['fi','sv','en'].includes(lang) ? lang : 'fi';
  };
  const requestedLang = String(script.dataset.lang || 'auto').toLowerCase();
  const storedLang = (() => { try { return localStorage.getItem('respondo_lang') || ''; } catch { return ''; } })();
  const rawPageLang = String(document.documentElement.lang || '').toLowerCase().split('-')[0];
  const pageLang = ['fi','sv','en'].includes(rawPageLang) ? rawPageLang : '';
  // The actual page language is authoritative when it is explicitly Finnish,
  // Swedish or English. If the host page does not declare a supported language,
  // fall back to the embed setting / saved browser language instead of silently
  // forcing Finnish.
  let widgetLang = isPreview ? normalizeLang(requestedLang) : pageLang
    ? pageLang
    : requestedLang === 'auto'
      ? normalizeLang(storedLang || navigator.language)
      : normalizeLang(requestedLang);
  const SV_WIDGET = new Map(Object.entries({
    'Tarkista':'Kontrollera','Ei vapaita aikoja juuri nyt':'Inga lediga tider just nu','Valitse vapaa aika':'Välj en ledig tid',
    'Lähetetään…':'Skickar…','Pyyntö vastaanotettu':'Begäran mottagen','Kiitos — yhteystiedot on lähetetty ✓':'Tack — dina kontaktuppgifter har skickats ✓',
    'Lähetetty ✓':'Skickat ✓','Lähetys ei onnistunut. Yritä uudelleen.':'Det gick inte att skicka. Försök igen.','Pyydä yhteydenottoa':'Be om kontakt',
    'Asiakaspalvelija mukana':'Kundtjänstmedarbetare ansluten','Valmis auttamaan':'Redo att hjälpa','Asiakaspalvelija: ':'Kundtjänst: ','paikalla':'online',
    'Hei! Miten voin auttaa?':'Hej! Hur kan jag hjälpa?','Chat ei ole käytössä tällä verkkosivulla.':'Chatten är inte tillgänglig på den här webbplatsen.',
    'En löytänyt tähän varmaa vastausta.':'Jag hittade inget säkert svar på detta.','Varmennettu yrityksen tiedoista':'Verifierat från företagets information',
    'Nimi':'Namn','Sähköposti tai puhelin':'E-post eller telefon','Viesti':'Meddelande','Lähetä':'Skicka','Sulje':'Stäng',
    'Sähköposti':'E-post','Puhelin':'Telefon','Valitse aika':'Välj tid','Valitse toimipiste':'Välj butik','Hae toimipistettä':'Sök butik','Toimipistettä ei löydy':'Ingen matchande butik','Varaa':'Boka','Lähetä tarjouspyyntö':'Skicka offertförfrågan'
  }));
  const EXTRA_SV_WIDGET = {
    'Hyväksyn yhteystietojeni lähettämisen yritykselle yhteydenottoa varten.': 'Jag godkänner att mina kontaktuppgifter skickas till företaget för denna kontaktförfrågan.',
  "Respondon asiakaspalvelu": "Respondos kundservice",
  "Paikalla nyt": "Online nu",
  "Yhdistetään…": "Ansluter…",
  "Kysy jotain…": "Skriv din fråga…",
  "Kirjoita kysymyksesi": "Skriv din fråga",
  "Kysy meiltä": "Fråga oss",
  "Avaa chat": "Öppna chatten",
  "Ei käytettävissä": "Inte tillgänglig",
  "Laske tarjous tästä": "Beräkna offert här",
  "Kerro määrä ja mitä tarvitset. Jos yritys on määrittänyt hintakaavan, Botti laskee hinnan heti.": "Ange mängden och vad du behöver. Om företaget har angett en prisformel räknar Respondo ut priset direkt.",
  "Puhelin tai sähköposti": "Telefon eller e-post",
  "Määrä": "Antal",
  "Mitä tarvitset?": "Vad behöver du?",
  "Budjetti, jos tiedossa": "Budget, om känd",
  "Laske ja lähetä tarjouspyyntö": "Beräkna och skicka offertförfrågan",
  "Varaa vapaa aika": "Boka en ledig tid",
  "Botti näyttää vain oikeasti vapaat ajat. Valittu aika poistuu heti muiden varattavista.": "Chatten visar bara tider som faktiskt är lediga. När en tid bokas försvinner den direkt för andra.",
  "Haetaan vapaita aikoja…": "Hämtar lediga tider…",
  "Lisätieto": "Ytterligare information",
  "Varaa aika": "Boka tid",
  "Tarkista tilauksen tila": "Kontrollera orderstatus",
  "Anna tilausnumero ja tilauksessa käytetty sähköposti.": "Ange ordernumret och e-postadressen som användes för beställningen.",
  "Tilausnumero": "Ordernummer",
  "Vapaita aikoja ei saatu ladattua": "Lediga tider kunde inte laddas",
  "Tarjous": "Offert",
  "ALV 0 %": "Moms 0 %",
  "Maksa / hyväksy tarjous →": "Betala / godkänn offert →",
  "Yritys ei ole vielä yhdistänyt maksutiliä. Tarjouspyyntö on silti lähetetty.": "Företaget har ännu inte anslutit ett betalkonto. Offertförfrågan skickades ändå.",
  "Aika varattu": "Tid bokad",
  "Varauspyyntö vastaanotettu": "Bokningsförfrågan mottagen",
  "Kalenterisynkronointia ei voitu vahvistaa.": "Kalendersynkroniseringen kunde inte bekräftas.",
  "Valmis ✓": "Klart ✓",
  "Lähetys epäonnistui.": "Det gick inte att skicka.",
  "Haluatko, että joku yrityksestä ottaa sinuun yhteyttä?": "Vill du att någon från företaget kontaktar dig?",
  "Jätä nimesi ja puhelinnumerosi tai sähköpostisi. Tiedot menevät vain tälle yritykselle yhteydenottoa varten.": "Lämna ditt namn och telefonnummer eller din e-postadress. Uppgifterna delas endast med detta företag för att de ska kunna kontakta dig.",
  "Nimi, jos haluat": "Namn, om du vill",
  "Puhelinnumero tai sähköposti": "Telefonnummer eller e-post",
  "Tätä chattia ei ole vielä otettu käyttöön tällä verkkosivulla.": "Den här chatten har ännu inte aktiverats på denna webbplats.",
  "Katso tuote →": "Visa produkt →",
  "Vastausta ei saatu juuri nyt. Yritä hetken päästä uudelleen.": "Det gick inte att få ett svar just nu. Försök igen om en stund.",
  "Puhu kysymyksesi": "Ställ din fråga med rösten",
  "Lopeta puhuminen": "Sluta tala",
  "Kuunnellaan…": "Lyssnar…",
  "Viimeistellään puhetta…": "Bearbetar tal…",
  "Tarkista teksti ja lähetä.": "Kontrollera texten och skicka.",
  "Puhetta ei tunnistettu. Yritä uudelleen.": "Inget tal kunde identifieras. Försök igen.",
  "Mikrofonin käyttö estetty. Salli mikrofoni selaimesta.": "Mikrofonen är blockerad. Ge åtkomst i webbläsaren.",
  "Mikrofonia ei löytynyt.": "Ingen mikrofon hittades.",
  "Puheentunnistus ei ole käytettävissä juuri nyt.": "Taligenkänning är inte tillgänglig just nu.",
  "Puheentunnistus epäonnistui. Kirjoita kysymyksesi.": "Taligenkänningen misslyckades. Skriv din fråga.",
  "Puhe voidaan käsitellä selaimesi puhepalvelussa.": "Tal kan behandlas av webbläsarens taltjänst.",
  "Puheen kieli": "Talspråk"
};
  Object.entries(EXTRA_SV_WIDGET).forEach(([fi,sv]) => SV_WIDGET.set(fi,sv));
  function t(fi, en) {
    if (widgetLang === 'en') return en || fi;
    if (widgetLang === 'sv') return SV_WIDGET.get(fi) || fi;
    return fi;
  }

  function experienceText(fi, sv, en) {
    return widgetLang === 'sv' ? sv : widgetLang === 'en' ? en : fi;
  }

  const ROBOT_AVATARS = [
    ['robot-1','#111114','#ffffff','#63e6a5'],
    ['robot-2','#172554','#dbeafe','#60a5fa'],
    ['robot-3','#3f1d58','#f3e8ff','#d8b4fe'],
    ['robot-4','#3b2417','#fff7ed','#fb923c'],
    ['robot-5','#123b35','#ecfdf5','#5eead4'],
    ['robot-6','#292524','#fafaf9','#facc15'],
    ['robot-7','#3f1722','#fff1f2','#fb7185'],
    ['robot-8','#182235','#f8fafc','#a5b4fc'],
    ['robot-9','#26331d','#f7fee7','#a3e635'],
    ['robot-10','#27272a','#fafafa','#e4e4e7'],
  ].map(([id,bg,face,accent],i) => ({ id,bg,face,accent,i }));

  function demoFaceSvg(index){const palettes=[['#e8e9ed','#15181d','#fff'],['#697682','#111820','#bdf0ff'],['#c5b9ab','#282421','#fff1d9']],p=palettes[index]||palettes[0];return '<svg viewBox="0 0 96 96" aria-hidden="true"><rect width="96" height="96" rx="48" fill="#22252a"/><rect x="17" y="21" width="62" height="53" rx="24" fill="'+p[0]+'"/><rect x="23" y="29" width="50" height="34" rx="14" fill="'+p[1]+'"/><rect x="34" y="38" width="6" height="16" rx="3" fill="'+p[2]+'"/><rect x="56" y="38" width="6" height="16" rx="3" fill="'+p[2]+'"/><rect x="43" y="13" width="10" height="10" rx="5" fill="'+p[0]+'"/></svg>'}
  function widgetAvatarMarkup(value) {
    const raw = String(value || 'robot-1');
    if (/^demo-face-[1-3]$/.test(raw)) return demoFaceSvg(Number(raw.slice(-1))-1);
    if (/^data:image\/(?:png|jpeg|webp);base64,/i.test(raw)) {
      return '<img src="' + raw.replace(/"/g,'&quot;') + '" alt="">';
    }
    const p = ROBOT_AVATARS.find((x) => x.id === raw) || ROBOT_AVATARS[0];
    const v = p.i % 5;
    const eyes = v === 0
      ? '<circle cx="24" cy="31" r="3.2"/><circle cx="40" cy="31" r="3.2"/>'
      : v === 1
        ? '<rect x="20" y="28" width="8" height="5" rx="2.5"/><rect x="36" y="28" width="8" height="5" rx="2.5"/>'
        : v === 2
          ? '<path d="M20 31h8M36 31h8" stroke-width="4" stroke-linecap="round"/>'
          : v === 3
            ? '<circle cx="24" cy="31" r="2.4"/><circle cx="40" cy="31" r="2.4"/><circle cx="24" cy="31" r="5.2" fill="none" stroke-width="1.5"/><circle cx="40" cy="31" r="5.2" fill="none" stroke-width="1.5"/>'
            : '<path d="M20 30l4-2 4 2M36 30l4-2 4 2" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>';
    const mouth = p.i % 3 === 0
      ? '<rect x="25" y="40" width="14" height="4" rx="2"/>'
      : p.i % 3 === 1
        ? '<path d="M25 40c4 5 10 5 14 0" fill="none" stroke-width="2.5" stroke-linecap="round"/>'
        : '<circle cx="32" cy="41" r="3" fill="none" stroke-width="2"/>';
    const antenna = p.i % 2 === 0
      ? '<path d="M32 17v-6" stroke="' + p.accent + '" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="9" r="3" fill="' + p.accent + '"/>'
      : '<path d="M24 17l-4-5M40 17l4-5" stroke="' + p.accent + '" stroke-width="3" stroke-linecap="round"/><circle cx="19" cy="11" r="2.5" fill="' + p.accent + '"/><circle cx="45" cy="11" r="2.5" fill="' + p.accent + '"/>';
    return '<svg viewBox="0 0 64 64" aria-hidden="true">' +
      '<rect width="64" height="64" rx="18" fill="' + p.bg + '"/>' +
      antenna +
      '<rect x="13" y="17" width="38" height="35" rx="12" fill="' + p.face + '"/>' +
      '<g fill="' + p.bg + '" stroke="' + p.bg + '">' + eyes + mouth + '</g>' +
      '<rect x="9" y="28" width="5" height="13" rx="2.5" fill="' + p.accent + '"/>' +
      '<rect x="50" y="28" width="5" height="13" rx="2.5" fill="' + p.accent + '"/>' +
      '</svg>';
  }

  const root = document.createElement('div');
  root.id = 'respondo-ai-widget';
  Object.assign(root.style, {
    position: 'fixed',
    zIndex: '2147483646',
    bottom: '18px',
    [side]: '18px',
  });
  if(isPreview){
    root.id='respondo-ai-widget-preview';
    root.setAttribute('data-preview','');
    Object.assign(root.style,{position:'relative',display:'block',zIndex:'auto',bottom:'auto',left:'auto',right:'auto',width:'max-content',maxWidth:'100%'});
    previewHost.appendChild(root);
  }else document.body.appendChild(root);

  const shadow = root.attachShadow({ mode: 'open' });
  shadow.innerHTML = `
    <style>
      *{box-sizing:border-box}
      :host{all:initial}
      .wrap{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Arial,sans-serif;color:#111113}
      .panel{width:min(410px,calc(100vw - 24px));height:min(640px,calc(100vh - 92px));background:#fff;border:1px solid rgba(0,0,0,.11);border-radius:24px;box-shadow:0 30px 90px rgba(0,0,0,.24);overflow:hidden;display:none;flex-direction:column;margin-bottom:10px}
      .panel.open{display:flex}
      /* The original chat remains available as data-experience="classic". */
      .experience-smart .panel,.experience-immersive .panel{
        width:min(492px,calc(100vw - 24px));height:min(720px,calc(100dvh - 112px));
        border-radius:28px;border:1px solid rgba(32,35,42,.09);
        box-shadow:0 36px 100px rgba(8,12,20,.25),0 6px 28px rgba(8,12,20,.09);
      }
      .experience-immersive .panel,.experience-smart.experience-expanded .panel{
        width:min(650px,calc(100vw - 24px));height:min(800px,calc(100dvh - 100px));
      }
      .experience-smart .panel.open,.experience-immersive .panel.open{animation:respondoExperienceIn .28s cubic-bezier(.2,.8,.25,1) both}
      @keyframes respondoExperienceIn{from{opacity:0;transform:translateY(12px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}
      .panel-close,.panel-expand{
        appearance:none;border:1px solid #ebebed;background:#f7f7f8;color:#4d5159;
        border-radius:11px;width:35px;height:35px;display:grid;place-items:center;
        font-size:19px;line-height:1;cursor:pointer;flex:0 0 auto;
      }
      .panel-close:hover,.panel-expand:hover{background:#ededf0}
      .panel-close:focus-visible,.panel-expand:focus-visible{outline:2px solid var(--bot-accent,#111113);outline-offset:2px}
      .experience-classic .panel-expand,.experience-classic .panel-close,.experience-immersive .panel-expand{display:none}
      .experience-home{background:#fff;padding:16px 17px 15px;border-bottom:1px solid #f0f0f2;display:grid;gap:13px}
      .experience-home[hidden],.experience-classic .experience-home{display:none!important}
      .experience-eyebrow{display:block;color:#81838c;font-size:10px;font-weight:770;letter-spacing:.13em;text-transform:uppercase}
      .experience-home h2{font-size:21px;font-weight:760;letter-spacing:-.045em;line-height:1.15;margin:5px 0 4px;color:#17191e}
      .experience-home p{font-size:12px;line-height:1.5;color:#777982;margin:0}
      .experience-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
      .experience-tile{appearance:none;min-width:0;min-height:85px;padding:11px 10px;display:flex;flex-direction:column;gap:5px;
        border:1px solid #e6e7e9;background:linear-gradient(150deg,#fff,#fafafb);
        border-radius:16px;text-align:left;cursor:pointer;color:#17191d;transition:transform .18s,border-color .18s,box-shadow .18s}
      .experience-tile:hover{border-color:#a5a7ad;transform:translateY(-2px);box-shadow:0 10px 24px rgba(12,16,22,.07)}
      .experience-tile:focus-visible{outline:2px solid var(--bot-accent,#111113);outline-offset:2px}
      .experience-tile-icon{font-size:16px;line-height:1;color:#777983}
      .experience-tile-title{font-size:12px;font-weight:780;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
      .experience-tile-description{font-size:10px;line-height:1.25;color:#858790;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}
      .experience-smart .head,.experience-immersive .head{padding:14px 17px}
      .experience-smart .chat,.experience-immersive .chat{background:linear-gradient(180deg,#f8f9fa,#f5f5f7)}
      .experience-smart .msg,.experience-immersive .msg{border-radius:17px;line-height:1.5}
      .experience-smart .actions,.experience-immersive .actions{align-self:stretch;max-width:100%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
      .experience-smart .actions a,.experience-smart .actions button,.experience-immersive .actions a,.experience-immersive .actions button{
        min-height:54px;display:flex;align-items:center;justify-content:space-between;gap:8px;
        background:#fff;border:1px solid #e1e2e5;border-radius:15px;padding:12px;
        font-size:12px;font-weight:730;line-height:1.35;overflow-wrap:anywhere;
      }
      .experience-smart .actions a:hover,.experience-smart .actions button:hover,
      .experience-immersive .actions a:hover,.experience-immersive .actions button:hover{
        background:#fafafa;border-color:#999ba3;
      }
      .experience-smart .launcher,.experience-immersive .launcher{
        border-radius:999px;min-height:61px;padding:7px 15px 7px 7px;
        background:rgba(255,255,255,.97);backdrop-filter:blur(16px);
        box-shadow:0 18px 48px rgba(12,16,20,.17),0 3px 10px rgba(12,16,20,.06);
      }
      .experience-smart .launcher-avatar,.experience-immersive .launcher-avatar,
      .experience-smart .launcher-avatar svg,.experience-immersive .launcher-avatar svg,
      .experience-smart .launcher-avatar img,.experience-immersive .launcher-avatar img{border-radius:999px}
      .launcher-spark{display:none;color:#777983;font-size:19px;font-weight:500;margin-left:4px}
      .experience-smart .launcher-spark,.experience-immersive .launcher-spark{display:block}
      .launcher[aria-expanded="true"] .launcher-spark{display:none}
      @media(max-width:520px){
        .experience-smart .panel,.experience-immersive .panel,.experience-smart.experience-expanded .panel{
          width:calc(100vw - 12px);height:calc(100dvh - 112px);border-radius:21px}
        .experience-home{padding:13px 12px 12px;gap:11px}
        .experience-home h2{font-size:19px}
        .experience-tile{min-height:76px;padding:10px 8px}
        .experience-tiles{gap:6px}
      }
      @media(max-height:580px){.experience-home{padding:10px;gap:8px}.experience-home p{display:none}.experience-tile{min-height:62px}}
      @media(prefers-reduced-motion:reduce){.experience-smart .panel.open,.experience-immersive .panel.open{animation:none}.experience-tile{transition:none}.experience-tile:hover{transform:none}}
      .head{padding:17px 18px;border-bottom:1px solid #e7e7e9;display:flex;align-items:center;gap:11px;background:#fff}
      .mark{width:34px;height:34px;border-radius:10px;overflow:hidden;display:grid;place-items:center;flex:0 0 auto}.mark svg,.mark img{display:block;width:34px;height:34px;object-fit:contain}
      .headcopy{min-width:0;flex:1}
      .headcopy b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .headcopy small{display:flex;align-items:center;gap:6px;color:#707075;font-size:11px;margin-top:2px}
      .dot{width:7px;height:7px;border-radius:50%;background:#111113;display:inline-block}
      .chat{padding:18px;overflow:auto;flex:1;background:#f7f7f8;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}
      .msg{white-space:pre-line;max-width:86%;padding:11px 13px;border-radius:15px;font-size:14px;line-height:1.45;word-break:break-word}
      .bot{align-self:flex-start;background:#fff;border:1px solid #e3e3e6}
      .user{align-self:flex-end;background:var(--bot-accent,#111113);color:var(--bot-accent-ink,#fff)}
      .msg a{color:inherit;text-decoration:underline;text-underline-offset:2px}
      .composer{padding:12px;border-top:1px solid #e7e7e9;background:#fff;display:flex;gap:8px}
      .composer input{min-width:0;flex:1;border:1px solid #d9d9dc;border-radius:12px;padding:12px 13px;font:inherit;font-size:14px;outline:none}
      .composer input:focus{border-color:var(--bot-accent,#111113)}
      .composer .attachment-btn{display:grid;place-items:center;flex:0 0 42px;width:42px;height:44px;background:#f2f3f5;color:#27272a;border:1px solid #e3e4e8}
      .attachment-btn svg{width:20px;height:20px}
      .attachment-btn:disabled{opacity:.5;cursor:default}
      .attachment-menu{display:grid;gap:6px;padding:10px 12px;border-top:1px solid #ececef;background:#fff}
      .attachment-menu[hidden],.attachment-status[hidden]{display:none!important}
      .attachment-menu button{border:1px solid #e3e4e8;border-radius:10px;padding:10px 12px;background:#f7f7f8;color:#17191c;font:inherit;font-size:13px;text-align:left;cursor:pointer}
      .attachment-menu small,.attachment-status{color:#62646d;font-size:12px;line-height:1.45}
      .attachment-status{padding:5px 13px 8px;background:#fff}
      .experience-home,.image-text-tools{display:none!important}
      .composer .voice-lang{display:none!important}
      @media(max-width:370px){.composer{gap:5px;padding:9px}.composer .attachment-btn,.composer .voice-btn,.composer button[type=submit]{width:38px;flex-basis:38px}.composer input{padding:10px 8px}}

      .composer button{width:44px;flex:0 0 44px;border:0;border-radius:12px;background:var(--bot-accent,#111113);color:var(--bot-accent-ink,#fff);font-size:18px;font-weight:800;cursor:pointer}
      .composer .voice-lang{appearance:none;flex:0 0 44px;width:44px;height:44px;border-radius:12px;border:1px solid #e3e4e8;padding:0 5px;background:#f2f3f5;color:#27272a;font-size:11px;font-weight:700;cursor:pointer}
      .composer .voice-lang[hidden]{display:none}
      .composer .voice-btn{display:grid;place-items:center;background:#f2f3f5;color:#27272a;border:1px solid #e3e4e8;font-size:16px}
      .composer .voice-btn svg{width:19px;height:19px;display:block}
      .composer .voice-btn[hidden]{display:none}
      .composer .voice-btn.listening{background:#fee8e5;color:#af241a;border-color:#edada6;box-shadow:0 0 0 3px rgba(175,36,26,.08)}
      .composer button:focus-visible{outline:3px solid var(--bot-accent,#111113);outline-offset:2px}
      .voice-note{padding:0 14px 8px;background:#fff;color:#5d6470;font-size:11px;line-height:1.35}
      .voice-note[hidden]{display:none}
      .image-text-tools{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:0 12px 8px;background:#fff;color:#333;font-size:12px}
      .image-text-tools[hidden]{display:none}
      .image-text-tools button{flex:none;max-width:52%;min-height:32px;padding:5px 8px;border:1px solid #d9d9dc;border-radius:8px;background:#f2f3f5;color:#27272a;font:inherit;text-align:left;cursor:pointer}
      .image-text-tools button:disabled{cursor:wait}
      /* The collapsed widget is the customer's own bot identity, not a generic CTA. */
      .launcher{appearance:none;max-width:min(290px,calc(100vw - 36px));min-height:66px;border:1px solid rgba(20,22,24,.10);border-radius:20px;padding:9px 13px 9px 9px;background:#fff;color:#18191c;cursor:pointer;box-shadow:0 14px 42px rgba(12,16,20,.19),0 2px 10px rgba(12,16,20,.08);display:flex;align-items:center;gap:11px;text-align:left;transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease}
      .launcher:hover{transform:translateY(-2px);box-shadow:0 18px 46px rgba(12,16,20,.22),0 3px 12px rgba(12,16,20,.08);border-color:rgba(20,22,24,.18)}
      .launcher:focus-visible{outline:3px solid var(--bot-accent,#111113);outline-offset:3px}
      .launcher-avatar{width:46px;height:46px;border-radius:14px;position:relative;flex:0 0 46px;background:#f3f3f4;display:grid;place-items:center;overflow:visible}
      .launcher-avatar svg,.launcher-avatar img{display:block;width:46px;height:46px;border-radius:14px;object-fit:contain}
      .launcher-online{position:absolute;right:-3px;bottom:-3px;width:12px;height:12px;background:#22a366;border:2px solid #fff;border-radius:50%;display:none}
      .launcher.ready .launcher-online{display:block}
      .launcher-copy{min-width:0;flex:1;display:flex;flex-direction:column;gap:2px}
      .launcher-name{font-size:13px;font-weight:780;line-height:1.2;color:#17191c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .launcher-subtitle{font-size:11px;color:#6d7076;font-weight:500;line-height:1.3;white-space:nowrap}
      .launcher-close{display:none;align-items:center;justify-content:center;flex:0 0 22px;color:#7a7c82;font-size:22px;line-height:1}
      .launcher[aria-expanded="true"] .launcher-close{display:flex}
      @media(prefers-reduced-motion:reduce){.launcher{transition:none}.launcher:hover{transform:none}}
      .status{font-size:12px;color:#77777c;text-align:center;padding:7px 12px;background:#fff}.status.ready{display:none}
      .error{color:#8b2d2d}
      .quick{display:flex;gap:7px;flex-wrap:wrap;padding:0 16px 12px;background:#f7f7f8}
      .quick:empty{display:none}
      .quick button{position:relative;z-index:2;pointer-events:auto;touch-action:manipulation;-webkit-tap-highlight-color:transparent;border:1px solid #dedee2;background:#fff;border-radius:999px;padding:8px 10px;font:inherit;font-size:12px;color:#343438;cursor:pointer}
      .quick button:hover{border-color:#a9a9af}
      /* A self-contained product bottom sheet; all styles remain in the widget shadow DOM. */
      .panel{position:relative}
      .product-sheet[hidden]{display:none!important}
      .product-sheet{position:absolute;inset:0;z-index:18;display:flex;align-items:flex-end;justify-content:center}
      .product-sheet-backdrop{position:absolute;inset:0;background:rgba(17,18,21,.44);backdrop-filter:blur(3px)}
      .product-sheet-panel{position:relative;width:100%;max-height:83%;display:flex;flex-direction:column;overflow:hidden;background:#fff;border-radius:22px 22px 0 0;box-shadow:0 -14px 44px #0002;animation:product-sheet-enter .22s ease-out}
      .product-sheet-header{display:flex;align-items:center;gap:12px;padding:16px 18px 12px;border-bottom:1px solid #eeeef0}
      .product-sheet-header strong{flex:1;min-width:0;font-size:15px;line-height:1.3;color:#17181b}
      .product-sheet-close{appearance:none;border:1px solid #e0e0e4;border-radius:50%;background:#f7f7f8;color:#232429;width:34px;height:34px;flex:0 0 34px;font:inherit;font-size:21px;cursor:pointer}
      .product-sheet-content{min-height:0;overflow-y:auto;padding:16px}
      .product-sheet .product-results{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding:0 8px;padding-bottom:5px;overscroll-behavior-x:contain}
      .product-sheet .product-card{flex:0 0 min(86%,290px);scroll-snap-align:start;display:flex;flex-direction:column;gap:10px;background:#fff;border-color:#e2e2e6;border-radius:17px;padding:12px}
      .product-sheet .product-card:only-child{flex-basis:100%}
      .product-sheet .product-image{width:100%;height:142px;flex:0 0 142px;object-fit:contain}
      .product-sheet .product-name{font-size:14px}
      .product-sheet .product-price{font-size:17px}
      .product-sheet .product-open{display:inline-flex;align-self:flex-start;padding:9px 12px;border-radius:9px;background:#17181b;color:#fff;font-size:12px}
      .product-sheet-note{padding:0 18px 14px;color:#717178;font-size:11px;line-height:1.4}
      .product-reopen{appearance:none;align-self:flex-start;border:1px solid #d8d8de;border-radius:999px;padding:9px 13px;background:#fff;color:#22242a;font:inherit;font-size:12px;font-weight:700;cursor:pointer}
      .product-reopen:focus-visible,.product-sheet-close:focus-visible{outline:3px solid var(--bot-accent,#17181b);outline-offset:2px}
      @keyframes product-sheet-enter{from{transform:translateY(18px);opacity:.65}to{transform:translateY(0);opacity:1}}
      @media(prefers-reduced-motion:reduce){.product-sheet-panel{animation:none}}
      .product-results{display:grid;gap:9px;align-self:stretch;min-width:0}
      .product-card{display:flex;gap:12px;align-items:flex-start;padding:12px;border-radius:16px;background:#fff;border:1px solid #e3e3e7;color:#1b1b1f!important;text-decoration:none!important;min-width:0}
      .product-card:hover,.product-card:focus-visible{border-color:#aaa;box-shadow:0 4px 16px #0001;outline:none}
      .product-image{height:80px;width:80px;flex:0 0 80px;object-fit:contain;border-radius:10px;background:#f3f3f5}
      .product-image-fallback{display:grid;place-items:center;color:#999;font-size:23px}
      .product-details{display:flex;flex-direction:column;gap:5px;flex:1;min-width:0}
      .product-name{font-size:13px;font-weight:800;line-height:1.35;overflow-wrap:anywhere}
      .product-description{font-size:12px;line-height:1.4;color:#62626b;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
      .product-price{font-size:14px;font-weight:800;margin-top:1px}
      .product-open{font-size:11px;font-weight:750;color:#4e4e59}
      .branch-choices{display:grid;gap:8px;align-self:stretch;min-width:0;padding:4px 0}
      .branch-choices input{width:100%;border:1px solid #c5d2e1;border-radius:10px;padding:10px 12px;font:inherit;font-size:13px;color:#1b2b43;background:#fff}
      .branch-choice-list{display:flex;gap:8px;flex-wrap:wrap;max-height:165px;overflow-y:auto}
      .branch-choice-list small{color:#677387;font-size:12px}

      .branch-choices button{appearance:none;border:1px solid #c5d2e1;background:#fff;color:#162b48;border-radius:12px;padding:10px 14px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;min-height:42px}
      .branch-choices button:hover{background:#eef5ff;border-color:#7198c9}
      .branch-choices button:focus-visible{outline:3px solid #3484df;outline-offset:2px}
      .actions{display:flex;gap:7px;flex-wrap:wrap;align-self:flex-start;max-width:92%}
      .actions a,.actions button{display:inline-flex;align-items:center;gap:6px;border:1px solid #d6d6da;background:#fff;color:#111113;text-decoration:none;border-radius:10px;padding:9px 11px;font:inherit;font-size:12px;font-weight:700;cursor:pointer}
      .leadbox{align-self:stretch;background:#fff;border:1px solid #dedee2;border-radius:16px;padding:13px;display:grid;gap:8px}
      .leadbox b{font-size:13px}.leadbox small{font-size:11px;color:#73737a;line-height:1.4}
      .leadbox input{width:100%;border:1px solid #d9d9dc;border-radius:10px;padding:10px 11px;font:inherit;font-size:13px;outline:none}
      .leadbox input:focus{border-color:#111113}
      .leadbox button{border:0;border-radius:10px;padding:10px 12px;background:var(--bot-accent,#111113);color:var(--bot-accent-ink,#fff);font:inherit;font-size:13px;font-weight:800;cursor:pointer}
      .leadbox .lead-ok{font-size:12px;color:#246b45}
      .mainio-form{gap:10px}.mainio-step{border:0;margin:0;padding:0;display:grid;gap:9px;min-width:0}
      .mainio-step[hidden]{display:none}.mainio-step legend{font-size:13px;font-weight:800;margin-bottom:9px}
      .mainio-form label{font-size:12px;line-height:1.45;color:#282832;display:block;font-weight:650}
      .mainio-form input,.mainio-form select,.mainio-form textarea{display:block;width:100%;border:1px solid #d9d9dc;border-radius:10px;padding:10px 11px;margin-top:5px;font:inherit;font-size:13px;color:#111113;background:#fff}
      .mainio-form .mainio-consent{display:flex;align-items:flex-start;gap:8px}.mainio-form .mainio-consent input{width:auto;margin-top:3px}
      .mainio-nav{display:flex;gap:8px;justify-content:flex-end}.mainio-nav button{flex:1}.mainio-form .mainio-info{font-size:11px;line-height:1.5;color:#565b69}
      .mainio-form .mainio-error{color:#a42323;font-size:12px}.mainio-form .mainio-success{font-size:12px;color:#136a3d}
      .actionbox{align-self:stretch;background:#fff;border:1px solid #dedee2;border-radius:16px;padding:13px;display:grid;gap:8px}
      .actionbox b{font-size:13px}.actionbox small{font-size:11px;color:#73737a;line-height:1.4}
      .actionbox input,.actionbox textarea{width:100%;border:1px solid #d9d9dc;border-radius:10px;padding:10px 11px;font:inherit;font-size:13px;outline:none;background:#fff;color:#111113}
      .actionbox textarea{min-height:72px;resize:vertical}
      .actionbox input:focus,.actionbox textarea:focus{border-color:#111113}
      .actionbox button{border:0;border-radius:10px;padding:10px 12px;background:var(--bot-accent,#111113);color:var(--bot-accent-ink,#fff);font:inherit;font-size:13px;font-weight:800;cursor:pointer}
      .actionbox .action-ok{font-size:12px;color:#246b45;line-height:1.4}
      .actionbox select{width:100%;border:1px solid #d9d9dc;border-radius:10px;padding:10px 11px;font:inherit;font-size:13px;outline:none;background:#fff;color:#111113}
      .actionbox select:focus{border-color:#111113}
      .action-confirmed{font-size:12px;font-weight:750;color:#246b45;margin-top:2px}
      .quote-result{display:grid;gap:2px;margin-top:8px;padding:12px;border-radius:12px;background:#f6f6f7;color:#111113}
      .quote-result small{font-size:10px;color:#77777d}.quote-result strong{font-size:24px;letter-spacing:-.04em}.quote-result span{font-size:10px;color:#77777d}
      .action-pay{display:flex;justify-content:center;margin-top:8px;border-radius:10px;padding:11px 12px;background:var(--bot-accent,#111113);color:var(--bot-accent-ink,#fff)!important;text-decoration:none!important;font-size:12px;font-weight:850}
      .action-pay-note{display:block;margin-top:7px;color:#77777d!important}
      .booking-confirmed{display:grid;gap:3px;margin-top:8px;padding:11px;border-radius:12px;background:#f2fbf6;color:#174c31}
      .booking-confirmed strong{font-size:12px}.booking-confirmed span{font-size:11px}
      .truth-note{align-self:flex-start;margin:-4px 0 2px 4px;color:#6f7772;font-size:10px;font-weight:700}.truth-note span{color:#2f9b63}
      .typing-dots{display:inline-flex;gap:4px;align-items:center;height:14px}
      .typing-dots i{width:5px;height:5px;border-radius:50%;background:#77777c;animation:rblink 1s infinite ease-in-out}
      .typing-dots i:nth-child(2){animation-delay:.15s}.typing-dots i:nth-child(3){animation-delay:.3s}
      @keyframes rblink{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-2px)}}
      .handoff-request{flex:0 0 auto;margin-left:auto;padding:7px 10px;border:1px solid #d2d6df;
        border-radius:999px;background:#fff;color:#2a3445;font-size:11px;font-weight:750;cursor:pointer}
      .handoff-request:hover{background:#edf0f8;border-color:#9aabd1}
      .handoff-request:disabled{opacity:.7;cursor:default}
      .handoff-request:focus-visible{outline:2px solid #687cfc;outline-offset:2px}
      .handoff-request[hidden]{display:none!important}
      .answer-feedback{display:flex;align-items:center;flex-wrap:wrap;gap:7px;
        margin:0 8px 12px;color:#6a7280;font-size:11px;line-height:1.4}
      .answer-feedback-choice{padding:6px 12px;border-radius:999px;border:1px solid #d8deeb;
        background:#fff;color:#28364e;font-size:11px;font-weight:700;cursor:pointer}
      .answer-feedback-choice:hover{background:#edf1fa;border-color:#8292e6}
      .answer-feedback-choice:focus-visible{outline:2px solid #7181df;outline-offset:2px}
      .answer-feedback-choice:disabled{opacity:.65;cursor:default}
      /* iOS Safari: preserve viewport scale when keyboard opens. */
      @media(max-width:1024px), (hover:none) and (pointer:coarse){
        .composer input,.leadbox input,.actionbox input,.actionbox textarea,.actionbox select{font-size:16px!important}
      }
      @media(max-width:520px){
        .panel{width:calc(100vw - 36px);height:min(640px,calc(100dvh - 92px));border-radius:20px}
      }

      /* Messages: one consistent, uncluttered conversation surface for every embed mode. */
      .wrap{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif}
      .wrap .panel,.wrap.experience-expanded .panel{width:min(440px,calc(100vw - 36px));height:min(660px,calc(100dvh - 36px));margin-bottom:0;border:1px solid #e1e1e5;border-radius:26px;background:#fff;box-shadow:0 20px 70px #0002,0 2px 12px #0001}
      .panel.open + .launcher{display:none!important}
      /* A single, compact chat bubble launcher. Customer identity remains in the header. */
      .wrap .launcher{width:56px;height:56px;min-height:56px;max-width:56px;padding:0;gap:0;border:0;border-radius:50%;display:grid;place-items:center;background:var(--bot-accent,#111113);color:var(--bot-accent-ink,#fff);box-shadow:0 6px 24px #0002,0 1px 5px #0001}
      .wrap .launcher:hover{transform:translateY(-2px);box-shadow:0 8px 26px #0003}
      .wrap .launcher .launcher-avatar{width:56px;height:56px;display:grid;place-items:center;background:transparent;border-radius:50%;color:inherit}
      .wrap .launcher .launcher-avatar svg{width:27px;height:27px;border-radius:0}
      .wrap .launcher .launcher-copy,.wrap .launcher .launcher-spark,.wrap .launcher .launcher-close,.wrap .launcher .launcher-online{display:none!important}
      @media(prefers-reduced-motion:reduce){.wrap .launcher:hover{transform:none}}
      .wrap .head{position:relative;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4px;padding:12px 52px 10px;min-height:84px;background:#fafafa;border-bottom:1px solid #e8e8ed}
      .head .mark,.head .mark img,.head .mark svg{width:38px;height:38px;border-radius:50%}
      .headcopy{flex:none;min-width:0;max-width:100%;text-align:center}
      .headcopy b{font-size:13px;font-weight:600;line-height:1.3}
      .headcopy small{font-size:10px;justify-content:center;margin-top:1px;color:#6b6b70}
      .headcopy .dot{display:none}
      .wrap.is-ready .headcopy .dot{display:inline-block;width:7px;height:7px;background:#34c759!important;flex:0 0 7px}
      .wrap .head .panel-close,.wrap .head .panel-info{appearance:none;display:grid;place-items:center;position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;padding:0;border:0;border-radius:12px;background:transparent;color:#007aff;cursor:pointer}
      .wrap .head .panel-close{left:6px;right:auto}
      .wrap .head .panel-info{right:6px}
      .wrap .head :is(.panel-close,.panel-info) svg{width:24px;height:24px}
      .wrap .head :is(.panel-close,.panel-info):hover{background:#007aff0c}
      .wrap .head .panel-info:focus-visible{outline:2px solid #007aff;outline-offset:1px}
      .wrap .head{background:#fff;min-height:91px;padding:9px 54px 10px;gap:3px;flex-shrink:0}
      .wrap .head .mark,.wrap .head .mark img,.wrap .head .mark svg{width:40px;height:40px;border-radius:50%}
      .wrap .headcopy b{font-size:14px;font-weight:650}
      .wrap .headcopy small{font-size:11px;gap:4px}
      .issue-sheet[hidden]{display:none!important}
      .issue-sheet{position:absolute;inset:0;z-index:20;background:#0005;display:flex;align-items:flex-end}
      .issue-card{width:100%;max-height:100%;overflow:auto;background:#fff;color:#161618;border-radius:22px 22px 0 0;padding:20px;box-shadow:0 -8px 36px #0001}
      .issue-title{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px}
      .issue-title strong{font-size:19px;letter-spacing:-.3px}
      .issue-card p{font-size:13px;line-height:1.5;color:#66666c;margin:0 0 14px}
      .issue-card label{display:block;font-size:13px;font-weight:600;margin:12px 0 6px}
      .issue-card select,.issue-card textarea{display:block;box-sizing:border-box;width:100%;border:1px solid #d5d5da;border-radius:12px;background:#f7f7f8;color:#161618;font:inherit;font-size:16px;padding:10px}
      .issue-card textarea{min-height:90px;max-height:150px;resize:vertical}
      .issue-card button{font:inherit;cursor:pointer}
      .issue-card .issue-dismiss{padding:9px;border:0;background:transparent;color:#007aff;font-size:14px}
      .issue-card .issue-submit{width:100%;min-height:44px;margin-top:14px;border:0;border-radius:12px;background:#007aff;color:#fff;font-weight:600}
      .issue-card .issue-submit:disabled{opacity:.5;cursor:default}
      .issue-card :is(button,select,textarea):focus-visible{outline:2px solid #007aff;outline-offset:2px}
      .issue-card .issue-status{display:block;font-size:13px;line-height:1.45;margin-top:8px;overflow-wrap:anywhere}
      .issue-card .issue-support{color:#0069d9;font-size:13px;display:inline-block;margin-top:8px}
      .wrap .panel{position:relative}
      .wrap .head .panel-expand,.experience-home,.quick,.image-text-tools{display:none!important}
      .wrap .chat{background:#fff;min-height:0;padding:16px 16px 8px;gap:9px;overscroll-behavior:contain}
      .wrap .chat .msg{font-size:15px;line-height:1.38;letter-spacing:-.12px;padding:10px 13px;border:0;border-radius:20px;max-width:82%;overflow-wrap:anywhere;word-break:normal}
      .wrap .chat .msg.bot{background:#e9e9eb;color:#171719;border-bottom-left-radius:5px}
      .wrap .chat .msg.user{background:#007aff;color:#fff;border-bottom-right-radius:5px}
      .wrap .chat .msg{position:relative}
      .wrap .chat .msg.bot::after,.wrap .chat .msg.user::after{content:'';position:absolute;bottom:0;width:8px;height:10px;background:inherit}
      .wrap .chat .msg.bot::after{left:-4px;clip-path:polygon(100% 0,100% 100%,0 100%,56% 55%)}
      .wrap .chat .msg.user::after{right:-4px;clip-path:polygon(0 0,44% 55%,100% 100%,0 100%)}
      .wrap .composer{align-items:center;gap:8px;padding:9px 12px 10px;background:#fff;border:0}
      .wrap .composer input{border:1px solid #d2d2d7;border-radius:999px;background:#fff;color:#161618;padding:9px 13px;min-height:40px;font-size:16px}
      .wrap .composer input::placeholder{color:#8e8e93}
      .wrap .composer input:focus{border-color:#8e8e93}
      .wrap .composer .attachment-btn,.wrap .composer .voice-btn{width:34px;height:34px;flex:0 0 34px;border:0;border-radius:50%;background:#efeff2;color:#55555d}
      .wrap .composer .voice-btn[hidden]{display:none}
      .wrap .composer button[type=submit]{width:34px;height:34px;flex:0 0 34px;display:grid;place-items:center;background:#007aff;border:0;border-radius:50%;color:#fff;padding:0}
      .wrap .composer button[type=submit] svg{width:19px;height:19px}
      .wrap .composer button:focus-visible,.wrap .head .panel-close:focus-visible{outline:2px solid #007aff;outline-offset:3px}
      .wrap .composer .voice-btn.listening{color:#b42318;background:#fee8e5}
      .wrap .attachment-menu{align-self:stretch;margin:0 12px 4px;padding:8px;background:#f6f6f8;border:1px solid #e9e9ed;border-radius:18px;gap:2px}
      .wrap .attachment-menu button{display:flex;align-items:center;width:100%;min-height:42px;border:0;border-radius:10px;background:transparent;color:#0071e3;font-weight:500;margin:0}
      .wrap .attachment-menu button:hover{background:#e9e9ef}
      .wrap .attachment-menu button[hidden],.wrap .attachment-menu[hidden]{display:none!important}
      .wrap .attachment-menu small{padding:5px 8px;font-size:11px;color:#68686f}
      .wrap .actions{display:flex;align-self:flex-start;max-width:90%;gap:6px;flex-wrap:wrap}
      .wrap .actions a,.wrap .actions button{min-height:36px;padding:8px 11px;border-radius:14px;border:1px solid #d7d7dc;background:#fff;color:#0069d9;font-weight:600}
      @media(max-width:520px){.wrap .panel,.wrap.experience-expanded .panel{width:calc(100vw - 36px);height:min(660px,calc(100dvh - 36px));border-radius:23px}.wrap .chat{padding:12px}.wrap .composer{padding:8px;gap:5px}.wrap .composer input{padding:8px 10px}}
      :host([data-preview]) .wrap .panel{max-width:100%;margin-inline:auto}
      :host([data-preview]) .wrap .launcher{margin-inline:auto}
      @media(max-width:350px){.wrap .composer .attachment-btn,.wrap .composer .voice-btn,.wrap .composer button[type=submit]{width:30px;height:30px;flex-basis:30px}}
    </style>
    <div class="wrap experience-${experienceMode}">
      <section class="panel" id="respondo-chat-panel" aria-label="${experienceText('Asiakaspalvelu','Kundservice','Customer service')}">
        <header class="head">
          <div class="mark" aria-hidden="true">${widgetAvatarMarkup('robot-1')}</div>
          <div class="headcopy"><b id="name">${experienceText('Asiakaspalvelu','Kundservice','Customer service')}</b><small><span class="dot"></span><span id="headPresence">${experienceText('Yhdistetään…','Ansluter…','Connecting…')}</span></small></div>
          <button class="panel-expand" id="panelExpand" type="button" aria-pressed="false" aria-label="${experienceText('Laajenna näkymää','Utöka vyn','Expand view')}" title="${experienceText('Laajenna näkymää','Utöka vyn','Expand view')}">⤢</button>
          <button class="panel-close" id="panelClose" type="button" aria-label="${experienceText('Sulje avustaja','Stäng assistenten','Close assistant')}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 4-8 8 8 8"/></svg></button>
          <button class="panel-info" id="panelInfo" type="button" aria-label="${experienceText('Ilmoita virheestä','Rapportera ett fel','Report an issue')}" aria-expanded="false" aria-controls="issueSheet"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r=".7" fill="currentColor"/></svg></button>
        </header>
        <div class="issue-sheet" id="issueSheet" hidden>
          <section class="issue-card" role="dialog" aria-modal="true" aria-labelledby="issueTitle">
            <div class="issue-title"><strong id="issueTitle">${experienceText('Ilmoita virheestä','Rapportera ett fel','Report an issue')}</strong><button type="button" class="issue-dismiss" id="issueDismiss">${experienceText('Sulje','Stäng','Done')}</button></div>
            <p>${experienceText('Ilmoitus lähetetään chat-palvelun tekniselle ylläpidolle. Keskustelua ei liitetä automaattisesti. Älä lisää henkilötietoja.','Rapporten skickas till chattjänstens tekniska support. Chatten bifogas inte automatiskt. Ange inga personuppgifter.','Your report goes to the chat service’s technical support. Your conversation is not automatically attached. Do not include personal information.')}</p>
            <form id="issueForm">
              <label for="issueCategory">${experienceText('Mikä meni vikaan?','Vad gick fel?','What went wrong?')}</label>
              <select id="issueCategory" required><option value="incorrect">${experienceText('Virheellinen vastaus','Felaktigt svar','Incorrect answer')}</option><option value="technical">${experienceText('Tekninen ongelma','Tekniskt problem','Technical problem')}</option><option value="other">${experienceText('Muu ongelma','Annat problem','Other issue')}</option></select>
              <label for="issueDescription">${experienceText('Kuvaile ongelmaa','Beskriv problemet','Describe the issue')}</label>
              <textarea id="issueDescription" required maxlength="1000" rows="3"></textarea>
              <button type="submit" class="issue-submit">${experienceText('Lähetä ilmoitus','Skicka rapport','Send report')}</button>
              <span class="issue-status" id="issueStatus" role="status" aria-live="polite"></span>
            </form>
          </section>
        </div>
        <section class="experience-home" id="experienceHome" aria-label="${experienceText('Avustajan aloitus','Assistentens start','Assistant welcome')}" hidden>
          <div>
            <small class="experience-eyebrow">${experienceText('OMA AVUSTAJASI','DIN ASSISTENT','YOUR ASSISTANT')}</small>
            <h2 id="experienceHeading">${experienceText('Miten voin auttaa?','Hur kan jag hjälpa dig?','How can I help?')}</h2>
            <p id="experienceNote">${experienceText('Valitse aihe tai kirjoita oma kysymyksesi.','Välj ett ämne eller skriv din fråga.','Choose a topic or ask your own question.')}</p>
          </div>
          <div class="experience-tiles" id="experienceTiles"></div>
        </section>
        <div class="product-sheet" id="productSheet" hidden>
          <div class="product-sheet-backdrop" id="productSheetBackdrop"></div>
          <section class="product-sheet-panel" role="dialog" aria-modal="true" aria-labelledby="productSheetTitle">
            <header class="product-sheet-header">
              <strong id="productSheetTitle">${experienceText('Tuotteet sinulle','Produkter för dig','Products for you')}</strong>
              <button class="product-sheet-close" id="productSheetClose" type="button" aria-label="${experienceText('Sulje tuotteet','Stäng produkter','Close products')}">×</button>
            </header>
            <div class="product-sheet-content" id="productSheetContent"></div>
            <small class="product-sheet-note">${experienceText('Tarkista ajantasainen hinta ja saatavuus verkkokaupasta.','Kontrollera aktuellt pris och lagerstatus i butiken.','Check current price and availability in the store.')}</small>
          </section>
        </div>
        <div class="chat" id="chat" role="log" aria-live="polite" aria-relevant="additions text"></div>
        <div class="quick" id="quick"></div>
        <div class="status" id="status">${t('Yhdistetään…', 'Connecting…')}</div>
        <div class="attachment-menu" id="attachmentMenu" hidden>
          <small>${experienceText('Kuva liitetään tarjouspyyntöön ja välitetään yritykselle vasta hyväksyntäsi jälkeen.','Bilden bifogas förfrågan och delas med företaget först efter ditt godkännande.','Photos are attached to a request and shared with the business only after your confirmation.')}</small>
          <button type="button" id="chooseAttachment">${experienceText('Valitse kuva','Välj bild','Choose photo')}</button>
          <button type="button" id="takeAttachment">${experienceText('Ota kuva','Ta bild','Take photo')}</button>
          <button class="handoff-request" id="humanHelp" type="button" hidden aria-label="${experienceText('Pyydä asiakaspalvelijaa','Prata med kundtjänst','Talk to a person')}" title="${experienceText('Pyydä asiakaspalvelijaa','Prata med kundtjänst','Talk to a person')}">${experienceText('Pyydä asiakaspalvelijaa','Prata med kundtjänst','Talk to a person')}</button>
        </div>
        <input type="file" id="salesAttachmentFile" accept="image/*" multiple hidden>
        <input type="file" id="salesCameraFile" accept="image/*" capture="environment" hidden>
        <div class="attachment-status" id="attachmentStatus" role="status" aria-live="polite" hidden></div>
        <form class="composer" id="form">
          <button type="button" id="attachPhoto" class="attachment-btn" disabled aria-expanded="false" aria-controls="attachmentMenu" title="${experienceText('Liitä kuva','Bifoga bild','Attach photo')}" aria-label="${experienceText('Liitä tai ota kuva','Bifoga eller ta bild','Attach or take photo')}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg></button>
          <input id="input" autocomplete="off" placeholder="${experienceText('Viesti','Meddelande','Message')}" aria-label="${t('Kirjoita kysymyksesi', 'Type your question')}">
          <select id="voiceLang" class="voice-lang" aria-label="${t('Puheen kieli', 'Speech language')}" title="${t('Puheen kieli', 'Speech language')}" hidden><option value="fi">FI</option><option value="sv">SV</option><option value="en">EN</option></select>
          <button type="button" id="voiceBtn" class="voice-btn" hidden aria-pressed="false" aria-label="${t('Puhu kysymyksesi', 'Speak your question')}" title="${t('Puhu kysymyksesi', 'Speak your question')}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5m-4 0h8"/></svg></button>
          <button type="submit" aria-label="${t('Lähetä', 'Send')}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
        </form>
        <div class="voice-note" id="voiceNote" role="status" aria-live="polite" hidden></div>
        <div class="image-text-tools" id="imageTextTools" hidden>
          <input type="file" id="imageTextFile" accept="image/png,image/jpeg" hidden>
          <button type="button" id="imageTextButton" aria-describedby="imageTextStatus" hidden>${experienceText('Lue teksti kuvasta','Läs text från bild','Read image text')}</button>
          <button type="button" id="imageObjectButton" aria-describedby="imageTextStatus" hidden>${experienceText('Arvioi kuvan kohteet','Uppskatta objekt i bilden','Estimate objects in an image')}</button>
          <button type="button" id="imageWindowButton" aria-describedby="imageTextStatus" hidden>${experienceText('Arvioi ikkunoiden määrä kuvasta','Uppskatta antal fönster i bilden','Estimate window count in a photo')}</button>
          <a href="${serviceOrigin}/window-measure.html?lang=${widgetLang}" target="_blank" rel="noopener noreferrer">${experienceText('Merkitse ja mittaa ikkunat kuvasta','Markera och mät fönster i bild','Mark and measure windows in a photo')}</a>
          <span id="imageTextStatus" role="status">${experienceText('Tulos lisätään luonnokseen.','Resultatet läggs till i utkastet.','The result is added to your draft.')}</span>
        </div>
      </section>
      <button class="launcher" id="launcher" type="button" aria-controls="respondo-chat-panel" aria-expanded="false" aria-label="${t('Avaa chat', 'Open chat')}">
        <span class="launcher-avatar" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.5-.7L4 21l1.5-4.6a8.5 8.5 0 1 1 15-4.9Z"/></svg><span class="launcher-online"></span></span>
        <span class="launcher-copy"><span class="launcher-name">${experienceText('Asiakaspalvelu','Kundservice','Customer service')}</span><span class="launcher-subtitle">${t('Yhdistetään…', 'Connecting…')}</span></span>
        <span class="launcher-spark" aria-hidden="true">✦</span>
        <span class="launcher-close" aria-hidden="true">×</span>
      </button>
    </div>`;

  const $ = (q) => shadow.querySelector(q);
  const panel = $('.panel');
  const launcher = $('#launcher');
  const chat = $('#chat');
  const productSheet=$('#productSheet');
  const productSheetContent=$('#productSheetContent');
  const productSheetClose=$('#productSheetClose');
  let productReturnFocus=null;
  function closeProductSheet(restoreFocus=true) {
    if(productSheet.hidden) return;
    productSheet.hidden=true;
    if(restoreFocus && productReturnFocus?.isConnected) productReturnFocus.focus();
  }
  function openProductSheet(opener) {
    if(opener) productReturnFocus=opener;
    input.blur(); // avoid opening the iPhone keyboard over the product popup
    productSheet.hidden=false;
    productSheetClose.focus();
  }
  productSheetClose.addEventListener('click',()=>closeProductSheet());
  $('#productSheetBackdrop').addEventListener('click',()=>closeProductSheet());

  const status = $('#status');
  const form = $('#form');
  const input = $('#input');
  const imageTextTools = $('#imageTextTools');
  const imageTextFile = $('#imageTextFile');
  const imageTextButton = $('#imageTextButton');
  const imageObjectButton = $('#imageObjectButton');
  const imageWindowButton = $('#imageWindowButton');
  const imageTextStatus = $('#imageTextStatus');
  let quoteDistanceRequired = false;
  let imageTextMaxBytes = 0;
  let imageObjectMaxBytes = 0;
  let imageWindowMaxBytes = 0;
  let imageAnalysisMode = 'text';
  const voiceButton = $('#voiceBtn');
  const voiceLanguageSelect = $('#voiceLang');
  const voiceNote = $('#voiceNote');
  const name = $('#name');
  const mark = $('.mark');
  const quick = $('#quick');
  const launcherAvatar = $('.launcher-avatar');
  const launcherName = $('.launcher-name');
  const launcherSubtitle = $('.launcher-subtitle');
  const experienceHome = $('#experienceHome');
  const experienceHeading = $('#experienceHeading');
  const experienceNote = $('#experienceNote');
  const experienceTiles = $('#experienceTiles');
  const panelClose = $('#panelClose');
  const panelExpand = $('#panelExpand');
  const panelInfo=$('#panelInfo'),issueSheet=$('#issueSheet'),issueForm=$('#issueForm'),issueStatus=$('#issueStatus');
  let issueSending=false;
  function closeIssueSheet(restoreFocus=true){
    issueSheet.hidden=true;panelInfo.setAttribute('aria-expanded','false');
    if(restoreFocus)panelInfo.focus();
  }
  panelInfo.addEventListener('click',()=>{
    issueSheet.hidden=false;panelInfo.setAttribute('aria-expanded','true');
    $('#issueDismiss').focus();
  });
  $('#issueDismiss').addEventListener('click',()=>closeIssueSheet());
  issueSheet.addEventListener('click',event=>{if(event.target===issueSheet)closeIssueSheet();});
  issueForm.addEventListener('submit',async event=>{
    event.preventDefault();
    if(issueSending)return;
    const description=$('#issueDescription').value.trim();
    if(!description)return;
    if(!ready||!token){issueStatus.textContent=experienceText('Chat ei ole yhdistetty. Yritä myöhemmin uudelleen.','Chatten är inte ansluten. Försök igen senare.','Chat is not connected. Try again later.');return;}
    issueSending=true;const submit=issueForm.querySelector('button[type=submit]');submit.disabled=true;
    issueStatus.textContent=experienceText('Lähetetään…','Skickar…','Sending…');
    try{
      const response=await fetch(serviceOrigin+'/api/public/'+encodeURIComponent(company)+'/issue-report',{
        method:'POST',mode:'cors',credentials:'omit',
        headers:{'Content-Type':'text/plain;charset=UTF-8'},
        body:JSON.stringify({widgetToken:token,category:$('#issueCategory').value,description,lang:widgetLang}),
        signal:AbortSignal.timeout(12000)
      });
      const result=await response.json().catch(()=>({}));
      if(!response.ok||result.recorded!==true)throw Error('Report failed');
      issueForm.reset();issueStatus.textContent=isPreview?testResult():experienceText('Kiitos. Ilmoitus vastaanotettu.','Tack. Rapporten har tagits emot.','Thank you. Report received.');
    }catch{issueStatus.textContent=experienceText('Lähetys epäonnistui. Yritä uudelleen.','Rapporten kunde inte skickas. Försök igen.','Could not send. Try again.');}
    finally{issueSending=false;submit.disabled=false;}
  });
  const humanHelp=$('#humanHelp');
  let humanRequestPending=false;
  const wrap = $('.wrap');

  let token = '';
  let ready = false;
  let widgetCampaign=null;
  // Optional first-party promotional updates: consent is scoped to this
  // merchant and browser, never to the contact form or other websites.
  const campaignConsentKey='respondo-promo-consent-v1:'+encodeURIComponent(serviceOrigin)+':'+encodeURIComponent(company);
  const campaignPanel=document.createElement('section');
  campaignPanel.hidden=true;
  campaignPanel.style.cssText='padding:8px 12px;font-size:12px;line-height:1.45;flex-shrink:0';
  status.insertAdjacentElement('afterend',campaignPanel);
  function renderWidgetCampaign(){
    if(isPreview){campaignPanel.hidden=true;return;}
    if(!ready||!panel.classList.contains('open'))return;
    let consent=null;
    try{
      consent=JSON.parse(localStorage.getItem(campaignConsentKey)||'null');
      if(!consent||!Number.isFinite(consent.at)||consent.at>Date.now()||Date.now()-consent.at>90*86400000){
        if(consent)localStorage.removeItem(campaignConsentKey);
        consent=null;
      }
    }catch{campaignPanel.hidden=true;return;}
    const valid=widgetCampaign&&typeof widgetCampaign.id==='string'&&Date.parse(widgetCampaign.endsAt)>Date.now();
    campaignPanel.replaceChildren();
    campaignPanel.hidden=!valid&&!consent;
    if(campaignPanel.hidden)return;
    const toggle=document.createElement('button');toggle.type='button';
    toggle.style.cssText='font:inherit;text-decoration:underline;border:0;background:transparent;color:inherit;padding:2px;cursor:pointer;text-align:left';
    toggle.textContent=consent
      ?experienceText('Peruuta tarjousviestit','Avsluta erbjudanden','Opt out of offers')
      :experienceText('Salli tulevat tarjoukset tässä chatissa (90 pv)','Tillåt framtida erbjudanden i chatten (90 d)','Allow future offers in this chat (90 days)');
    toggle.addEventListener('click',()=>{
      try{
        if(consent)localStorage.removeItem(campaignConsentKey);
        else localStorage.setItem(campaignConsentKey,JSON.stringify({at:Date.now(),lastId:null,lastShownAt:0}));
        renderWidgetCampaign();
      }catch{campaignPanel.hidden=true;}
    });
    if(valid&&consent&&Date.now()-consent.at>=86400000&&consent.lastId!==widgetCampaign.id&&Date.now()-(Number(consent.lastShownAt)||0)>=86400000){
      const message=widgetCampaign.messages?.[widgetLang];
      if(typeof message==='string'&&message.length<=280){
        try{
          localStorage.setItem(campaignConsentKey,JSON.stringify({...consent,lastId:widgetCampaign.id,lastShownAt:Date.now()}));
          const label=document.createElement('strong');
          label.textContent=experienceText('Yrityksen tarjous','Företagets erbjudande','Offer from the business');
          const body=document.createElement('div');body.textContent=message;
          campaignPanel.append(label,body);
        }catch{}
      }
    }
    campaignPanel.appendChild(toggle);
  }
  let visitorRef = '';
  let livePollAfter = '';
  let livePollTimer = null;

  // The provider may process microphone audio remotely. Only the text that
  // the visitor reviews and sends reaches Respondo's existing chat endpoint.
  const BrowserSpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let activeRecognition = null;
  let voiceDraft = '';
  // Speech language must not follow the visual UI language: an English
  // dashboard can still be used by customers who speak Finnish or Swedish.
  const speechStorageKey = 'respondo_voice_language_v1';
  function initialSpeechLanguage() {
    try {
      const saved = localStorage.getItem(speechStorageKey);
      if (['fi','sv','en'].includes(saved)) return saved;
    } catch {}
    const browser = String(navigator.language || '').toLowerCase().split('-')[0];
    if (browser === 'fi' || browser === 'sv') return browser;
    // A Finnish company site defaults to Finnish speech, even if its UI is EN.
    if (window.location.hostname.toLowerCase().endsWith('.fi')) return 'fi';
    return ['fi','sv','en'].includes(browser) ? browser : widgetLang;
  }
  voiceLanguageSelect.value = initialSpeechLanguage();
  voiceLanguageSelect.addEventListener('change', () => {
    cancelVoiceInput();
    showVoiceNote('');
    delete input.dataset.respondoVoiceLang;
    try { localStorage.setItem(speechStorageKey, voiceLanguageSelect.value); } catch {}
  });
  function showVoiceNote(message) {
    voiceNote.textContent = message || '';
    voiceNote.hidden = !message;
  }
  function resetVoiceButton() {
    input.readOnly = false;
    voiceButton.classList.remove('listening');
    voiceButton.setAttribute('aria-pressed', 'false');
    voiceButton.setAttribute('aria-label', t('Puhu kysymyksesi', 'Speak your question'));
    voiceButton.title = t('Puhu kysymyksesi', 'Speak your question');
  }
  function cancelVoiceInput() {
    const recognition = activeRecognition;
    activeRecognition = null;
    if (recognition) {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try { recognition.abort(); } catch {}
    }
    resetVoiceButton();
  }
  if (BrowserSpeechRecognition && window.isSecureContext) {
    voiceButton.hidden = false;
    voiceLanguageSelect.hidden = false;
    voiceButton.disabled = true;
    voiceButton.addEventListener('click', () => {
      if (activeRecognition) {
        showVoiceNote(t('Viimeistellään puhetta…', 'Finishing speech recognition…'));
        try { activeRecognition.stop(); } catch { cancelVoiceInput(); }
        return;
      }
      if (!ready || input.disabled) return;
      let recognition;
      try { recognition = new BrowserSpeechRecognition(); }
      catch {
        showVoiceNote(t('Puheentunnistus ei ole käytettävissä juuri nyt.', 'Speech recognition is unavailable right now.'));
        return;
      }
      activeRecognition = recognition;
      // A fresh recording replaces the previous unsent transcript. Otherwise
      // a bad recognition such as "books" would stay in the new question.
      if (input.dataset.respondoVoiceLang) {
        input.value = '';
        delete input.dataset.respondoVoiceLang;
      }
      voiceDraft = input.value.trim();
      let heardText = '';
      let hadError = false;
      recognition.lang = {fi:'fi-FI', sv:'sv-SE', en:'en-US'}[voiceLanguageSelect.value] || 'fi-FI';
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        if (activeRecognition !== recognition) return;
        let finalText = '', interimText = '';
        for (let i = 0; i < event.results.length; i++) {
          const part = String(event.results[i]?.[0]?.transcript || '').trim();
          if (event.results[i].isFinal) finalText += (finalText ? ' ' : '') + part;
          else interimText += (interimText ? ' ' : '') + part;
        }
        heardText = [finalText, interimText].filter(Boolean).join(' ').trim();
        input.value = [voiceDraft, heardText].filter(Boolean).join(' ');
        if (heardText) input.dataset.respondoVoiceLang = voiceLanguageSelect.value;
      };
      recognition.onerror = (event) => {
        if (activeRecognition !== recognition) return;
        hadError = true;
        const error = String(event?.error || '');
        const message = error === 'not-allowed' || error === 'service-not-allowed'
          ? t('Mikrofonin käyttö estetty. Salli mikrofoni selaimesta.', 'Microphone access was blocked. Enable it in your browser.')
          : error === 'audio-capture'
            ? t('Mikrofonia ei löytynyt.', 'No microphone was found.')
            : error === 'no-speech'
              ? t('Puhetta ei tunnistettu. Yritä uudelleen.', 'No speech was detected. Try again.')
              : error === 'network' || error === 'language-not-supported'
                ? t('Puheentunnistus ei ole käytettävissä juuri nyt.', 'Speech recognition is unavailable right now.')
                : t('Puheentunnistus epäonnistui. Kirjoita kysymyksesi.', 'Speech recognition failed. Please type your question.');
        if (error !== 'aborted') showVoiceNote(message);
      };
      recognition.onend = () => {
        if (activeRecognition !== recognition) return;
        activeRecognition = null;
        resetVoiceButton();
        if (!heardText) {
          input.value = voiceDraft;
          delete input.dataset.respondoVoiceLang;
        }
        if (!hadError) showVoiceNote(heardText
          ? t('Tarkista teksti ja lähetä.', 'Review the text and press send.')
          : t('Puhetta ei tunnistettu. Yritä uudelleen.', 'No speech was detected. Try again.'));
      };
      input.readOnly = true;
      voiceButton.classList.add('listening');
      voiceButton.setAttribute('aria-pressed', 'true');
      voiceButton.setAttribute('aria-label', t('Lopeta puhuminen', 'Stop voice input'));
      voiceButton.title = t('Lopeta puhuminen', 'Stop voice input');
      showVoiceNote(t('Kuunnellaan…', 'Listening…') + ' ' +
        t('Puhe voidaan käsitellä selaimesi puhepalvelussa.', 'Your browser speech service may process the audio.'));
      try { recognition.start(); }
      catch {
        cancelVoiceInput();
        showVoiceNote(t('Puheentunnistus ei ole käytettävissä juuri nyt.', 'Speech recognition is unavailable right now.'));
      }
    });
  }
  const pageContext = {
    url: String(window.location.href || '').slice(0, 1000),
    title: String(document.title || '').slice(0, 300),
    path: String(window.location.pathname || '').slice(0, 500),
  };

  try {
    const key = 'respondo-visitor-' + company;
    visitorRef = isPreview ? crypto.randomUUID() : (sessionStorage.getItem(key) || crypto.randomUUID());
    if(!isPreview)sessionStorage.setItem(key, visitorRef);
  } catch {
    visitorRef = String(Date.now()) + Math.random().toString(36).slice(2);
  }

  const escapeHtml = (value) =>
    String(value ?? '').replace(/[&<>"']/g, (m) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    })[m]);

  const linkify = (value) =>
    escapeHtml(value).replace(
      /(https?:\/\/[^\s<]+)/g,
      '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
    );

  function addMessage(text, who = 'bot', remember = true) {
    const el = document.createElement('div');
    el.className = 'msg ' + who;
    if (who === 'bot') el.innerHTML = linkify(text);
    else el.textContent = text;
    chat.appendChild(el);
    chat.scrollTop = chat.scrollHeight;
    if (remember) rememberSessionMessage(text,who);
    return el;
  }

  // Tab-only continuity: no third-party storage, no permanent browser history.
  // Keep a small transcript for the current visitor and discard it after 2h.
  const SESSION_HISTORY_KEY = 'respondo-tab-chat-v1:' +
    encodeURIComponent(serviceOrigin) + ':' + encodeURIComponent(company);
  const SESSION_HISTORY_TTL_MS = 2 * 60 * 60 * 1000;
  let sessionTranscript = [];
  let replayingSession = false;

  function storeSessionSnapshot() {
    if (isPreview || !visitorRef || !sessionTranscript.length) return;
    try {
      sessionStorage.setItem(SESSION_HISTORY_KEY, JSON.stringify({
        version:1, visitorRef, savedAt:Date.now(),
        turns:sessionTranscript.slice(-12), liveAfter:livePollAfter
      }));
    } catch {} // Disabled storage must never prevent a chat reply.
  }

  function rememberSessionMessage(text, who) {
    if (replayingSession || !experienceConversationStarted ||
        !['user','bot'].includes(who)) return;
    const clean=String(text||'').trim().slice(0,1500);
    if (!clean) return;
    sessionTranscript.push({who,text:clean});
    sessionTranscript=sessionTranscript.slice(-12);
    storeSessionSnapshot();
  }

  function restoreSessionTranscript() {
    if(isPreview)return false;
    try {
      const raw=sessionStorage.getItem(SESSION_HISTORY_KEY);
      if (!raw) return false;
      const saved=JSON.parse(raw);
      if (saved.version!==1 || saved.visitorRef!==visitorRef ||
          !Number.isFinite(saved.savedAt) ||
          saved.savedAt>Date.now()+60000 ||
          Date.now()-saved.savedAt>SESSION_HISTORY_TTL_MS ||
          !Array.isArray(saved.turns)) {
        sessionStorage.removeItem(SESSION_HISTORY_KEY);
        return false;
      }
      const turns=saved.turns.slice(-12).filter(item=>
        item && ['user','bot'].includes(item.who) &&
        typeof item.text==='string' &&
        item.text.trim().length>0 && item.text.length<=1500);
      if (!turns.length) return false;
      sessionTranscript=turns;
      if (typeof saved.liveAfter==='string' &&
          Number.isFinite(Date.parse(saved.liveAfter))) livePollAfter=saved.liveAfter;
      replayingSession=true;
      chat.replaceChildren();
      for (const item of turns) addMessage(item.text,item.who);
      replayingSession=false;
      experienceConversationStarted=true;
      return true;
    } catch {
      replayingSession=false;
      return false;
    }
  }

  function safeActionUrl(value) {
    const url = String(value || '').trim();
    return /^(https?:\/\/|tel:|mailto:)/i.test(url) ? url : '';
  }

  function trackAction(action) {
    try {
      fetch(serviceOrigin + '/api/public/' + encodeURIComponent(company) + '/action-event', {
        method: 'POST',
        mode: 'cors',
        credentials: 'omit',
        keepalive: true,
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify({
          actionType: action.type || 'link',
          label: action.label,
          target: action.url || '',
          widgetToken: token,
          visitorRef,
          pageContext,
        }),
      }).catch(() => {});
    } catch {}
  }

  function renderActions(actions = [], question = '') {
    const valid = (Array.isArray(actions) ? actions : [])
      .filter((x) => x?.label && (
        safeActionUrl(x?.url) ||
        ['lead','contact_form','quote_form','booking_form','return_form','order_form','mainio_move_form'].includes(x?.mode)
      ))
      .slice(0, 4);
    if (!valid.length) return;
    const wrap = document.createElement('div');
    wrap.className = 'actions';

    valid.forEach((action) => {
      if (action.mode === 'mainio_move_form') {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = action.label + ' →';
        button.addEventListener('click', () => {
          trackAction(action);
          showMainioMovingForm(question);
        });
        wrap.appendChild(button);
        return;
      }
      if (action.mode === 'lead' || action.mode === 'contact_form') {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = action.label + ' →';
        button.addEventListener('click', () => {
          trackAction(action);
          showLeadForm(question);
        });
        wrap.appendChild(button);
        return;
      }

      if (['quote_form','booking_form','return_form','order_form'].includes(action.mode)) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = action.label + ' →';
        button.addEventListener('click', () => {
          trackAction(action);
          showActionForm(action, question);
        });
        wrap.appendChild(button);
        return;
      }

      const a = document.createElement('a');
      a.href = safeActionUrl(action.url);
      a.textContent = action.label + ' →';
      if (/^https?:\/\//i.test(a.href)) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
      a.addEventListener('click', () => trackAction(action));
      wrap.appendChild(a);
    });

    chat.appendChild(wrap);
  }

  function renderBranchChoices(items = []) {
    const names=(Array.isArray(items)?items:[]).filter(name=>
      typeof name==='string' && name.length>=2 && name.length<=65
    ).slice(0,1000);
    if(!names.length)return;
    const wrap=document.createElement('div');
    wrap.className='branch-choices';
    wrap.setAttribute('role','group');
    wrap.setAttribute('aria-label',t('Valitse toimipiste','Select a location'));
    const list=document.createElement('div');
    list.className='branch-choice-list';
    const draw=(query='')=>{
      list.replaceChildren();
      const needle=String(query).toLocaleLowerCase();
      const filtered=names.filter(name=>name.toLocaleLowerCase().includes(needle));
      for(const name of filtered.slice(0,18)){
        const button=document.createElement('button');
        button.type='button';button.textContent=name;
        button.addEventListener('click',()=>{
          wrap.querySelectorAll('button').forEach(b=>{b.disabled=true;});
          sendMessage(name);
        });
        list.appendChild(button);
      }
      if(!filtered.length){
        const empty=document.createElement('small');
        empty.textContent=t('Toimipistettä ei löydy','No matching location');
        list.appendChild(empty);
      }
    };
    if(names.length>12){
      const search=document.createElement('input');
      search.type='search';search.autocomplete='off';
      search.placeholder=t('Hae toimipistettä','Search locations');
      search.setAttribute('aria-label',search.placeholder);
      search.addEventListener('input',()=>draw(search.value));
      wrap.appendChild(search);
    }
    wrap.appendChild(list);
    draw();
    chat.appendChild(wrap);
  }

  function renderProducts(items = []) {
    const valid=(Array.isArray(items)?items:[])
      .filter((p)=>p?.name && /^https?:\/\//i.test(safeActionUrl(p.url))).slice(0,4);
    if(!valid.length) return false;
    const wrap=document.createElement('div');
    wrap.className='product-results';
    const locale=widgetLang==='sv'?'sv-SE':widgetLang==='en'?'en-US':'fi-FI';
    function formatPrice(value,currency){
      if(!Number.isFinite(value)) return '';
      const code=currency==='€'?'EUR':currency==='$'?'USD':currency==='£'?'GBP':currency;
      try {if(/^[A-Z]{3}$/.test(code||'')) return new Intl.NumberFormat(locale,{style:'currency',currency:code}).format(value);} catch {}
      return new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format(value);
    }
    for(const item of valid){
      const card=document.createElement('a');
      card.className='product-card'; card.href=item.url;card.target='_blank';card.rel='noopener noreferrer';
      const image=document.createElement(item.imageUrl&&/^https?:\/\//i.test(item.imageUrl)?'img':'span');
      image.className='product-image'+(image.tagName==='SPAN'?' product-image-fallback':'');
      if(image.tagName==='IMG'){
        image.src=item.imageUrl;image.alt=item.name;image.loading='lazy';
        image.addEventListener('error',()=>{
          const fallback=document.createElement('span');fallback.className='product-image product-image-fallback';fallback.textContent='◻';
          image.replaceWith(fallback);
        },{once:true});
      }else image.textContent='◻';
      const details=document.createElement('span');details.className='product-details';
      const title=document.createElement('strong');title.className='product-name';title.textContent=item.name;
      details.appendChild(title);
      if(item.description){
        const description=document.createElement('span');description.className='product-description';
        description.textContent=item.description;details.appendChild(description);
      }
      if(Number.isFinite(item.price)){
        const price=document.createElement('strong');price.className='product-price';
        price.textContent=formatPrice(item.price,item.currency)+
          (Number.isFinite(item.maxPrice)&&item.maxPrice>item.price?' – '+formatPrice(item.maxPrice,item.currency):'');
        details.appendChild(price);
      }
      const cta=document.createElement('span');cta.className='product-open';
      cta.textContent=t('Katso tuote →','View product →');details.appendChild(cta);
      card.append(image,details);
      card.addEventListener('click',()=>trackAction({type:'product',label:item.name,url:item.url}));
      wrap.appendChild(card);
    }
    productSheetContent.replaceChildren(wrap);
    const opener=document.createElement('button');
    opener.type='button';opener.className='product-reopen';
    opener.textContent=experienceText(
      'Näytä '+valid.length+(valid.length===1?' tuote':' tuotetta'),
      'Visa '+valid.length+(valid.length===1?' produkt':' produkter'),
      'View '+valid.length+(valid.length===1?' product':' products')
    );
    opener.addEventListener('click',()=>openProductSheet(opener));
    chat.appendChild(opener);
    openProductSheet(opener);
    return true;
  }

  function showFormChoices(container,choices,submit,translate){
    container.querySelector('[data-form-choices]')?.remove();
    const edits=choices?.edits;
    if(!choices?.labels?.length&&!edits?.length)return;
    const group=document.createElement('div'),selected=new Set();
    group.dataset.formChoices='';group.setAttribute('role','group');
    group.setAttribute('aria-label',translate('Vaihtoehdot','Alternativ','Options'));
    group.style.cssText='display:flex;flex-wrap:wrap;gap:6px;padding:8px';
    const control=(label,action)=>{
      const b=document.createElement('button');b.type='button';b.textContent=label;
      b.style.cssText='border:1px solid #888;border-radius:16px;background:#fff;color:#111;padding:6px 12px;cursor:pointer';
      b.addEventListener('click',action);group.append(b);return b;
    };
    if(edits?.length){
      const section=document.createElement('details'),toggle=document.createElement('summary');
      toggle.textContent=translate('Muokkaa tietoa','Ändra en uppgift','Edit a detail');section.append(toggle);
      for(const edit of edits)section.append(control(edit.label,()=>submit(edit.value)));
      group.append(section);container.append(group);return;
    }
    let done;
    for(const label of choices.labels){
      const b=control(label,()=>{
        if(!choices.multiple){submit(label);return;}
        if(selected.has(label))selected.delete(label);else selected.add(label);
        b.setAttribute('aria-pressed',String(selected.has(label)));
        b.style.background=selected.has(label)?'#d8eaff':'#fff';done.disabled=!selected.size;
      });
      if(choices.multiple)b.setAttribute('aria-pressed','false');
    }
    if(choices.multiple){
      done=control(translate('Valmis','Klar','Done'),()=>submit([...selected].join('; ')));
      done.disabled=true;
    }
    if(choices.optional)control(translate('Ohita','Hoppa över','Skip'),()=>submit(translate('Ohita','Hoppa över','Skip')));
    container.append(group);
  }
  function renderQuickReplies(items = []) {
    quick.innerHTML = '';
    (Array.isArray(items) ? items : []).slice(0, 3).forEach((label) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.dataset.quickReply = String(label || '');
      const submitQuickReply = (event) => {
        if (event) {
          event.preventDefault();
          event.stopPropagation();
        }
        const value = String(button.dataset.quickReply || button.textContent || '').trim();
        if (!value || button.disabled) return;
        button.disabled = true;
        Promise.resolve(sendMessage(value)).finally(() => { button.disabled = false; });
      };
      // iOS Safari can occasionally swallow the synthetic click on controls
      // inside a fixed Shadow DOM panel after scrolling. touchend guarantees
      // the tap is handled; click remains the desktop/accessibility fallback.
      button.addEventListener('touchend', submitQuickReply, { passive:false });
      button.addEventListener('click', (event) => {
        if (event.detail === 0 || !('ontouchstart' in window)) submitQuickReply(event);
      });
      quick.appendChild(button);
    });
  }


  // Mainio's publicly documented moving enquiry: the customer enters facts
  // and explicitly consents, then Mainio's staff approves or rejects the
  // request. Never calculate a move price or reserve a date in this form.
  function showMainioMovingForm(question='') {
    if(chat.querySelector('.mainio-form:not([data-complete="true"])'))return;
    const M={
      fi:{
        heading:'Muuttokartoitus · tarjouspyyntö',intro:'Kerro muutostasi, niin tarkistamme tiedot ja vahvistamme hinnan sekä ajankohdan erikseen.',
        steps:['Muuton perustiedot','Lähtöpaikka','Kohdepaikka','Laatikot ja lisätiedot','Yhteystiedot ja hyväksyntä'],
        type:'Muuton tyyppi',date:'Toivottu muuttopäivä',size:'Asunnon tai toimitilan koko (m²)',people:'Asukkaiden määrä (valinnainen)',
        wholeApartment:'Muutetaanko koko asunto?',yearsAtCurrentHome:'Kuinka kauan olette asuneet nykyisessä asunnossa? (valinnainen)',
        street:'Katuosoite ja talonumero',city:'Postitoimipaikka',housing:'Kiinteistön tyyppi',floor:'Kerros, jos kerrostalo',
        elevator:'Onko hissi?',parking:'Saako muuttoauton oven eteen?',ownBoxes:'Onko omia muuttolaatikoita?',
        requestedBoxes:'Kuinka monta vuokralaatikkoa toivot? (valinnainen)',carrying:'Tarvitsetko kantoapua?',
        packing:'Tarvitsetko pakkausapua?',storage:'Tarvitsetko varastointia?',special:'Suuret, painavat tai erityiset tavarat (esim. piano)',
        notes:'Muut lisätiedot / kantomatkat',name:'Koko nimi (etunimi ja sukunimi)',contact:'Puhelinnumero tai sähköposti',extraContact:'Toinen yhteystieto (valinnainen)',
        consent:'Hyväksyn, että antamani tiedot lähetetään Mainio Muuttopalvelulle tarjouspyynnön käsittelyä varten.',
        none:'Valitse',yes:'Kyllä',no:'Ei',unknown:'En tiedä',some:'Osittain',na:'Ei koske',
        home:'Kotimuutto',business:'Yritysmuutto',other:'Muu kuljetus',apartment:'Kerrostalo',
        detached:'Omakotitalo',row:'Rivitalo',businessPlace:'Yritystila',otherPlace:'Muu',prev:'Edellinen',next:'Seuraava',
        send:'Lähetä Mainion tarkistettavaksi',sending:'Lähetetään…',
        sent:'Kiitos! Saimme tarjouspyyntösi ja tarkistamme sen. Vahvistamme hinnan, ajankohdan ja tilauksen erikseen.',
        error:'Lähetys epäonnistui. Tarkista tiedot ja yritä uudelleen.',
        boxHint:'Laatikko-ohjeemme on suuntaa antava: noin 0,8–1 laatikkoa / m². Arvioi tarvitsemasi määrä, niin tarkistamme sen.'
      },
      sv:{
        heading:'Flyttkartläggning · offertförfrågan',intro:'Beskriv din flytt så granskar vi uppgifterna och bekräftar pris och datum separat.',
        steps:['Grunduppgifter','Från','Till','Flyttlådor och tillägg','Kontaktuppgifter och samtycke'],
        type:'Typ av flytt',date:'Önskat flyttdatum',size:'Bostadens eller lokalens storlek (m²)',people:'Antal boende (valfritt)',
        wholeApartment:'Ska hela bostaden flyttas?',yearsAtCurrentHome:'Hur länge har ni bott i er nuvarande bostad? (valfritt)',
        street:'Gatuadress och nummer',city:'Ort',housing:'Typ av byggnad',floor:'Våning, om höghus',
        elevator:'Finns hiss?',parking:'Kan flyttbilen stå vid dörren?',ownBoxes:'Har du egna flyttlådor?',
        requestedBoxes:'Hur många hyrlådor önskar du? (valfritt)',carrying:'Behöver du bärhjälp?',
        packing:'Behöver du packhjälp?',storage:'Behöver du magasinering?',special:'Stora eller tunga föremål (t.ex. piano)',
        notes:'Övriga uppgifter / bäravstånd',name:'För- och efternamn',contact:'Telefonnummer eller e-post',extraContact:'Ytterligare kontaktuppgift (valfritt)',
        consent:'Jag godkänner att uppgifterna skickas till Mainio Muuttopalvelu för behandling av offertförfrågan.',
        none:'Välj',yes:'Ja',no:'Nej',unknown:'Vet inte',some:'Delvis',na:'Ej aktuellt',
        home:'Bostadsflytt',business:'Företagsflytt',other:'Annan transport',apartment:'Flervåningshus',
        detached:'Villa',row:'Radhus',businessPlace:'Företagslokal',otherPlace:'Annat',prev:'Tillbaka',next:'Nästa',
        send:'Skicka för granskning',sending:'Skickar…',
        sent:'Tack! Vi har tagit emot din förfrågan och granskar den. Vi bekräftar pris, datum och bokning separat.',
        error:'Det gick inte att skicka. Kontrollera uppgifterna och försök igen.',
        boxHint:'Våra riktvärden är cirka 0,8–1 flyttlåda per m². Ange ett ungefärligt antal, så kontrollerar vi behovet.'
      },
      en:{
        heading:'Moving enquiry · quote request',intro:'Tell us about your move. We will review the details and confirm the price and date separately.',
        steps:['Move details','Moving from','Moving to','Boxes and extras','Contact and consent'],
        type:'Type of move',date:'Preferred moving date',size:'Property size (m²)',people:'Number of residents (optional)',
        wholeApartment:'Are you moving the entire home?',yearsAtCurrentHome:'How long have you lived at your current address? (optional)',
        street:'Street address and building number',city:'City',housing:'Property type',floor:'Floor if apartment building',
        elevator:'Is there an elevator?',parking:'Can the moving van park at the entrance?',ownBoxes:'Do you have your own moving boxes?',
        requestedBoxes:'How many rental boxes would you like? (optional)',carrying:'Do you need carrying help?',
        packing:'Do you need packing help?',storage:'Do you need storage?',special:'Large or heavy items (e.g. piano)',
        notes:'Other details / carrying distances',name:'Full name (first and last)',contact:'Phone number or email',extraContact:'Another contact method (optional)',
        consent:'I agree to send the information to Mainio Muuttopalvelu so they can review this quote request.',
        none:'Select',yes:'Yes',no:'No',unknown:'Not sure',some:'Some',na:'Not applicable',
        home:'Home move',business:'Business move',other:'Other transport',apartment:'Apartment building',
        detached:'Detached house',row:'Terraced house',businessPlace:'Business premises',otherPlace:'Other',
        prev:'Back',next:'Next',send:'Submit for Mainio’s review',sending:'Sending…',
        sent:'Thanks! We have received your request and will review it. We will confirm the price, date and booking separately.',
        error:'Could not send. Check the details and try again.',
        boxHint:'Our guideline is approximately 0.8–1 moving box per m². Enter an estimate and we will check the quantity.'
      }
    };
    const L=M[widgetLang]||M.fi;
    const form=document.createElement('form');
    form.className='actionbox mainio-form';
    form.setAttribute('novalidate','');
    const options=(values)=>'<option value="">'+escapeHtml(L.none)+'</option>'+
      values.map(([value,label])=>'<option value="'+escapeHtml(value)+'">'+escapeHtml(label)+'</option>').join('');
    const yesNo=[['yes',L.yes],['no',L.no],['unknown',L.unknown]];
    const house=[['apartment',L.apartment],['detached',L.detached],['row',L.row],['business',L.businessPlace],['other',L.otherPlace],['unknown',L.unknown]];
    const field=(name,label,type='text',required=false,extra='')=>
      '<label>'+escapeHtml(label)+'<input name="'+name+'" type="'+type+'"'+
      (required?' required':'')+' '+extra+'></label>';
    const select=(name,label,list,required=false)=>
      '<label>'+escapeHtml(label)+'<select name="'+name+'"'+(required?' required':'')+'>'+options(list)+'</select></label>';
    const block=(index,content)=>'<fieldset class="mainio-step" data-step="'+index+'"'+(index?' hidden':'')+
      '><legend>'+String(index+1)+'/5 · '+escapeHtml(L.steps[index])+'</legend>'+content+'</fieldset>';
    const origin=(prefix)=>field(prefix+'Address',L.street,'text',true,'maxlength="220"')+
      field(prefix+'City',L.city,'text',true,'maxlength="100"')+
      select(prefix+'Housing',L.housing,house,true)+
      field(prefix+'Floor',L.floor,'text',false,'maxlength="24"')+
      select(prefix+'Elevator',L.elevator,[...yesNo,['na',L.na]],true)+
      select(prefix+'Parking',L.parking,yesNo,true);
    const body=
      block(0,select('serviceType',L.type,[['home',L.home],['business',L.business],['other',L.other]],true)+
        field('desiredDate',L.date,'date',true)+field('areaSqm',L.size,'number',true,'min="1" max="1500" step="0.5"')+
        field('peopleCount',L.people,'number',false,'min="1" max="999"')+
        select('wholeApartment',L.wholeApartment,yesNo,false)+
        field('yearsAtCurrentHome',L.yearsAtCurrentHome,'text',false,'maxlength="80"'))+
      block(1,origin('origin'))+block(2,origin('destination'))+
      block(3,select('ownBoxes',L.ownBoxes,[['yes',L.yes],['no',L.no],['some',L.some],['unknown',L.unknown]],true)+
        '<small class="mainio-info">'+escapeHtml(L.boxHint)+'</small>'+
        '<small class="mainio-info" data-mainio-box-estimate></small>'+
        field('boxCount',L.requestedBoxes,'number',false,'min="0" max="9999"')+
        select('carryingHelp',L.carrying,yesNo,true)+select('packingHelp',L.packing,yesNo,true)+
        select('storageNeeded',L.storage,yesNo,true)+
        '<label>'+escapeHtml(L.special)+'<textarea name="specialItems" maxlength="650"></textarea></label>'+
        '<label>'+escapeHtml(L.notes)+'<textarea name="notes" maxlength="850"></textarea></label>')+
      block(4,field('name',L.name,'text',true,'maxlength="120"')+
        field('contact',L.contact,'text',true,'maxlength="220"')+
        field('extraContact',L.extraContact,'text',false,'maxlength="220"')+
        '<label class="mainio-consent"><input name="consent" type="checkbox" required> '+escapeHtml(L.consent)+'</label>'+
        '<small class="mainio-info">'+escapeHtml(L.intro)+'</small>');
    form.innerHTML='<b>'+escapeHtml(L.heading)+'</b><small>'+escapeHtml(L.intro)+'</small>'+body+
      '<div class="mainio-nav"><button type="button" data-mainio-back hidden>'+escapeHtml(L.prev)+'</button>'+
      '<button type="button" data-mainio-next>'+escapeHtml(L.next)+'</button>'+
      '<button type="submit" data-mainio-submit hidden>'+escapeHtml(L.send)+'</button></div>'+
      '<div class="mainio-error" role="alert"></div><div class="mainio-success" role="status"></div>';
    chat.appendChild(form);
    let step=0;
    const steps=[...form.querySelectorAll('[data-step]')];
    const back=form.querySelector('[data-mainio-back]'),next=form.querySelector('[data-mainio-next]');
    const send=form.querySelector('[data-mainio-submit]'),error=form.querySelector('.mainio-error');
    const show=(index)=>{
      step=index;steps.forEach((x,i)=>x.hidden=i!==step);
      back.hidden=step===0;next.hidden=step===steps.length-1;send.hidden=step!==steps.length-1;
      error.textContent='';chat.scrollTop=chat.scrollHeight;
    };
    const estimateEl=form.querySelector('[data-mainio-box-estimate]');
    const updateBoxEstimate=()=>{
      const sqm=Number(form.elements.areaSqm.value);
      if(!Number.isFinite(sqm)||sqm<=0||sqm>1500){estimateEl.textContent='';return;}
      const lo=Math.ceil(sqm*0.8),hi=Math.ceil(sqm);
      estimateEl.textContent=widgetLang==='en'
        ? 'Based on '+sqm+' m², Mainio’s two guidance figures suggest about '+lo+'–'+hi+' boxes. This is an estimate, not a confirmed number.'
        : widgetLang==='sv'
          ? 'För '+sqm+' m² ger Mainios två riktvärden ungefär '+lo+'–'+hi+' lådor. Det är en uppskattning.'
          : sqm+' m²:n asunnolle Mainion kaksi ohjetta antavat suuntaa-antavaksi arvioksi noin '+lo+'–'+hi+' laatikkoa. Määrä vahvistetaan erikseen.';
    };
    form.elements.areaSqm.addEventListener('input',updateBoxEstimate);
    updateBoxEstimate();
    form.elements.desiredDate.min=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Helsinki'});
    function validateStep(){
      const current=steps[step];
      const prefix=step===1?'origin':step===2?'destination':'';
      if(prefix){
        form.elements[prefix+'Floor'].required=form.elements[prefix+'Housing'].value==='apartment';
      }
      const elements=[...current.querySelectorAll('input,textarea,select')];
      for(const el of elements){
        if(!el.checkValidity()){el.reportValidity();el.focus();return false;}
      }
      return true;
    }
    back.addEventListener('click',()=>show(Math.max(0,step-1)));
    next.addEventListener('click',()=>{if(validateStep())show(Math.min(steps.length-1,step+1));});
    form.addEventListener('submit',async(ev)=>{
      ev.preventDefault();
      if(!validateStep())return;
      const fields=Object.fromEntries(new FormData(form).entries());
      fields.consent=form.elements.consent.checked;
      // Enforce the previous steps too; changing values must not bypass them.
      for(const required of ['serviceType','desiredDate','areaSqm','originAddress','originCity','originHousing',
         'originElevator','originParking','destinationAddress','destinationCity','destinationHousing',
         'destinationElevator','destinationParking','ownBoxes','carryingHelp','packingHelp','storageNeeded','name','contact']){
        if(!String(fields[required]||'').trim()){error.textContent=L.error;return;}
      }
      if(fields.originHousing==='apartment'&&!fields.originFloor){show(1);error.textContent=L.error;return;}
      if(fields.destinationHousing==='apartment'&&!fields.destinationFloor){show(2);error.textContent=L.error;return;}
      send.disabled=true;const old=send.textContent;send.textContent=L.sending;error.textContent='';
      try{
        const response=await fetch(serviceOrigin+'/api/public/'+encodeURIComponent(company)+'/action-request',{
          method:'POST',mode:'cors',credentials:'omit',
          headers:{'Content-Type':'text/plain;charset=UTF-8'},
          body:JSON.stringify({
            type:'quote',mode:'mainio_move',fields,question,
            widgetToken:token,visitorRef,sourceChannel:'website',lang:widgetLang,pageContext
          }),
        });
        const data=await response.json().catch(()=>({}));
        if(!response.ok||!data.ok)throw new Error(data.error||L.error);
        const success=form.querySelector('.mainio-success');
        success.textContent=data.customerMessage||L.sent;
        if(data.trackingUrl){
          try{
            const tracking=new URL(String(data.trackingUrl));
            if(tracking.protocol==='https:'&&tracking.hostname==='respondoai.fi'&&
              tracking.pathname.startsWith('/request-status/')){
              const link=document.createElement('a');
              link.href=tracking.href;
              link.target='_blank';
              link.rel='noopener noreferrer';
              link.textContent=experienceText('Seuraa pyyntöä','Följ förfrågan','Track request');
              success.appendChild(document.createTextNode(' '));
              success.appendChild(link);
            }
          }catch{}
        }
        form.dataset.complete='true';
        form.querySelectorAll('input,select,textarea,button').forEach(el=>{el.disabled=true;});
        send.hidden=true;back.hidden=true;
      }catch(err){error.textContent=err.message||L.error;send.disabled=false;send.textContent=old;}
    });
    show(0);
  }

  function showActionForm(action, question) {
    const draft=Array.from(chat.querySelectorAll('.actionbox')).find(form=>
      form.dataset.mode===action.mode && form.dataset.complete!=='true');
    if(draft){
      draft.scrollIntoView({block:'nearest'});
      draft.querySelector('input:not(:disabled),select:not(:disabled),textarea:not(:disabled)')?.focus({preventScroll:true});
      return;
    }

    const box = document.createElement('form');
    box.className = 'actionbox';
    box.dataset.mode=action.mode;

    const returnKey=action.mode==='return_form'?crypto.randomUUID():null;
    if (action.mode === 'quote_form') {
      box.innerHTML =
        '<b>' + t('Laske tarjous tästä', 'Calculate a quote') + '</b>' +
        '<small>' + t('Kerro määrä ja mitä tarvitset. Jos yritys on määrittänyt hintakaavan, Botti laskee hinnan heti.', 'Tell us the quantity and what you need. If the company has configured pricing, the assistant calculates it immediately.') + '</small>' +
        '<input name="name" maxlength="120" placeholder="' + t('Nimi', 'Name') + '">' +
        '<input name="contact" maxlength="220" required placeholder="' + t('Puhelin tai sähköposti', 'Phone or email') + '">' +
        '<input name="quantity" inputmode="decimal" min="0" step="0.01" placeholder="' + t('Määrä', 'Quantity') + '">' +
        (quoteDistanceRequired ? '<label>' + experienceText('Matka kilometreinä','Resa i kilometer','Travel distance in kilometres') + '<input name="distanceKm" type="number" min="0" max="100000" step="0.001"></label>' : '') +
        '<textarea name="details" maxlength="1800" placeholder="' + t('Mitä tarvitset?', 'What do you need?') + '">' + escapeHtml(question) + '</textarea>' +
        '<input name="budget" maxlength="120" placeholder="' + t('Budjetti, jos tiedossa', 'Budget, if known') + '">' +
        '<button type="submit">' + t('Laske ja lähetä tarjouspyyntö', 'Calculate and send') + '</button>' +
        '<div class="action-ok"></div>';
    } else if (action.mode === 'booking_form') {
      box.innerHTML =
        '<b>' + experienceText('Pyydä sopivaa aikaa', 'Fråga efter en lämplig tid', 'Request an appointment time') + '</b>' +
        '<small>' + experienceText('Näet mahdolliset ajat. Yritys tarkistaa työn keston ja vahvistaa varauksen erikseen. Ajan valinta ei vielä varaa sitä.', 'Tiderna är preliminära. Företaget kontrollerar arbetets längd och bekräftar bokningen separat. Ett valt alternativ är ingen bekräftad bokning.', 'Times are tentative. The business must verify the job duration and confirm the booking separately. Selecting a slot does not reserve it.') + '</small>' +
        '<input name="name" maxlength="120" placeholder="' + t('Nimi', 'Name') + '">' +
        '<input name="contact" maxlength="220" required placeholder="' + t('Puhelin tai sähköposti', 'Phone or email') + '">' +
        '<select name="slotId" required><option value="">' + t('Haetaan vapaita aikoja…', 'Loading available times…') + '</option></select>' +
        '<textarea name="note" maxlength="1000" placeholder="' + t('Lisätieto', 'Additional note') + '"></textarea>' +
        '<button type="submit" disabled>' + experienceText('Lähetä aikatoive', 'Skicka tidsförfrågan', 'Send appointment request') + '</button>' +
        '<div class="action-ok"></div>';
    } else if(action.mode==='return_form'){
      box.innerHTML='<b>'+experienceText('Palautuspyyntö','Returförfrågan','Return request')+'</b>'+
        '<label>'+experienceText('Tilausnumero','Ordernummer','Order number')+'<input name="orderNumber" required maxlength="120"></label>'+
        '<label>'+experienceText('Tilauksen sähköposti','Beställningens e-post','Order email')+'<input type="email" name="email" required maxlength="220"></label>'+
        '<label>'+experienceText('Palautettava tuote ja määrä','Vara och antal','Item and quantity')+'<input name="item" required maxlength="250"></label>'+
        '<label>'+experienceText('Lisätiedot (valinnainen)','Mer information (valfritt)','Additional details (optional)')+'<textarea name="reason" maxlength="700"></textarea></label>'+
        '<button type="submit">'+experienceText('Lähetä palautuspyyntö','Skicka returförfrågan','Submit return request')+'</button><div class="action-ok"></div>';
    } else {
      box.innerHTML =
        '<b>' + t('Tarkista tilauksen tila', 'Check order status') + '</b>' +
        '<small>' + t('Anna tilausnumero ja tilauksessa käytetty sähköposti.', 'Enter the order number and email used for the order.') + '</small>' +
        '<input name="orderNumber" maxlength="120" required placeholder="' + t('Tilausnumero', 'Order number') + '">' +
        '<input name="email" type="email" maxlength="220" required placeholder="' + t('Sähköposti', 'Email') + '">' +
        '<button type="submit">' + t('Tarkista', 'Check') + '</button>' +
        '<div class="action-ok"></div>';
    }

    if (action.mode === 'booking_form') {
      const slotSelect = box.elements.slotId;
      const submitButton = box.querySelector('button[type="submit"]');
      fetch(
        serviceOrigin + '/api/public/' + encodeURIComponent(company) +
        '/booking-slots?widgetToken=' + encodeURIComponent(token) + '&lang=' + encodeURIComponent(widgetLang) + '&visitorRef=' + encodeURIComponent(visitorRef),
        { method:'GET', mode:'cors', credentials:'omit' }
      )
        .then(async (res) => {
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data.error || 'Slots failed');
          const slots = Array.isArray(data.slots) ? data.slots : [];
          if (!slots.length) {
            slotSelect.innerHTML = '<option value="">' + t('Ei vapaita aikoja juuri nyt', 'No available times right now') + '</option>';
            submitButton.disabled = true;
            return;
          }
          slotSelect.innerHTML =
            '<option value="">' + t('Valitse vapaa aika', 'Choose an available time') + '</option>' +
            slots.map((slot) => {
              const start = new Date(slot.starts_at);
              const end = new Date(slot.ends_at);
              const locale = widgetLang === 'en' ? 'en-GB-u-hc-h12' : widgetLang === 'sv' ? 'sv-SE' : 'fi-FI';
              const date = start.toLocaleDateString(locale, { weekday:'short', day:'2-digit', month:'2-digit' });
              const startTime = start.toLocaleTimeString(locale, { hour:'2-digit', minute:'2-digit' });
              const endTime = end.toLocaleTimeString(locale, { hour:'2-digit', minute:'2-digit' });
              return '<option value="' + escapeHtml(slot.id) + '">' +
                escapeHtml(date + ' · ' + startTime + '–' + endTime) +
                '</option>';
            }).join('');
          submitButton.disabled = false;
        })
        .catch(() => {
          slotSelect.innerHTML = '<option value="">' + t('Vapaita aikoja ei saatu ladattua', 'Available times could not be loaded') + '</option>';
          submitButton.disabled = true;
        });
    }

    box.addEventListener('submit', async (event) => {
      event.preventDefault();
      const fd = new FormData(box);
      const fields = Object.fromEntries(fd.entries());
      const button = box.querySelector('button[type="submit"]');
      const original = button.textContent;
      button.disabled = true;
      button.textContent = t('Lähetetään…', 'Sending…');

      try {
        const type =
          action.mode === 'quote_form' ? 'quote' :
          action.mode === 'booking_form' ? 'booking' :
          action.mode === 'return_form' ? 'return_request' :
          'order_status';

        const res = await fetch(serviceOrigin + '/api/public/' + encodeURIComponent(company) + '/action-request', {
          method:'POST',
          mode:'cors',
          credentials:'omit',
          headers:{ 'Content-Type':'text/plain;charset=UTF-8' },
          body:JSON.stringify({
            type,
            fields,
            ...(returnKey?{requestKey:returnKey}:{}),
            question,
            widgetToken:token,
            visitorRef,
            sourceChannel:'website',
            lang:widgetLang,
            pageContext,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.ok!==true) throw new Error(data.error || 'Action failed');

        const ok = box.querySelector('.action-ok');
        let resultHtml = '<div class="action-confirmed">✓ ' +
          escapeHtml(data.customerMessage || t('Pyyntö vastaanotettu', 'Request received')) +
          '</div>';
        for(const shipment of (data.orderStatus?.tracking||[])){
          const href=safeActionUrl(shipment.url);
          if(href&&/^https:\/\//i.test(href))resultHtml+='<a target="_blank" rel="noopener noreferrer" href="'+escapeHtml(href)+'">'+escapeHtml([experienceText('Seuraa lähetystä','Spåra leveransen','Track shipment'),shipment.company,shipment.number].filter(Boolean).join(' · '))+'</a>';
        }
        if (data.trackingUrl) {
          try {
            const tracking = new URL(String(data.trackingUrl));
            if (tracking.protocol === 'https:' && tracking.hostname === 'respondoai.fi' &&
                tracking.pathname.startsWith('/request-status/')) {
              resultHtml += '<a class="action-pay" href="' + escapeHtml(tracking.href) +
                '" target="_blank" rel="noopener noreferrer">' +
                experienceText('Seuraa pyyntösi tilaa', 'Följ din förfrågans status', 'Track your request') + '</a>';
            }
          } catch {}
        }

        if (data.quote) {
          const q = data.quote;
          const locale = widgetLang === 'en' ? 'en-IE' : widgetLang === 'sv' ? 'sv-SE' : 'fi-FI';
          const currency = new Intl.NumberFormat(locale, { style:'currency', currency:q.currency || 'EUR' });
          const total = currency.format(Number(q.total || 0));
          const discountText = q.workDiscountPercent > 0 && q.workDiscount > 0
            ? experienceText('Työn määräalennus', 'Mängdrabatt på arbetet', 'Volume discount on work') +
              ' ' + new Intl.NumberFormat(locale, {maximumFractionDigits:2}).format(q.workDiscountPercent) +
              ' % · −' + currency.format(q.workDiscount)
            : '';
          resultHtml +=
            '<div class="quote-result">' +
              '<small>' + escapeHtml(q.serviceName || experienceText('Palvelu', 'Tjänst', 'Service')) + '</small>' +
              (!data.checkoutUrl ? '<small>' + experienceText('Hinta-arvio', 'Prisuppskattning', 'Estimated price') + '</small>' : '') +
              '<strong>' + escapeHtml(total) + '</strong>' +
              (Number.isFinite(q.distanceKm) && Number.isFinite(q.travel) ? '<span>' + escapeHtml(
                experienceText('Matka','Resa','Travel') + ' · ' + new Intl.NumberFormat(locale).format(q.distanceKm) +
                  ' km · ' + currency.format(q.travel)
              ) + '</span>' : '') +
              (discountText ? '<span>' + escapeHtml(discountText) + '</span>' : '') +
              (q.minimumApplied ? '<span>' + experienceText('Vähimmäisveloitus käytössä', 'Minimidebitering tillämpas', 'Minimum charge applies') + '</span>' : '') +
              '<span>' + escapeHtml(
                q.vatPercent > 0
                  ? (widgetLang === 'en'
                      ? 'includes VAT ' + q.vatPercent + '%'
                      : widgetLang === 'sv'
                        ? 'inklusive moms ' + q.vatPercent + ' %'
                        : 'sisältää ALV ' + q.vatPercent + ' %')
                  : t('ALV 0 %', 'VAT 0%')
              ) + '</span>' +
            '</div>';
          if (data.checkoutUrl) {
            resultHtml += '<a class="action-pay" href="' + escapeHtml(data.checkoutUrl) + '" target="_blank" rel="noopener noreferrer">' +
              t('Maksa / hyväksy tarjous →', 'Pay / accept quote →') +
              '</a>';
          } else {
            resultHtml += '<small class="action-pay-note">' +
              experienceText('Yritys käsittelee tarjouspyynnön ja voi vahvistaa hinnan.', 'Företaget behandlar offertförfrågan och kan bekräfta priset.', 'The company can confirm the price after reviewing the quote request.') +
              '</small>';
          }
        }

        if (data.booking?.startsAt && !data.approvalRequired && Number.isFinite(Date.parse(data.booking.startsAt))) {
          const start = new Date(data.booking.startsAt);
          const locale = widgetLang === 'en' ? 'en-GB-u-hc-h12' : widgetLang === 'sv' ? 'sv-SE' : 'fi-FI';
          const formatted = start.toLocaleString(locale, {
            weekday:'long', day:'2-digit', month:'2-digit', year:'numeric',
            hour:'2-digit', minute:'2-digit'
          });
          const calendarPending = data.calendarSync?.status === 'failed';
          resultHtml += '<div class="booking-confirmed"><strong>' +
            (calendarPending ? t('Varauspyyntö vastaanotettu', 'Booking request received') : t('Aika varattu', 'Time booked')) +
            '</strong><span>' + escapeHtml(formatted) + '</span></div>';
          if (calendarPending) {
            resultHtml += '<small>' + t('Kalenterisynkronointia ei voitu vahvistaa.', 'Calendar sync could not be confirmed.') + '</small>';
          }
        }

        ok.innerHTML = resultHtml;
        box.dataset.complete='true';
        box.querySelectorAll('input,textarea,select,button').forEach((el) => el.disabled = true);
        button.textContent = t('Valmis ✓', 'Done ✓');

        if (type === 'order_status' && data.customerMessage) {
          addMessage(data.customerMessage);
        }
      } catch (err) {
        box.querySelector('.action-ok').textContent = err.message && err.message!=='Action failed' ? err.message : t('Lähetys epäonnistui.', 'Sending failed.');
        button.disabled = false;
        button.textContent = original;
      }

      chat.scrollTop = chat.scrollHeight;
    });

    chat.appendChild(box);
    chat.scrollTop = chat.scrollHeight;
  }

  function showLeadForm(question, intake = null) {
    const intakeId = typeof intake?.confirmationId === 'string' ? intake.confirmationId : '';
    const existing = chat.querySelector('.leadbox');
    if (existing && (!intakeId || existing.dataset.intakeId === intakeId)) return;
    if (existing) existing.remove();
    const contactLang = ['fi','sv','en'].includes(intake?.language) ? intake.language : widgetLang;
    const contactText = (fi,sv,en) => contactLang === 'sv' ? sv : contactLang === 'en' ? en : fi;
    const box = document.createElement('form');
    box.className = 'leadbox';
    box.dataset.intakeId = intakeId;
    const sendCaption = contactText('Pyydä yhteydenottoa','Be om kontakt','Send contact details');
    const consentCaption = contactText(
      'Hyväksyn, että yritys saa yhteystietoni tätä pyyntöä varten.',
      'Jag godkänner att företaget får mina kontaktuppgifter för den här förfrågan.',
      'I agree to share my contact details with the company for this request.'
    );
    box.innerHTML = '<b>' + contactText('Haluatko yrityksen ottavan sinuun yhteyttä?','Vill du att företaget kontaktar dig?','Would you like the company to contact you?') +
      '</b><small>' + contactText('Anna puhelinnumero tai sähköposti.','Ange telefonnummer eller e-postadress.','Enter your phone number or email.') +
      '</small><label style="display:flex;align-items:flex-start;gap:8px;margin:10px 0;font-size:12px"><input type="checkbox" name="consent" required style="width:auto;margin-top:2px">' +
      consentCaption + '</label><input name="name" maxlength="120" aria-label="' +
      contactText('Nimi, jos haluat','Namn (valfritt)','Name (optional)') + '" placeholder="' +
      contactText('Nimi, jos haluat','Namn (valfritt)','Name (optional)') +
      '"><input name="contact" maxlength="220" required aria-label="' +
      contactText('Puhelinnumero tai sähköposti','Telefonnummer eller e-post','Phone or email') + '" placeholder="' +
      contactText('Puhelinnumero tai sähköposti','Telefonnummer eller e-post','Phone or email') +
      '"><button type="submit">' + sendCaption + '</button><div class="lead-ok" aria-live="polite"></div>';
    box.addEventListener('submit', async (event) => {
      event.preventDefault();
      const contact = String(box.elements.contact.value || '').trim();
      const person = String(box.elements.name.value || '').trim();
      if (!contact || !box.elements.consent.checked) return;
      const button = box.querySelector('button');
      button.disabled = true;
      button.textContent = contactText('Lähetetään…','Skickar…','Sending…');
      const email = contact.includes('@') ? contact : '';
      const phone = email ? '' : contact;
      try {
        const res = await fetch(serviceOrigin + '/api/public/' + encodeURIComponent(company) + '/lead', {
          method: 'POST',
          mode: 'cors',
          credentials: 'omit',
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          body: JSON.stringify({ name: person, email, phone, message: question, consent: box.elements.consent.checked,
            widgetToken: token, visitorRef, lang: contactLang, pageContext, ...(intakeId ? {intakeId} : {}) }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.ok!==true) throw new Error(data.error || 'Lähetys epäonnistui');
        box.querySelector('.lead-ok').textContent = isPreview ? testResult() : contactText('Kiitos, yhteystiedot on lähetetty.','Tack, kontaktuppgifterna har skickats.','Thank you. Your contact details were sent.');
        box.querySelectorAll('input,button').forEach((el) => el.disabled = true);
        button.textContent = contactText('Lähetetty','Skickat','Sent');
      } catch {
        box.querySelector('.lead-ok').textContent = contactText('Lähetys ei onnistunut. Yritä uudelleen.','Det gick inte att skicka. Försök igen.','Sending failed. Please try again.');
        button.disabled = false;
        button.textContent = sendCaption;
      }
    });
    chat.appendChild(box);
    chat.scrollTop = chat.scrollHeight;
  }

  function setAccent(value) {
    const valid=(v)=>/^#[0-9a-f]{6}$/i.test(String(v||''));
    const accent=valid(value)?String(value):valid(fallbackAccent)?fallbackAccent:'#111113';
    const channels=[1,3,5].map((i)=>parseInt(accent.slice(i,i+2),16)/255);
    const linear=channels.map((v)=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
    const luminance=0.2126*linear[0]+0.7152*linear[1]+0.0722*linear[2];
    root.style.setProperty('--bot-accent',accent);
    root.style.setProperty('--bot-accent-ink',luminance>0.179?'#111113':'#ffffff');
    $('.mark').style.background=accent;
    $('.dot').style.background=accent;
  }


  // The visitor sees context-aware starting points, not unsupported business
  // claims. Clicking a tile sends a normal customer question through the
  // existing tenant-scoped grounded-answer path.
  let experienceConversationStarted = false;
  function currentPageTopic() {
    if(isPreview)return '';
    const heading = document.querySelector('main h1, h1');
    const candidate = String(heading?.textContent || document.title || '').replace(/\s+/g,' ').trim();
    if (candidate.length < 5 || candidate.length > 78) return '';
    if (/^(?:etusivu|home|hem|welcome|välkommen|tervetuloa|menu|valikko)$/i.test(candidate)) return '';
    return candidate;
  }
  function renderExperienceHome() {
    if (experienceMode === 'classic' || !ready || experienceConversationStarted) {
      experienceHome.hidden = true;
      return;
    }
    const topic = currentPageTopic();
    experienceHome.hidden = false;
    experienceHeading.textContent = experienceText('Miten voin auttaa?', 'Hur kan jag hjälpa dig?', 'How can I help?');
    experienceNote.textContent = topic
      ? experienceText('Autan sinua myös tämän sivun aiheessa: ', 'Jag kan också hjälpa till med sidan: ', 'I can also help with this page: ') + topic
      : experienceText('Valitse aihe tai kirjoita oma kysymyksesi.', 'Välj ett ämne eller skriv din fråga.', 'Choose a topic or ask your own question.');
    // Only contextual labeling uses the host page heading. Product prices,
    // availability, promises and actions still come from approved tenant data.
    const first = topic ? {
      icon:'⌕',
      title:experienceText('Tämä sivu', 'Den här sidan', 'This page'),
      description:topic,
      question:experienceText('Kerro lisää aiheesta: ', 'Berätta mer om: ', 'Tell me more about: ') + topic,
    } : {
      icon:'◇',
      title:experienceText('Palvelut', 'Tjänster', 'Services'),
      description:experienceText('Mitä tarjoatte?', 'Vad erbjuder ni?', 'What do you offer?'),
      question:experienceText('Mitä palveluita tarjoatte?', 'Vilka tjänster erbjuder ni?', 'What services do you offer?'),
    };
    const options = [
      first,
      {
        icon:'◈',
        title:experienceText('Hinnat', 'Priser', 'Prices'),
        description:experienceText('Kysy hinnoittelusta', 'Fråga om priser', 'Ask about pricing'),
        question:experienceText('Mistä löydän palvelujenne hinnat?', 'Var hittar jag era priser?', 'Where can I find your prices?'),
      },
      {
        icon:'↗',
        title:experienceText('Yhteystiedot', 'Kontakt', 'Contact'),
        description:experienceText('Ota yhteyttä', 'Ta kontakt', 'Get in touch'),
        question:experienceText('Miten saan teihin yhteyttä?', 'Hur kontaktar jag er?', 'How can I contact you?'),
      },
    ];
    experienceTiles.replaceChildren();
    for (const option of options) {
      const tile = document.createElement('button');
      tile.type='button';
      tile.className='experience-tile';
      const icon=document.createElement('span');
      icon.className='experience-tile-icon';
      icon.setAttribute('aria-hidden','true');
      icon.textContent=option.icon;
      const heading=document.createElement('span');
      heading.className='experience-tile-title';
      heading.textContent=option.title;
      const desc=document.createElement('span');
      desc.className='experience-tile-description';
      desc.textContent=option.description;
      tile.append(icon,heading,desc);
      tile.setAttribute('aria-label',option.title+(topic&&option===first?' — '+topic:''));
      tile.addEventListener('click',()=>{
        if (!ready || input.disabled) return;
        void sendMessage(option.question);
      });
      experienceTiles.appendChild(tile);
    }
    if (topic) launcherSubtitle.textContent = experienceText('Kysy tästä sivusta', 'Fråga om sidan', 'Ask about this page');
  }
  panelClose.addEventListener('click',()=>{
    if(panel.classList.contains('open')) launcher.click();
    launcher.focus();
  });
  panelExpand.addEventListener('click',()=>{
    const expanded=wrap.classList.toggle('experience-expanded');
    panelExpand.setAttribute('aria-pressed',String(expanded));
    panelExpand.setAttribute('aria-label',expanded
      ? experienceText('Pienennä näkymää','Minska vyn','Reduce view')
      : experienceText('Laajenna näkymää','Utöka vyn','Expand view'));
  });
  shadow.addEventListener('keydown',(event)=>{
    if(!issueSheet.hidden){
      if(event.key==='Escape'){event.preventDefault();closeIssueSheet();return;}
      if(event.key==='Tab'){
        const focusable=[...issueSheet.querySelectorAll('button:not(:disabled),select,textarea,a[href]')];
        const first=focusable[0],last=focusable.at(-1);
        if(event.shiftKey&&shadow.activeElement===first){event.preventDefault();last?.focus();}
        else if(!event.shiftKey&&shadow.activeElement===last){event.preventDefault();first?.focus();}
      }
      return;
    }
    if(!productSheet.hidden){
      if(event.key==='Escape'){event.preventDefault();closeProductSheet();return;}
      if(event.key==='Tab'){
        const focusable=[...productSheet.querySelectorAll('button,a[href]')];
        if(focusable.length){
          const first=focusable[0],last=focusable.at(-1);
          if(event.shiftKey && shadow.activeElement===first){event.preventDefault();last.focus();}
          else if(!event.shiftKey && shadow.activeElement===last){event.preventDefault();first.focus();}
        }
      }
      return;
    }
    if(event.key==='Escape' && panel.classList.contains('open')){
      event.preventDefault();
      launcher.click();
      launcher.focus();
    }
  });

  // Explicit consent by click; messages stay in the same tenant thread.
  humanHelp.addEventListener('click',async()=>{
    toggleAttachmentMenu(false);
    if(!ready||!token||!visitorRef||humanRequestPending)return;
    humanRequestPending=true;humanHelp.disabled=true;
    try{
      const res=await fetch(serviceOrigin+'/api/public/'+encodeURIComponent(company)+'/handoff',{
        method:'POST',mode:'cors',credentials:'omit',
        headers:{'Content-Type':'text/plain;charset=UTF-8'},
        body:JSON.stringify({widgetToken:token,visitorRef,lang:widgetLang})
      });
      const data=await res.json().catch(()=>({}));
      if(!res.ok||!data.requested)throw new Error('Handoff not available');
      status.textContent=isPreview ? testResult() : data.availableNow
        ?experienceText('Pyyntö lähetetty asiakaspalvelijalle','Begäran har skickats till kundtjänsten','Request sent to the team')
        :experienceText('Pyyntö tallennettu. Työntekijä ei ole juuri nyt paikalla.','Begäran registrerad. Ingen är tillgänglig just nu.','Request saved. No staff member is currently online.');
      addMessage(status.textContent);
      if(!data.availableNow)showLeadForm(experienceText('Haluan asiakaspalvelijan yhteydenoton',
        'Jag vill bli kontaktad av en medarbetare','I would like a team member to contact me'));
    }catch{
      humanHelp.disabled=false;
      status.textContent=experienceText('Siirto ei onnistunut. Yritä uudelleen.',
        'Det gick inte att skicka begäran. Försök igen.',
        'Could not request a person. Please try again.');
    }finally{humanRequestPending=false;}
  });

  async function pollLiveTakeover() {
    if (!ready || !token || !visitorRef) return;
    try {
      const url = serviceOrigin + '/api/public/' + encodeURIComponent(company) +
        '/live?widgetToken=' + encodeURIComponent(token) +
        '&visitorRef=' + encodeURIComponent(visitorRef) +
        (livePollAfter ? '&after=' + encodeURIComponent(livePollAfter) : '');
      const res = await fetch(url,{ method:'GET',mode:'cors',credentials:'omit' });
      if (!res.ok) return;
      const data = await res.json().catch(() => ({}));

      if (data.mode === 'human') {
        const agentName = String(data.agent?.display_name || '').trim();
        status.textContent = agentName ? agentName + ' · ' + t('paikalla', 'online') :
          experienceText('Odottaa asiakaspalvelijaa','Väntar på kundtjänst','Waiting for a team member');
        status.classList.add('ready');
      } else if (ready) {
        status.textContent = t('Valmis auttamaan', 'Ready');
      }

      const messages = Array.isArray(data.messages) ? data.messages : [];
      for (const item of messages) {
        const created = String(item.created_at || '');
        const agentName = String(item.agent_name || data.agent?.display_name || '').trim();
        addMessage(
          (agentName ? agentName + ': ' : t('Asiakaspalvelija: ', 'Support: ')) + String(item.message || ''),
          'bot'
        );
        if (created) {
          livePollAfter = created;
          storeSessionSnapshot();
        }
      }
    } catch {}
  }

  function startLivePolling() {
    if (livePollTimer) return;
    livePollTimer = setInterval(pollLiveTakeover,3000);
    pollLiveTakeover();
  }

  async function activate() {
    try {
      const res = await fetch(
        serviceOrigin + '/api/public/' + encodeURIComponent(company) +
          '/widget-token?lang=' + encodeURIComponent(widgetLang) +
          (googleSitesKey ? '&sitesKey=' + encodeURIComponent(googleSitesKey) +
            '&googleFrame=' + encodeURIComponent(location.hostname) : ''),
        { method: 'GET', mode: 'cors', credentials: 'omit' }
      );
      if (!res.ok) throw new Error('Widget not allowed');
      const data = await res.json();
      token = data.token;
      widgetCampaign=data.followupCampaign||null;
      quoteDistanceRequired = data.quoteDistanceRequired === true;
      if (Number.isSafeInteger(data.imageTextMaxBytes) && data.imageTextMaxBytes > 0) {
        imageTextMaxBytes = data.imageTextMaxBytes;
        imageTextButton.hidden = false;
      }
      if (Number.isSafeInteger(data.imageObjectMaxBytes) && data.imageObjectMaxBytes > 0) {
        imageObjectMaxBytes = data.imageObjectMaxBytes;
        imageObjectButton.hidden = false;
      }
      if (Number.isSafeInteger(data.imageWindowMaxBytes) && data.imageWindowMaxBytes > 0) {
        imageWindowMaxBytes = data.imageWindowMaxBytes;
        imageWindowButton.hidden = false;
      }
      imageTextTools.hidden = true;
      $('#attachPhoto').disabled=false;
      ready = true;
      wrap.classList.add('is-ready');
      $('#headPresence').textContent=experienceText('Paikalla','Online','Online');
      humanHelp.hidden=false;
      if (!voiceButton.hidden) voiceButton.disabled = false;
      const configuredName=String(data.name||'').trim();
      const botDisplayName=((configuredName && !/^respondo(?:\s*ai)?$/i.test(configuredName) ? configuredName : String(data.companyName||'').trim()) || experienceText('Asiakaspalvelu','Kundservice','Customer service')).slice(0,100);
      const botAvatar=widgetAvatarMarkup(data.avatar || 'robot-1');
      name.textContent = botDisplayName;
      mark.innerHTML = botAvatar;
      launcherName.textContent = botDisplayName;
      // Keep the launcher as a neutral message bubble; the avatar belongs in the conversation header.
      launcherSubtitle.textContent = t('Valmis auttamaan', 'Ready to help');
      launcher.classList.add('ready');
      launcher.setAttribute('aria-label',botDisplayName+' – '+t('Avaa chat','Open chat'));
      setAccent(data.accent || fallbackAccent);
      status.textContent = t('Valmis auttamaan', 'Ready');
      status.classList.add('ready');
      renderQuickReplies(data.quickReplies || []);
      addMessage(data.greeting || t('Hei! Miten voin auttaa?', 'Hi! How can I help?'));
      restoreSessionTranscript();
      renderExperienceHome();
      renderWidgetCampaign();
      if(!isPreview)startLivePolling();
    } catch {
      ready = false;
      wrap.classList.remove('is-ready');
      $('#headPresence').textContent=experienceText('Ei käytettävissä','Inte tillgänglig','Unavailable');
      launcher.classList.remove('ready');
      launcherSubtitle.textContent = t('Ei käytettävissä', 'Unavailable');
      status.textContent = t('Chat ei ole käytössä tällä verkkosivulla.', 'The widget is not active on this website.');
      status.classList.add('error');
      form.style.display = 'none';
      addMessage(t('Tätä chattia ei ole vielä otettu käyttöön tällä verkkosivulla.', 'Chat is not available on this website yet.'));
    }
  }

  // Touch devices should not unexpectedly open their software keyboard or
  // scroll the host website when the widget opens or a reply arrives.
  const restoreKeyboardFocus = () => !window.matchMedia?.('(pointer:coarse), (hover:none)')?.matches;
  imageTextButton.addEventListener('click', () => {
    if (!ready || !imageTextMaxBytes) return;
    imageAnalysisMode = 'text';
    imageTextFile.click();
  });
  imageObjectButton.addEventListener('click', () => {
    if (!ready || !imageObjectMaxBytes) return;
    imageAnalysisMode = 'objects';
    imageTextFile.click();
  });
  imageWindowButton.addEventListener('click', () => {
    if (!ready || !imageWindowMaxBytes) return;
    imageAnalysisMode = 'windows';
    imageTextFile.click();
  });
  imageTextFile.addEventListener('change', async () => {
    const [file] = imageTextFile.files;
    imageTextFile.value = '';
    const mode = imageAnalysisMode;
    const estimateObjects = mode !== 'text';
    const maxBytes = {text:imageTextMaxBytes, objects:imageObjectMaxBytes, windows:imageWindowMaxBytes}[mode];
    if (!file || !ready || !maxBytes || imageTextButton.disabled) return;
    if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > maxBytes) {
      imageTextStatus.textContent = experienceText(
        'Valitse JPEG- tai PNG-kuva (enintään ' + maxBytes / 1e6 + ' Mt).',
        'Välj en JPEG- eller PNG-bild (högst ' + maxBytes / 1e6 + ' MB).',
        'Choose a JPEG or PNG image (up to ' + maxBytes / 1e6 + ' MB).'
      );
      return;
    }
    imageTextButton.disabled = true;
    imageObjectButton.disabled = true;
    imageWindowButton.disabled = true;
    imageTextStatus.textContent = mode === 'windows'
      ? experienceText('Arvioidaan näkyviä ikkunoita…','Uppskattar synliga fönster…','Estimating visible windows…')
      : estimateObjects ? experienceText('Arvioidaan näkyviä kohteita…','Uppskattar synliga objekt…','Estimating visible objects…')
      : experienceText('Luetaan tekstiä…','Läser text…','Reading text…');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), mode === 'windows' ? 40_000 : 18_000);
    try {
      const image = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(reader.error);
        reader.onload = () => resolve(String(reader.result).split(',', 2)[1]);
        reader.readAsDataURL(file);
      });
      const endpoint = '/chat-image-' + mode;
      const response = await fetch(serviceOrigin + '/api/public/' + encodeURIComponent(company) + endpoint, {
        method:'POST', mode:'cors', credentials:'omit', signal:controller.signal,
        headers:{'Content-Type':'text/plain;charset=UTF-8'},
        body:JSON.stringify({widgetToken:token, type:file.type, image, lang:widgetLang}),
      });
      const result = await response.json().catch(() => ({}));
      if (result.status === 'unreadable' || result.status === 'invalid') {
        imageTextStatus.textContent = mode === 'windows'
          ? experienceText('Ikkunoiden määrää ei voitu arvioida. Kokeile suoraan edestä otettua kuvaa tai merkitse ikkunat itse.','Antalet fönster kunde inte uppskattas. Prova ett foto rakt framifrån eller markera fönstren själv.','Could not estimate the count. Try a straight-on photo or mark the windows manually.')
          : estimateObjects ? experienceText('Kohteita ei voitu arvioida. Kokeile terävämpää kuvaa tai kerro kohteet itse.','Objekten kunde inte uppskattas. Prova en skarpare bild eller beskriv objekten.','The objects could not be estimated. Try a clearer image or describe them yourself.')
          : experienceText('Kokeile terävämpää, tekstiin rajattua kuvaa.','Prova en skarpare bild beskuren till texten.','Try a sharper image cropped to the text.');
        return;
      }
      if (!response.ok || result.status !== 'read') throw new Error('Image analysis unavailable');
      let extracted = result.text;
      if (mode === 'windows' && Number.isInteger(result.count) && result.count > 0) {
        extracted = experienceText(
          'Kuvassa näyttää olevan noin ' + result.count + ' ikkunaa.',
          'Bilden verkar visa cirka ' + result.count + ' fönster.',
          'The image appears to show about ' + result.count + ' windows.'
        );
      }
      if (mode === 'objects' && Array.isArray(result.objects) && result.objects.length) {
        const estimates = result.objects.map(({label,count}) => count + ' × ' + label).join(', ');
        extracted = experienceText('Kuvan kohdearvio: ','Uppskattade objekt i bilden: ','Estimated objects in the image: ') + estimates + '.';
      }
      if (typeof extracted !== 'string' || !extracted.trim()) throw new Error('Image analysis unavailable');
      const draft = [input.value.trim(), extracted].filter(Boolean).join(' ');
      if (draft.length > 1200) {
        imageTextStatus.textContent = experienceText(
          'Luonnos on liian pitkä. Lyhennä sitä ja yritä uudelleen.',
          'Utkastet är för långt. Korta det och försök igen.',
          'Your draft is too long. Shorten it and try again.'
        );
        return;
      }
      delete input.dataset.respondoVoiceLang;
      input.value = draft;
      imageTextStatus.textContent = mode === 'windows'
        ? experienceText('Tarkista ikkunoiden määrä ennen lähetystä. Mittoihin tarvitaan tunnettu vertailupituus.','Kontrollera antalet fönster före sändning. Mått kräver en känd referenslängd.','Confirm the window count before sending. Size estimates need a known reference length.')
        : estimateObjects ? experienceText('Kohteet ja määrät ovat arvioita. Tarkista ne ennen lähetystä.','Objekten och antalen är uppskattningar. Kontrollera dem före sändning.','Objects and counts are estimates. Review them before sending.')
        : result.truncated
        ? experienceText('Osa tekstistä lisätty. Tarkista ennen lähetystä.','En del av texten lades till. Kontrollera före sändning.','Part of the text was added. Review before sending.')
        : experienceText('Tarkista kuvasta luettu teksti ennen lähetystä.','Kontrollera den lästa texten före sändning.','Review the image text before sending.');
      if (!input.disabled && panel.classList.contains('open') && restoreKeyboardFocus()) input.focus({preventScroll:true});
    } catch {
      imageTextStatus.textContent = experienceText(
        'Kuvan lukeminen ei onnistunut. Yritä hetken päästä tai kirjoita teksti.',
        'Bilden kunde inte läsas. Försök igen om en stund eller skriv texten.',
        'Could not read the image. Try again shortly or type the text.'
      );
    } finally {
      clearTimeout(timer);
      imageTextButton.disabled = false;
      imageObjectButton.disabled = false;
      imageWindowButton.disabled = false;
    }
  });
  launcher.addEventListener('click', () => {
    const open = panel.classList.toggle('open');
    launcher.setAttribute('aria-expanded',String(open));
    launcher.setAttribute('aria-label',(launcherName.textContent||experienceText('Asiakaspalvelu','Kundservice','Customer service'))+' – '+
      (open?t('Sulje','Close'):t('Avaa chat','Open chat')));
    if (!open) cancelVoiceInput();
    if (!open) toggleAttachmentMenu(false);
    if (!open) closeProductSheet(false);
    if (!open) closeIssueSheet(false);
    if (open && ready) {
      renderExperienceHome();
      renderWidgetCampaign();
      if (restoreKeyboardFocus()) setTimeout(() => input.focus({preventScroll:true}), 50);
    }
  });

  let photoStepFlow=null;
  let attachmentBusy=false;
  const attachmentButton=$('#attachPhoto'), attachmentMenu=$('#attachmentMenu');
  const attachmentStatus=$('#attachmentStatus'), attachmentFile=$('#salesAttachmentFile'), cameraFile=$('#salesCameraFile');
  function showSalesPhotoUpload(flowId) {
    photoStepFlow=flowId||null;
  }
  function toggleAttachmentMenu(open){
    attachmentMenu.hidden=!open;
    attachmentButton.setAttribute('aria-expanded',String(open));
  }
  attachmentButton.addEventListener('click',()=>{
    if(ready&&!input.disabled&&!attachmentBusy)toggleAttachmentMenu(attachmentMenu.hidden);
  });
  $('#chooseAttachment').addEventListener('click',()=>{toggleAttachmentMenu(false);attachmentFile.click();});
  $('#takeAttachment').addEventListener('click',()=>{toggleAttachmentMenu(false);cameraFile.click();});
  async function imageBitmapFromFile(file){
    if(typeof createImageBitmap==='function'){
      try{return await createImageBitmap(file);}catch{}
    }
    const url=URL.createObjectURL(file);
    try{return await new Promise((resolve,reject)=>{
      const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=url;
    });}finally{URL.revokeObjectURL(url);}
  }
  function needsDetailPhoto(canvas){
    if(Math.min(canvas.width,canvas.height)<240)return true;
    const sample=document.createElement('canvas');sample.width=96;sample.height=96;
    const ctx=sample.getContext('2d');ctx.drawImage(canvas,0,0,96,96);
    const pixels=ctx.getImageData(0,0,96,96).data;
    let sum=0,edges=0;
    for(let i=4;i<pixels.length;i+=4){
      const light=(pixels[i]+pixels[i+1]+pixels[i+2])/3;
      sum+=light;
      if(Math.abs(light-(pixels[i-4]+pixels[i-3]+pixels[i-2])/3)>16)edges++;
    }
    const mean=sum/(96*96);
    return mean<25||mean>239||edges<35;
  }
  async function uploadAttachments(files){
    if(!ready||input.disabled||attachmentBusy||!files.length)return;
    attachmentBusy=true;input.disabled=true;attachmentButton.disabled=true;
    attachmentStatus.hidden=false;toggleAttachmentMenu(false);
    if(!voiceButton.hidden)voiceButton.disabled=true;
    let uploaded=0,advancePhoto=false,hadError=false,clearPhoto=false,lastPhotoCount=0;
    try{
      for(const file of files.slice(0,3)){
        if(file.size>15*1024*1024)throw Error('size');
        attachmentStatus.textContent=experienceText('Lisätään kuvaa…','Bifogar bild…','Attaching photo…');
        const bitmap=await imageBitmapFromFile(file);
        const canvas=document.createElement('canvas'),scale=Math.min(1,1400/Math.max(bitmap.width,bitmap.height));
        canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
        const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close?.();
        let jpeg='';
        for(const quality of [.82,.65,.45,.25]){jpeg=canvas.toDataURL('image/jpeg',quality).split(',')[1];if(jpeg.length<=666000)break;}
        if(!jpeg||jpeg.length>666000)throw Error('size');
        const response=await fetch(serviceOrigin+'/api/public/'+encodeURIComponent(company)+'/sales-photo',{method:'POST',mode:'cors',credentials:'omit',signal:AbortSignal.timeout(20000),headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({jpeg,flowId:photoStepFlow||'',visitorRef,widgetToken:token,lang:widgetLang})});
        const data=await response.json().catch(()=>({}));if(!response.ok||!data.ok)throw Error(data.error||'upload');
        lastPhotoCount=data.count;clearPhoto=clearPhoto||!needsDetailPhoto(canvas);uploaded++;photoStepFlow=data.atPhotoStep?data.flowId:null;advancePhoto=Boolean(data.atPhotoStep);
        experienceConversationStarted=true;experienceHome.hidden=true;
        const line=addMessage(experienceText('Kuva liitetty','Bild bifogad','Photo attached'),'user');
        const preview=document.createElement('img');preview.alt=experienceText('Liitetty kuva','Bifogad bild','Attached photo');preview.src='data:image/jpeg;base64,'+jpeg;
        preview.style.cssText='display:block;width:100%;max-width:180px;max-height:150px;object-fit:contain;border-radius:8px;margin-top:8px';
        line.appendChild(preview);
        if(data.started&&data.answer)addMessage(data.answer);
        attachmentStatus.textContent=experienceText(data.count+' kuvaa liitetty',data.count+' bilder bifogade',data.count+' photos attached');
      }
    }catch{hadError=true;attachmentStatus.textContent=experienceText('Kuvan lisääminen epäonnistui. Voit yrittää uudelleen. Enintään kolme kuvaa per pyyntö.','Bilden kunde inte bifogas. Försök igen. Högst tre bilder per förfrågan.','Could not attach the photo. Try again. Up to three photos per request.');}
    finally{attachmentBusy=false;input.disabled=false;attachmentButton.disabled=false;if(!voiceButton.hidden)voiceButton.disabled=false;}
    if(uploaded&&advancePhoto&&!hadError&&!clearPhoto&&files.length===1&&Number.isFinite(lastPhotoCount)&&lastPhotoCount<3){
      addMessage(experienceText('Kuvasta erottuu vähän yksityiskohtia. Voitko liittää valoisamman lähikuvan pinnasta? Voit myös kirjoittaa ”jatka”.','Få detaljer syns. Kan du bifoga en ljusare närbild? Du kan också skriva ”fortsätt”.','Few details are visible. Could you attach a brighter close-up of the surface? You can also type “continue”.'));return;
    }
    if(uploaded&&advancePhoto&&!hadError)await sendMessage(experienceText('Kuvat liitetty','Bilder bifogade','Photos attached'));
  }
  for(const picker of [attachmentFile,cameraFile])picker.addEventListener('change',()=>{
    const files=Array.from(picker.files||[]);picker.value='';void uploadAttachments(files);
  });

  async function sendMessage(rawMessage) {
    const message = String(rawMessage || '').trim();
    if (!message || !ready || input.disabled) return;
    experienceConversationStarted = true;
    experienceHome.hidden = true;
    toggleAttachmentMenu(false);
    attachmentStatus.hidden=true;
    attachmentButton.disabled=true;
    // In SPA storefronts the visitor may have navigated to another product
    // since the widget loaded. Refresh only page context, not customer facts.
    pageContext.url = String(window.location.href || '').slice(0, 1000);
    pageContext.title = String(document.title || '').slice(0, 300);
    pageContext.path = String(window.location.pathname || '').slice(0, 500);
    const draft = input.value.trim() === message ? input.value : message;
    const voiceDraftLang = message === input.value.trim() ? input.dataset.respondoVoiceLang : '';
    const voiceMessageLang = ['fi','sv','en'].includes(voiceDraftLang) ? voiceDraftLang : widgetLang;
    delete input.dataset.respondoVoiceLang;
    cancelVoiceInput();
    showVoiceNote('');
    if (!voiceButton.hidden) voiceButton.disabled = true;

    const submissionId=input.dataset.retryMessage===message?input.dataset.retrySubmission:globalThis.crypto?.randomUUID?.();
    const outgoing = addMessage(message, 'user', false);
    let answerReceived = false;
    input.value = '';
    input.disabled = true;
    const pending = addMessage('');
    pending.innerHTML = '<span class="typing-dots"><i></i><i></i><i></i></span>';
    chat.scrollTop = chat.scrollHeight;

    const request = new AbortController();
    const timeout = setTimeout(() => request.abort(), 30_000);
    try {
      const res = await fetch(
        serviceOrigin + '/api/public/' + encodeURIComponent(company) + '/chat',
        {
          method: 'POST',
          signal: request.signal,
          mode: 'cors',
          credentials: 'omit',
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          body: JSON.stringify({ message, widgetToken: token, visitorRef, lang: voiceMessageLang, pageContext,submissionId }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Chat failed');
      if (['fi','sv','en'].includes(data.language)){
        widgetLang=data.language;
        humanHelp.textContent=experienceText('Pyydä asiakaspalvelijaa','Prata med kundtjänsten','Talk to a person');
        humanHelp.setAttribute('aria-label',humanHelp.textContent);
      }
      answerReceived = true;delete input.dataset.retryMessage;delete input.dataset.retrySubmission;
      rememberSessionMessage(message,'user');
      const shownAnswer = data.answer || t('En löytänyt tähän varmaa vastausta.', 'I cannot find a reliable answer to this yet.');
      pending.innerHTML = linkify(shownAnswer);
      if(data.formChoices)pending.textContent=shownAnswer.replace(data.formChoices.labels.join(' / '),'').trim();
      if(data.formChoices||data.editChoices)showFormChoices(chat,data.formChoices||{edits:data.editChoices},sendMessage,experienceText);
      else chat.querySelector?.('[data-form-choices]')?.remove();
      rememberSessionMessage(shownAnswer,'bot');
      // A quick, voluntary answer rating is tied to this actual conversation.
      // It never makes claims about verified customer resolution.
      if(data.showAnswerFeedback===true && /^[a-f0-9-]{36}$/i.test(String(data.conversationId||''))){
        const box=document.createElement('div');
        box.className='answer-feedback';box.setAttribute('role','group');
        box.setAttribute('aria-label',experienceText('Oliko vastauksesta apua?','Var svaret hjälpsamt?','Was this answer helpful?'));
        const label=document.createElement('span');
        label.textContent=experienceText('Oliko tästä apua?','Var detta till hjälp?','Was this helpful?');
        box.appendChild(label);
        let askingResolution=false;
        for(const [helpful,caption] of [
          [true,experienceText('Kyllä','Ja','Yes')],
          [false,experienceText('Ei','Nej','No')]
        ]){
          const b=document.createElement('button');
          b.type='button';b.className='answer-feedback-choice';
          b.textContent=caption;
          b.addEventListener('click',async()=>{
            for(const button of box.querySelectorAll('button'))button.disabled=true;
            try{
              const response=await fetch(serviceOrigin+'/api/public/'+encodeURIComponent(company)+'/feedback',{
                method:'POST',mode:'cors',credentials:'omit',
                headers:{'Content-Type':'text/plain;charset=UTF-8'},
                body:JSON.stringify({widgetToken:token,visitorRef,
                  conversationId:data.conversationId,...(askingResolution?{resolved:helpful}:{helpful})})
              });
              if(!response.ok)throw Error('Feedback not saved');
              if(!askingResolution){
                askingResolution=true;
                label.textContent=experienceText('Ratkesiko asiasi?','Fick du ditt ärende löst?','Was your issue resolved?');
                box.setAttribute('aria-label',label.textContent);
                for(const button of box.querySelectorAll('button'))button.disabled=false;
                return;
              }
              box.replaceChildren(document.createTextNode(
                experienceText('Kiitos palautteesta!','Tack för din feedback!','Thanks for your feedback!')
              ));
            }catch{
              for(const button of box.querySelectorAll('button'))button.disabled=false;
              label.textContent=experienceText('Tallennus epäonnistui, yritä uudelleen.',
                'Kunde inte spara. Försök igen.','Could not save. Try again.');
            }
          });
          box.appendChild(b);
        }
        chat.appendChild(box);
      }

      if(data.answerSourceUrl&&safeActionUrl(data.answerSourceUrl)&&/^https?:\/\//i.test(data.answerSourceUrl)){
        const link=document.createElement('a');link.href=data.answerSourceUrl;link.rel='noopener noreferrer';link.target='_blank';link.textContent=experienceText('Katso lähde','Visa källa','View source');chat.appendChild(link);
      }
      if (data.verified) {
        const note = document.createElement('div');
        note.className = 'truth-note';
        note.innerHTML = '<span>✓</span> ' + t('Varmennettu yrityksen tiedoista', 'Verified from company information');
        chat.appendChild(note);
      }
      showSalesPhotoUpload(data.salesPhotoFlow);
      const hasProducts=renderProducts(data.products || []);
      renderActions((data.actions || []).filter((action)=>!hasProducts || action?.type!=='product'), message);
      renderBranchChoices(data.branchChoices || []);
      if (data.industryIntake && !data.industryIntake.confirmationId) chat.querySelector('.leadbox')?.remove();
      if ((data.canLeaveContact || data.handoff) && !data.humanTakeover && !(data.actions||[]).some(a=>['return_form','order_form'].includes(a.mode))) showLeadForm(message, data.industryIntake);
      if (data.humanTakeover) {
        void pollLiveTakeover();
      }
    } catch {
      // A network or server error is NOT a successful answer or a confirmed
      // lead. Give a retry path plus an optional consent-based contact form.
      if (!answerReceived) {
        if(submissionId){input.dataset.retryMessage=message;input.dataset.retrySubmission=submissionId;}
        outgoing.remove();
        if (!input.value) {
          input.value = draft;
          if (voiceDraftLang) input.dataset.respondoVoiceLang = voiceDraftLang;
        }
      }
      pending.textContent = experienceText(
        'Vastaus ei nyt onnistunut. Voit yrittää uudelleen tai jättää yhteydenottopyynnön.',
        'Svaret kunde inte hämtas. Försök igen eller lämna en frivillig kontaktförfrågan.',
        'The answer could not be retrieved. Please retry or leave an optional contact request.'
      );
      rememberSessionMessage(pending.textContent,'bot');
      showLeadForm(message);
    } finally {
      clearTimeout(timeout);
      input.disabled = false;
      attachmentButton.disabled=false;
      if (!voiceButton.hidden) voiceButton.disabled = false;
      if(productSheet.hidden && restoreKeyboardFocus()) input.focus({preventScroll:true});
      chat.scrollTop = chat.scrollHeight;
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    await sendMessage(input.value);
  });


  if(isPreview){panel.classList.add('open');launcher.setAttribute('aria-expanded','true');}
  activate();
})();
