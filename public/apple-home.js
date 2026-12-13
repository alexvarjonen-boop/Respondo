import { spiralHeroMarkup } from './spiral-hero.js?v=20261125-restore-orbit-v1-core-scope-20261211-premium-grid-20261213';
const paths={
 bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-8z"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
 growth:'<path d="M3 20h18M5 16v-4h3v4m3 0V9h3v7m3 0V5h3v11M5 8l6-5 4 2 5-4"/>',
 users:'<circle cx="9" cy="7" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v3"/>',
 layers:'<path d="m12 3 10 6-10 6L2 9zM2 13l10 6 10-6M2 17l10 6 10-6"/>',
 shield:'<path d="M12 2 3 6v6c0 5 4 8 9 10 5-2 9-5 9-10V6zM8 12l3 3 5-6"/>'
};
const icon=(name)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+paths[name]+'</svg>';
export function demoFirstHero(t,lang){
  const L=['fi','sv','en'].includes(lang)?lang:'en';
  const features='/ominaisuudet?lang='+L;
  const benefits=[
    ['bolt',t('Säästä aikaa','Spara tid','Save time'),t('Vastaukset heti','Snabba svar','Instant answers'),features],
    ['users',t('Kerää lisää liidejä','Få fler leads','Get more leads'),t('Kerää ja kartoita yhteydenotot','Samla och kvalificera förfrågningar','Capture and qualify enquiries'),features],
    ['layers',t('Helppo käyttää','Enkel att använda','Easy to use'),t('Vaivaton käyttöönotto','Smidig installation','Simple setup'),features]
  ];
  const benefitCards=benefits.map(([glyph,title,copy,href])=>'<a class="df-benefit" href="'+href+'"><span class="df-benefit-icon">'+icon(glyph)+'</span><span class="df-benefit-copy"><strong>'+title+'</strong><span>'+copy+'</span></span><span class="df-chevron" aria-hidden="true">›</span></a>').join('');
  const heroMarkup=hero(t,L);
  const benefitsMarkup=`<section class="rd-benefit-section" aria-label="${t('Miksi valita Respondo AI?','Varför välja Respondo AI?','Why choose Respondo AI?')}"><div class="rd-benefit-grid">${benefitCards}</div></section>`;
  const how=homepageHow(t,L);
  const featureGrid=spiralHeroMarkup(t,L,'grid');
  return heroMarkup+benefitsMarkup+how+featureGrid;
}
export function appleHomeMarkup(t,lang,count,pricingMarkup=''){
  return `${demoFirstHero(t,lang)}${pricingMarkup}`;
}

