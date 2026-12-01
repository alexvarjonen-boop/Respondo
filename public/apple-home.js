import { spiralHeroMarkup } from './spiral-hero.js?v=20261201-product-story';
import { productStoryMarkup } from './home-product-story.js?v=20261201-product-story';

export function demoFirstHero(t, lang) {
  const language = ['fi','sv','en'].includes(lang) ? lang : 'en';
  const demo = `/yhteystiedot?intent=demo&amp;lang=${language}`;
  const order = `/tilaus?plan=respondo_monthly&amp;lang=${language}`;
  const trial = t('Kokeile 3 päivää ilmaiseksi','Prova gratis i 3 dagar','Try free for 3 days');
  const bookDemo = t('Varaa ilmainen demo','Boka en gratis demo','Book a free demo');
  const company = t('Yrityksesi','Ditt företag','Your company');

  return `<section class="rd-intro" aria-labelledby="rd-home-title">
    <div class="rd-intro-inner">
      <div class="rd-intro-copy">
        <p class="rd-eyebrow">RESPONDO AI</p>
        <h1 id="rd-home-title">${t('AI-asiakaspalvelu','AI-kundservice','AI customer service')}<br><span>${t('verkkosivuillesi.','på din webbplats.','for your website.')}</span></h1>
        <p>${t('Vastaa yrityksesi omilla tiedoilla, auta asiakasta varaamaan aika ja ohjaa keskustelu tarvittaessa tiimillesi.','Svara med företagets egen information, hjälp kunden att boka och koppla in ditt team vid behov.','Answer with your business information, help customers book, and bring in your team when needed.')}</p>
        <div class="rd-actions">
          <a class="rd-cta rd-cta-primary" data-respondo-hero-cta="signup" href="${order}">${trial}</a>
          <a class="rd-cta rd-cta-secondary" data-respondo-hero-cta="demo" href="${demo}">${bookDemo}</a>
        </div>
      </div>
      <div class="rd-intro-art" aria-hidden="true">
        <div class="rd-orbit"></div>
        <div class="rd-browser">
          <div class="rd-browser-top"><i></i><i></i><i></i></div>
          <div class="rd-browser-content">
            <img src="/favicon.svg" alt="" width="44" height="44">
            <div class="rd-wireframe"><i></i><i></i><i></i></div>
            <div class="rd-brand-preview">
              <span class="rs-product-avatar">✦</span>
              <span><strong>${company}</strong><small>${t('Paikalla nyt','Online nu','Online now')}</small></span>
            </div>
          </div>
        </div>
        <div class="rd-tile rd-tile-hours"><strong>24/7</strong><small>${t('Asiakaspalvelu','Kundservice','Customer service')}</small></div>
        <div class="rd-tile rd-tile-languages"><strong>FI / SV / EN</strong><small>${t('Palvelukielet','Servicespråk','Support languages')}</small></div>
      </div>
    </div>
  </section>
  ${productStoryMarkup(t, language)}
  ${spiralHeroMarkup(t, language, { homepage: true })}`;
}

export function appleHomeMarkup(t, lang, count, pricingMarkup = '') {
  return `${demoFirstHero(t, lang)}${pricingMarkup}
  <section class="rd-closing" aria-labelledby="rd-closing-title">
    <h2 id="rd-closing-title">${t('Valmiina ensimmäiseen keskusteluun?','Redo för det första samtalet?','Ready for your first conversation?')}</h2>
    <a class="rd-cta rd-cta-primary" href="/tilaus?plan=respondo_monthly&amp;lang=${lang}">${t('Aloita ilmainen kokeilu','Börja din gratisperiod','Start your free trial')}</a>
  </section>`;
}
