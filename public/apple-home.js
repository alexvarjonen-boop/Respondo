import { spiralHeroMarkup } from './spiral-hero.js?v=20261125-restore-orbit-v1-core-scope-20261211';
const paths={
 bolt:'<path d="m13 2-9 12h7l-1 8 10-12h-8z"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
 growth:'<path d="M3 20h18M5 16v-4h3v4m3 0V9h3v7m3 0V5h3v11M5 8l6-5 4 2 5-4"/>',
 users:'<circle cx="9" cy="7" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v3"/>',
 layers:'<path d="m12 3 10 6-10 6L2 9zM2 13l10 6 10-6M2 17l10 6 10-6"/>',
 shield:'<path d="M12 2 3 6v6c0 5 4 8 9 10 5-2 9-5 9-10V6zM8 12l3 3 5-6"/>'
};
const icon=(name)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+paths[name]+'</svg>';
const arrow='<span aria-hidden="true">→</span>';
export function demoFirstHero(t,lang){
  const L=['fi','sv','en'].includes(lang)?lang:'en';
  const demo='/yhteystiedot?intent=demo&amp;lang='+L;
  const features='/ominaisuudet?lang='+L;
  const order='/tilaus?plan=respondo_monthly&amp;lang='+L;
  const stats=[
    ['bolt','24/7',t('Aina tavoitettavissa','Alltid tillgänglig','Always available')],
    ['globe',t('Monikielinen','Flerspråkig','Multilingual'),'FI / SV / EN'],
    ['growth',t('Lisää liidejä','Fler leads','More leads'),t('Tarjouspyynnöt talteen','Samla offertförfrågningar','Capture quote requests')]
  ];
  const benefits=[
    ['bolt',t('Säästä aikaa','Spara tid','Save time'),t('Vähemmän toistuvia kysymyksiä','Färre återkommande frågor','Fewer repetitive enquiries'),features],
    ['users',t('Kerää lisää liidejä','Få fler leads','Get more leads'),t('Tiedot valmiiksi työntekijälle','Uppgifter klara för personalen','Details ready for your team'),features],
    ['layers',t('Palvele 24/7','Service dygnet runt','Serve customers 24/7'),t('Myös aukioloaikojen ulkopuolella','Även utanför öppettider','Even outside business hours'),features]
  ];
  const statCards=stats.map(([glyph,title,copy])=>'<div class="df-stat">'+icon(glyph)+'<strong>'+title+'</strong><span>'+copy+'</span></div>').join('');
  const benefitCards=benefits.map(([glyph,title,copy,href])=>'<a class="df-benefit" href="'+href+'"><span class="df-benefit-icon">'+icon(glyph)+'</span><span class="df-benefit-copy"><strong>'+title+'</strong><span>'+copy+'</span></span><span class="df-chevron" aria-hidden="true">›</span></a>').join('');
  const hero=`<section class="df-landing" aria-labelledby="df-home-title">
    <div class="df-atmosphere" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="df-inner">
      <div class="df-eyebrow"><i></i> RESPONDO AI / 24/7</div>
      <h1 id="df-home-title">${t('Älykkäämpää','Smartare','Smarter')}<br><span>${t('asiakaspalvelua.','kundservice.','customer service.')}</span></h1>
      <p class="df-description">${t('AI-chatbot yrityksesi verkkosivuille – älykäs asiakaspalvelu- ja myyntiratkaisu. Respondo vastaa toistuviin kysymyksiin yrityksesi tiedoilla ja kerää tarjouspyynnöt valmiiksi jatkokäsittelyyn ympäri vuorokauden.','Intelligent kundservice och försäljning för företagets webbplats. Respondo besvarar återkommande frågor med era egna uppgifter och samlar offertförfrågningar för uppföljning – dygnet runt.','Intelligent customer service and sales for your website. Respondo answers recurring questions using your business information and collects quote requests for follow-up — 24/7.')}</p>
      <div class="df-hero-actions"><a class="rs-book-demo df-primary" href="${demo}">${t('Varaa demo','Boka demo','Book a demo')} ${arrow}</a><a class="df-trial" href="${order}">${t('Kokeile 7 päivää ilmaiseksi','Prova gratis i 7 dagar','Try free for 7 days')} ${arrow}</a></div>
      <p class="df-trust"><a href="/hinnat?lang=${L}">${t('250 €/kk tai vuositilauksella 200 €/kk (2 400 €/vuosi). Sis. ALV Suomessa.','250 €/mån eller 200 €/mån med årsabonnemang (2 400 €/år). Inkl. moms i Finland.','€250/month or €200/month equivalent billed annually (€2,400/year). Includes VAT in Finland.')}</a></p>
      <div class="df-stats">${statCards}</div>
      <div class="df-visual">
        <a class="df-phone-link" href="${demo}" aria-label="${t('Pyydä demo','Boka demo','Book a demo')}">
          <div class="df-phone"><div class="df-phone-screen df-imessage">
          <div class="df-phone-status" aria-hidden="true"><b>9:41</b><div class="df-camera"></div><svg viewBox="0 0 57 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 14v-3m4 3V8m4 6V5m4 9V2" stroke-width="2.8" stroke-linecap="round"/><path d="M21 5a11 11 0 0 1 14 0m-11 3a6 6 0 0 1 8 0m-5 3a2 2 0 0 1 2 0" stroke-linecap="round"/><rect x="39" y="3" width="15" height="10" rx="2"/><rect x="41" y="5" width="11" height="6" rx="1" fill="currentColor" stroke="none"/><path d="M56 6v4"/></svg></div>
          <div class="df-phone-head"><span class="df-phone-back" aria-hidden="true">‹</span><div class="df-phone-identity"><span class="df-phone-logo-placeholder">${t('Your logo','Your logo','Your logo')}</span><strong>Your company</strong><small><i></i> ${t('Paikalla','Online','Online')}</small></div><span class="df-phone-info" aria-hidden="true">ⓘ</span></div>
          <div class="df-phone-thread">
            <div class="df-chat-bubble df-chat-in">${t('Hei! Miten voin auttaa tänään?','Hej! Hur kan jag hjälpa dig idag?','Hi! How can I help you today?')}</div>
            <div class="df-chat-bubble df-chat-out">${t('Voinko varata ajan?','Kan jag boka en tid?','Can I book an appointment?')}</div>
            <div class="df-chat-delivered">${t('Toimitettu','Levererat','Delivered')}</div>
            <div class="df-chat-bubble df-chat-in df-chat-answer">${t('Voin välittää ajanvarauspyyntösi. Mikä päivä sopisi sinulle?','Jag kan vidarebefordra din bokningsförfrågan. Vilken dag passar dig?','I can forward your booking request. Which day works for you?')}</div>
            <div class="df-typing" aria-hidden="true"><i></i><i></i><i></i></div>
          </div>
          </div></div>
        </a>
      </div>
      <div class="df-trust">${icon('shield')} ${t('Suunniteltu kasvaville yrityksille','Byggt för växande företag','Built for growing businesses')}</div>
      <h2 class="df-benefit-title">${t('Miksi valita Respondo AI?','Varför välja Respondo AI?','Why choose Respondo AI?')}</h2>
      <div class="df-benefits">${benefitCards}</div>
    </div>
  </section>`;
  // Retain the existing interactive feature orbit and its ten chapters below the new hero.
  const orbit=spiralHeroMarkup(t,L)
    .replace(/<h1 id="apple-home-title">[\s\S]*?<\/h1>/,'<h2 id="apple-home-title">'+t('Tutustu ominaisuuksiin','Utforska funktionerna','Explore the features')+'</h2>')
    .replace(/<a class="rs-chat-navigation-note"[^>]*>[\s\S]*?<\/a>/,'')
    .replace(/<a class="rs-first-order-link"[^>]*>[\s\S]*?<\/a>/,'')
    .replace(/<a class="rs-product-jump"[^>]*>[\s\S]*?<\/a>/,'');
  return hero+orbit;
}
export function appleHomeMarkup(t,lang,count,pricingMarkup=''){
  return `${demoFirstHero(t,lang)}${pricingMarkup}`;
}