function homepageHow(t,lang){
 const steps=[
 [t('Anna verkkosivustosi osoite.','Ange din webbadress.','Enter your website.'),t('Respondo hakee yrityksesi palvelut, tuotteet ja muut sivustolta löytyvät tiedot.','Respondo hämtar tjänster, produkter och annan information från webbplatsen.','Respondo imports services, products and other information available on your site.')],
 [t('Tee siitä oman brändisi näköinen.','Anpassa till ditt varumärke.','Make it your own.'),t('Valitse botin nimi ja logo, tarkista tietopohja ja kokeile keskustelua.','Välj namn och logotyp, granska kunskapsbasen och testa chatten.','Choose a name and logo, review the knowledge base and test the chat.')],
 [t('Asenna ja palvele.','Installera och betjäna.','Install and support.'),t('Lisää botti verkkosivuillesi ja hallitse keskusteluja, liidejä ja varauspyyntöjä yhdestä paikasta.','Lägg till botten på webbplatsen och hantera samtal, leads och bokningsförfrågningar på ett ställe.','Add the chatbot to your site and manage conversations, leads and booking requests in one place.')]];
 return `<section class="rd-process" id="how" aria-labelledby="rd-process-title"><div class="rd-section-inner">
 <div class="rd-section-heading"><p class="rd-section-kicker">01 / ${t('KÄYTTÖÖNOTTO','KOM IGÅNG','GET STARTED')}</p><h2 id="rd-process-title">${t('Sivustoltasi asiakkaillesi.','Från din webbplats till dina kunder.','From your website to your customers.')}</h2><p>${t('Kolme vaihetta. Yksi palvelu.','Tre steg. En tjänst.','Three steps. One platform.')}</p></div>
 <div class="rd-process-grid">${steps.map(([title,copy],i)=>`<article class="rd-step"><span class="rd-step-index">0${i+1}</span><div class="rd-step-art" aria-hidden="true">${i===0?'<div class="rd-url-art"><span>https://</span> yourcompany.fi <b>↗</b></div><div class="rd-scan-lines"><i></i><i></i><i></i></div>':i===1?'<div class="rd-avatar-art"><span>✦</span><i></i><b></b></div>':'<div class="rd-code-art">&lt;/&gt;</div><div class="rd-install-line"></div>'}</div><h3>${title}</h3><p>${copy}</p></article>`).join('')}</div>
 <div class="rd-process-action"><button type="button" class="rd-outline-button" data-rd-open>${t('Kokeile omalla sivustollasi','Prova med din egen webbplats','Try with your own website')} <span aria-hidden="true">↗</span></button></div>
 </div></section>
 <section class="rd-lead-section" aria-labelledby="rd-lead-title"><div class="rd-section-inner rd-lead-layout"><div><p class="rd-section-kicker">02 / ${t('ASIAKASKOKEMUS','KUNDUPPLEVELSE','CUSTOMER EXPERIENCE')}</p><h2 id="rd-lead-title">${t('Vähemmän työtä. Enemmän aikaa asiakkaillesi.','Mindre arbete. Mer tid för dina kunder.','Less work. More time for your customers.')}</h2><p>${t('Botti kerää asiakkaalta tarvittavat tiedot yhteenvedoksi, jonka ihminen voi nopeasti lukea ja laskea hinnan tai tarjouksen.','Botten samlar kundens uppgifter i en sammanfattning som personalen snabbt kan läsa för att beräkna pris eller offert.','The chatbot gathers customer details into a summary so your team can quickly prepare a price or quote.')}</p><a class="rd-inline-link" href="/asiakaspalvelubotti?lang=${lang}">${t('Tutustu ratkaisuun','Utforska lösningen','Explore the solution')} ↗</a></div>
 <div class="rd-summary-card"><div class="rd-summary-head"><span class="rd-summary-dot"></span><span>${t('ESIMERKKI / TARJOUSPYYNTÖ','EXEMPEL / OFFERTFÖRFRÅGAN','EXAMPLE / QUOTE REQUEST')}</span></div><h3>${t('Uusi yhteydenotto','Ny förfrågan','New enquiry')}</h3><dl><div><dt>${t('Palvelu','Tjänst','Service')}</dt><dd>${t('Opastettu revontuliretki','Guidad norrskensutflykt','Guided northern lights tour')}</dd></div><div><dt>${t('Osallistujat','Deltagare','Participants')}</dt><dd>4</dd></div><div><dt>${t('Toive','Önskemål','Preference')}</dt><dd>${t('Ilta, joustava ajankohta','Kväll, flexibel tid','Evening, flexible date')}</dd></div><div><dt>${t('Seuraava vaihe','Nästa steg','Next step')}</dt><dd>${t('Laadi tarjous','Skapa offert','Prepare a quote')}</dd></div></dl><p>${t('Havainnollistava esimerkki','Illustrativt exempel','Illustrative example')}</p></div></div></section>`;
}
function hero(t,lang){
return `<style>
.apple-home-page .nav{background:#050505!important;border-bottom:0!important}
.apple-home-page .nav .nav-home-scroll-trial.is-visible{background:white!important;color:#111!important;border-color:white!important}
.rd-hero{position:relative;overflow:hidden;background:#050505;color:#fff;isolation:isolate;padding:clamp(35px,5vw,85px) max(24px,6.6vw) 34px}
.rd-layout{max-width:1600px;margin:auto;display:grid;grid-template-columns:1.13fr .87fr;align-items:center;gap:24px;min-height: min(690px,76vh)}
.rd-copy{position:relative;z-index:2;min-width:0}
.rd-kicker{font-size:12px;letter-spacing:.33em;color:#d4d4d4;margin:0 0 25px}
.rd-hero h1{font-size:clamp(42px,6.1vw,106px);line-height:1.04;font-weight:470;letter-spacing:-.061em;color:#fff;margin:0 0 27px;overflow-wrap:normal}
.rd-description{font-size:clamp(16px,1.65vw,24px);line-height:1.5;color:#d1d1d1;max-width:660px;margin:0}
.rd-hero .apple-hero-actions{justify-content:flex-start;gap:24px;margin-top:35px}
.rd-hero .apple-pill-primary{background:white!important;color:#101010!important;border:1px solid white!important;font-weight:650;padding:16px 27px}
.rd-extra-links{margin:18px 0 0;color:#a6a6a6;font-size:12px}.rd-extra-links a{color:inherit;text-decoration:underline;text-underline-offset:3px}.rd-demo-trigger{display:inline-flex;align-items:center;gap:11px;background:transparent;color:white;border:0;padding:8px 0;font-size:16px}
.rd-play{display:grid;place-items:center;width:42px;height:42px;border:1px solid #999;border-radius:50%;font-size:15px}
.rd-stage{position:relative;display:grid;place-items:center;min-height:570px;perspective:1200px;isolation:isolate}
.rd-stage:before{content:"";position:absolute;z-index:-1;left:8%;top:-27%;width:145%;aspect-ratio:1;border-radius:50%;border:1px solid #777;box-shadow:-12px 0 30px #ffffff38,inset 20px 0 75px #ffffff17;background:radial-gradient(ellipse at 2% 45%,#202020 0, #090909 38%,#050505 70%)}
.rd-rock{position:absolute;bottom:-2%;left:-24%;width:142%;height:26%;z-index:-1;background:linear-gradient(160deg,#686868 0%,#1d1d1d 15%,#080808 24%,#414141 31%,#141414 45%,#060606 80%);clip-path:polygon(0 70%,13% 38%,25% 35%,37% 9%,49% 26%,62% 5%,72% 27%,86% 22%,100% 48%,100% 100%,0 100%)}
.rd-phone{width:min(310px,75%);aspect-ratio:0.51;position:relative;transform:rotate(11deg) rotateY(-12deg);border:2px solid #a9a9a9;border-radius:39px;padding:8px;background:linear-gradient(110deg,#bbb,#161616 10%,#343434 92%,#ddd);box-shadow:13px 15px 0 -7px #606060,25px 31px 50px #000b;overflow:hidden}
.rd-screen{height:100%;border-radius:30px;background:#fff;color:#161616;overflow:hidden;display:flex;flex-direction:column;text-align:left;font-family:Arial,sans-serif}
.rd-status{display:flex;align-items:center;justify-content:space-between;font-size:10px;font-weight:bold;padding:11px 15px 6px}
.rd-island{position:absolute;top:15px;left:37%;width:27%;height:19px;border-radius:20px;background:#050505}
.rd-address{text-align:center;background:#eee;border-radius:12px;margin:4px 10px;padding:7px;font-size:11px;color:#444}
.rd-travel{position:relative;background:#0a2335;min-height:158px;flex:0 0 auto;overflow:hidden;color:white}
.rd-travel svg{position:absolute;inset:0;width:100%;height:100%}
.rd-travel-copy{position:relative;padding:13px 12px 20px;text-shadow:0 1px 5px #000}
.rd-travel-copy b{font-size:15px}.rd-travel-copy h2{color:#fff;font-size:23px;line-height:1.05;margin:17px 0 6px;letter-spacing:-.035em}
.rd-travel-copy p{font-size:10px;margin:0;max-width:180px}
.rd-preview{flex:1;min-height:0;margin:-12px 5px 5px;border-radius:21px;background:white;z-index:1;box-shadow:0 0 15px #0002;display:flex;flex-direction:column;overflow:hidden}
.rd-preview-head{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 28px;border-bottom:1px solid #e8e8eb;font-size:11px}
.rd-mini-logo{display:grid;place-items:center;width:29px;height:29px;border-radius:50%;background:#10232d;color:#fff;font-size:17px}
.rd-online{font-size:10px;color:#777}.rd-online:before{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;background:#5fc56c;margin-right:4px}
.rd-prev-back,.rd-prev-info{position:absolute;top:45%;color:#3478f6;font-size:18px}.rd-prev-back{left:12px}.rd-prev-info{right:12px}
.rd-preview-body{display:flex;flex-direction:column;gap:7px;padding:10px 8px;flex:1;min-height:0;overflow:hidden}
.rd-preview-body p{margin:0;font-size:11px;line-height:1.38;padding:7px 9px;border-radius:13px;background:#e8e8eb;color:#171719;max-width:87%;align-self:flex-start;border-bottom-left-radius:3px}
.rd-preview-body p.rd-out{background:#3478f6;color:white;align-self:flex-end;border-bottom-left-radius:13px;border-bottom-right-radius:3px}
.rd-preview-input{display:flex;align-items:center;gap:5px;padding:7px;font-size:13px;color:#777}
.rd-preview-input i{font-style:normal;border-radius:50%;background:#eeeef1;width:22px;height:22px;display:grid;place-items:center;flex:none}.rd-preview-input i:last-child{background:#3478f6;color:white}
.rd-preview-input span{border:1px solid #d5d5da;border-radius:30px;padding:5px 8px;flex:1;min-width:0;font-size:10px}
.rd-bottom{max-width:1600px;margin:23px auto 0;color:#ddd;font-size:10px;letter-spacing:.22em;text-transform:uppercase;position:relative;z-index:2}
.rd-bottom:before{content:"";display:block;width:40px;height:1px;background:#ddd;margin:0 0 17px}
.rd-dialog{padding:0;border:1px solid #3b3b3b;border-radius:24px;background:#141414;color:white;width:min(510px,calc(100% - 24px));max-height:92dvh;overflow:auto;box-shadow:0 24px 80px #0009}
.rd-dialog::backdrop{background:#000b;backdrop-filter:blur(8px)}
.rd-dialog [hidden]{display:none!important}.rd-setup{padding:32px}.rd-setup h2{font-size:clamp(27px,5vw,40px);line-height:1.08;letter-spacing:-.045em;margin:12px 0;color:white}
.rd-setup p{color:#aaa;line-height:1.5;font-size:14px}.rd-setup form{display:grid;gap:16px;margin-top:24px}
.rd-setup label{display:grid;gap:6px;font-size:13px;font-weight:650;color:white}
.rd-setup input{min-width:0;width:100%;background:#222;border:1px solid #4a4a4a;color:white;border-radius:11px;padding:12px;font-size:16px}
.rd-submit{border:0;border-radius:99px;background:white;color:#111;font-weight:650;padding:14px 18px;font-size:15px}
.rd-close{float:right;border:0;border-radius:50%;background:#303030;color:white;font-size:23px;width:34px;height:34px}
.rd-error{margin:0;color:#ffb4b4!important;min-height:1em}.rd-chat{background:white;color:#171719;height:min(690px,88dvh);display:flex;flex-direction:column}
.rd-chat-head{position:relative;display:flex;flex-direction:column;align-items:center;padding:15px 48px;gap:4px;border-bottom:1px solid #e5e5ea}
.rd-chat-avatar{width:48px;height:48px;border-radius:50%;background:#173340;color:white;display:grid;place-items:center;overflow:hidden;font-size:19px}.rd-chat-avatar img{width:100%;height:100%;object-fit:contain}
.rd-chat-head strong{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:17px}
.rd-chat-head button{position:absolute;top:38%;background:none;color:#3478f6;border:0;font-size:26px;line-height:1;width:42px;height:42px}
.rd-chat-head [data-rd-back]{left:7px}.rd-chat-head [data-rd-close]{right:7px}
.rd-chat-log{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:12px;padding:18px 14px}
.rd-bubble{font-size:15px;line-height:1.45;max-width:86%;padding:11px 14px;background:#e8e8eb;color:#171719;border-radius:20px 20px 20px 4px;align-self:flex-start;white-space:pre-wrap;overflow-wrap:anywhere}
.rd-bubble.rd-user{align-self:flex-end;background:#3478f6;color:white;border-radius:20px 20px 4px 20px}
.rd-composer{display:flex;gap:8px;padding:11px 12px;align-items:center;border-top:1px solid #eee}
.rd-composer input{flex:1;min-width:0;background:white;color:#111;border:1px solid #d5d5da;border-radius:99px;padding:12px;font-size:16px}
.rd-composer button{border:0;width:40px;height:40px;flex:none;background:#3478f6;color:white;border-radius:50%;font-size:23px}
.rd-chat-note{font-size:11px;padding:0 14px 12px;margin:0;text-align:center;color:#767676}
.rd-dialog :focus-visible,.rd-demo-trigger:focus-visible{outline:2px solid #3478f6;outline-offset:3px}
@media(max-width:900px){.rd-layout{grid-template-columns:1fr;gap:10px;min-height:0}.rd-hero{padding:50px 24px 28px}.rd-hero h1{font-size:clamp(39px,8.6vw,72px)}.rd-stage{min-height:530px}.rd-phone{width:min(265px,72%)}.rd-stage:before{left:20%;top:0;width:100%}.rd-rock{left:-15%;width:130%}.rd-hero .apple-hero-actions{gap:15px}.rd-bottom{font-size:9px;letter-spacing:.13em}}
@media(max-width:420px){.rd-stage{min-height:480px}.rd-phone{width:225px}.rd-travel{min-height:119px}.rd-travel-copy h2{font-size:19px;margin-top:11px}.rd-preview-body p{font-size:10px}.rd-preview-head{padding:5px 24px}.rd-mini-logo{width:23px;height:23px}.rd-setup{padding:23px}.rd-dialog{max-height:94dvh}.rd-chat{height:90dvh}.rd-hero .apple-pill-primary{padding:13px 18px}}
@media(prefers-reduced-motion:reduce){.rd-hero *{animation:none!important;transition:none!important}}
.rd-benefit-section{background:#080808;padding:20px max(24px,6.6vw) 60px}.rd-benefit-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;max-width:1280px;margin:auto}.rd-benefit-grid .df-benefit{display:flex;align-items:center;gap:14px;min-width:0;background:#111;border:1px solid #252525;border-radius:16px;padding:20px;color:#fff;text-decoration:none}.rd-benefit-grid .df-benefit-icon{flex:0 0 34px;width:34px;color:#fff}.rd-benefit-grid .df-benefit-icon svg{width:24px;height:24px}.rd-benefit-grid .df-benefit-copy{display:grid;gap:5px;flex:1;min-width:0}.rd-benefit-grid .df-benefit-copy strong{font-size:15px;color:#fff}.rd-benefit-grid .df-benefit-copy>span{font-size:13px;color:#aaa}.rd-benefit-grid .df-chevron{color:#999;font-size:23px}@media(max-width:700px){.rd-benefit-grid{grid-template-columns:1fr;gap:10px}.rd-benefit-section{padding-bottom:30px}}
</style>
<section class="rd-hero" aria-labelledby="rd-home-title">
<div class="rd-layout"><div class="rd-copy"><p class="rd-kicker">RESPONDO AI</p><h1 id="rd-home-title">${t('Älykkäämpää','Smartare','Smarter')}<br>${t('asiakaspalvelua.','kundservice.','customer service.')}</h1>
<p class="rd-description">${t('AI-chatbot yrityksesi verkkosivuille. Palvelee asiakkaitasi, kerää liidejä ja vie myyntiä eteenpäin – ympäri vuorokauden.','AI som hjälper dina kunder, samlar leads och driver försäljningen framåt – dygnet runt.','AI that supports your customers, captures leads and drives sales – around the clock.')}</p>
<div class="apple-hero-actions"><a class="apple-pill apple-pill-primary" href="/tilaus?plan=respondo_monthly&amp;lang=${lang}">${t('Kokeile 7 päivää ilmaiseksi','Prova gratis i 7 dagar','Try free for 7 days')} <span aria-hidden="true">→</span></a><button type="button" class="rd-demo-trigger" data-rd-open><span class="rd-play" aria-hidden="true">▶</span>${t('Katso demo','Se demo','View demo')}</button></div><p class="rd-extra-links"><a href="/yhteystiedot?intent=demo&amp;lang=${lang}">${t('Varaa demo','Boka demo','Book a demo')}</a><span aria-hidden="true"> · </span><a href="/asiakaspalvelubotti?lang=${lang}">${t('Tutustu palveluun','Läs om tjänsten','Explore the product')}</a></p></div>
<div class="rd-stage" role="img" aria-label="${t('Kuvitteellisen matkailuyrityksen verkkosivu ja chatbot puhelimessa','En fiktiv researrangörs webbplats och chattbot i en telefon','Illustrative travel company website and chatbot on a phone')}"><div class="rd-rock"></div><div class="rd-phone"><div class="rd-island"></div><div class="rd-screen"><div class="rd-status"><span>16:36</span><span>4G ▰</span></div><div class="rd-address">◉ aurora-tours.example</div><div class="rd-travel"><svg viewBox="0 0 300 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="rd-sky" x2="0" y2="1"><stop stop-color="#08111f"/><stop offset="1" stop-color="#23445c"/></linearGradient><filter id="rd-aurora"><feGaussianBlur stdDeviation="9"/></filter></defs><rect width="300" height="180" fill="url(#rd-sky)"/><path d="M-20 70Q70 -15 135 40T320 24" fill="none" stroke="#52d898" stroke-width="20" opacity=".8" filter="url(#rd-aurora)"/><path d="M0 164 61 98 99 125 164 56 210 112 256 84 300 142V180H0Z" fill="#263e52"/><path d="m99 125 65-69 46 56-46-28-16 29-8-18zM231 112l25-28 44 58-43-34-12 8z" fill="#dde7ef"/><path d="M0 163 80 135 135 150 220 124 300 145V180H0Z" fill="#0c1a28"/></svg><div class="rd-travel-copy"><b>△ Aurora Tours</b><h2>${t('Elämyksiä Lapissa','Upplevelser i Lappland','Explore Lapland')}</h2><p>${t('Opastetut retket ja unohtumattomat luontokokemukset.','Guidade turer och oförglömliga naturupplevelser.','Guided tours and unforgettable experiences.')}</p></div></div>
<div class="rd-preview"><div class="rd-preview-head"><span class="rd-prev-back">‹</span><span class="rd-mini-logo">△</span><strong>Aurora Tours</strong><span class="rd-online">${t('Paikalla','Online','Online')}</span><span class="rd-prev-info">ⓘ</span></div><div class="rd-preview-body"><p>${t('Hei! Miten voin auttaa?','Hej! Hur kan jag hjälpa?','Hi! How can I help?')}</p><p class="rd-out">${t('Mitä retkiä teillä on?','Vilka turer erbjuder ni?','What tours do you offer?')}</p><p>${t('Meiltä löytyy revontuliretkiä, huskysafareita ja porotilakäyntejä.','Vi erbjuder norrskensutflykter, hundspann och besök på renfarmer.','We offer northern lights tours, husky safaris and reindeer farm visits.')}</p></div><div class="rd-preview-input"><i>+</i><span>${t('Viesti','Meddelande','Message')}</span><i>♩</i><i>↑</i></div></div></div></div></div></div>
<p class="rd-bottom">${t('Ympäri vuorokauden · Monikielinen · Yrityksille','Dygnet runt · Flerspråkig · För företag','Around the clock · Multilingual · For businesses')}</p>
</section>
<dialog id="rd-dialog" class="rd-dialog" aria-labelledby="rd-title" data-lang="${lang}"><section class="rd-setup"><button class="rd-close" type="button" data-rd-close aria-label="${t('Sulje','Stäng','Close')}">×</button><p class="rd-kicker">RESPONDO AI / DEMO</p><h2 id="rd-title">${t('Kokeile omalla yritykselläsi.','Prova med ditt eget företag.','Try it with your own business.')}</h2><p>${t('Syötä verkkosivustosi tiedot ja testaa omaa chatbotiasi.','Ange din webbplats och testa din egen chattbot.','Enter your website and test your own chatbot.')}</p>
<form data-rd-setup><label>${t('Verkkosivuston osoite','Webbplatsens adress','Website address')}<input name="website" inputmode="url" autocomplete="url" placeholder="www.example.fi" required maxlength="300"></label><label>${t('Chatbotin nimi','Chattbotens namn','Chatbot name')}<input name="name" required maxlength="60" autocomplete="off"></label><label>${t('Yrityksen logo (valinnainen)','Företagets logotyp (valfritt)','Company logo (optional)')}<input name="logo" type="file" accept="image/png,image/jpeg,image/webp"></label><p class="rd-error" role="status"></p><button class="rd-submit" type="submit">${t('Testaa chatbotia →','Testa chattboten →','Test chatbot →')}</button></form></section>
<section class="rd-chat" hidden><header class="rd-chat-head"><button type="button" data-rd-back aria-label="${t('Takaisin','Tillbaka','Back')}">‹</button><div class="rd-chat-avatar"></div><strong data-rd-name></strong><span class="rd-online">${t('Paikalla','Online','Online')}</span><button type="button" data-rd-close aria-label="${t('Sulje','Stäng','Close')}">×</button></header><div class="rd-chat-log" role="log" aria-live="polite"></div><form class="rd-composer"><input name="message" maxlength="1200" autocomplete="off" placeholder="${t('Viesti','Meddelande','Message')}" aria-label="${t('Viesti','Meddelande','Message')}" required><button type="submit" aria-label="${t('Lähetä','Skicka','Send')}">↑</button></form><p class="rd-chat-note">${t('Testikeskustelu – ei oikeita varauksia tai yhteydenottoja.','Testchatt – inga riktiga bokningar eller kontakter.','Test chat – no real bookings or enquiries.')}</p></section></dialog>`;
}
function bindRespondoDemo(dialog){
const $=s=>dialog.querySelector(s), setup=$('.rd-setup'), form=$('[data-rd-setup]'), chat=$('.rd-chat'), log=$('.rd-chat-log'), composer=$('.rd-composer'), status=$('.rd-error'), submit=form.querySelector('button[type=submit]'), send=composer.querySelector('button'), lang=['fi','sv','en'].includes(dialog.dataset.lang)?dialog.dataset.lang:'fi';
const t=(fi,sv,en)=>lang==='sv'?sv:lang==='en'?en:fi;
let controller=null, version=0, history=[], imported=null, profile=null, logoUrl='', opener=null;
const original=submit.textContent;
function cancel(){version++;controller?.abort();controller=null;submit.disabled=false;submit.textContent=original;send.disabled=false;composer.elements.message.disabled=false}
function resetLogo(){if(logoUrl) URL.revokeObjectURL(logoUrl);logoUrl='';$('.rd-chat-avatar').replaceChildren()}
function showSetup(){cancel();resetLogo();imported=null;profile=null;history=[];chat.hidden=true;setup.hidden=false;dialog.setAttribute('aria-labelledby','rd-title');dialog.removeAttribute('aria-label');status.textContent='';form.elements.website.focus()}
function bubble(message,user=false){const el=document.createElement('div');el.className='rd-bubble'+(user?' rd-user':'');el.textContent=message;log.append(el);log.scrollTop=log.scrollHeight;return el}
async function post(path,body,signal){const response=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(body),signal});const data=await response.json();if(!response.ok||data.ok===false) throw Error(data.error||t('Pyyntö epäonnistui.','Förfrågan misslyckades.','Request failed.'));return data}
dialog.addEventListener('close',()=>{cancel();resetLogo();imported=null;profile=null;history=[];form.reset();log.replaceChildren();opener?.focus()});
dialog.querySelectorAll('[data-rd-close]').forEach(button=>button.addEventListener('click',()=>dialog.close()));
$('[data-rd-back]').addEventListener('click',showSetup);
dialog.addEventListener('click',event=>{if(event.target===dialog){const b=dialog.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)dialog.close()}});
form.addEventListener('submit',async event=>{
event.preventDefault();status.textContent='';let website,name=form.elements.name.value.trim(),file=form.elements.logo.files[0];
try{let raw=form.elements.website.value.trim();if(!/^[a-z][a-z0-9+.-]*:/i.test(raw))raw='https://'+raw;const u=new URL(raw);if(!['http:','https:'].includes(u.protocol)||!u.hostname.includes('.')||u.username||u.password||!name)throw Error();u.hash='';website=u.href}catch{status.textContent=t('Tarkista verkkosivun osoite ja botin nimi.','Kontrollera webbadressen och namnet.','Check the website address and chatbot name.');return}
if(file&&(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5*1024*1024)){status.textContent=t('Valitse PNG-, JPG- tai WebP-kuva, enintään 5 Mt.','Välj PNG, JPG eller WebP, högst 5 MB.','Choose PNG, JPG or WebP, up to 5 MB.');return}
cancel();const id=version;controller=new AbortController();const timer=setTimeout(()=>controller?.abort(),60000);submit.disabled=true;submit.textContent=t('Haetaan verkkosivun tietoja…','Hämtar webbplatsen…','Importing website…');status.textContent=t('Sivuston tietojen haku voi kestää hetken.','Importen kan ta en stund.','Website import may take a moment.');
try{const result=await post('/api/public/demo-import-website',{website,lang},controller.signal);if(id!==version||!dialog.open)return;if(!result.demoImportId||!Array.isArray(result.candidates)||!result.candidates.length)throw Error(t('Sivustolta ei löytynyt riittävästi tietoja. Tarkista osoite ja yritä uudelleen.','Webbplatsen gav för lite information. Kontrollera adressen och försök igen.','No usable website information was found. Check the address and try again.'));
imported=result;profile={companyName:String(result.profile?.companyName||name).slice(0,180),website};history=[];resetLogo();const avatar=$('.rd-chat-avatar');if(file){logoUrl=URL.createObjectURL(file);const img=document.createElement('img');img.alt='';img.onerror=()=>{avatar.textContent=name.slice(0,2).toUpperCase()};img.src=logoUrl;avatar.append(img)}else avatar.textContent=name.slice(0,2).toUpperCase();
$('[data-rd-name]').textContent=name;dialog.setAttribute('aria-label',name);dialog.removeAttribute('aria-labelledby');setup.hidden=true;chat.hidden=false;log.replaceChildren();bubble(t('Hei! Miten voin auttaa?','Hej! Hur kan jag hjälpa dig?','Hi! How can I help?'));composer.elements.message.value='';composer.elements.message.focus()
}catch(error){if(id===version&&dialog.open)status.textContent=error.name==='AbortError'?t('Tiedonhaku aikakatkaistiin. Yritä uudelleen.','Importen tog för lång tid. Försök igen.','Import timed out. Try again.'):String(error.message||'').slice(0,300)}finally{clearTimeout(timer);if(id===version){submit.disabled=false;submit.textContent=original;controller=null}}});
composer.addEventListener('submit',async event=>{
event.preventDefault();const input=composer.elements.message, question=input.value.trim();if(!question||!imported||send.disabled)return;
bubble(question,true);input.value='';send.disabled=true;input.disabled=true;const pending=bubble('…');const id=++version;controller=new AbortController();const timer=setTimeout(()=>controller?.abort(),60000);
try{const result=await post('/api/public/demo-chat',{message:question,lang,publicDemo:true,demoImportId:imported.demoImportId,profile:{...profile,customFacts:imported.candidates.slice(0,120).map(x=>({key:String(x.title||'').slice(0,180),answer:String(x.answer||'').slice(0,1000),category:String(x.category||'').slice(0,80),sourceUrl:String(x.sourceUrl||'').slice(0,500),sourceType:'demo_import'}))},history:history.slice(-6)},controller.signal);if(id!==version||!dialog.open)return;const answer=result.answer||t('En löytänyt varmaa vastausta.','Jag hittar inget säkert svar.','I could not find a reliable answer.');pending.textContent=answer;history.push({question,answer});if(history.length>8)history.shift()}catch(error){if(id===version&&dialog.open)pending.textContent=t('Vastaus ei onnistunut. Yritä uudelleen.','Svaret misslyckades. Försök igen.','Reply failed. Try again.')}finally{clearTimeout(timer);if(id===version){send.disabled=false;input.disabled=false;controller=null;log.scrollTop=log.scrollHeight;input.focus()}}});
return button=>{if(dialog.open)return;opener=button;dialog.showModal();showSetup()};
}
function attachHomeDemo(){
document.addEventListener('click',event=>{const target=event.target instanceof Element?event.target.closest('[data-rd-open]'):null;if(!target)return;const dialog=document.getElementById('rd-dialog');if(!dialog)return;event.preventDefault();if(!dialog._rdOpen)dialog._rdOpen=bindRespondoDemo(dialog);dialog._rdOpen(target)});
}
if(typeof document!=="undefined") attachHomeDemo();
