import {signature as studioSignature,workshop as studioWorkshop} from './respondo-studio.mjs?v=20261215-v2';
import {brandProgramMarkup,bindBrandProgram} from './respondo-brand-program.mjs?v=20261215-v1';
import {readTrialDraft,clearTrialDraft} from './cinematic-trial.js?v=20261214-v1';
import { parseQuoteRuleDraft } from './quote-rule-draft.mjs?v=2';
import { bindQuoteRuleHistory } from './quote-rule-history.mjs?v=2';
import { bindProductStory } from './home-product-story.js?v=2-no-public-demo-20261203';
import { avatarContainRect } from './avatar-contain.js?v=20261101-avatar-fit-v1';
import { customerPasswordValid, customerPasswordChecks, customerPasswordStrength } from './customer-password-policy.mjs?v=20261029-strength-v1';
import { activateRespondoWorkspace } from './workspace-continuation-v24.js?v=20261028-owner-subscribe-v38-orbit-home-parity-v39-owner-cta-demo-only-v40-avatar-after-setup-v41-logical-overview-team-integrations-v40-selected-state-v45-profile-wrap-v46-crm-connectors-v1-native-actions-v1-service-capacity-v1-import-review-v2-mobile-jump-v3-guided-integrations-v1-apple-settings-v55-native-first-v1-outlook-module-return-v1-outlook-unavailable-ux-v1-profile-scroll-no-jump-v47-provider-gate-v2-feature-finder-v49-native-mail-disabled-v50-quote-navigation-v1-dashboard-groups-v1-compact-pages-v1-readable-nav-20261201-v1-compact-directory-v2-owner-five-orbit-v1-orbit-only-nav-v1-hybrid-control-v1-public-hybrid-default-v1-hybrid-runtime-v1-guided-review-v3-owner-touch-v2-customer-sidebar-v1-mobile-drawer-v2-core-only-20261211-v3-visitor-chart-20261211-v1-dashboard-help-v1-assistant-polish-v2-imessage-v3-white-imessage-v4-white-input-v5-natural-replies-v6-product-value-v1-respondo-calendar-visible-v2-reno-20261215-minimal-overview-20261215-clean-dashboard-v1-pulse-v1-os-v2-mission-v1-autonomy-v1-polish-v1-business-v1-dashboard-boot-recovery-20261215-v2-demo-face-20261215-v1-cinematic-layout-20261215-v2-action-buttons-v5-owner-center-v1';
import { globalResourcesMarkup, GLOBAL_GUIDE_PATHS, globalGuideData } from './global-resources.mjs?v=20261012-world-guides-multi-v2-scorecard-v1-interactive-v1-comparison-v1-pricing-v1-pricing-20261014-ape-v1-annual-120-v1-guides-three-20261014-v1-refresh-20261103-v51-navigation-v52-dashboard-groups-v1-verified-only-v1-20261130-price250-week-trial-v1-no-public-demo-20261203-commercial-guides-20261209-v1-core-scope-20261211-price-99-948-v1';
import { VERTICAL_LANDING_PATHS, verticalMetaForPath, verticalLandingMarkup } from './vertical-landing.mjs?v=20261013-salon-cleaning-v1-no-public-demo-20261203';
import { customerServiceLandingMarkup } from './customer-service-landing.mjs?v=20261013-buyers-intent-v1-ai-links-v1-fi-test-v1-pricing-20261014-ape-v1-annual-120-v1-20261130-price250-no-public-demo-20261203-price-99-948-v1';
import { AI_TOPIC_PATHS, aiTopicMeta, aiTopicMarkup } from './ai-topic-pages.mjs?v=20261013-topics-v2-fi-test-v1-pricing-20261014-ape-v1-annual-120-v1-20261130-price250-no-public-demo-20261203-price-99-948-v1';
import { SEO_INTENT_PATHS, seoIntentMeta, seoIntentMarkup } from './seo-intent-pages.mjs?v=20261016-intents-v1-no-public-demo-20261203';
import { ecommerceCustomerServiceMarkup, ecommerceCustomerServiceMeta } from './ecommerce-customer-service.mjs?v=20261016-gsc-en-fi-ecommerce-v1-no-public-demo-20261203';
import { FEATURE_GROUPS, FEATURE_COUNT, FEATURE_HIGHLIGHTS, featureAvailableForPublicPlan, publicPlanFeatureCount } from './features-data.js?v=20261031-plan-scoped-v1-verified-only-v1-booking-request-v2-core-scope-20261211';
import { appleHomeMarkup } from './apple-home.js?v=20261125-demo-first-v1-restored-20261201-week-trial-v1-20261202-dual-cta-orbit-cta-clean-v3-no-public-demo-20261203-core-scope-20261211-white-phone-round-launch-v1-fi-market-v1-personalized-aurora-demo-20261213-v2-premium-full-home-v1';
// Public site navigation is handled by the Respondo assistant; keep legal footer links.
import { LEGAL_20261008, LEGAL_UPDATE_DATE, DPA_VERSION } from './legal-content.js?v=20261214-cinematic-legal-v1-retired-setup-v1-price-99-948-v1';
import { chooseImportedContactEmail } from './import-email.mjs?v=20261001-v1';
import { marketingAttributionQuery, marketingLeadVisitorRef, normalizeDemoWebsite, buildDemoRequestMessage } from './marketing-lead.mjs?v=20261027-qualified-demo-v1';
import { parseBookingDurationMinutes } from './booking-duration.mjs?v=20261009-v1';
const $ = (s, r = document) => r.querySelector(s);
// Live, accessible password-strength feedback shared by signup, password
// recovery and account settings. Password bytes never leave the input here.
const PASSWORD_RULE_LABELS={
  length:['Vähintään 8 merkkiä','Minst 8 tecken','At least 8 characters'],
  upper:['Iso kirjain (A–Z)','Stor bokstav (A–Z)','Uppercase letter (A–Z)'],
  lower:['Pieni kirjain (a–z)','Liten bokstav (a–z)','Lowercase letter (a–z)'],
  digit:['Numero (0–9)','Siffra (0–9)','Number (0–9)'],
  special:['Erikoismerkki (esim. !@#)','Specialtecken (t.ex. !@#)','Special character (e.g. !@#)'],
};
function customerPasswordPolicyMessage(){
  return appText('Salasanassa pitää olla vähintään 8 merkkiä, iso ja pieni kirjain, numero sekä erikoismerkki.',
    'Lösenordet måste ha minst 8 tecken, en stor och en liten bokstav, en siffra och ett specialtecken.',
    'Use at least 8 characters, an uppercase and lowercase letter, a number, and a special character.');
}
function passwordStrengthMarkup(){
  const labels=['','Heikko','Kohtalainen','Hyvä','Vahva'];
  return `<div class="password-strength-panel" data-password-strength-panel>
    <div class="password-strength-header">
      <span>${appText('Salasanan vahvuus','Lösenordsstyrka','Password strength')}</span>
      <strong data-strength-label aria-live="polite">${appText('Ei vielä salasanaa','Inget lösenord ännu','No password yet')}</strong>
    </div>
    <div class="password-strength-bar" role="meter" aria-valuemin="0" aria-valuemax="4" aria-valuenow="0" aria-label="${appText('Salasanan vahvuus','Lösenordsstyrka','Password strength')}">
      <i></i><i></i><i></i><i></i>
    </div>
    <ul class="password-strength-rules" aria-label="${appText('Salasanan vaatimukset','Lösenordskrav','Password requirements')}">
      ${Object.entries(PASSWORD_RULE_LABELS).map(([rule,label])=>`<li data-pw-rule="${rule}"><span aria-hidden="true">○</span>${appText(...label)}</li>`).join('')}
    </ul>
  </div>`;
}
function bindCustomerPasswordStrength(){
  for(const input of document.querySelectorAll('#app input[data-customer-password]')){
    const panel=input.closest('.field')?.querySelector('[data-password-strength-panel]');
    if(!panel)continue;
    const bar=panel.querySelector('[role="meter"]');
    const labels={
      0:appText('Ei vielä salasanaa','Inget lösenord ännu','No password yet'),
      1:appText('Heikko','Svagt','Weak'),
      2:appText('Kohtalainen','Medel','Fair'),
      3:appText('Hyvä','Bra','Good'),
      4:appText('Vahva','Starkt','Strong'),
    };
    const update=()=>{
      const value=input.value||'';
      const checks=customerPasswordChecks(value);
      const score=customerPasswordStrength(value);
      panel.dataset.strength=String(score);
      bar.setAttribute('aria-valuenow',String(score));
      panel.querySelector('[data-strength-label]').textContent=labels[score];
      for(const [rule,valid] of Object.entries(checks)){
        const row=panel.querySelector('[data-pw-rule="'+rule+'"]');
        if(row){row.dataset.met=String(valid);row.querySelector('span').textContent=valid?'✓':'○';}
      }
      input.setCustomValidity(value && !customerPasswordValid(value) ? customerPasswordPolicyMessage() : '');
    };
    input.addEventListener('input',update);
    input.addEventListener('change',update);
    update();
  }
}

// Optional first-party platform CTA for explicit Respondo ordering questions
// inside OWNER preview sessions. Never adds Respondo checkout to merchant
// product-purchase questions that do not mention the Respondo platform.
function previewRespondoSubscribeAction(message, lang='en') {
  const q=String(message||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const mentionsRespondo=/\brespondo[a-z]*\b/.test(q);
  const buying=/(?:\b(?:tilaa\w*|tilat\w*|tilau\w*|osta\w*|ostaa|hinta\w*|hinnoittel\w*|maksaa|kayttoon\w*|price\w*|pricing|cost\w*|subscribe\w*|subscription\w*|order\w*|buy|purchase\w*|bestall\w*|kostar|abonnemang\w*|kop\w*|trial)\b)/.test(q);
  if(!mentionsRespondo || !buying)return null;
  const language=['fi','sv','en'].includes(lang)?lang:'en';
  const url=new URL('/tilaus',location.origin);
  url.searchParams.set('lang',language);
  return {type:'site_signup',label:language==='fi'?'Tilaa Respondo':language==='sv'?'Beställ Respondo':'Subscribe to Respondo',url:url.href};
}
function previewWithOwnerSubscribe(actions,question,lang) {
  const existing=Array.isArray(actions)?actions:[];
  const action=previewRespondoSubscribeAction(question,lang);
  if(!action || existing.some(item=>item?.type==='site_signup' || item?.url===action.url))return existing;
  return [action,...existing];
}

// Optional onboarding FAQ: show one question/answer initially and add rows on demand.
// Shared by public demo and authenticated workspace, without changing either save endpoint.
function guidedQaPairs(form) {
  return [...form.querySelectorAll('[data-guided-qa-row]')].map((row,index)=>({
    index:index+1,
    title:String(row.querySelector('input')?.value||'').trim(),
    answer:String(row.querySelector('textarea')?.value||'').trim()
  })).filter(({title,answer})=>title&&answer);
}
function initGuidedQaRows(form) {
  const list=form.querySelector('[data-guided-step="3"] .guided-qa-list');
  const add=form.querySelector('[data-guided-add-qa]');
  const first=list?.querySelector('[data-guided-qa-row]');
  if(!list || !add || !first)return {reset:()=>{}};
  if(list._guidedQaController)return list._guidedQaController;
  const maxRows=20;
  const captions=[...first.querySelectorAll('label > span')].map(node=>node.textContent.replace(/\s+\d+$/,''));
  const rows=()=>[...list.querySelectorAll('[data-guided-qa-row]')];
  const renumber=()=>{
    const all=rows();
    all.forEach((row,index)=>{
      const number=index+1;
      row.dataset.guidedQaRow=String(number);
      const question=row.querySelector('input');
      const answer=row.querySelector('textarea');
      if(question)question.name='question'+number;
      if(answer)answer.name='answer'+number;
      const labels=row.querySelectorAll('label > span');
      labels.forEach((node,i)=>{node.textContent=(captions[i]||'')+' '+number;});
      const remove=row.querySelector('[data-guided-remove-qa]');
      if(remove)remove.setAttribute('aria-label',appText('Poista kysymys ja vastaus','Ta bort fråga och svar','Remove question and answer')+' '+number);
    });
    add.hidden=all.length>=maxRows;
  };
  add.addEventListener('click',()=>{
    if(rows().length>=maxRows)return;
    const newRow=first.cloneNode(true);
    newRow.querySelector('input').value='';
    newRow.querySelector('textarea').value='';
    const remove=document.createElement('button');
    remove.type='button';
    remove.className='guided-qa-remove';
    remove.dataset.guidedRemoveQa='';
    remove.textContent='×';
    newRow.appendChild(remove);
    list.appendChild(newRow);
    renumber();
    newRow.querySelector('input')?.focus({preventScroll:true});
  });
  list.addEventListener('click',(event)=>{
    const remove=event.target.closest?.('[data-guided-remove-qa]');
    if(!remove || !list.contains(remove))return;
    const row=remove.closest('[data-guided-qa-row]');
    if(row && row!==first){
      row.remove();
      renumber();
      add.focus({preventScroll:true});
    }
  });
  const reset=()=>{
    rows().slice(1).forEach(row=>row.remove());
    const question=first.querySelector('input');
    const answer=first.querySelector('textarea');
    if(question)question.value='';
    if(answer)answer.value='';
    renumber();
  };
  const controller={reset};
  list._guidedQaController=controller;
  renumber();
  return controller;
}


// Render grounded store products as tappable cards in Try Bot and dashboard
// previews. The server selects the products; the browser does not search or
// invent catalog recommendations.
function appendPreviewProductCards(bubble,items,lang='fi') {
  const products=(Array.isArray(items)?items:[]).filter((item)=>{
    try{
      const url=new URL(item?.url||'');
      const name=String(item?.name||'').trim();
      // Never display an already-stored FAQ prompt as a purchasable product.
      const faqTitle=/^(?:onko|voiko|saako|löytyykö|mita|mitä|mika|mikä|how|what|where|when|why|is|are|do|does|can|has|have|har|finns|är|kan|hur|vad|vilken|vilka)(?=\s|[?？]|$)/i.test(name) && /[?？]\s*$/.test(name);
      return Boolean(name) && !faqTitle && ['http:','https:'].includes(url.protocol) && !url.username && !url.password;
    }catch{return false;}
  }).slice(0,4);
  if(!bubble || !products.length) return false;
  if(!document.getElementById('respondo-preview-product-card-css')){
    const style=document.createElement('style');
    style.id='respondo-preview-product-card-css';
    style.textContent=`
      .preview-bubble.bot.has-product-cards{width:100%;max-width:96%}
      .preview-product-cards{display:grid;gap:8px;margin-top:12px;white-space:normal}
      .preview-product-card{display:flex;gap:10px;align-items:flex-start;min-width:0;padding:10px;background:#fafafa;border:1px solid #e8e8eb;border-radius:13px;text-decoration:none!important;color:#1c1c20!important}
      /* Isolate light product cards from dark chat themes and entrance animations. */
      .preview-bubble.bot .preview-product-card{background:#fafafa!important;color:#171923!important;opacity:1!important;filter:none!important;text-shadow:none!important}
      .preview-bubble.bot .preview-product-card .preview-product-copy,
      .preview-bubble.bot .preview-product-card .preview-product-copy strong,
      .preview-bubble.bot .preview-product-card .preview-product-desc,
      .preview-bubble.bot .preview-product-card .preview-product-price,
      .preview-bubble.bot .preview-product-card .preview-product-go{opacity:1!important;filter:none!important;text-shadow:none!important}
      .preview-bubble.bot .preview-product-card .preview-product-copy strong{color:#171923!important}
      .preview-bubble.bot .preview-product-card .preview-product-desc{color:#414653!important}
      .preview-bubble.bot .preview-product-card .preview-product-price{color:#111827!important}
      .preview-bubble.bot .preview-product-card .preview-product-go{color:#244d91!important}
      .preview-product-card:hover{border-color:#b6b6ba}
      .preview-product-thumb{width:70px;height:70px;flex:0 0 70px;object-fit:contain;border-radius:9px;background:#f0f0f2}
      .preview-product-fallback{display:grid;place-items:center;color:#999;font-size:20px}
      .preview-product-copy{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}
      .preview-product-copy strong{font-size:12px;line-height:1.35;overflow-wrap:anywhere}
      .preview-product-desc{font-size:11px;line-height:1.35;color:#666;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
      .preview-product-price{font-size:13px;font-weight:800;color:#111}
      .preview-product-go{font-size:10px;font-weight:750;color:#505059}
      /* -webkit-text-fill-color is inherited independently of color; a dark
         bot bubble can otherwise force white text inside the white card. */
      #app .preview-bubble.bot .preview-product-card,
      #app .preview-bubble.bot .preview-product-card .preview-product-copy,
      #app .preview-bubble.bot .preview-product-card .preview-product-copy strong{
        color:#171923!important;-webkit-text-fill-color:#171923!important;
      }
      #app .preview-bubble.bot .preview-product-card .preview-product-desc{
        color:#414653!important;-webkit-text-fill-color:#414653!important;
      }
      #app .preview-bubble.bot .preview-product-card .preview-product-price{
        color:#111827!important;-webkit-text-fill-color:#111827!important;
      }
      #app .preview-bubble.bot .preview-product-card .preview-product-go{
        color:#244d91!important;-webkit-text-fill-color:#244d91!important;
      }
      @media(max-width:430px){.preview-product-thumb{height:56px;width:56px;flex-basis:56px}}
      /* Dark previews apply -webkit-text-fill-color globally; set both text properties explicitly. */
      #app .preview-bubble.bot .preview-product-open,
      .preview-bubble.bot .preview-product-open{
        appearance:none!important;display:inline-flex!important;align-items:center!important;
        border:1px solid #363945!important;background:#181b23!important;
        color:#fff!important;-webkit-text-fill-color:#fff!important;
        opacity:1!important;filter:none!important;text-shadow:none!important;
        border-radius:999px;padding:9px 13px;font:inherit;font-size:12px!important;
        font-weight:750!important;line-height:1.3!important;cursor:pointer;margin-top:10px;
      }
      .preview-product-open:focus-visible,.preview-product-modal-close:focus-visible{outline:3px solid #222;outline-offset:2px}
      .preview-product-modal{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Inter,Arial,sans-serif}
      .preview-product-modal-backdrop{position:absolute;inset:0;border:0;padding:0;background:rgba(16,17,19,.48);cursor:pointer}
      .preview-product-modal-panel{position:relative;width:min(520px,100%);max-height:min(82dvh,710px);background:#fff;color:#191a1e;border-radius:24px 24px 0 0;box-shadow:0 -12px 52px #0003;display:flex;flex-direction:column;overflow:hidden}
      .preview-product-modal-head{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:16px 19px;border-bottom:1px solid #eeeef0}
      .preview-product-modal-head strong{font-size:16px;color:#191a1e}
      .preview-product-modal-close{border:1px solid #e0e1e5;background:#f8f8f9;color:#222;border-radius:50%;width:35px;height:35px;font-size:21px;cursor:pointer}
      .preview-product-modal .preview-product-cards{display:flex;gap:13px;overflow-x:auto;scroll-snap-type:x mandatory;padding:16px;flex:1;min-height:0}
      .preview-product-modal .preview-product-card{flex:0 0 min(86%,320px);scroll-snap-align:start;display:flex;flex-direction:column;gap:10px;align-self:stretch;background:#fff!important;border-radius:16px}
      .preview-product-modal .preview-product-card:only-child{flex-basis:100%}
      .preview-product-modal .preview-product-thumb{width:100%;height:150px;flex:0 0 150px;object-fit:contain}
      .preview-product-modal .preview-product-copy strong{font-size:14px;color:#171923}
      .preview-product-modal .preview-product-price{font-size:17px;color:#111827}
      .preview-product-modal .preview-product-go{padding:9px 12px;align-self:flex-start;background:#16171b;border-radius:9px;color:#fff!important;-webkit-text-fill-color:#fff!important}
      .preview-product-modal-note{padding:0 19px 16px;color:#71727a;font-size:11px}
      @media(prefers-reduced-motion:reduce){.preview-product-modal-panel{scroll-behavior:auto}}

    `;
    document.head.appendChild(style);
  }
  bubble.classList.add('has-product-cards');
  const section=document.createElement('div');
  section.className='preview-product-cards';
  const locale=lang==='en'?'en-US':lang==='sv'?'sv-SE':'fi-FI';
  const money=(value,currency)=>{
    if(!Number.isFinite(value)) return '';
    const code=currency==='€'?'EUR':currency==='$'?'USD':currency==='£'?'GBP':currency;
    try{if(/^[A-Z]{3}$/.test(code||''))return new Intl.NumberFormat(locale,{style:'currency',currency:code}).format(value);}catch{}
    return new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format(value);
  };
  for(const product of products){
    const a=document.createElement('a');
    a.className='preview-product-card';
    a.href=product.url;a.target='_blank';a.rel='noopener noreferrer';
    const hasImage=typeof product.imageUrl==='string' && /^https?:\/\//i.test(product.imageUrl);
    const thumb=document.createElement(hasImage?'img':'span');
    thumb.className='preview-product-thumb'+(hasImage?'':' preview-product-fallback');
    if(hasImage){
      thumb.src=product.imageUrl;thumb.alt=product.name;thumb.loading='lazy';
      thumb.addEventListener('error',()=>{
        const fallback=document.createElement('span');
        fallback.className='preview-product-thumb preview-product-fallback';
        fallback.textContent='◻';thumb.replaceWith(fallback);
      },{once:true});
    }else thumb.textContent='◻';
    const content=document.createElement('span');content.className='preview-product-copy';
    const name=document.createElement('strong');name.textContent=product.name;content.appendChild(name);
    if(product.description){
      const desc=document.createElement('span');desc.className='preview-product-desc';desc.textContent=product.description;content.appendChild(desc);
    }
    if(Number.isFinite(product.price)){
      const price=document.createElement('span');price.className='preview-product-price';
      price.textContent=money(product.price,product.currency)+
        (Number.isFinite(product.maxPrice)&&product.maxPrice>product.price?' – '+money(product.maxPrice,product.currency):'');
      content.appendChild(price);
    }
    const go=document.createElement('span');go.className='preview-product-go';
    go.textContent=lang==='en'?'View product →':lang==='sv'?'Visa produkt →':'Katso tuote →';content.appendChild(go);
    a.append(thumb,content);section.appendChild(a);
  }
  const opener=document.createElement('button');
  opener.type='button';opener.className='preview-product-open';
  opener.textContent=lang==='sv'?'Visa '+products.length+(products.length===1?' produkt':' produkter')
    :lang==='en'?'View '+products.length+(products.length===1?' product':' products')
    :'Näytä '+products.length+(products.length===1?' tuote':' tuotetta');
  bubble.appendChild(opener);
  function showProducts(){
    const modal=document.createElement('div');
    modal.className='preview-product-modal';
    const backdrop=document.createElement('button');
    backdrop.type='button';backdrop.className='preview-product-modal-backdrop';
    backdrop.setAttribute('aria-label',lang==='sv'?'Stäng':lang==='en'?'Close':'Sulje');
    const panel=document.createElement('section');
    panel.className='preview-product-modal-panel';
    panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
    panel.setAttribute('aria-label',lang==='sv'?'Produkter för dig':lang==='en'?'Products for you':'Tuotteet sinulle');
    const head=document.createElement('header');head.className='preview-product-modal-head';
    const title=document.createElement('strong');title.textContent=lang==='sv'?'Produkter för dig':lang==='en'?'Products for you':'Tuotteet sinulle';
    const closeButton=document.createElement('button');
    closeButton.type='button';closeButton.className='preview-product-modal-close';
    closeButton.setAttribute('aria-label',lang==='sv'?'Stäng':lang==='en'?'Close':'Sulje');closeButton.textContent='×';
    head.append(title,closeButton);
    const note=document.createElement('small');note.className='preview-product-modal-note';
    note.textContent=lang==='sv'?'Kontrollera aktuellt pris och lagerstatus i webbutiken.':lang==='en'?'Check current price and availability in the store.':'Tarkista ajantasainen hinta ja saatavuus verkkokaupasta.';
    panel.append(head,section,note);
    modal.append(backdrop,panel);
    const dismiss=()=>{
      modal.remove();
      opener.setAttribute('aria-expanded','false');
      if(opener.isConnected)opener.focus();
    };
    backdrop.addEventListener('click',dismiss);
    closeButton.addEventListener('click',dismiss);
    modal.addEventListener('keydown',(event)=>{
      if(event.key==='Escape'){event.preventDefault();dismiss();}
      if(event.key==='Tab'){
        const focusable=[...panel.querySelectorAll('button,a[href]')];
        if(!focusable.length)return;
        if(event.shiftKey&&document.activeElement===focusable[0]){event.preventDefault();focusable.at(-1).focus();}
        else if(!event.shiftKey&&document.activeElement===focusable.at(-1)){event.preventDefault();focusable[0].focus();}
      }
    });
    document.body.appendChild(modal);
    opener.setAttribute('aria-expanded','true');
    closeButton.focus();
  }
  opener.addEventListener('click',showProducts);
  return true;
}

const HOME_HISTORY_RESET_KEY='respondo-home-history-reset';
if ('scrollRestoration' in history) history.scrollRestoration='manual';

function isHistoryNavigation() {
  try {
    const nav=performance.getEntriesByType?.('navigation')?.[0];
    if(nav?.type==='back_forward') return true;
    // Safari fallback for older Navigation Timing implementations.
    if(performance.navigation?.type===2) return true;
  } catch {}
  return false;
}
function neutralizeRestoredHomeScene() {
  try {
    document.documentElement.style.background='#fff';
    document.body.style.background='#fff';
    document.body.classList.add('home-history-restoring');
    window.scrollTo({top:0,left:0,behavior:'auto'});

    // Force every scroll-pinned/composited home scene back into normal flow.
    // iOS Safari can otherwise restore an old dark GPU layer above the page
    // before JavaScript gets a chance to repaint it.
    document.querySelectorAll(
      '.cinema-conversation,.cinema-stage,.story-horizontal,.story-track,.story-sticky,' +
      '.product-world,.world-sticky,.motion-depth,.motion-depth-sticky,.trust-portal,.impact-scene'
    ).forEach((el)=>{
      el.style.setProperty('transform','none','important');
      el.style.setProperty('transform-style','flat','important');
      el.style.setProperty('perspective','none','important');
      el.style.setProperty('will-change','auto','important');
      el.style.setProperty('position','relative','important');
      el.style.setProperty('inset','auto','important');
      el.style.setProperty('top','auto','important');
      el.style.setProperty('height','auto','important');
      el.style.setProperty('min-height','0','important');
      el.style.setProperty('z-index','auto','important');
    });
  } catch {}
}

// Tear down the expensive sticky/compositor state *before* Safari stores the
// homepage in the back-forward cache. This prevents a stale full-screen dark
// scene from being snapshotted and restored over the real page.
window.addEventListener('pagehide',(event)=>{
  if(location.pathname!=='/' || !event.persisted) return;
  neutralizeRestoredHomeScene();
  try { sessionStorage.setItem(HOME_HISTORY_RESET_KEY,'suspended'); } catch {}
});

// iOS Safari can restore the homepage with the old composited sticky/3D layer
// still covering the viewport. This can happen even when pageshow.persisted is
// false, so also use Navigation Timing's back_forward signal and our pagehide
// marker. Hide the stale layers immediately, then reload once from clean DOM.
window.addEventListener('pageshow',(event)=>{
  if(location.pathname!=='/') return;
  let resetState='';
  try { resetState=sessionStorage.getItem(HOME_HISTORY_RESET_KEY)||''; } catch {}
  if(resetState==='reloading'){
    try { sessionStorage.removeItem(HOME_HISTORY_RESET_KEY); } catch {}
    document.body.classList.remove('home-history-restoring');
    return;
  }
  if(!event.persisted && !isHistoryNavigation() && resetState!=='suspended') return;
  neutralizeRestoredHomeScene();
  try { sessionStorage.setItem(HOME_HISTORY_RESET_KEY,'reloading'); } catch {}
  // Reload once from a clean visual state. The guard above prevents a loop.
  requestAnimationFrame(()=>location.reload());
});
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  })[m]);

function demoFaceSvg(index){const palettes=[['#e8e9ed','#15181d','#fff'],['#697682','#111820','#bdf0ff'],['#c5b9ab','#282421','#fff1d9']],p=palettes[index]||palettes[0];return '<svg viewBox="0 0 96 96" aria-hidden="true"><rect width="96" height="96" rx="48" fill="#22252a"/><rect x="17" y="21" width="62" height="53" rx="24" fill="'+p[0]+'"/><rect x="23" y="29" width="50" height="34" rx="14" fill="'+p[1]+'"/><rect x="34" y="38" width="6" height="16" rx="3" fill="'+p[2]+'"/><rect x="56" y="38" width="6" height="16" rx="3" fill="'+p[2]+'"/><rect x="43" y="13" width="10" height="10" rx="5" fill="'+p[0]+'"/></svg>'}
const DEMO_FACE_PRESETS=[0,1,2].map(i=>({id:'demo-face-'+(i+1),label:'Face '+(i+1),i}));
const BOT_AVATAR_PRESETS = [
  ['robot-1','Nova','#111114','#ffffff','#63e6a5'],
  ['robot-2','Bolt','#172554','#dbeafe','#60a5fa'],
  ['robot-3','Pixel','#3f1d58','#f3e8ff','#d8b4fe'],
  ['robot-4','Orbit','#3b2417','#fff7ed','#fb923c'],
  ['robot-5','Mint','#123b35','#ecfdf5','#5eead4'],
  ['robot-6','Luna','#292524','#fafaf9','#facc15'],
  ['robot-7','Echo','#3f1722','#fff1f2','#fb7185'],
  ['robot-8','Astra','#182235','#f8fafc','#a5b4fc'],
  ['robot-9','Rex','#26331d','#f7fee7','#a3e635'],
  ['robot-10','Neo','#27272a','#fafafa','#e4e4e7'],
].map(([id,label,bg,face,accent],i) => ({ id,label,bg,face,accent,i })).concat(DEMO_FACE_PRESETS);


const BOT_COLOR_PRESETS = [
  ['#111113','Musta','Svart','Black'],
  ['#6D28D9','Violetti','Violett','Violet'],
  ['#1D4ED8','Sininen','Blå','Blue'],
  ['#0F766E','Turkoosi','Turkos','Teal'],
  ['#15803D','Vihreä','Grön','Green'],
  ['#BE123C','Punainen','Röd','Red'],
  ['#C2410C','Oranssi','Orange','Orange'],
  ['#BE185D','Pinkki','Rosa','Pink'],
];
function botColorSafe(value) {
  const raw=String(value||'').trim();
  return /^#[0-9a-f]{6}$/i.test(raw) ? raw.toUpperCase() : '#111113';
}
function botColorInk(value) {
  const hex=botColorSafe(value);
  const rgb=[1,3,5].map((index)=>parseInt(hex.slice(index,index+2),16)/255);
  const linear=rgb.map((v)=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
  const lum=0.2126*linear[0]+0.7152*linear[1]+0.0722*linear[2];
  return lum>0.179?'#111113':'#FFFFFF';
}
function refreshBotColorPreview(value) {
  const accent=botColorSafe(value);
  const preview=document.getElementById('live-preview');
  if(preview) {
    preview.style.setProperty('--bot-accent',accent);
    preview.style.setProperty('--bot-accent-ink',botColorInk(accent));
  }
  const hex=document.getElementById('botColorHex');
  if(hex)hex.textContent=accent;
  document.querySelectorAll('.bot-color-swatch').forEach((button)=>{
    const selected=button.dataset.color===accent;
    button.classList.toggle('selected',selected);
    button.setAttribute('aria-pressed',String(selected));
  });
}
function bindBotColorPicker(form) {
  const picker=form?.elements?.botColor;
  if(!picker) return;
  form.querySelectorAll('.bot-color-swatch').forEach((button)=>{
    button.addEventListener('click',()=>{
      picker.value=button.dataset.color;
      refreshBotColorPreview(picker.value);
    });
  });
  picker.addEventListener('input',()=>refreshBotColorPreview(picker.value));
  picker.addEventListener('change',()=>refreshBotColorPreview(picker.value));
  refreshBotColorPreview(picker.value);
}

function botAvatarMarkup(value, extraClass = '') {
  const raw = String(value || 'robot-1');
  if (/^demo-face-[1-3]$/.test(raw)) return demoFaceSvg(Number(raw.slice(-1))-1);
  // The Respondo public demo starts with our official logo. Each company
  // still chooses its own uploaded image or one of the preset avatars.
  if (raw === 'respondo-official') return '<img class="' + esc(extraClass) + '" src="/respondo-approved-arrow-20261012.png" alt="">';
  if (/^data:image\/(?:png|jpeg|webp);base64,/i.test(raw)) {
    return '<img class="' + esc(extraClass) + '" src="' + esc(raw) + '" alt="">';
  }
  const p = BOT_AVATAR_PRESETS.find((x) => x.id === raw) || BOT_AVATAR_PRESETS[0];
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
  return '<svg class="' + esc(extraClass) + '" viewBox="0 0 64 64" aria-hidden="true">' +
    '<rect width="64" height="64" rx="18" fill="' + p.bg + '"/>' +
    antenna +
    '<rect x="13" y="17" width="38" height="35" rx="12" fill="' + p.face + '"/>' +
    '<g fill="' + p.bg + '" stroke="' + p.bg + '">' + eyes + mouth + '</g>' +
    '<rect x="9" y="28" width="5" height="13" rx="2.5" fill="' + p.accent + '"/>' +
    '<rect x="50" y="28" width="5" height="13" rx="2.5" fill="' + p.accent + '"/>' +
    '</svg>';
}

async function imageFileToAvatarData(file) {
  if (!file || !/^image\/(png|jpeg|webp)$/i.test(file.type)) {
    throw new Error('Valitse PNG-, JPG- tai WebP-kuva.');
  }
  if (file.size > 10 * 1024 * 1024) throw new Error('Kuva on liian suuri. Maksimi on 10 Mt.');

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = objectUrl;
    await new Promise((resolve,reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('Kuvaa ei voitu lukea.'));
    });
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if(!ctx)throw new Error('Kuvan käsittely ei onnistunut.');
    // Transparent margins keep the complete landscape/portrait logo visible
    // inside a square avatar. Do not crop the source rectangle.
    const fitted = avatarContainRect(img.naturalWidth,img.naturalHeight,256,10);
    ctx.clearRect(0,0,256,256);
    ctx.drawImage(img,fitted.x,fitted.y,fitted.width,fitted.height);
    let data = canvas.toDataURL('image/webp',0.86);
    if (!data.startsWith('data:image/webp')) data = canvas.toDataURL('image/png');
    if (data.length > 500000) throw new Error('Kuva jäi liian suureksi. Kokeile toista kuvaa.');
    return data;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

let cfg = {
  brand: 'RESPONDO AI',
  supportEmail: 'info@respondoai.fi',
  businessId: '3599437-5',
  sellerName: 'Movexa',
  sellerPostalAddress: '',
  trialDays: 7,
  monthlyNet: 99,
  yearlyNet: 79,
  passwordResetAvailable: false,
};

async function api(url, options = {}) {
  options.headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    let message = data.error || `HTTP ${response.status}`;
    const lang = currentLang();
    if (lang !== 'fi' && data.error && url !== '/api/i18n/translate') {
      const map = lang === 'sv' ? SV_TEXT : EN_TEXT;
      if (map?.has(message)) message = map.get(message);
      else {
        try {
          const trResponse = await fetch('/api/i18n/translate', {
            method:'POST',
            headers:{'Content-Type':'application/json'},
            body:JSON.stringify({ lang, texts:[message] })
          });
          if (trResponse.ok) {
            const trData = await trResponse.json();
            if (trData?.translations?.[0]) message = trData.translations[0];
          }
        } catch {}
      }
    }
    const error = new Error(message);
    error.status = response.status;
    error.serverMessage = typeof data.error === 'string' ? data.error : '';
    throw error;
  }
  return data;
}

async function config() {
  try {
    cfg = { ...cfg, ...(await api('/api/public/config')) };
  } catch {}
  return cfg;
}

function logo() {
  return `<a class="logo" href="/" aria-label="${esc(appText('RESPONDO AI etusivu','RESPONDO AI startsida','RESPONDO AI home'))}">
    <span class="brand-mark" aria-hidden="true"><img src="/respondo-approved-arrow-20261012.png" alt="" width="34" height="34" style="width:100%;height:100%;display:block;object-fit:contain"></span>
    <span class="brand-word">RESPONDO AI</span>
  </a>`;
}


function currentLang() {
  const pathname = location.pathname.replace(/\/+$/, '') || '/';
  if (pathname !== '/app') return 'en';
  const pathLanguage = pathname === '/features'
    ? 'en'
    : pathname === '/funktioner'
      ? 'sv'
      : '';
  if (pathLanguage) {
    if (localStorage.getItem('respondo_lang') !== pathLanguage) localStorage.setItem('respondo_lang', pathLanguage);
    return pathLanguage;
  }
  const queryLang = String(new URLSearchParams(location.search).get('lang') || '').toLowerCase();
  if (['fi','sv','en'].includes(queryLang)) {
    if (localStorage.getItem('respondo_lang') !== queryLang) localStorage.setItem('respondo_lang', queryLang);
    if (window.RespondoI18n?.language !== queryLang) window.RespondoI18n?.setLanguage?.(queryLang);
    return queryLang;
  }
  // /ominaisuudet is the dedicated Finnish feature-page URL. Do not let a
  // previously saved English preference rewrite its self-canonical metadata.
  if (pathname === '/ominaisuudet') return 'fi';
  // Indexable public URLs have a fixed locale, regardless of remembered UI settings.
  if (document.querySelector('meta[name="respondo-indexable-language"]')) return 'en';
  const fromShared = window.RespondoI18n?.language;
  if (['fi','sv','en'].includes(fromShared)) return fromShared;
  const saved = localStorage.getItem('respondo_lang');
  return ['fi','sv','en'].includes(saved) ? saved : 'en';
}

function languageFlagSvg(lang) {
  const flags = {
    fi: `<svg class="app-language-flag-icon" viewBox="0 0 22 16" aria-hidden="true" focusable="false"><rect width="22" height="16" rx="2" fill="#fff"/><rect x="6" width="3" height="16" fill="#003580"/><rect y="6.5" width="22" height="3" fill="#003580"/></svg>`,
    sv: `<svg class="app-language-flag-icon" viewBox="0 0 22 16" aria-hidden="true" focusable="false"><rect width="22" height="16" rx="2" fill="#006AA7"/><rect x="6" width="3" height="16" fill="#FECC00"/><rect y="6.5" width="22" height="3" fill="#FECC00"/></svg>`,
    en: `<svg class="app-language-flag-icon" viewBox="0 0 22 16" aria-hidden="true" focusable="false"><rect width="22" height="16" rx="2" fill="#012169"/><path d="M0 0 22 16M22 0 0 16" stroke="#fff" stroke-width="4"/><path d="M0 0 22 16M22 0 0 16" stroke="#C8102E" stroke-width="2"/><path d="M11 0v16M0 8h22" stroke="#fff" stroke-width="5"/><path d="M11 0v16M0 8h22" stroke="#C8102E" stroke-width="3"/></svg>`
  };
  return flags[lang] || flags.fi;
}

function languageSwitch() {
  if (location.pathname.replace(/\/+$/, '') !== '/app') return '';
  const lang = window.RespondoI18n?.language || localStorage.getItem('respondo_lang') || 'en';
  const label = appText('Kieli','Språk','Language');
  const options = [
    ['en', 'English'],
    ['fi', 'Suomi'],
    ['sv', 'Svenska']
  ];
  return `<div class="app-language-switch" role="group" aria-label="${esc(label)}">
    ${options.map(([code, name]) => `<button type="button" class="app-language-option${lang === code ? ' active' : ''}" data-lang-button="${code}" aria-label="${esc(name)}" aria-pressed="${lang === code ? 'true' : 'false'}">${languageFlagSvg(code)}</button>`).join('')}
  </div>`;
}

const APP_LOCALES = { fi:'fi-FI', sv:'sv-SE', en:'en-GB-u-hc-h12' };
function appLocale() { return APP_LOCALES[currentLang()] || 'en-GB-u-hc-h12'; }
function appText(fi, sv, en) {
  const lang = currentLang();
  return lang === 'sv' ? (sv ?? fi) : lang === 'en' ? (en ?? fi) : fi;
}
// Installation appearance travels with the embed code, so there is no
// new account permission or database migration. A mode choice is remembered
// locally while preparing that code; after installation it lives in HTML.
function isPublishedGoogleSitesUrl(value) {
  try {
    const raw=String(value||'').trim();
    const url=new URL(/^https?:\/\//i.test(raw)?raw:'https://'+raw);
    return url.protocol==='https:' && url.hostname==='sites.google.com' && !url.port && !url.username && !url.password
      && /^\/(?:view|site|[a-z0-9-]+(?:\.[a-z0-9-]+)+)\/[a-z0-9_-]+(?:\/|$)/i.test(url.pathname)
      && !/(?:^|\/)edit(?:\/|$)/i.test(url.pathname);
  }catch{return false;}
}
function installExperienceMode(tenantId) {
  try {
    const stored = localStorage.getItem('respondo-install-experience-' + String(tenantId || ''));
    if (['classic','smart','immersive'].includes(stored)) return stored;
  } catch {}
  return 'smart';
}

function previewContactVisitorRef() {
  try {
    const key='respondo-preview-contact-ref';
    let value=sessionStorage.getItem(key);
    if(!value) {
      value=(globalThis.crypto?.randomUUID?.() || ('preview-'+Date.now()+'-'+Math.random().toString(36).slice(2))).slice(0,160);
      sessionStorage.setItem(key,value);
    }
    return value;
  } catch {
    return ('preview-'+Date.now()+'-'+Math.random().toString(36).slice(2)).slice(0,160);
  }
}

function showPreviewLeadForm(chat, question, answerLang=currentLang()) {
  if(!chat) return;
  // The customer may write English on a Finnish website. Form labels must
  // follow the language of the question, not the dashboard's interface.
  const lang=['fi','sv','en'].includes(answerLang)?answerLang:currentLang();
  const tr=(fi,sv,en)=>lang==='en'?en:lang==='sv'?sv:fi;
  const existing=[...chat.querySelectorAll('.preview-leadbox')]
    .find(item=>!item.querySelector('button[type="submit"]')?.disabled);
  if(existing && existing.dataset.lang===lang){
    existing.dataset.question=String(question||'').slice(0,1200);
    chat.appendChild(existing);
    return;
  }
  // Do not keep an old Finnish form beside the latest English question.
  if(existing)existing.remove();
  const form=document.createElement('form');
  form.className='preview-leadbox';
  form.dataset.question=String(question||'').slice(0,1200);
  form.dataset.lang=lang;
  form.innerHTML=
    '<b>'+esc(tr('Haluatko lähettää yritykselle viestin?','Vill du skicka ett meddelande till företaget?','Would you like to send the company a message?'))+'</b>'+
    '<small>'+esc(tr('Kirjoita viestisi ja yhteystietosi.','Skriv ditt meddelande och dina kontaktuppgifter.','Write your message and leave your contact details.'))+'</small>'+
    '<input name="name" maxlength="120" autocomplete="name" placeholder="'+esc(tr('Nimi, jos haluat','Namn, om du vill','Name (optional)'))+'">'+
    '<input name="contact" maxlength="220" autocomplete="email" required placeholder="'+esc(tr('Puhelinnumero tai sähköposti','Telefonnummer eller e-post','Phone number or email'))+'">'+
    '<textarea name="message" rows="3" maxlength="1200" placeholder="'+esc(tr('Viestisi yritykselle','Ditt meddelande till företaget','Your message to the company'))+'" style="width:100%;min-height:75px;border:1px solid #dedee2;border-radius:12px;padding:12px;font:inherit;resize:vertical;background:#f6f6f8;color:#151515"></textarea>'+
    '<button type="submit">'+esc(tr('Lähetä viesti','Skicka meddelande','Send message'))+'</button>'+
    '<div class="preview-lead-status" role="status" aria-live="polite"></div>';

  form.addEventListener('submit',async(event)=>{
    event.preventDefault();
    const contact=String(form.elements.contact?.value||'').trim();
    const name=String(form.elements.name?.value||'').trim();
    const note=String(form.elements.message?.value||'').trim();
    if(!contact)return;
    const email=contact.includes('@')?contact:'';
    const phone=email?'':contact;
    const button=form.querySelector('button[type="submit"]');
    const status=form.querySelector('.preview-lead-status');
    if(button){
      button.disabled=true;
      button.textContent=tr('Lähetetään…','Skickar…','Sending…');
    }
    if(status){
      status.className='preview-lead-status';
      status.textContent='';
    }
    try{
      const result=await api('/api/public/demo-lead',{
        method:'POST',
        body:JSON.stringify({
          name,email,phone,
          message:(note||String(form.dataset.question||'')).slice(0,1200),
          visitorRef:previewContactVisitorRef(),
          lang,
        })
      });
      form.querySelectorAll('input,textarea,button').forEach(el=>{el.disabled=true;});
      if(button)button.textContent=tr('Lähetetty ✓','Skickat ✓','Sent ✓');
      if(status){
        status.className='preview-lead-status success';
        status.textContent=result.message||tr(
          'Kiitos! Viestisi lähetettiin yritykselle.',
          'Tack! Ditt meddelande skickades till företaget.',
          'Thank you! Your message was sent to the company.'
        );
      }
    }catch(error){
      if(button){
        button.disabled=false;
        button.textContent=tr('Lähetä viesti','Skicka meddelande','Send message');
      }
      if(status){
        status.className='preview-lead-status error';
        status.textContent=error.message||tr(
          'Lähetys epäonnistui. Yritä uudelleen.',
          'Det gick inte att skicka. Försök igen.',
          'Sending failed. Please try again.'
        );
      }
    }
    chat.scrollTop=chat.scrollHeight;
  });

  chat.appendChild(form);
  chat.scrollTop=chat.scrollHeight;
}

const EN_TEXT = new Map(Object.entries({
  "Päänavigaatio":"Main navigation",
  "Kirjaudu":"Sign in",
  "Ota yhteyttä":"Contact us",
  "Kokeile ilmaiseksi":"Try for free",
  "Käyttöehdot":"Terms of service",
  "Evästeet":"Cookies",
  "Tietojenkäsittely":"Data processing",
  "Yritys":"Company",
  "Respondo AI on yrityksille tarkoitettu asiakaspalvelu- ja ajanvarauspalvelu. Palveluun voi kuulua verkkosivubotti, yrityksen tietopohja, asiakasviestien käsittely, live-asiakaspalvelu erillisillä työntekijätileillä, kielitaitoon perustuva keskustelujen ohjaus, tarjous- ja yhteydenottopyynnöt, ajanvaraukset sekä asiakkaan erikseen yhdistämät ulkopuoliset palvelut, kuten Google Calendar. Käytettävissä olevat ominaisuudet voivat riippua asiakkaan asetuksista ja tilauksesta.":"Respondo AI is a customer-service and booking service for businesses. The service may include a website bot, the company's knowledge base, customer-message handling, live customer service with separate employee accounts, language-based conversation routing, quote and contact requests, bookings, and external services separately connected by the customer, such as Google Calendar. Available features may depend on the customer's settings and subscription.",
  "Respondo AI tuottaa asiakasvastauksia yrityksen palveluun lisäämien tietojen ja käytössä olevien toimintojen perusteella. Automaattinen vastaus voi olla virheellinen tai puutteellinen, joten asiakasyritys vastaa omien tietojensa oikeellisuudesta ja siitä, missä tilanteissa automaattisia vastauksia käytetään. Palvelua ei tule käyttää lainvastaisiin tarkoituksiin tai sellaisiin korkean riskin päätöksiin, joissa automaattinen vastaus yksin voi aiheuttaa olennaista vahinkoa.":"Respondo AI generates customer responses based on information added by the company and the features in use. An automated response may be incorrect or incomplete, so the business customer is responsible for the accuracy of its information and for deciding when automated responses are used. The service must not be used for unlawful purposes or high-risk decisions where an automated response alone could cause material harm.",
  "Palvelun toteuttamisessa voidaan käyttää infrastruktuuri-, tietokanta-, maksu- ja Google-palveluja. Kieliversioiden tuottamisessa tekstiä voidaan välittää Googlen käännöspalveluun. Tietoja luovutetaan ulkopuolisille palveluille vain siinä laajuudessa kuin kyseisen toiminnon toteuttaminen edellyttää ja sovellettavien sopimusten sekä tietosuojavaatimusten mukaisesti.":"Infrastructure, database, payment and Google services may be used to provide the service. Text may be sent to Google's translation service to produce language versions. Data is disclosed to external services only to the extent required for the relevant function and in accordance with applicable agreements and data-protection requirements.",
  "Osa palveluntarjoajista voi käsitellä tietoja Euroopan talousalueen ulkopuolella. Tällöin siirroissa käytetään sovellettavan tietosuojalainsäädännön edellyttämiä suojatoimia, kuten Euroopan komission hyväksymiä vakiosopimuslausekkeita, kun niitä tarvitaan.":"Some service providers may process data outside the European Economic Area. In such cases, safeguards required by applicable data-protection law are used, such as European Commission standard contractual clauses where needed.",
  "Tietoja säilytetään vain niin kauan kuin niitä tarvitaan palvelun toimittamiseen, sopimus- ja kirjanpitovelvoitteiden hoitamiseen, tietoturvaan tai lakisääteisiin velvoitteisiin. Tarpeettomat tiedot poistetaan tai anonymisoidaan kohtuullisessa ajassa. Google-käyttäjädatasta ei tehdä pysyvää kopiota muihin tarkoituksiin.":"Data is retained only as long as needed to provide the service, meet contractual and accounting obligations, maintain security, or satisfy legal obligations. Unnecessary data is deleted or anonymized within a reasonable time. No permanent copy of Google user data is made for other purposes.",
  "Respondon markkinointisivun oma kävijätilastointi toteutetaan palvelinpuolella. Se käynnistyy vain käyttäjän hyväksynnän jälkeen. Tilastointiin tallennetaan pseudonyymi kävijätunniste, sivupolku, viittaava verkkotunnus ja mahdolliset UTM-kampanjatiedot. Raakaa IP-osoitetta ei tallenneta kävijätilastotauluun.":"Respondo's own visitor analytics for the marketing site is implemented server-side and starts only after user consent. A pseudonymous visitor identifier, page path, referring domain, and any UTM campaign data are stored. The raw IP address is not stored in the visitor analytics table.",
  "Käyttäjä voi hyväksyä tai hylätä valinnaisen analytiikan evästebannerissa ja muuttaa valintaansa myöhemmin sivuston alatunnisteen Evästeasetukset-linkistä. Valinta tallennetaan selaimeen, jotta samaa kysymystä ei tarvitse esittää jokaisella sivulatauksella.":"The user can accept or reject optional analytics in the cookie banner and later change the choice through the Cookie settings link in the footer. The choice is stored in the browser so the same question does not need to be shown on every page load.",
  "Käsittely liittyy Respondo AI -palvelun tarjoamiseen sopimuksen voimassaolon ajan ja tarvittavan poistumisajan sen jälkeen. Käsittely voi koskea yrityksen palveluun lisäämiä tietoja sekä loppuasiakkaiden chat-, yhteydenotto-, tarjous- ja ajanvaraustietoja.":"Processing relates to providing the Respondo AI service during the agreement and the necessary deletion period afterward. Processing may cover information added by the company as well as end-customer chat, contact, quote, and booking data.",

  "Luottamuksellisuus ja turvallisuus":"Confidentiality and security",
  "Henkilötietoja käsitteleviä tahoja sitoo asianmukainen luottamuksellisuus. Pääsy tuotantoympäristöihin ja salaisiin tietoihin rajataan tarpeen mukaan. Salasanoja ei tallenneta selväkielisinä ja ulkoisten palvelujen tunnisteita suojataan teknisin keinoin.":"Parties processing personal data are subject to appropriate confidentiality. Access to production environments and secrets is restricted as necessary. Passwords are not stored in plaintext and external-service credentials are protected using technical measures.",
  "Palvelun taustalla voidaan käyttää infrastruktuuri-, tietokanta-, maksu-, Google Workspace- ja Google-käännöspalveluja siltä osin kuin palvelun toteuttaminen niitä edellyttää.":"Infrastructure, database, payment, Google Workspace and Google translation services may be used to the extent required to provide the service.",
  "Respondo avustaa kohtuullisessa määrin yritysasiakasta rekisteröityjen pyyntöjen, tietoturvaloukkausten ja sovellettavien tietosuojavelvoitteiden hoitamisessa siltä osin kuin asia koskee Respondon käsittelemiä tietoja.":"Respondo reasonably assists the business customer with data-subject requests, personal-data breaches, and applicable data-protection obligations insofar as they concern data processed by Respondo.",
  "Sopimuksen päättyessä henkilötiedot poistetaan tai palautetaan asiakkaan pyynnön ja sovellettavien säilytysvelvoitteiden mukaisesti, ellei laki edellytä tietojen säilyttämistä.":"When the agreement ends, personal data is deleted or returned according to the customer's request and applicable retention obligations unless law requires continued retention.",
  "Respondossa pyritään käsittelemään vain tarpeellisia tietoja ja suojaamaan palvelun tunnisteet ja henkilötiedot asianmukaisin teknisin toimin.":"Respondo aims to process only necessary data and protect service credentials and personal data with appropriate technical measures.",
  "Maksu-, tietokanta- ja Google OAuth -palveluiden salaiset tunnisteet pidetään palvelinpuolella. Arkaluonteiset integraatiotunnisteet suojataan tallennettaessa.":"Secrets for payment, database and Google OAuth services are kept server-side. Sensitive integration credentials are protected at rest.",
  "Integraatioilta pyritään pyytämään vain niiden nykyisten toimintojen toteuttamiseen tarvittavat käyttöoikeudet. Google Calendar -yhteyttä käytetään ajanvarausten tarkistamiseen ja kalenteritapahtumien luomiseen.":"Integrations request only the permissions needed for their current functions. The Google Calendar connection is used to check bookings and create calendar events.",
  "Asiakasvastaukset perustuvat yrityksen itse lisäämiin tietoihin. Jos varmaa vastausta ei löydy, palvelu voi ohjata asian yritykselle sen sijaan, että puuttuva yrityskohtainen tieto keksittäisiin.":"Customer answers are based on information added by the company itself. If a reliable answer cannot be found, the service may route the matter to the company rather than invent missing company-specific information.",

  "4. Google-tili ja Google Calendar":"4. Google account and Google Calendar",
  "Kun käyttäjä yhdistää Google Calendarin, Respondo pyytää Google OAuth -oikeuden calendar.events sekä kirjautumiseen tarvittavat openid-, email- ja profile-oikeudet. Calendar-oikeus mahdollistaa kalenteritapahtumien tarkastelun ja muokkaamisen. Respondo käyttää kalenteritietoja vain käyttäjälle näkyvien ajanvaraustoimintojen toteuttamiseen: olemassa olevia tapahtumia tarkastetaan päällekkäisten varausten estämiseksi ja hyväksytyistä varauksista voidaan luoda tapahtumia käyttäjän kalenteriin. Google Calendarin yhdistäminen on vapaaehtoista.":"When a user connects Google Calendar, Respondo requests the Google OAuth calendar.events permission and the openid, email, and profile permissions required for sign-in. Calendar permission enables viewing and modifying calendar events. Respondo uses calendar data only for user-visible booking features: existing events are checked to prevent double bookings and approved bookings may be created as events in the user's calendar. Connecting Google Calendar is optional.",
  "5. Google API Services User Data Policy":"5. Google API Services User Data Policy",
  "Google Workspace -rajapinnoista saatavia tietoja käytetään Google API Services User Data Policyn ja sen Limited Use -vaatimusten mukaisesti. Google-käyttäjädataa ei myydä, käytetä mainonnan kohdentamiseen eikä käytetä yleisten tekoäly- tai koneoppimismallien kouluttamiseen. Tietoja käytetään vain käyttäjän pyytämien Respondo AI -toimintojen toteuttamiseen, tietoturvaan tai lain edellyttämissä tilanteissa.":"Data obtained from Google Workspace APIs is used in accordance with the Google API Services User Data Policy and its Limited Use requirements. Google user data is not sold, used for advertising targeting, or used to train general AI or machine-learning models. Data is used only to provide Respondo AI features requested by the user, for security, or where required by law.",
  "7. OAuth-tunnisteet ja turvallisuus":"7. OAuth credentials and security",
  "Google-yhteyden käyttöön tarvittavat OAuth-tunnisteet käsitellään palvelimella ja suojataan tallennettaessa. Palvelu käyttää HTTPS-yhteyksiä. Käyttöoikeuksia pyydetään vain palvelun nykyisten toimintojen toteuttamiseen tarvittavassa laajuudessa.":"OAuth credentials required for the Google connection are processed on the server and protected at rest. The service uses HTTPS. Permissions are requested only to the extent needed for the service's current functionality.",
  "Korttitiedot käsittelee Stripe omien ehtojensa ja tietosuojakäytäntöjensä mukaisesti. Respondo ei tallenna varsinaista korttinumeroa omaan tietokantaansa. Respondo voi säilyttää maksuihin liittyviä asiakas-, tilaus-, lasku- ja tapahtumatunnisteita.":"Card details are processed by Stripe under Stripe's own terms and privacy practices. Respondo does not store the actual card number in its own database. Respondo may retain customer, subscription, invoice, and transaction identifiers related to payments.",
  "12. Tietojen poistaminen ja Google-yhteyden peruuttaminen":"12. Data deletion and revoking Google connection",

  "4. Google Calendar ja muut integraatiot":"4. Google Calendar and other integrations",
  "Asiakas voi vapaaehtoisesti yhdistää Google Calendarin tai muun tuetun palvelun. Respondo käyttää asiakkaan myöntämiä oikeuksia vain kyseisen käyttäjälle näkyvän toiminnon toteuttamiseen, kuten varausten saatavuuden tarkistamiseen ja kalenteritapahtumien luomiseen. Asiakas voi poistaa integraation käytöstä palvelun asetuksista tai kyseisen ulkopuolisen palvelun tiliasetuksista.":"The customer may voluntarily connect Google Calendar or another supported service. Respondo uses the permissions granted by the customer only to provide the user-visible function, such as checking booking availability and creating calendar events. The customer can disconnect the integration in the service settings or the external service's account settings.",
  "Asiakas vastaa käyttäjätilinsä suojaamisesta, palveluun lisäämiensä tietojen oikeellisuudesta, tarvittavista oikeuksista ja suostumuksista sekä siitä, että palvelun käyttö, asiakasviestintä ja henkilötietojen käsittely ovat sovellettavan lain mukaisia.":"The customer is responsible for protecting their user account, the accuracy of information added to the service, obtaining necessary rights and consents, and ensuring that use of the service, customer communications, and personal-data processing comply with applicable law.",
  "Palvelua kehitetään jatkuvasti. Huollot, tietoliikennehäiriöt tai ulkopuolisten palvelujen häiriöt voivat aiheuttaa käyttökatkoja. Ominaisuuksia voidaan muuttaa tietoturvan, lain, palveluntarjoajien vaatimusten tai palvelun kehittämisen vuoksi. Olennaisista asiakkaan oikeuksiin vaikuttavista muutoksista pyritään ilmoittamaan kohtuullisesti etukäteen.":"The service is continuously developed. Maintenance, connectivity issues, or outages of external services may cause interruptions. Features may change due to security, legal requirements, provider requirements, or service development. Material changes affecting customer rights will be communicated reasonably in advance where possible.",
  "Respondo AI -palvelun ohjelmisto, ulkoasu ja palveluntarjoajan aineistot kuuluvat palveluntarjoajalle tai sen lisenssinantajille. Asiakas säilyttää oikeudet itse palveluun lisäämäänsä aineistoon ja antaa Respondolle vain palvelun toteuttamiseen tarvittavan käyttöoikeuden.":"The Respondo AI software, design, and provider materials belong to the service provider or its licensors. The customer retains rights to material they add and grants Respondo only the rights needed to provide the service.",
  "Pakottavan lain sallimissa rajoissa Respondo AI ei vastaa välillisistä vahingoista, menetetystä liikevaihdosta tai vahingoista, jotka johtuvat asiakkaan virheellisistä tiedoista, ulkopuolisen palvelun häiriöstä tai automaattisen vastauksen käyttämisestä ilman asianmukaista tarkistusta. Tämä kohta ei rajoita vastuuta siltä osin kuin vastuuta ei lain mukaan voida rajoittaa.":"To the extent permitted by mandatory law, Respondo AI is not liable for indirect damages, lost revenue, or damages caused by incorrect customer information, external-service outages, or use of automated responses without appropriate review. This does not limit liability that cannot legally be limited.",

  "Tässä kerrotaan, mitä henkilötietoja Respondo AI käsittelee, miksi niitä käsitellään ja miten Google-käyttäjädataa käytetään.":"This explains what personal data Respondo AI processes, why it is processed, and how Google user data is used.",
  "1. Rekisterinpitäjä":"1. Data controller",
  "2. Käsiteltävät tiedot":"2. Data processed",
  "3. Käsittelyn tarkoitukset ja perusteet":"3. Purposes and legal bases",
  "6. Google-tietojen jakaminen ja ihmisten pääsy":"6. Google data sharing and human access",
  "9. Palveluntarjoajat ja alikäsittelijät":"9. Service providers and subprocessors",
  "10. Kansainväliset siirrot":"10. International transfers",
  "11. Säilytys":"11. Retention",
  "13. Rekisteröidyn oikeudet":"13. Data subject rights",
  "Tietosuojaselostetta päivitetään, kun palvelun ominaisuudet, tietojen käsittely tai sovellettavat vaatimukset muuttuvat. Ajantasainen versio julkaistaan tällä sivulla.":"The privacy policy is updated when service features, data processing, or applicable requirements change. The current version is published on this page.",
  "Kun Respondo käsittelee henkilötietoja yritysasiakkaan puolesta, yritys toimii lähtökohtaisesti rekisterinpitäjänä ja Respondo henkilötietojen käsittelijänä.":"When Respondo processes personal data on behalf of a business customer, the business generally acts as controller and Respondo as processor.",
  "Tietoja käsitellään yritysasiakkaan puolesta asiakasviestien käsittelyyn, tietopohjaan perustuvien vastausten tuottamiseen, live-asiakaspalvelun toteuttamiseen, keskustelukielen tunnistamiseen ja kielitaitoon perustuvaan reititykseen, yhteydenottojen ja varausten välittämiseen sekä asiakkaan käyttöön ottamien integraatioiden toteuttamiseen. Asiakaspalvelijatileistä voidaan käsitellä nimeä, käyttäjänimeä, profiilikuvaa, palvelukieliä, paikalla/poissa-tilaa, asiakaspalvelijan keskusteluja ja niihin liittyviä käyttötietoja. Salasanat tallennetaan yksisuuntaisesti hajautettuina. Keskustelulle voidaan tallentaa tunnistettu palvelukieli, jotta se voidaan näyttää oikeaa kieltä osaaville asiakaspalvelijoille.":"Data is processed on behalf of the business customer to handle customer messages, produce knowledge-base-based answers, relay contacts and bookings, and provide integrations enabled by the customer.",
  "Respondo käsittelee henkilötietoja vain asiakkaan dokumentoitujen ohjeiden ja palvelun käyttötarkoituksen mukaisesti, ellei sovellettava laki edellytä muuta.":"Respondo processes personal data only according to the customer's documented instructions and the intended use of the service unless applicable law requires otherwise.",
  "Palvelu toimii salatun HTTPS-yhteyden kautta.":"The service operates over an encrypted HTTPS connection.",
  "Salasanat tallennetaan yksisuuntaisesti hajautettuina eikä selväkielisinä.":"Passwords are stored using one-way hashing and not in plaintext.",

  "Näissä ehdoissa kerrotaan, millä ehdoilla yritysasiakkaat voivat käyttää Respondo AI -palvelua.":"These terms describe the conditions under which business customers may use the Respondo AI service.",
  "2. Palvelu":"2. Service",
  "5. Kokeilu ja tilaus":"5. Trial and subscription",
  "Maksut käsitellään Stripen kautta. Jatkuva tilaus uusiutuu valitun laskutusjakson mukaisesti, kunnes se perutaan. Maksun epäonnistuminen voi johtaa palvelun rajoittamiseen tai keskeyttämiseen.":"Payments are processed through Stripe. A recurring subscription renews according to the selected billing period until cancelled. A failed payment may result in the service being restricted or suspended.",
  "Tilauksen voi perua milloin tahansa. Peruminen estää seuraavan laskutusjakson uusiutumisen. Jo maksettu laskutuskausi jatkuu normaalisti kauden loppuun, ellei pakottava lainsäädäntö tai erikseen sovittu ehto edellytä muuta.":"The subscription can be cancelled at any time. Cancellation prevents the next renewal. A paid billing period normally continues until its end unless mandatory law or a separately agreed term requires otherwise.",
  "Näihin ehtoihin sovelletaan Suomen lakia. Mahdolliset erimielisyydet pyritään ensisijaisesti ratkaisemaan neuvottelemalla.":"These terms are governed by Finnish law. Any disputes should primarily be resolved through negotiation.",
  "Respondo käyttää palvelun toiminnan kannalta tarpeellisia evästeitä ja vastaavia teknisiä tunnisteita.":"Respondo uses cookies and similar technical identifiers necessary for the service to function.",
  "Istuntoeväste":"Session cookie",
  "Kävijätilastointi":"Visitor analytics",
  "Evästevalinnan muuttaminen":"Changing cookie choices",
  "Kirjautumisen yhteydessä selaimeen tallennetaan suojattu istuntoeväste, jotta käyttäjä pysyy kirjautuneena hallintapaneeliin.":"When signing in, a secure session cookie is stored in the browser so the user remains signed in to the dashboard.",
  "Google-kirjautuminen ja muut ulkopuoliset palvelut voivat käyttää omia välttämättömiä evästeitään omien tietosuojakäytäntöjensä mukaisesti.":"Google sign-in and other external services may use their own necessary cookies according to their privacy policies.",
  "Stripe voi käyttää omia evästeitään maksamisen, petosten torjunnan ja maksutoimintojen toteuttamiseen.":"Stripe may use its own cookies for payments, fraud prevention, and payment functionality.",
  "Käsittelyn kohde ja kesto":"Subject and duration of processing",
  "Käsittelyn tarkoitus":"Purpose of processing",
  "Alikäsittelijät":"Subprocessors",
  "Käyttöoikeudet":"Permissions",

  "Testaa oikea maksu.":"Test a real payment.",
  "7 päivää ilmaiseksi":"7 days free",
  "Vain sinä pääset yrityksesi hallintaan":"Only you can access your company dashboard",
  "Tarjouspyyntö":"Quote request",
  "Ajanvaraus":"Booking",
  "Sähköposti":"Email",
  "asiakasta jätti yhteystietonsa":"customers left their contact details",
  "Esim. Putkityö 65 € / h + alv. Päivystys 95 € / h + alv.":"E.g. plumbing €65/h + VAT. Emergency service €95/h + VAT.",
  "Tarjouspyyntölomake":"Quote request form",
  "Esim. putkityöt, LVI-asennukset, sähkötyöt, huollot, päivystys":"E.g. plumbing, HVAC installation, electrical work, maintenance, emergency service",
  "Esim. päivystysnumero, maksutavat, takuukäytännöt, ajanvarausohjeet, poikkeukset...":"E.g. emergency number, payment methods, warranty practices, booking instructions, exceptions...",
  "hinta, maksaa, tarjous":"price, cost, quote",
  "Asiakas":"Customer",
  "1 käyttökerta jäljellä":"1 use remaining",
  "Saat voimassa olevalla koodilla 20 % pois ensimmäisestä maksullisesta kuukaudesta. Vain kuukausitilaukseen.":"With a valid code you get 20% off the first paid month. Monthly plan only.",
  "Hei! Emme juuri nyt pystyneet vastaamaan puheluusi. Voit vastata tähän viestiin, niin RESPONDO AI auttaa heti.":"Hi! We couldn't answer your call just now. Reply to this message and RESPONDO AI will help you right away.",

  "RESPONDO AI käyttöliittymäesimerkki":"RESPONDO AI interface example",
  "Etunimi Sukunimi":"First name Last name",
  "Yrityksen nimi":"Company name",
  "Tämä kertakäyttöinen testitilaus veloittaa heti tasan 0,50 €. Se sulkeutuu onnistuneen maksun jälkeen eikä uusiudu seuraavassa kuussa.":"This one-time test subscription charges exactly €0.50 immediately. It closes after a successful payment and does not renew the following month.",
  "Suomi":"Finland",
  "Palaa etusivulle.":"Return to the home page.",
  "Yhteydenotot":"Contact",
  "Päivitetty":"Updated",
  "Teksti kuvaa Respondon nykyistä palvelua ja sitä voidaan päivittää palvelun kehittyessä.":"This text describes Respondos current service and may be updated as the service develops.",

  "Valitse PNG-, JPG- tai WebP-kuva.":"Choose a PNG, JPG, or WebP image.",
  "Kuva jäi liian suureksi. Kokeile toista kuvaa.":"The image is too large. Try another image.",
  "Asetukset":"Settings",
  "Tallenna":"Save",
  "Sulje":"Close",
  "Takaisin":"Back",
  "Lähetä":"Send",
  "Ladataan…":"Loading…",
  "Kirjautumisistunto vanheni. Yritä uudelleen.":"Your login session expired. Please try again.",
  "Tällä tilillä ei ole vielä RESPONDO AI -käyttäjää. Luo tili ensin.":"There is no RESPONDO AI user for this account yet. Create an account first.",
  "Tili on luotu, mutta tilaus pitää vielä viimeistellä.":"Your account was created, but the subscription still needs to be completed.",
  "Kirjautuminen epäonnistui. Yritä uudelleen.":"Login failed. Please try again.",
  "Sivua ei löytynyt":"Page not found",
  "Käsittelyssä":"Processing",
  "Lisää ensimmäinen oma vastaus":"Add your first custom answer",
  "Lisää Respondo verkkosivullesi":"Add Respondo to your website",
  "Kokeile bottia ensimmäisen kerran":"Try the bot for the first time",
  "Valitse hallintapaneelin osio":"Choose a dashboard section",
  "Keskustelut viimeisen 14 päivän aikana":"Conversations in the last 14 days",
  "Luonteva ja ystävällinen":"Natural and friendly",
  "Lisätiedot":"Additional information",
  "+ Lisää etusivulle":"+ Add to home screen",
  "Omistajan hyväksymä":"Owner approved",
  "Hyväksytty Truth Engineen":"Approved for Truth Engine",
  "Mitä asiakas kysyy?":"What does the customer ask?",
  "Kirjoita tähän se vastaus, jonka haluat asiakkaan saavan.":"Write the answer you want the customer to receive here.",
  "Sinä":"You",
  "Kirjoita vastaus asiakkaalle…":"Write a reply to the customer…",
  "Vastaus puuttui":"Answer was missing",
  "Kirjoita tähän oikea vastaus…":"Write the correct answer here…",
  "Odottaa hyväksyntää / maksua":"Awaiting approval / payment",
  "Google-sync epäonnistui":"Google sync failed",
  "lähetetty ✓":"sent ✓",
  "lähetys epäonnistui":"sending failed",
  "Käytössä":"Active",
  "● Maksut käytössä":"● Payments active",
  "Yhdistä yrityksen Stripe":"Connect company Stripe",
  "Et ole vielä lisännyt verkkosivua":"You have not added a website yet",
  "Tämä asennuskoodi toimii vain yllä olevalla verkkosivulla.":"This installation code works only on the website above.",
  "Lisää ensin verkkosivusi osoite yllä. Sen jälkeen botti toimii vain sillä sivulla.":"First add your website address above. The bot will then work only on that website.",
  "✓ Asennus valmis":"✓ Installation complete",
  "Käytetty":"Used",
  "Maksu ei näytä olevan vielä valmis.":"The payment does not appear to be complete yet.",
  "Kirjaudutaan sisään…":"Logging in…",
  "Etsitään…":"Searching…",
  "Ehdotus löytyi ✓":"Suggestion found ✓",
  "En löydä tähän vielä varmaa vastausta.":"I cannot find a reliable answer to this yet.",
  "Vastaaminen epäonnistui. Yritä uudelleen.":"Reply failed. Please try again.",
  "Lisätään…":"Adding…",
  "Kysymys näkyy nyt botin etusivulla.":"The question is now shown on the bot home screen.",
  "Kysymys poistettiin botin etusivulta.":"The question was removed from the bot home screen.",
  "Kopioi koodi":"Copy code",
  "Valitse ja kopioi":"Select and copy",
  "Kopioi suosittelulinkki":"Copy referral link",
  "Poista":"Delete",
  "Lähetetään…":"Sending…",
  "Lähetetty ✓":"Sent ✓",
  "Kopioi käsin":"Copy manually",
  "Kopioi":"Copy",

  "Jäikö jotain mieleen?":"Still have a question?",
  "Laita meille viestiä.":"Send us a message.",
  "Evästeasetukset":"Cookie settings",
  "HALLINTA":"CONTROL",
  "Epävarmat":"Uncertain",
  "✓ tieto löytyi":"✓ information found",
  "ASIAKAS · 22:43":"CUSTOMER · 22:43",
  "ASIAKAS · 22:44":"CUSTOMER · 22:44",
  "● PÄÄLLÄ":"● ONLINE",
  "VIERITÄ ALAS JA KATSO, MITEN SE TOIMII":"SCROLL DOWN AND SEE HOW IT WORKS",
  "05 / KOKEILE KÄYTÄNNÖSSÄ":"05 / TRY IT YOURSELF",
  "Asiakkaasi seuraava kysymys voi tulla vaikka tänä iltana.":"Your customer's next question could arrive tonight.",
  "Anna Respondon hoitaa vastaus silloin, kun sinä et ehdi.":"Let Respondo handle the answer when you don't have time.",
  "Päätä vasta sen jälkeen.":"Decide after that.",
  "Palvelu alkaa 89 €.":"Service starts at €89.",
  "VASTAUS PUUTTUU":"ANSWER MISSING",
  "Asiakas ohjattu sinulle":"Customer routed to you",
  "Vieritä eteenpäin ja katso, miten kaikki toimii yhdessä.":"Keep scrolling to see how everything works together.",
  "03 / NOPEA VASTAUS MERKITSEE":"03 / FAST RESPONSES MATTER",
  "Asiakas voi kysyä milloin vain.":"Customers can ask at any time.",
  "Vastauksen ei tarvitse odottaa.":"The answer does not have to wait.",
  "odottaa saavansa palvelua ympäri vuorokauden*":"expect service around the clock*",
  "odottaa saavansa vastauksen heti*":"expect an immediate response*",
  "ei vastannut yhteydenottoon lainkaan*":"did not respond to the inquiry at all*",
  "* Avaa luku nähdäksesi lähteen. HBR:n aineisto on Yhdysvalloista vuodelta 2011.":"* Open a figure to see its source. HBR data is from the United States in 2011.",
  "“Paljonko tämä maksaa?”":"“How much does this cost?”",
  "asiakas":"customer",
  "Kokeile itse":"Try it yourself",
  "Palvelut":"Services",
  "Vastaus puuttuu":"Answer missing",
  "Sinulle":"To you",
  "Mitä yksi menetetty yhteydenotto voi maksaa?":"What can one missed inquiry cost?",
  "Paljonko rahaa voi jäädä pöydälle,":"How much money could be left on the table",
  "jos asiakkaalle ei vastata?":"when a customer gets no answer?",
  "Säädä työn arvo ja päivässä vastaamatta jäävien yhteydenottojen määrä. Laske itse näyttää niiden potentiaalisen myyntiarvon.":"Adjust the average deal value and the number of unanswered inquiries per day. The calculator shows their potential sales value.",
  "KESKIMÄÄRÄINEN KAUPPA":"AVERAGE DEAL",
  "Paljonko yksi asiakas tuo keskimäärin?":"How much is one customer worth on average?",
  "ILMAN VASTAUSTA / PÄIVÄ":"UNANSWERED / DAY",
  "Montako yhteydenottoa jää ilman vastausta?":"How many inquiries go unanswered?",
  "MAHDOLLINEN ARVO / 30 PÄIVÄÄ":"POTENTIAL VALUE / 30 DAYS",
  "Päivässä":"Per day",
  "Vuodessa":"Per year",
  "Laskelma on suuntaa-antava. Se näyttää yhteydenottojen arvon tilanteessa, jossa jokainen niistä vastaisi yhtä keskimääräistä kauppaa. Todellinen tulos riippuu siitä, kuinka moni yhteydenotto muuttuu asiakkaaksi.":"This estimate is illustrative. It shows the value of inquiries if each one represented one average deal. Actual results depend on how many inquiries convert into customers.",
  "Yksi selkeä hinta.":"One clear price.",
  "Tiedät mitä maksat.":"You know what you pay.",
  "Kokeile 7 päivää ilmaiseksi. Peruuta ennen kokeilun päättymistä, jos et halua jatkaa.":"Try it free for 7 days. Cancel before the trial ends if you do not want to continue.",
  "KUUKAUSITILAUS":"MONTHLY PLAN",
  "maksa kuukausittain":"pay monthly",
  "Kuukausi":"Month",
  "VUOSITILAUS":"ANNUAL PLAN",
  "vuosilaskutus":"annual billing",
  "Kaikki samat ominaisuudet kuin kuukausitilauksessa":"All the same features as the monthly plan",
  "Maksu kerran vuodessa":"Pay once per year",
  "Voit käyttää palvelua maksetun kauden loppuun":"Use the service until the end of the paid period",
  "Valitse vuosi":"Choose annual plan",
  "odottaa välitöntä vuorovaikutusta":"expect immediate interaction",
  "odottaa asiakaspalvelua 24/7":"expect 24/7 customer service",
  "ei vastannut verkkoliidiin lainkaan":"did not respond to the web lead at all",
  "vastasi ensimmäisen tunnin aikana":"responded within the first hour",
  "pitää nopeutta ja oikeaa ratkaisua ostopäätökseen vaikuttavana":"say speed and the right resolution affect purchase decisions",
  "Kerro Respondolle yrityksesi tiedot kerran. Sen jälkeen se vastaa asiakkaillesi myös silloin, kun sinä et ehdi. Jos tarvittava tieto puuttuu, kysymys ohjataan sinulle.":"Tell Respondo about your business once. It then answers customers even when you are unavailable. If required information is missing, the question is routed to you.",
  "RESPONDO AI / PÄÄLLÄ":"RESPONDO AI / ONLINE",
  "ASIAKASPALVELU":"CUSTOMER SERVICE",
  "Vastaukset perustuvat yrityksesi antamiin tietoihin.":"Answers are based on information provided by your business.",
  "TIETO LÖYTYI":"INFORMATION FOUND",
  "Tieto löytyi":"Information found",
  "Paljonko huolto maksaa ja palveletteko myös viikonloppuna?":"How much does the service cost, and are you open on weekends?",
  "Perushuolto alkaa 89 eurosta. Lauantaisin palvelemme klo 10–14.":"Starter service starts at €89. On Saturdays we are open from 10 AM to 2 PM.",
  "Hinnasto / Aukioloajat":"Pricing / Opening hours",
  "Voitteko luvata valmistumisen huomiseksi?":"Can you promise it will be ready tomorrow?",
  "Tähän ei löydy varmaa vastausta.":"There is no reliable answer to this.",
  "Kysymys ohjataan sinulle vastattavaksi.":"The question is routed to you for an answer.",
  "01 / ASIAKAS KYSYY":"01 / CUSTOMER ASKS",
  "KYSYMYS":"QUESTION",
  "Paljonko huoltokäynti maksaa?":"How much does a service visit cost?",
  "Perushuolto alkaa 89 eurosta. Haluatko myös vapaat ajat?":"Starter service starts at €89. Would you also like to see available times?",
  "vastaus löytyi yrityksen tiedoista":"answer found in company information",
  "ASIAKAS":"CUSTOMER",
  "kysymys tuli juuri":"question just arrived",
  "VASTAUS":"ANSWER",
  "vastaus heti":"instant answer",
  "TIETO":"INFORMATION",
  "tieto löytyy":"information found",
  "vieritä alas":"scroll down",
  "verkossa":"online",
  "hallintapaneeli":"dashboard",
  "oma tietopohja":"own knowledge base",
  "01 / LISÄÄ YRITYKSESI TIEDOT":"01 / ADD YOUR BUSINESS INFORMATION",
  "Kerro, mitä":"Define what",
  "asiakkaalle saa vastata.":"can be answered to customers.",
  "TIETOPOHJA":"KNOWLEDGE BASE",
  "HINNAT":"PRICES",
  "Huolto alkaen 89 €":"Service from €89",
  "AUKIOLO":"OPENING HOURS",
  "TOIMIALUE":"SERVICE AREA",
  "HINTA":"PRICE",
  "PALVELUT":"SERVICES",
  "02 / ASIAKAS KYSYY OMILLA SANOILLAAN":"02 / CUSTOMER ASKS IN THEIR OWN WORDS",
  "Niin kuin ihmiset":"The way people",
  "oikeasti kysyvät.":"actually ask.",
  "Onks teillä vapaita aikoja huomiselle?":"Do you have any openings tomorrow?",
  "Mitä tää maksaa?":"How much is this?",
  "Tuletteko Nokialle asti?":"Do you serve Nokia?",
  "Saako tän viikonloppuna?":"Can I get this on the weekend?",
  "löytää vastauksen yrityksesi tiedoista":"finds the answer in your business information",
  "03 / RESPONDO HOITAA LOPUT":"03 / RESPONDO HANDLES THE REST",
  "Vastaa heti.":"Answers instantly.",
  "Yrityksesi tiedoilla.":"Using your business information.",
  "VASTAUS LÖYTYY":"ANSWER FOUND",
  "Vastaa heti":"Answer instantly",
  "VASTAUSTA EI LÖYDY":"NO ANSWER FOUND",
  "Ohjaa sinulle":"Route to you",
  "02 / KAIKKI YHDESSÄ":"02 / EVERYTHING TOGETHER",
  "Näet yhdellä silmäyksellä":"See at a glance",
  "mitä asiakkaat kysyvät.":"what customers are asking.",
  "PÄÄLLÄ":"ONLINE",
  "KESKUSTELUT":"CONVERSATIONS",
  "UUSI KESKUSTELU":"NEW CONVERSATION",
  "Paljonko maksaa?":"How much is it?",
  "Järjestelmä aktiivinen":"System active",
  "RESPONDO / ASIAKASPALVELU":"RESPONDO / CUSTOMER SERVICE",
  "Kysymyksestä vastaukseen.":"From question to answer.",
  "Yhdessä näkymässä.":"In one view.",
  "Asiakas kysyy, Respondo vastaa yrityksesi tiedoilla ja tallentaa tarvittaessa yhteydenoton, tarjouspyynnön tai ajanvarauksen.":"The customer asks, Respondo answers using your business information and captures a contact request, quote request or booking when needed.",
  "YRITYKSEN TIEDOT":"BUSINESS INFORMATION",
  "Hinnat · palvelut · aukioloajat":"Prices · services · opening hours",
  "Tietopohja":"Knowledge base",
  "JATKOTOIMI":"NEXT ACTION",
  "Tarjouspyyntö · ajanvaraus · yhteydenotto":"Quote request · booking · contact",
  "Hallintapaneeli":"Dashboard",
  "Kysymyksestä vastaukseen":"From question to answer",
  "04 / KUN VASTAUSTA EI LÖYDY":"04 / WHEN AN ANSWER IS MISSING",
  "Jos tietoa ei löydy,":"If the information is missing,",
  "kysymys ohjataan sinulle.":"the question is routed to you.",
  "Vastaukset perustuvat yrityksesi antamiin tietoihin. Jos tarvittava tieto puuttuu, kysymys siirtyy sinulle.":"Answers are based on information provided by your business. If required information is missing, the question is routed to you.",
  'Tuote':'Product',
  'Tietopohja':'Knowledge base',
  'Kokeile bottia':'Try the bot',
  'Hinta':'Pricing',
  'Tietoturva':'Security',
  'Kirjaudu':'Log in',
  'Kokeile ilmaiseksi':'Try for free',
  'Näin se toimii':'How it works',
  'Mitä saat':'Features',
  'Miksi nopeus ratkaisee':'Research',
  'Laske itse':'Calculator',
  'Hinnat':'Pricing',
  'Ota yhteyttä':'Contact',
  'ASIAKASPALVELU, JOKA ON AINA PAIKALLA':'AI CUSTOMER SERVICE FOR YOUR BUSINESS',
  'Asiakas kysyy.':'Customer asks.',
  'RESPONDO vastaa.':'RESPONDO answers.',
  'Lisää yrityksesi tiedot kerran. RESPONDO vastaa asiakkaillesi ympäri vuorokauden ja ohjaa kysymyksen sinulle silloin, kun varmaa vastausta ei löydy.':'Add your company information once. RESPONDO answers your customers around the clock and hands the question to you whenever it cannot find a reliable answer.',
  'Kokeile 7 päivää ilmaiseksi':'Try free for 7 days',
  'Tutustu tuotteeseen':'Explore the product',
  '7 päivää ilmaiseksi':'7 days free',
  'Peruuta milloin tahansa':'Cancel anytime',
  '49 €/kk':'€49/month',
  'TIETOPOHJA':'KNOWLEDGE BASE',
  'VASTAUKSET':'ANSWERS',
  'EPÄVARMUUS':'UNCERTAINTY',
  'Lisää tiedot kerran.':'Add the information once.',
  'RESPONDO hoitaa toistuvat kysymykset.':'RESPONDO handles the repetitive questions.',
  'Lisää hinnat, palvelut, aukioloajat ja omat vastaukset. Botti käyttää niitä asiakkaiden kysymyksiin vastaamiseen.':'Add prices, services, opening hours and your own answers. The bot uses them to answer customer questions.',
  'Lisää yrityksesi tieto':'Add your company information',
  'Hinnat, palvelut, aukioloajat ja omat kysymys–vastausparit.':'Prices, services, opening hours and your own Q&A pairs.',
  'Asiakas kysyy':'Customer asks',
  'Luonnollisesti. Omilla sanoillaan.':'Naturally. In their own words.',
  'Asiakas saa vastauksen':'The customer gets an answer',
  'Jos varmaa tietoa ei löydy, kysymys ohjataan sinulle eikä vastausta keksitä.':'If reliable information is not found, the question is handed to you instead of inventing an answer.',
  'Vähemmän säätöä.':'Less hassle.',
  'Enemmän vastauksia.':'More answers.',
  'RESPONDO AI yhdistää tietopohjan, keskustelut ja jatkuvasti paranevan asiakaspalvelun yhteen näkymään.':'RESPONDO AI brings your knowledge base, conversations and continuously improving customer service into one view.',
  'Kaikki olennainen yhdessä paikassa.':'Everything important in one place.',
  'Hinnat, aukioloajat, palvelut ja omat kysymys–vastausparit pysyvät hallinnassa.':'Keep prices, opening hours, services and your own Q&A pairs under control.',
  'KESKUSTELUT':'CONVERSATIONS',
  'Näet, mitä asiakkaat oikeasti kysyvät.':'See what customers actually ask.',
  'KEHITYS':'IMPROVEMENT',
  'Kun vastaan tulee uusi kysymys, lisäät vastauksen kerran.':'When a new question comes up, add the answer once.',
  'Sinun tietosi.':'Your information.',
  'Asiakkaalle oikea vastaus.':'The right answer for the customer.',
  'Sinä päätät, mitä yrityksestäsi kerrotaan. Muutokset päivittyvät botille yhdestä paikasta.':'You decide what is said about your company. Changes update the bot from one place.',
  'Helppo ylläpitää':'Easy to maintain',
  'Muuta tietoa yhdestä paikasta.':'Update information in one place.',
  'Ei arvailua':'No guessing',
  'Puuttuva tieto ei muutu keksityksi vastaukseksi.':'Missing information never becomes an invented answer.',
  'Helppo asentaa':'Easy to install',
  'Yksi asennusrivi verkkosivulle.':'One installation line for your website.',
  '4 HYVÄKSYTTYÄ TIETOA':'4 APPROVED ITEMS',
  'AJAN TASALLA':'UP TO DATE',
  'Hyväksytty tietopohja':'Approved knowledge base',
  'Hinnoittelu':'Pricing',
  'Respondo AI 99 €/kk':'Respondo AI €99/month',
  'Aukioloajat':'Opening hours',
  'Toimialue':'Service area',
  'Suomi':'Finland',
  'Poikkeustilanteet':'Exceptions',
  'Ohjaa yhteydenottoon':'Direct to contact',
  'Viimeksi päivitetty':'Last updated',
  'juuri nyt':'just now',
  'VASTAA':'ANSWERS',
  'asiakkaillesi':'your customers',
  'PERUSTUU':'HALLINTA',
  'sinun hallinnassa':'you are in control',
  'aina':'always',
  'ALKAEN':'FROM',
  '99 € / kk':'€99 / month',
  
  'KOKEILU':'TRIAL',
  '7 päivää':'7 days',
  'maksutta':'free',
  'Asiakas ei halua odottaa.':'Customers do not want to wait.',
  'Nopea vastaus näkyy kokemuksessa.':'Fast replies improve the experience.',
  'Alla olevat luvut perustuvat julkaistuihin tutkimuksiin ja raportteihin. Lähde, vuosi ja tutkimuskonteksti näkyvät jokaisen luvun yhteydessä.':'The figures below are based on published research and reports. The source, year and research context are shown with each figure.',
  'ei vastannut verkkoliidiin lainkaan':'did not respond to an online lead at all',
  'vastasi ensimmäisen tunnin aikana':'responded within the first hour',
  'odottaa välitöntä vuorovaikutusta':'expect immediate interaction',
  'odottaa asiakaspalvelua 24/7':'expect customer service 24/7',
  'pitää nopeutta ja oikeaa ratkaisua ostopäätökseen vaikuttavana':'say speed and the right solution influence purchase decisions',
  'HUOM':'NOTE',
  'Mitä yksi menetetty yhteydenotto voi maksaa?':'Value calculator',
  'Mitä vastaamatta jäänyt':'What could an unanswered',
  'yhteydenotto voi maksaa?':'customer inquiry cost?',
  'Säädä työn arvo ja päivässä vastaamatta jäävien yhteydenottojen määrä. Laske itse näyttää niiden potentiaalisen myyntiarvon.':'Adjust the job value and the number of unanswered inquiries per day. The calculator shows their potential sales value.',
  'KESKIMÄÄRÄINEN KAUPPA':'JOB VALUE',
  'Paljonko yksi asiakas tuo keskimäärin?':'Average value of one job',
  'ILMAN VASTAUSTA / PÄIVÄ':'UNANSWERED / DAY',
  'Montako yhteydenottoa jää ilman vastausta?':'Unanswered inquiries',
  'MAHDOLLINEN ARVO / 30 PÄIVÄÄ':'POTENTIAL VALUE / 30 DAYS',
  'Päivässä':'Per day',
  'Vuodessa':'Per year',
  'Selkeä hinta.':'Simple pricing.',
  'Ei yllätyksiä.':'No surprises.',
  'Kokeile 7 päivää ilmaiseksi. Peruuta ennen kokeilun päättymistä, jos et halua jatkaa.':'Try free for 7 days. Cancel before the trial ends if you do not want to continue.',
  'maksa kuukausittain':'flexible',
  'Kuukausi':'Monthly',
  'Chat suoraan omalle verkkosivullesi':'Website chat widget',
  'Vastaukset yrityksesi omista tiedoista':'Your company knowledge base',
  'Näet, mitä asiakkaat kysyvät':'Conversation analytics',
  'Puuttuvat vastaukset ohjataan sinulle':'Fallback for uncertain questions',
  'Hallitse tilausta turvallisesti Stripessä':'Subscription management in Stripe',
  'vuosilaskutus':'annual billing',
  'Vuosi':'Yearly',
  'Kaikki samat ominaisuudet kuin kuukausitilauksessa':'Same features as the monthly plan',
  'Maksu kerran vuodessa':'One annual payment',
  '7 päivää ilmaiseksi':'7-day free trial',
  'Voit käyttää palvelua maksetun kauden loppuun':'Access continues until the end of the paid period',
  'Valitse vuosi':'Choose yearly plan',
  'Anna asiakkaillesi vastaus myös silloin, kun et itse ehdi.':'Give customers an answer even when you are busy.',
  'Kokeile 7 päivää ilmaiseksi. Lisää tiedot, testaa bottia ja asenna se sivullesi.':'Try free for 7 days. Add your information, test the bot and install it on your website.',
  'KOKEILE':'TRY FREE',
  'Kysy lisää.':'Questions?',
  'Vastaamme.':'We answer.',
  'Asiakaspalvelubotti, joka vastaa asiakkaillesi yrityksesi omilla tiedoilla.':'A customer-service bot that answers using your company information.',
  'Yritys':'Company',
  'Lakiasiat':'Legal',
  'Kokeile ilmaiseksi':'Start trial',
  'Käyttöehdot':'Terms',
  'Tietosuojaseloste':'Privacy policy',
  'Evästeet':'Cookies',
  'Tietojenkäsittely':'Data processing',
  'B2B-ohjelmistopalvelu':'B2B software service',
  'ALOITA KOKEILU':'GET STARTED WITH RESPONDO AI',
  'Kokeile ensin.':'Try it first.',
  'Päätä sitten.':'Decide later.',
  'Luo tili ja lisää maksutapa Stripessä. Sinulta ei veloiteta mitään 7 päivän kokeilun aikana.':'Create an account and add a payment method securely in Stripe. Billing starts only after the trial.',
  'Luo tili':'Create account',
  'Täytä omat ja yrityksesi perustiedot.':'Company basics and password.',
  'Lisää maksutapa Stripessä':'Add payment method',
  'Korttitietosi menevät suoraan Stripelle.':'Stripe handles payment details.',
  'Lisää yrityksesi tiedot':'Build your knowledge base',
  'Kerro Respondolle, mitä asiakkaillesi saa vastata.':'Add your company-approved answers.',
  'PALVELUNTARJOAJA':'SERVICE PROVIDER',
  'LUO TILI':'NEW ACCOUNT',
  'Nimi':'Name',
  'Sähköposti':'Email',
  'Y-tunnus':'Business ID',
  'Salasana':'Password',
  'Vähintään 10 merkkiä':'At least 10 characters',
  'Tilaus':'Plan',
  'tai sähköpostilla':'or with email',
  'Jatka Googlella':'Continue with Google',
  'Hallintapaneeli':'Dashboard',
  'Tervetuloa':'Welcome',
  'takaisin.':'back.',
  'Täältä löydät yrityksesi tiedot, keskustelut, asennuksen ja tilauksen.':'Manage your knowledge base, installation and subscription in one place.',
  'Vain sinä pääset yrityksesi hallintaan':'Dashboard protected by login',
  'KIRJAUDU':'LOG IN',
  'Tervetuloa takaisin':'Welcome back',
  'Kirjaudu Googlella':'Log in with Google',
  'Kirjaudu sisään':'Open dashboard'
}));


const SV_TEXT = new Map(Object.entries({
  "Päänavigaatio":"Huvudnavigation",
  "Kirjaudu":"Logga in",
  "Ota yhteyttä":"Kontakta oss",
  "Kokeile ilmaiseksi":"Prova gratis",
  "Käyttöehdot":"Användarvillkor",
  "Evästeet":"Cookies",
  "Tietojenkäsittely":"Databehandling",
  "Yritys":"Företag",
  "Respondo AI on yrityksille tarkoitettu asiakaspalvelu- ja ajanvarauspalvelu. Palveluun voi kuulua verkkosivubotti, yrityksen tietopohja, asiakasviestien käsittely, live-asiakaspalvelu erillisillä työntekijätileillä, kielitaitoon perustuva keskustelujen ohjaus, tarjous- ja yhteydenottopyynnöt, ajanvaraukset sekä asiakkaan erikseen yhdistämät ulkopuoliset palvelut, kuten Google Calendar. Käytettävissä olevat ominaisuudet voivat riippua asiakkaan asetuksista ja tilauksesta.":"Respondo AI är en kundservice- och bokningstjänst för företag. Tjänsten kan omfatta en webbplatsbot, företagets kunskapsbas, hantering av kundmeddelanden, livekundservice med separata medarbetarkonton, språkbaserad dirigering av konversationer, offert- och kontaktförfrågningar, bokningar samt externa tjänster som kunden själv ansluter, såsom Google Calendar. Tillgängliga funktioner kan bero på kundens inställningar och abonnemang.",
  "Respondo AI tuottaa asiakasvastauksia yrityksen palveluun lisäämien tietojen ja käytössä olevien toimintojen perusteella. Automaattinen vastaus voi olla virheellinen tai puutteellinen, joten asiakasyritys vastaa omien tietojensa oikeellisuudesta ja siitä, missä tilanteissa automaattisia vastauksia käytetään. Palvelua ei tule käyttää lainvastaisiin tarkoituksiin tai sellaisiin korkean riskin päätöksiin, joissa automaattinen vastaus yksin voi aiheuttaa olennaista vahinkoa.":"Respondo AI skapar kundsvar utifrån information som företaget har lagt till och de funktioner som används. Ett automatiskt svar kan vara felaktigt eller ofullständigt, så företagskunden ansvarar för att den egna informationen är korrekt och för i vilka situationer automatiska svar används. Tjänsten får inte användas för olagliga ändamål eller för högriskbeslut där ett automatiskt svar ensamt kan orsaka väsentlig skada.",
  "Palvelun toteuttamisessa voidaan käyttää infrastruktuuri-, tietokanta-, maksu- ja Google-palveluja. Kieliversioiden tuottamisessa tekstiä voidaan välittää Googlen käännöspalveluun. Tietoja luovutetaan ulkopuolisille palveluille vain siinä laajuudessa kuin kyseisen toiminnon toteuttaminen edellyttää ja sovellettavien sopimusten sekä tietosuojavaatimusten mukaisesti.":"Infrastruktur-, databas-, betalnings- och Google-tjänster kan användas för att tillhandahålla tjänsten. Text kan skickas till Googles översättningstjänst för att skapa språkversioner. Uppgifter lämnas till externa tjänster endast i den omfattning som krävs för den aktuella funktionen och i enlighet med tillämpliga avtal och dataskyddskrav.",
  "Osa palveluntarjoajista voi käsitellä tietoja Euroopan talousalueen ulkopuolella. Tällöin siirroissa käytetään sovellettavan tietosuojalainsäädännön edellyttämiä suojatoimia, kuten Euroopan komission hyväksymiä vakiosopimuslausekkeita, kun niitä tarvitaan.":"Vissa tjänsteleverantörer kan behandla uppgifter utanför Europeiska ekonomiska samarbetsområdet. Då används de skyddsåtgärder som tillämplig dataskyddslagstiftning kräver, såsom Europeiska kommissionens standardavtalsklausuler när det behövs.",
  "Tietoja säilytetään vain niin kauan kuin niitä tarvitaan palvelun toimittamiseen, sopimus- ja kirjanpitovelvoitteiden hoitamiseen, tietoturvaan tai lakisääteisiin velvoitteisiin. Tarpeettomat tiedot poistetaan tai anonymisoidaan kohtuullisessa ajassa. Google-käyttäjädatasta ei tehdä pysyvää kopiota muihin tarkoituksiin.":"Uppgifter lagras endast så länge de behövs för att tillhandahålla tjänsten, uppfylla avtals- och bokföringsskyldigheter, säkerhet eller lagstadgade skyldigheter. Uppgifter som inte längre behövs raderas eller anonymiseras inom rimlig tid. Ingen permanent kopia av Google-användardata görs för andra ändamål.",
  "Respondon markkinointisivun oma kävijätilastointi toteutetaan palvelinpuolella. Se käynnistyy vain käyttäjän hyväksynnän jälkeen. Tilastointiin tallennetaan pseudonyymi kävijätunniste, sivupolku, viittaava verkkotunnus ja mahdolliset UTM-kampanjatiedot. Raakaa IP-osoitetta ei tallenneta kävijätilastotauluun.":"Respondos egen besöksstatistik för marknadsföringssidan genomförs på serversidan och startar endast efter användarens samtycke. En pseudonym besökaridentifierare, sidväg, hänvisande domän och eventuella UTM-kampanjuppgifter lagras. Den råa IP-adressen lagras inte i besöksstatistiktabellen.",
  "Käyttäjä voi hyväksyä tai hylätä valinnaisen analytiikan evästebannerissa ja muuttaa valintaansa myöhemmin sivuston alatunnisteen Evästeasetukset-linkistä. Valinta tallennetaan selaimeen, jotta samaa kysymystä ei tarvitse esittää jokaisella sivulatauksella.":"Användaren kan godkänna eller avvisa valfri analys i cookie-bannern och senare ändra sitt val via länken Cookieinställningar i sidfoten. Valet sparas i webbläsaren så att samma fråga inte behöver visas vid varje sidladdning.",
  "Käsittely liittyy Respondo AI -palvelun tarjoamiseen sopimuksen voimassaolon ajan ja tarvittavan poistumisajan sen jälkeen. Käsittely voi koskea yrityksen palveluun lisäämiä tietoja sekä loppuasiakkaiden chat-, yhteydenotto-, tarjous- ja ajanvaraustietoja.":"Behandlingen avser tillhandahållandet av Respondo AI under avtalstiden och den nödvändiga raderingsperioden därefter. Behandlingen kan omfatta uppgifter som företaget lägger till i tjänsten samt slutkunders chatt-, kontakt-, offert- och bokningsuppgifter.",

  "Luottamuksellisuus ja turvallisuus":"Sekretess och säkerhet",
  "Henkilötietoja käsitteleviä tahoja sitoo asianmukainen luottamuksellisuus. Pääsy tuotantoympäristöihin ja salaisiin tietoihin rajataan tarpeen mukaan. Salasanoja ei tallenneta selväkielisinä ja ulkoisten palvelujen tunnisteita suojataan teknisin keinoin.":"Parter som behandlar personuppgifter omfattas av lämplig sekretess. Åtkomst till produktionsmiljöer och hemliga uppgifter begränsas efter behov. Lösenord lagras inte i klartext och identifierare för externa tjänster skyddas med tekniska åtgärder.",
  "Palvelun taustalla voidaan käyttää infrastruktuuri-, tietokanta-, maksu-, Google Workspace- ja Google-käännöspalveluja siltä osin kuin palvelun toteuttaminen niitä edellyttää.":"Infrastruktur-, databas-, betalnings-, Google Workspace- och Google-översättningstjänster kan användas i den utsträckning som krävs för att tillhandahålla tjänsten.",
  "Respondo avustaa kohtuullisessa määrin yritysasiakasta rekisteröityjen pyyntöjen, tietoturvaloukkausten ja sovellettavien tietosuojavelvoitteiden hoitamisessa siltä osin kuin asia koskee Respondon käsittelemiä tietoja.":"Respondo bistår i rimlig omfattning företagskunden med registrerades begäranden, personuppgiftsincidenter och tillämpliga dataskyddsskyldigheter i den mån ärendet gäller uppgifter som Respondo behandlar.",
  "Sopimuksen päättyessä henkilötiedot poistetaan tai palautetaan asiakkaan pyynnön ja sovellettavien säilytysvelvoitteiden mukaisesti, ellei laki edellytä tietojen säilyttämistä.":"När avtalet upphör raderas eller återlämnas personuppgifter enligt kundens begäran och tillämpliga lagringsskyldigheter, om inte lagen kräver fortsatt lagring.",
  "Respondossa pyritään käsittelemään vain tarpeellisia tietoja ja suojaamaan palvelun tunnisteet ja henkilötiedot asianmukaisin teknisin toimin.":"Respondo strävar efter att endast behandla nödvändiga uppgifter och skydda tjänstens identifierare och personuppgifter med lämpliga tekniska åtgärder.",
  "Maksu-, tietokanta- ja Google OAuth -palveluiden salaiset tunnisteet pidetään palvelinpuolella. Arkaluonteiset integraatiotunnisteet suojataan tallennettaessa.":"Hemliga uppgifter för betalnings-, databas- och Google OAuth-tjänster hålls på serversidan. Känsliga integrationsuppgifter skyddas vid lagring.",
  "Integraatioilta pyritään pyytämään vain niiden nykyisten toimintojen toteuttamiseen tarvittavat käyttöoikeudet. Google Calendar -yhteyttä käytetään ajanvarausten tarkistamiseen ja kalenteritapahtumien luomiseen.":"Integrationer begär endast de behörigheter som behövs för deras nuvarande funktioner. Google Calendar-anslutningen används för att kontrollera bokningar och skapa kalenderhändelser.",
  "Asiakasvastaukset perustuvat yrityksen itse lisäämiin tietoihin. Jos varmaa vastausta ei löydy, palvelu voi ohjata asian yritykselle sen sijaan, että puuttuva yrityskohtainen tieto keksittäisiin.":"Kundsvar baseras på information som företaget själv har lagt till. Om ett säkert svar inte finns kan tjänsten hänvisa ärendet till företaget i stället för att hitta på saknad företagsspecifik information.",

  "4. Google-tili ja Google Calendar":"4. Google-konto och Google Calendar",
  "Kun käyttäjä yhdistää Google Calendarin, Respondo pyytää Google OAuth -oikeuden calendar.events sekä kirjautumiseen tarvittavat openid-, email- ja profile-oikeudet. Calendar-oikeus mahdollistaa kalenteritapahtumien tarkastelun ja muokkaamisen. Respondo käyttää kalenteritietoja vain käyttäjälle näkyvien ajanvaraustoimintojen toteuttamiseen: olemassa olevia tapahtumia tarkastetaan päällekkäisten varausten estämiseksi ja hyväksytyistä varauksista voidaan luoda tapahtumia käyttäjän kalenteriin. Google Calendarin yhdistäminen on vapaaehtoista.":"När användaren ansluter Google Calendar begär Respondo Google OAuth-behörigheten calendar.events samt openid-, email- och profile-behörigheter för inloggning. Kalenderbehörigheten gör det möjligt att läsa och ändra kalenderhändelser. Respondo använder kalenderdata endast för bokningsfunktioner som är synliga för användaren: befintliga händelser kontrolleras för att undvika dubbelbokningar och godkända bokningar kan skapas som händelser i användarens kalender. Anslutning av Google Calendar är frivillig.",
  "5. Google API Services User Data Policy":"5. Google API Services User Data Policy",
  "Google Workspace -rajapinnoista saatavia tietoja käytetään Google API Services User Data Policyn ja sen Limited Use -vaatimusten mukaisesti. Google-käyttäjädataa ei myydä, käytetä mainonnan kohdentamiseen eikä käytetä yleisten tekoäly- tai koneoppimismallien kouluttamiseen. Tietoja käytetään vain käyttäjän pyytämien Respondo AI -toimintojen toteuttamiseen, tietoturvaan tai lain edellyttämissä tilanteissa.":"Data från Google Workspace API:er används i enlighet med Google API Services User Data Policy och dess Limited Use-krav. Google-användardata säljs inte, används inte för annonsinriktning och används inte för att träna generella AI- eller maskininlärningsmodeller. Uppgifterna används endast för Respondo AI-funktioner som användaren begärt, för säkerhet eller när lagen kräver det.",
  "7. OAuth-tunnisteet ja turvallisuus":"7. OAuth-uppgifter och säkerhet",
  "Google-yhteyden käyttöön tarvittavat OAuth-tunnisteet käsitellään palvelimella ja suojataan tallennettaessa. Palvelu käyttää HTTPS-yhteyksiä. Käyttöoikeuksia pyydetään vain palvelun nykyisten toimintojen toteuttamiseen tarvittavassa laajuudessa.":"OAuth-uppgifter som behövs för Google-anslutningen behandlas på servern och skyddas vid lagring. Tjänsten använder HTTPS. Behörigheter begärs endast i den omfattning som krävs för tjänstens nuvarande funktioner.",
  "Korttitiedot käsittelee Stripe omien ehtojensa ja tietosuojakäytäntöjensä mukaisesti. Respondo ei tallenna varsinaista korttinumeroa omaan tietokantaansa. Respondo voi säilyttää maksuihin liittyviä asiakas-, tilaus-, lasku- ja tapahtumatunnisteita.":"Kortuppgifter behandlas av Stripe enligt Stripes egna villkor och integritetspolicy. Respondo lagrar inte det faktiska kortnumret i sin egen databas. Respondo kan lagra kund-, abonnemangs-, faktura- och transaktionsidentifierare relaterade till betalningar.",
  "12. Tietojen poistaminen ja Google-yhteyden peruuttaminen":"12. Radering av uppgifter och återkallelse av Google-anslutning",

  "4. Google Calendar ja muut integraatiot":"4. Google Calendar och andra integrationer",
  "Asiakas voi vapaaehtoisesti yhdistää Google Calendarin tai muun tuetun palvelun. Respondo käyttää asiakkaan myöntämiä oikeuksia vain kyseisen käyttäjälle näkyvän toiminnon toteuttamiseen, kuten varausten saatavuuden tarkistamiseen ja kalenteritapahtumien luomiseen. Asiakas voi poistaa integraation käytöstä palvelun asetuksista tai kyseisen ulkopuolisen palvelun tiliasetuksista.":"Kunden kan frivilligt ansluta Google Calendar eller en annan tjänst som stöds. Respondo använder endast de behörigheter kunden beviljar för den funktion som visas för användaren, såsom att kontrollera bokningstillgänglighet och skapa kalenderhändelser. Kunden kan koppla från integrationen i tjänstens inställningar eller i den externa tjänstens kontoinställningar.",
  "Asiakas vastaa käyttäjätilinsä suojaamisesta, palveluun lisäämiensä tietojen oikeellisuudesta, tarvittavista oikeuksista ja suostumuksista sekä siitä, että palvelun käyttö, asiakasviestintä ja henkilötietojen käsittely ovat sovellettavan lain mukaisia.":"Kunden ansvarar för att skydda sitt användarkonto, för riktigheten i uppgifterna som läggs till i tjänsten, för nödvändiga rättigheter och samtycken samt för att användningen av tjänsten, kundkommunikationen och behandlingen av personuppgifter följer tillämplig lag.",
  "Palvelua kehitetään jatkuvasti. Huollot, tietoliikennehäiriöt tai ulkopuolisten palvelujen häiriöt voivat aiheuttaa käyttökatkoja. Ominaisuuksia voidaan muuttaa tietoturvan, lain, palveluntarjoajien vaatimusten tai palvelun kehittämisen vuoksi. Olennaisista asiakkaan oikeuksiin vaikuttavista muutoksista pyritään ilmoittamaan kohtuullisesti etukäteen.":"Tjänsten utvecklas kontinuerligt. Underhåll, kommunikationsstörningar eller störningar hos externa tjänster kan orsaka avbrott. Funktioner kan ändras på grund av säkerhet, lagkrav, leverantörskrav eller tjänsteutveckling. Väsentliga ändringar som påverkar kundens rättigheter meddelas i rimlig tid när det är möjligt.",
  "Respondo AI -palvelun ohjelmisto, ulkoasu ja palveluntarjoajan aineistot kuuluvat palveluntarjoajalle tai sen lisenssinantajille. Asiakas säilyttää oikeudet itse palveluun lisäämäänsä aineistoon ja antaa Respondolle vain palvelun toteuttamiseen tarvittavan käyttöoikeuden.":"Programvaran, utformningen och leverantörens material i Respondo AI tillhör tjänsteleverantören eller dess licensgivare. Kunden behåller rättigheterna till material som kunden själv lägger till och ger Respondo endast den nyttjanderätt som behövs för att tillhandahålla tjänsten.",
  "Pakottavan lain sallimissa rajoissa Respondo AI ei vastaa välillisistä vahingoista, menetetystä liikevaihdosta tai vahingoista, jotka johtuvat asiakkaan virheellisistä tiedoista, ulkopuolisen palvelun häiriöstä tai automaattisen vastauksen käyttämisestä ilman asianmukaista tarkistusta. Tämä kohta ei rajoita vastuuta siltä osin kuin vastuuta ei lain mukaan voida rajoittaa.":"I den utsträckning tvingande lag tillåter ansvarar Respondo AI inte för indirekta skador, förlorad omsättning eller skador som beror på felaktiga kunduppgifter, störningar i externa tjänster eller användning av automatiska svar utan lämplig kontroll. Detta begränsar inte ansvar som enligt lag inte får begränsas.",

  "Tässä kerrotaan, mitä henkilötietoja Respondo AI käsittelee, miksi niitä käsitellään ja miten Google-käyttäjädataa käytetään.":"Här beskrivs vilka personuppgifter Respondo AI behandlar, varför de behandlas och hur Google-användardata används.",
  "1. Rekisterinpitäjä":"1. Personuppgiftsansvarig",
  "2. Käsiteltävät tiedot":"2. Uppgifter som behandlas",
  "3. Käsittelyn tarkoitukset ja perusteet":"3. Syften och rättsliga grunder",
  "6. Google-tietojen jakaminen ja ihmisten pääsy":"6. Delning av Google-data och mänsklig åtkomst",
  "9. Palveluntarjoajat ja alikäsittelijät":"9. Tjänsteleverantörer och underbiträden",
  "10. Kansainväliset siirrot":"10. Internationella överföringar",
  "11. Säilytys":"11. Lagring",
  "13. Rekisteröidyn oikeudet":"13. Den registrerades rättigheter",
  "Tietosuojaselostetta päivitetään, kun palvelun ominaisuudet, tietojen käsittely tai sovellettavat vaatimukset muuttuvat. Ajantasainen versio julkaistaan tällä sivulla.":"Integritetspolicyn uppdateras när tjänstens funktioner, databehandlingen eller tillämpliga krav ändras. Den aktuella versionen publiceras på denna sida.",
  "Kun Respondo käsittelee henkilötietoja yritysasiakkaan puolesta, yritys toimii lähtökohtaisesti rekisterinpitäjänä ja Respondo henkilötietojen käsittelijänä.":"När Respondo behandlar personuppgifter för en företagskunds räkning är företaget i regel personuppgiftsansvarig och Respondo personuppgiftsbiträde.",
  "Tietoja käsitellään yritysasiakkaan puolesta asiakasviestien käsittelyyn, tietopohjaan perustuvien vastausten tuottamiseen, live-asiakaspalvelun toteuttamiseen, keskustelukielen tunnistamiseen ja kielitaitoon perustuvaan reititykseen, yhteydenottojen ja varausten välittämiseen sekä asiakkaan käyttöön ottamien integraatioiden toteuttamiseen.":"Uppgifter behandlas för företagskundens räkning för kundmeddelanden, kunskapsbaserade svar, förmedling av kontakter och bokningar samt integrationer som kunden aktiverar.",
  "Respondo käsittelee henkilötietoja vain asiakkaan dokumentoitujen ohjeiden ja palvelun käyttötarkoituksen mukaisesti, ellei sovellettava laki edellytä muuta.":"Respondo behandlar personuppgifter endast enligt kundens dokumenterade instruktioner och tjänstens avsedda användning, om inte tillämplig lag kräver annat.",
  "Palvelu toimii salatun HTTPS-yhteyden kautta.":"Tjänsten använder en krypterad HTTPS-anslutning.",
  "Salasanat tallennetaan yksisuuntaisesti hajautettuina eikä selväkielisinä.":"Lösenord lagras som envägshashar och inte i klartext.",

  "Näissä ehdoissa kerrotaan, millä ehdoilla yritysasiakkaat voivat käyttää Respondo AI -palvelua.":"Dessa villkor beskriver på vilka villkor företagskunder får använda Respondo AI-tjänsten.",
  "2. Palvelu":"2. Tjänsten",
  "5. Kokeilu ja tilaus":"5. Provperiod och abonnemang",
  "Maksut käsitellään Stripen kautta. Jatkuva tilaus uusiutuu valitun laskutusjakson mukaisesti, kunnes se perutaan. Maksun epäonnistuminen voi johtaa palvelun rajoittamiseen tai keskeyttämiseen.":"Betalningar behandlas via Stripe. Ett löpande abonnemang förnyas enligt vald faktureringsperiod tills det sägs upp. En misslyckad betalning kan leda till att tjänsten begränsas eller pausas.",
  "Tilauksen voi perua milloin tahansa. Peruminen estää seuraavan laskutusjakson uusiutumisen. Jo maksettu laskutuskausi jatkuu normaalisti kauden loppuun, ellei pakottava lainsäädäntö tai erikseen sovittu ehto edellytä muuta.":"Abonnemanget kan sägas upp när som helst. Uppsägningen förhindrar nästa förnyelse. En redan betald period fortsätter normalt till periodens slut, om inte tvingande lag eller ett separat avtal kräver annat.",
  "Näihin ehtoihin sovelletaan Suomen lakia. Mahdolliset erimielisyydet pyritään ensisijaisesti ratkaisemaan neuvottelemalla.":"Dessa villkor regleras av finsk lag. Eventuella tvister ska i första hand försöka lösas genom förhandling.",
  "Respondo käyttää palvelun toiminnan kannalta tarpeellisia evästeitä ja vastaavia teknisiä tunnisteita.":"Respondo använder cookies och motsvarande tekniska identifierare som är nödvändiga för tjänstens funktion.",
  "Istuntoeväste":"Sessionscookie",
  "Kävijätilastointi":"Besöksstatistik",
  "Evästevalinnan muuttaminen":"Ändra cookieval",
  "Kirjautumisen yhteydessä selaimeen tallennetaan suojattu istuntoeväste, jotta käyttäjä pysyy kirjautuneena hallintapaneeliin.":"Vid inloggning sparas en skyddad sessionscookie i webbläsaren så att användaren förblir inloggad i kontrollpanelen.",
  "Google-kirjautuminen ja muut ulkopuoliset palvelut voivat käyttää omia välttämättömiä evästeitään omien tietosuojakäytäntöjensä mukaisesti.":"Google-inloggning och andra externa tjänster kan använda sina egna nödvändiga cookies enligt sina integritetspolicyer.",
  "Stripe voi käyttää omia evästeitään maksamisen, petosten torjunnan ja maksutoimintojen toteuttamiseen.":"Stripe kan använda egna cookies för betalningar, bedrägeribekämpning och betalningsfunktioner.",
  "Käsittelyn kohde ja kesto":"Behandlingens föremål och varaktighet",
  "Käsittelyn tarkoitus":"Syftet med behandlingen",
  "Alikäsittelijät":"Underbiträden",
  "Käyttöoikeudet":"Behörigheter",

  "Testaa oikea maksu.":"Testa en riktig betalning.",
  "7 päivää ilmaiseksi":"7 dagar gratis",
  "Vain sinä pääset yrityksesi hallintaan":"Endast du har åtkomst till företagets kontrollpanel",
  "Tarjouspyyntö":"Offertförfrågan",
  "Ajanvaraus":"Bokning",
  "Sähköposti":"E-post",
  "asiakasta jätti yhteystietonsa":"kunder lämnade sina kontaktuppgifter",
  "Esim. Putkityö 65 € / h + alv. Päivystys 95 € / h + alv.":"T.ex. VVS-arbete 65 €/h + moms. Jour 95 €/h + moms.",
  "Tarjouspyyntölomake":"Offertförfrågningsformulär",
  "Esim. putkityöt, LVI-asennukset, sähkötyöt, huollot, päivystys":"T.ex. VVS-arbeten, installationer, elarbeten, service, jour",
  "Esim. päivystysnumero, maksutavat, takuukäytännöt, ajanvarausohjeet, poikkeukset...":"T.ex. journummer, betalningsmetoder, garantipraxis, bokningsinstruktioner, undantag...",
  "hinta, maksaa, tarjous":"pris, kostar, offert",
  "Asiakas":"Kund",
  "1 käyttökerta jäljellä":"1 användning kvar",
  "Saat voimassa olevalla koodilla 20 % pois ensimmäisestä maksullisesta kuukaudesta. Vain kuukausitilaukseen.":"Med en giltig kod får du 20 % rabatt på den första betalda månaden. Gäller endast månadsabonnemang.",
  "Hei! Emme juuri nyt pystyneet vastaamaan puheluusi. Voit vastata tähän viestiin, niin RESPONDO AI auttaa heti.":"Hej! Vi kunde inte svara på ditt samtal just nu. Svara på det här meddelandet så hjälper RESPONDO AI dig direkt.",

  "RESPONDO AI käyttöliittymäesimerkki":"RESPONDO AI gränssnittsexempel",
  "Etunimi Sukunimi":"Förnamn Efternamn",
  "Yrityksen nimi":"Företagets namn",
  "Tämä kertakäyttöinen testitilaus veloittaa heti tasan 0,50 €. Se sulkeutuu onnistuneen maksun jälkeen eikä uusiudu seuraavassa kuussa.":"Den här engångstestprenumerationen debiterar exakt 0,50 € direkt. Den avslutas efter en lyckad betalning och förnyas inte nästa månad.",
  "Suomi":"Finland",
  "Palaa etusivulle.":"Gå tillbaka till startsidan.",
  "Yhteydenotot":"Kontakt",
  "Päivitetty":"Uppdaterad",
  "Teksti kuvaa Respondon nykyistä palvelua ja sitä voidaan päivittää palvelun kehittyessä.":"Texten beskriver Respondos nuvarande tjänst och kan uppdateras när tjänsten utvecklas.",

  "Valitse PNG-, JPG- tai WebP-kuva.":"Välj en PNG-, JPG- eller WebP-bild.",
  "Kuva jäi liian suureksi. Kokeile toista kuvaa.":"Bilden blev för stor. Prova en annan bild.",
  "Asetukset":"Inställningar",
  "Tallenna":"Spara",
  "Sulje":"Stäng",
  "Takaisin":"Tillbaka",
  "Lähetä":"Skicka",
  "Ladataan…":"Laddar…",
  "Kirjautumisistunto vanheni. Yritä uudelleen.":"Inloggningssessionen har gått ut. Försök igen.",
  "Tällä tilillä ei ole vielä RESPONDO AI -käyttäjää. Luo tili ensin.":"Det finns ännu ingen RESPONDO AI-användare för detta konto. Skapa ett konto först.",
  "Tili on luotu, mutta tilaus pitää vielä viimeistellä.":"Kontot har skapats, men abonnemanget måste fortfarande slutföras.",
  "Kirjautuminen epäonnistui. Yritä uudelleen.":"Inloggningen misslyckades. Försök igen.",
  "Sivua ei löytynyt":"Sidan hittades inte",
  "Käsittelyssä":"Behandlas",
  "Lisää ensimmäinen oma vastaus":"Lägg till ditt första egna svar",
  "Lisää Respondo verkkosivullesi":"Lägg till Respondo på din webbplats",
  "Kokeile bottia ensimmäisen kerran":"Testa botten för första gången",
  "Valitse hallintapaneelin osio":"Välj en sektion i kontrollpanelen",
  "Keskustelut viimeisen 14 päivän aikana":"Konversationer under de senaste 14 dagarna",
  "Luonteva ja ystävällinen":"Naturlig och vänlig",
  "Lisätiedot":"Ytterligare information",
  "+ Lisää etusivulle":"+ Lägg till på startsidan",
  "Omistajan hyväksymä":"Godkänd av ägaren",
  "Hyväksytty Truth Engineen":"Godkänd i Truth Engine",
  "Mitä asiakas kysyy?":"Vad frågar kunden?",
  "Kirjoita tähän se vastaus, jonka haluat asiakkaan saavan.":"Skriv svaret som du vill att kunden ska få här.",
  "Sinä":"Du",
  "Kirjoita vastaus asiakkaalle…":"Skriv ett svar till kunden…",
  "Vastaus puuttui":"Svar saknades",
  "Kirjoita tähän oikea vastaus…":"Skriv rätt svar här…",
  "Odottaa hyväksyntää / maksua":"Väntar på godkännande / betalning",
  "Google-sync epäonnistui":"Google-synkroniseringen misslyckades",
  "lähetetty ✓":"skickat ✓",
  "lähetys epäonnistui":"sändningen misslyckades",
  "Käytössä":"Aktiv",
  "● Maksut käytössä":"● Betalningar aktiva",
  "Yhdistä yrityksen Stripe":"Anslut företagets Stripe",
  "Et ole vielä lisännyt verkkosivua":"Du har ännu inte lagt till en webbplats",
  "Tämä asennuskoodi toimii vain yllä olevalla verkkosivulla.":"Den här installationskoden fungerar endast på webbplatsen ovan.",
  "Lisää ensin verkkosivusi osoite yllä. Sen jälkeen botti toimii vain sillä sivulla.":"Lägg först till webbadressen ovan. Därefter fungerar botten endast på den webbplatsen.",
  "✓ Asennus valmis":"✓ Installation klar",
  "Käytetty":"Använd",
  "Maksu ei näytä olevan vielä valmis.":"Betalningen verkar inte vara klar ännu.",
  "Kirjaudutaan sisään…":"Loggar in…",
  "Etsitään…":"Söker…",
  "Ehdotus löytyi ✓":"Förslag hittat ✓",
  "En löydä tähän vielä varmaa vastausta.":"Jag hittar ännu inget säkert svar på detta.",
  "Vastaaminen epäonnistui. Yritä uudelleen.":"Det gick inte att svara. Försök igen.",
  "Lisätään…":"Lägger till…",
  "Kysymys näkyy nyt botin etusivulla.":"Frågan visas nu på bottens startsida.",
  "Kysymys poistettiin botin etusivulta.":"Frågan togs bort från bottens startsida.",
  "Kopioi koodi":"Kopiera kod",
  "Valitse ja kopioi":"Markera och kopiera",
  "Kopioi suosittelulinkki":"Kopiera rekommendationslänk",
  "Poista":"Ta bort",
  "Lähetetään…":"Skickar…",
  "Lähetetty ✓":"Skickat ✓",
  "Kopioi käsin":"Kopiera manuellt",
  "Kopioi":"Kopiera",

  "Jäikö jotain mieleen?":"Har du fortfarande en fråga?",
  "Laita meille viestiä.":"Skicka ett meddelande till oss.",
  "Evästeasetukset":"Cookieinställningar",
  "HALLINTA":"KONTROLL",
  "Epävarmat":"Osäkra",
  "✓ tieto löytyi":"✓ information hittad",
  "ASIAKAS · 22:43":"KUND · 22:43",
  "ASIAKAS · 22:44":"KUND · 22:44",
  "● PÄÄLLÄ":"● PÅ",
  "VIERITÄ ALAS JA KATSO, MITEN SE TOIMII":"SCROLLA NED OCH SE HUR DET FUNGERAR",
  "05 / KOKEILE KÄYTÄNNÖSSÄ":"05 / PROVA SJÄLV",
  "Asiakkaasi seuraava kysymys voi tulla vaikka tänä iltana.":"Din kunds nästa fråga kan komma redan i kväll.",
  "Anna Respondon hoitaa vastaus silloin, kun sinä et ehdi.":"Låt Respondo sköta svaret när du själv inte hinner.",
  "Päätä vasta sen jälkeen.":"Bestäm dig först därefter.",
  "verkossa":"online",
  "hallintapaneeli":"kontrollpanel",
  "oma tietopohja":"egen kunskapsbas",
  "Palvelu alkaa 89 €.":"Tjänsten kostar från 89 €.",
  "VASTAUS PUUTTUU":"SVAR SAKNAS",
  "Asiakas ohjattu sinulle":"Kunden skickades vidare till dig",
  "Vieritä eteenpäin ja katso, miten kaikki toimii yhdessä.":"Scrolla vidare och se hur allt fungerar tillsammans.",
  "03 / NOPEA VASTAUS MERKITSEE":"03 / ETT SNABBT SVAR SPELAR ROLL",
  "Asiakas voi kysyä milloin vain.":"Kunden kan fråga när som helst.",
  "Vastauksen ei tarvitse odottaa.":"Svaret behöver inte vänta.",
  "odottaa saavansa palvelua ympäri vuorokauden*":"förväntar sig service dygnet runt*",
  "odottaa saavansa vastauksen heti*":"förväntar sig ett svar direkt*",
  "ei vastannut yhteydenottoon lainkaan*":"svarade inte alls på kontakten*",
  "* Avaa luku nähdäksesi lähteen. HBR:n aineisto on Yhdysvalloista vuodelta 2011.":"* Öppna siffran för att se källan. HBR:s data är från USA 2011.",
  "“Paljonko tämä maksaa?”":"”Vad kostar det här?”",
  "asiakas":"kund",
  "Kokeile itse":"Testa själv",
  "Palvelut":"Tjänster",
  "Vastaus puuttuu":"Svar saknas",
  "Sinulle":"Till dig",
  "Mitä yksi menetetty yhteydenotto voi maksaa?":"Vad kan en missad kontakt kosta?",
  "Paljonko rahaa voi jäädä pöydälle,":"Hur mycket pengar kan lämnas på bordet,",
  "jos asiakkaalle ei vastata?":"om kunden inte får svar?",
  "Säädä työn arvo ja päivässä vastaamatta jäävien yhteydenottojen määrä. Laske itse näyttää niiden potentiaalisen myyntiarvon.":"Justera värdet per affär och antalet obesvarade kontakter per dag. Kalkylatorn visar deras potentiella försäljningsvärde.",
  "KESKIMÄÄRÄINEN KAUPPA":"GENOMSNITTLIG AFFÄR",
  "Paljonko yksi asiakas tuo keskimäärin?":"Hur mycket är en kund värd i genomsnitt?",
  "ILMAN VASTAUSTA / PÄIVÄ":"OBESVARADE / DAG",
  "Montako yhteydenottoa jää ilman vastausta?":"Hur många kontakter blir obesvarade?",
  "MAHDOLLINEN ARVO / 30 PÄIVÄÄ":"MÖJLIGT VÄRDE / 30 DAGAR",
  "Päivässä":"Per dag",
  "Vuodessa":"Per år",
  "Laskelma on suuntaa-antava. Se näyttää yhteydenottojen arvon tilanteessa, jossa jokainen niistä vastaisi yhtä keskimääräistä kauppaa. Todellinen tulos riippuu siitä, kuinka moni yhteydenotto muuttuu asiakkaaksi.":"Beräkningen är vägledande. Den visar kontaktförfrågningarnas värde om varje kontakt motsvarade en genomsnittlig affär. Det faktiska resultatet beror på hur många kontakter som blir kunder.",
  "Yksi selkeä hinta.":"Ett tydligt pris.",
  "Tiedät mitä maksat.":"Du vet vad du betalar.",
  "Kokeile 7 päivää ilmaiseksi. Peruuta ennen kokeilun päättymistä, jos et halua jatkaa.":"Testa gratis i 7 dagar. Avsluta innan provperioden slutar om du inte vill fortsätta.",
  "KUUKAUSITILAUS":"MÅNADSABONNEMANG",
  "maksa kuukausittain":"betala månadsvis",
  "Kuukausi":"Månad",
  "VUOSITILAUS":"ÅRSABONNEMANG",
  "vuosilaskutus":"årsfakturering",
  "Kaikki samat ominaisuudet kuin kuukausitilauksessa":"Alla samma funktioner som i månadsabonnemanget",
  "Maksu kerran vuodessa":"Betalning en gång per år",
  "Voit käyttää palvelua maksetun kauden loppuun":"Du kan använda tjänsten till slutet av den betalda perioden",
  "Valitse vuosi":"Välj årsplan",
  "odottaa välitöntä vuorovaikutusta":"förväntar sig omedelbar interaktion",
  "odottaa asiakaspalvelua 24/7":"förväntar sig kundservice dygnet runt",
  "ei vastannut verkkoliidiin lainkaan":"svarade inte alls på webbleaden",
  "vastasi ensimmäisen tunnin aikana":"svarade inom den första timmen",
  "pitää nopeutta ja oikeaa ratkaisua ostopäätökseen vaikuttavana":"anser att snabbhet och rätt lösning påverkar köpbeslutet",
  "Kerro Respondolle yrityksesi tiedot kerran. Sen jälkeen se vastaa asiakkaillesi myös silloin, kun sinä et ehdi. Jos tarvittava tieto puuttuu, kysymys ohjataan sinulle.":"Berätta företagets information för Respondo en gång. Därefter svarar den dina kunder även när du själv inte hinner. Om nödvändig information saknas skickas frågan vidare till dig.",
  "RESPONDO AI / PÄÄLLÄ":"RESPONDO AI / PÅ",
  "ASIAKASPALVELU":"KUNDSERVICE",
  "Vastaukset perustuvat yrityksesi antamiin tietoihin.":"Svaren baseras på informationen som ditt företag har angett.",
  "TIETO LÖYTYI":"INFORMATION HITTAD",
  "Tieto löytyi":"Information hittad",
  "Paljonko huolto maksaa ja palveletteko myös viikonloppuna?":"Vad kostar servicen och har ni öppet även på helger?",
  "Perushuolto alkaa 89 eurosta. Lauantaisin palvelemme klo 10–14.":"Grundservice kostar från 89 euro. På lördagar har vi öppet kl. 10–14.",
  "Hinnasto / Aukioloajat":"Prislista / Öppettider",
  "Voitteko luvata valmistumisen huomiseksi?":"Kan ni lova att det blir klart till i morgon?",
  "Tähän ei löydy varmaa vastausta.":"Det finns inget säkert svar på detta.",
  "Kysymys ohjataan sinulle vastattavaksi.":"Frågan skickas vidare till dig för svar.",
  "01 / ASIAKAS KYSYY":"01 / KUNDEN FRÅGAR",
  "KYSYMYS":"FRÅGA",
  "Paljonko huoltokäynti maksaa?":"Vad kostar ett servicebesök?",
  "Perushuolto alkaa 89 eurosta. Haluatko myös vapaat ajat?":"Grundservice kostar från 89 euro. Vill du också se lediga tider?",
  "vastaus löytyi yrityksen tiedoista":"svaret hittades i företagets information",
  "ASIAKAS":"KUND",
  "kysymys tuli juuri":"frågan kom precis",
  "VASTAUS":"SVAR",
  "vastaus heti":"svar direkt",
  "TIETO":"INFORMATION",
  "tieto löytyy":"informationen finns",
  "vieritä alas":"scrolla ned",
  "verkossa":"online",
  "hallintapaneeli":"dashboard",
  "oma tietopohja":"egen kunskapsbas",
  "01 / LISÄÄ YRITYKSESI TIEDOT":"01 / LÄGG TILL FÖRETAGETS INFORMATION",
  "Kerro, mitä":"Bestäm vad",
  "asiakkaalle saa vastata.":"som får besvaras till kunden.",
  "TIETOPOHJA":"KUNSKAPSBAS",
  "HINNAT":"PRISER",
  "Huolto alkaen 89 €":"Service från 89 €",
  "AUKIOLO":"ÖPPETTIDER",
  "TOIMIALUE":"SERVICEOMRÅDE",
  "HINTA":"PRIS",
  "PALVELUT":"TJÄNSTER",
  "02 / ASIAKAS KYSYY OMILLA SANOILLAAN":"02 / KUNDEN FRÅGAR MED EGNA ORD",
  "Niin kuin ihmiset":"Så som människor",
  "oikeasti kysyvät.":"faktiskt frågar.",
  "Onks teillä vapaita aikoja huomiselle?":"Har ni lediga tider i morgon?",
  "Mitä tää maksaa?":"Vad kostar det här?",
  "Tuletteko Nokialle asti?":"Kommer ni ända till Nokia?",
  "Saako tän viikonloppuna?":"Går det att få i helgen?",
  "löytää vastauksen yrityksesi tiedoista":"hittar svaret i företagets information",
  "03 / RESPONDO HOITAA LOPUT":"03 / RESPONDO SKÖTER RESTEN",
  "Vastaa heti.":"Svarar direkt.",
  "Yrityksesi tiedoilla.":"Med företagets information.",
  "VASTAUS LÖYTYY":"SVAR FINNS",
  "Vastaa heti":"Svara direkt",
  "VASTAUSTA EI LÖYDY":"INGET SVAR FINNS",
  "Ohjaa sinulle":"Skicka till dig",
  "02 / KAIKKI YHDESSÄ":"02 / ALLT PÅ ETT STÄLLE",
  "Näet yhdellä silmäyksellä":"Se med en blick",
  "mitä asiakkaat kysyvät.":"vad kunderna frågar.",
  "PÄÄLLÄ":"PÅ",
  "KESKUSTELUT":"KONVERSATIONER",
  "UUSI KESKUSTELU":"NY KONVERSATION",
  "Paljonko maksaa?":"Vad kostar det?",
  "Järjestelmä aktiivinen":"Systemet är aktivt",
  "RESPONDO / ASIAKASPALVELU":"RESPONDO / KUNDSERVICE",
  "Kysymyksestä vastaukseen.":"Från fråga till svar.",
  "Yhdessä näkymässä.":"I en enda vy.",
  "Asiakas kysyy, Respondo vastaa yrityksesi tiedoilla ja tallentaa tarvittaessa yhteydenoton, tarjouspyynnön tai ajanvarauksen.":"Kunden frågar, Respondo svarar med företagets information och sparar vid behov en kontaktförfrågan, offertförfrågan eller bokning.",
  "YRITYKSEN TIEDOT":"FÖRETAGETS INFORMATION",
  "Hinnat · palvelut · aukioloajat":"Priser · tjänster · öppettider",
  "Tietopohja":"Kunskapsbas",
  "JATKOTOIMI":"NÄSTA ÅTGÄRD",
  "Tarjouspyyntö · ajanvaraus · yhteydenotto":"Offertförfrågan · bokning · kontakt",
  "Hallintapaneeli":"Kontrollpanel",
  "Kysymyksestä vastaukseen":"Från fråga till svar",
  "04 / KUN VASTAUSTA EI LÖYDY":"04 / NÄR SVARET SAKNAS",
  "Jos tietoa ei löydy,":"Om informationen saknas,",
  "kysymys ohjataan sinulle.":"skickas frågan vidare till dig.",
  "Vastaukset perustuvat yrityksesi antamiin tietoihin. Jos tarvittava tieto puuttuu, kysymys siirtyy sinulle.":"Svaren baseras på informationen som ditt företag har angett. Om nödvändig information saknas skickas frågan vidare till dig.",
  'Tuote':'Produkt','Tietopohja':'Kunskapsbas','Kokeile bottia':'Testa botten','Hinta':'Pris','Tietoturva':'Säkerhet',
  'Kirjaudu':'Logga in','Kokeile ilmaiseksi':'Prova gratis','Näin se toimii':'Så fungerar det','Mitä saat':'Funktioner',
  'Miksi nopeus ratkaisee':'Varför snabbhet spelar roll','Laske itse':'Kalkylator','Hinnat':'Priser','Ota yhteyttä':'Kontakta oss',
  'ASIAKASPALVELU, JOKA ON AINA PAIKALLA':'KUNDSERVICE SOM ALLTID ÄR PÅ PLATS','Asiakas kysyy.':'Kunden frågar.','RESPONDO vastaa.':'RESPONDO svarar.',
  'Lisää yrityksesi tiedot kerran. RESPONDO vastaa asiakkaillesi ympäri vuorokauden ja ohjaa kysymyksen sinulle silloin, kun varmaa vastausta ei löydy.':'Lägg till företagets information en gång. RESPONDO svarar dina kunder dygnet runt och skickar frågan vidare till dig när ett säkert svar saknas.',
  'Kokeile 7 päivää ilmaiseksi':'Prova gratis i 7 dagar','Tutustu tuotteeseen':'Utforska produkten','7 päivää ilmaiseksi':'7 dagar gratis','Peruuta milloin tahansa':'Avsluta när som helst',
  'TIETOPOHJA':'KUNSKAPSBAS','VASTAUKSET':'SVAR','EPÄVARMUUS':'OSÄKERHET','Lisää tiedot kerran.':'Lägg till informationen en gång.',
  'RESPONDO hoitaa toistuvat kysymykset.':'RESPONDO hanterar återkommande frågor.','Lisää yrityksesi tieto':'Lägg till företagets information',
  'Asiakas kysyy':'Kunden frågar','Asiakas saa vastauksen':'Kunden får ett svar','Vähemmän säätöä.':'Mindre krångel.','Enemmän vastauksia.':'Fler svar.',
  'Kaikki olennainen yhdessä paikassa.':'Allt viktigt på ett ställe.','KESKUSTELUT':'KONVERSATIONER','Näet, mitä asiakkaat oikeasti kysyvät.':'Se vad kunderna faktiskt frågar.',
  'KEHITYS':'UTVECKLING','Sinun tietosi.':'Din information.','Asiakkaalle oikea vastaus.':'Rätt svar till kunden.','Helppo ylläpitää':'Enkelt att underhålla',
  'Muuta tietoa yhdestä paikasta.':'Uppdatera information på ett ställe.','Ei arvailua':'Inga gissningar','Puuttuva tieto ei muutu keksityksi vastaukseksi.':'Saknad information blir aldrig ett påhittat svar.',
  'Helppo asentaa':'Enkelt att installera','Yksi asennusrivi verkkosivulle.':'En installationsrad på webbplatsen.','Hyväksytty tietopohja':'Godkänd kunskapsbas',
  'Hinnoittelu':'Prissättning','Aukioloajat':'Öppettider','Toimialue':'Serviceområde','Suomi':'Finland','Poikkeustilanteet':'Undantag','Ohjaa yhteydenottoon':'Hänvisa till kontakt',
  'Viimeksi päivitetty':'Senast uppdaterad','juuri nyt':'just nu','VASTAA':'SVARAR','asiakkaillesi':'dina kunder','sinun hallinnassa':'under din kontroll','aina':'alltid',
  'ALKAEN':'FRÅN','99 € / kk':'99 € / mån','KOKEILU':'PROVPERIOD','7 päivää':'7 dagar','maksutta':'gratis',
  'Asiakas ei halua odottaa.':'Kunden vill inte vänta.','Nopea vastaus näkyy kokemuksessa.':'Snabba svar förbättrar kundupplevelsen.','HUOM':'OBS',
  'Mitä yksi menetetty yhteydenotto voi maksaa?':'Vad kan en missad kontakt kosta?','Päivässä':'Per dag','Vuodessa':'Per år','Selkeä hinta.':'Tydligt pris.','Ei yllätyksiä.':'Inga överraskningar.',
  'Kuukausi':'Månad','Vuosi':'År','Chat suoraan omalle verkkosivullesi':'Chatt direkt på din webbplats','Vastaukset yrityksesi omista tiedoista':'Svar från företagets egen information',
  'Näet, mitä asiakkaat kysyvät':'Se vad kunderna frågar','Puuttuvat vastaukset ohjataan sinulle':'Osäkra frågor skickas vidare till dig','Hallitse tilausta turvallisesti Stripessä':'Hantera abonnemanget säkert i Stripe',
  'Valitse vuosi':'Välj årsplan','Anna asiakkaillesi vastaus myös silloin, kun et itse ehdi.':'Ge kunderna svar även när du själv inte hinner.','KOKEILE':'PROVA GRATIS',
  'Kysy lisää.':'Frågor?','Vastaamme.':'Vi svarar.','Yritys':'Företag','Lakiasiat':'Juridik','Käyttöehdot':'Användarvillkor','Tietosuojaseloste':'Integritetspolicy',
  'Evästeet':'Cookies','Tietojenkäsittely':'Databehandling','B2B-ohjelmistopalvelu':'B2B-programvarutjänst','ALOITA KOKEILU':'BÖRJA PROVA RESPONDO AI',
  'Kokeile ensin.':'Prova först.','Päätä sitten.':'Bestäm sedan.','Luo tili':'Skapa konto','Lisää maksutapa Stripessä':'Lägg till betalningsmetod i Stripe',
  'Korttitietosi menevät suoraan Stripelle.':'Dina kortuppgifter går direkt till Stripe.','Lisää yrityksesi tiedot':'Bygg din kunskapsbas','PALVELUNTARJOAJA':'TJÄNSTELEVERANTÖR',
  'LUO TILI':'SKAPA KONTO','Nimi':'Namn','Sähköposti':'E-post','Y-tunnus':'FO-nummer','Salasana':'Lösenord','Vähintään 10 merkkiä':'Minst 10 tecken',
  'Tilaus':'Abonnemang','tai sähköpostilla':'eller med e-post','Jatka Googlella':'Fortsätt med Google','Hallintapaneeli':'Kontrollpanel','Tervetuloa':'Välkommen',
  'takaisin.':'tillbaka.','KIRJAUDU':'LOGGA IN','Tervetuloa takaisin':'Välkommen tillbaka','Kirjaudu Googlella':'Logga in med Google','Kirjaudu sisään':'Öppna kontrollpanelen',
  'Asetukset':'Inställningar','Profiili':'Profil','Keskustelut':'Konversationer','Liidit':'Leads','Integraatiot':'Integrationer','Tallenna':'Spara','Peruuta':'Avbryt',
  'Sulje':'Stäng','Takaisin':'Tillbaka','Lähetä':'Skicka','Ladataan…':'Laddar…'
}));

const EXTRA_UI_TEXT = new Map(Object.entries({
  "Olen asentanut botin": ["Jag har installerat botten", "I have installed the bot"],
  "✓ Asennus valmis": ["✓ Installationen är klar", "✓ Installation complete"],
  "SUOSITTELE RESPONDOA": ["REKOMMENDERA RESPONDO", "REFER RESPONDO"],
  "Anna tämä henkilökohtainen koodi yhdelle toiselle yritykselle. Koodi toimii kerran, vain kuukausitilauksessa, ja alennus koskee ensimmäistä maksullista kuukautta 7 päivän kokeilun jälkeen.": ["Ge den här personliga koden till ett annat företag. Koden kan användas en gång, endast med månadsabonnemang, och rabatten gäller den första betalda månaden efter den 7 dagar långa provperioden.", "Give this personal code to one other company. The code can be used once, only with the monthly plan, and the discount applies to the first paid month after the 7-day trial."],
  "OMA KERTAKÄYTTÖINEN SUOSITTELUKOODISI": ["DIN PERSONLIGA REKOMMENDATIONSKOD FÖR ENGÅNGSBRUK", "YOUR ONE-TIME REFERRAL CODE"],
  "Yhdistetty ✓": ["Ansluten ✓", "Connected ✓"],
  "Ei yhdistetty": ["Inte ansluten", "Not connected"],
  "Varaukset synkronoidaan kalenteriin": ["Bokningar synkroniseras med kalendern", "Bookings are synced to the calendar"],
  "Katkaise yhteys": ["Koppla från", "Disconnect"],
  "Yrityksen maa": ["Företagets land", "Company country"],
  "Ruotsi": ["Sverige", "Sweden"],
  "Saksa": ["Tyskland", "Germany"],
  "Iso-Britannia": ["Storbritannien", "United Kingdom"],
  "Yhdysvallat": ["USA", "United States"],
  "Maksut käytössä": ["Betalningar aktiva", "Payments active"],
  "Viimeistele Stripe": ["Slutför Stripe", "Finish Stripe setup"],
  "Ei asetettu": ["Inte konfigurerad", "Not configured"],
  "Käytössä": ["Aktiv", "Active"],
  "Yksikön nimi": ["Enhetsnamn", "Unit name"],
  "0 avoinna": ["0 öppna", "0 open"],
  "Ei uusia pyyntöjä.": ["Inga nya förfrågningar.", "No new requests."],
  "Kun asiakas pyytää tarjouksen, ajan, tilauksen tarkistuksen tai yhteydenoton, se ilmestyy tähän.": ["När en kund begär en offert, bokar en tid, frågar om en beställning eller tar kontakt visas det här.", "When a customer requests a quote, books a time, asks about an order or contacts you, it appears here."],
  "kohdetta": ["poster", "items"],
  "Yrityksen tiedot": ["Företagsuppgifter", "Company details"],
  "Omistajan hyväksymä": ["Godkänd av ägaren", "Owner approved"],
  "Manuaalinen": ["Manuell", "Manual"],
  "tarkistettu": ["kontrollerad", "verified"],
  "Kaikkiin kysymyksiin löytyi vastaus.": ["Alla frågor fick ett svar.", "All questions had an answer."],
  "Jos vastaan tulee kysymys, johon tietoa ei vielä ole, se ilmestyy tähän.": ["Om en fråga saknar information visas den här.", "If a question comes up that does not yet have an answer, it will appear here."],
  "Ei vielä aktiivisia keskusteluja.": ["Inga aktiva konversationer ännu.", "No active conversations yet."],
  "Kun verkkosivulla alkaa keskustelu, se ilmestyy tähän.": ["När en konversation börjar på webbplatsen visas den här.", "When a conversation starts on the website, it appears here."],
  "vapaana": ["lediga", "available"],
  "aktiivista": ["aktiva", "active"],

  "RESPONDO AI etusivu": ["RESPONDO AI startsida", "RESPONDO AI home"],
  "Language": ["Språk", "Language"],
  "Googlella": ["med Google", "with Google"],
  "Sivun osiot": ["Sidans avsnitt", "Page sections"],
  "RESPONDO AI yhdistää tietopohjan, keskustelut ja jatkuvasti paranevan asiakaspalvelun yhteen näkymään.": ["RESPONDO AI samlar kunskapsbasen, konversationerna och en kundservice som hela tiden förbättras i en och samma vy.", "RESPONDO AI brings the knowledge base, conversations and continuously improving customer service into one view."],
  "Hinnat, aukioloajat, palvelut ja omat kysymys–vastausparit pysyvät hallinnassa.": ["Priser, öppettider, tjänster och egna fråge–svar-par hålls samlade och under kontroll.", "Prices, opening hours, services and your own question-and-answer pairs stay under control."],
  "Kun vastaan tulee uusi kysymys, lisäät vastauksen kerran.": ["När en ny fråga dyker upp lägger du till svaret en gång.", "When a new question comes up, you add the answer once."],
  "Tietopohjan esimerkkikuva": ["Exempelbild av kunskapsbasen", "Knowledge base example image"],
  "Keskustelun esimerkkikuva": ["Exempelbild av en konversation", "Conversation example image"],
  "Analytiikan esimerkkikuva": ["Exempelbild av analysvyn", "Analytics example image"],
  "Vastaukset": ["Svar", "Answers"],
  "Asennus": ["Installation", "Installation"],
  "Lisää hinnat, palvelut, aukioloajat ja omat vastaukset. Botti käyttää niitä asiakkaiden kysymyksiin vastaamiseen.": ["Lägg till priser, tjänster, öppettider och egna svar. Botten använder dem för att besvara kundernas frågor.", "Add prices, services, opening hours and your own answers. The bot uses them to answer customer questions."],
  "Hinnat, palvelut, aukioloajat ja omat kysymys–vastausparit.": ["Priser, tjänster, öppettider och egna fråge–svar-par.", "Prices, services, opening hours and your own question-and-answer pairs."],
  "Luonnollisesti. Omilla sanoillaan.": ["Naturligt. Med sina egna ord.", "Naturally. In their own words."],
  "Jos varmaa tietoa ei löydy, kysymys ohjataan sinulle eikä vastausta keksitä.": ["Om säker information saknas skickas frågan vidare till dig i stället för att ett svar hittas på.", "If reliable information is not available, the question is routed to you instead of inventing an answer."],
  "Sinä päätät, mitä yrityksestäsi kerrotaan. Muutokset päivittyvät botille yhdestä paikasta.": ["Du bestämmer vad som får sägas om ditt företag. Ändringar uppdateras till botten från ett och samma ställe.", "You decide what can be said about your company. Changes are updated to the bot from one place."],
  "4 HYVÄKSYTTYÄ TIETOA": ["4 GODKÄNDA UPPGIFTER", "4 APPROVED ITEMS"],
  "AJAN TASALLA": ["UPPDATERAT", "UP TO DATE"],
  "Respondo AI 99 €/kk": ["Respondo AI 99 €/mån", "Respondo AI €99/month"],
  "PERUSTUU": ["BASERAS PÅ", "BASED ON"],
  "Alla olevat luvut perustuvat julkaistuihin tutkimuksiin ja raportteihin. Lähde, vuosi ja tutkimuskonteksti näkyvät jokaisen luvun yhteydessä.": ["Siffrorna nedan bygger på publicerade studier och rapporter. Källa, år och forskningskontext visas vid varje siffra.", "The figures below are based on published studies and reports. The source, year and research context are shown with each figure."],
  "Harvard Business Review’n auditissa 2 241 yhdysvaltalaisesta yrityksestä lähes joka neljäs ei vastannut testiliidiin 30 päivän aikana.": ["I en Harvard Business Review-granskning av 2 241 amerikanska företag svarade nästan vart fjärde företag inte på testleadet inom 30 dagar.", "In a Harvard Business Review audit of 2,241 U.S. companies, nearly one in four did not respond to the test lead within 30 days."],
  "Samassa HBR-auditissa vain 37 % yrityksistä reagoi verkkoliidiin tunnin sisällä. Erillisessä 1,25 miljoonan liidin analyysissä alle tunnissa yhteyttä ottaneet olivat lähes 7× todennäköisempiä kvalifioimaan liidin kuin myöhemmin vastanneet.": ["I samma HBR-granskning reagerade bara 37 % av företagen på ett webblead inom en timme. I en separat analys av 1,25 miljoner leads var de som tog kontakt inom en timme nästan 7× mer benägna att kvalificera leadet än de som svarade senare.", "In the same HBR audit, only 37% of companies responded to a web lead within an hour. In a separate analysis of 1.25 million leads, those contacted within an hour were nearly 7× more likely to qualify the lead than those contacted later."],
  "Salesforcen asiakastutkimuksen mukaan 77 % asiakkaista odottaa voivansa olla vuorovaikutuksessa yrityksen kanssa heti yhteydenottohetkellä.": ["Enligt Salesforces kundundersökning förväntar sig 77 % av kunderna att kunna interagera med ett företag direkt när de tar kontakt.", "According to Salesforce customer research, 77% of customers expect to be able to interact with a company immediately when they make contact."],
  "Zendesk CX Trends 2026 -tutkimuksessa 74 % kuluttajista sanoi AI:n nostaneen odotuksen siitä, että asiakaspalvelu on saatavilla vuorokauden ympäri.": ["I Zendesk CX Trends 2026 uppgav 74 % av konsumenterna att AI har höjt deras förväntningar på kundservice dygnet runt.", "In Zendesk CX Trends 2026, 74% of consumers said AI had raised their expectations for round-the-clock customer service."],
  "Zendesk raportoi yli 11 000 kuluttajan ja yritysjohtajan aineistosta 22 maassa, että 86 % kuluttajista sanoo palvelun reagointinopeuden ja oikean ratkaisun vaikuttavan vahvasti heidän ostohalukkuuteensa.": ["Zendesk rapporterar från över 11 000 konsumenter och företagsledare i 22 länder att 86 % av konsumenterna säger att snabb respons och rätt lösning starkt påverkar deras vilja att köpa.", "Zendesk reports from more than 11,000 consumers and business leaders in 22 countries that 86% of consumers say response speed and getting the right solution strongly influence their willingness to buy."],
  "HBR:n lead response -tutkimus on vuodelta 2011 ja tehtiin Yhdysvalloissa, joten sitä ei esitetä nykyisten suomalaisyritysten suorana keskiarvona. Se kertoo mitatusta yhteydestä vastausnopeuden ja liidin kvalifioinnin välillä.": ["HBR:s studie om lead response är från 2011 och genomfördes i USA, så den presenteras inte som ett direkt genomsnitt för dagens finländska företag. Den visar ett uppmätt samband mellan svarshastighet och leadkvalificering.", "The HBR lead-response study is from 2011 and was conducted in the United States, so it is not presented as a direct average for Finnish companies today. It shows a measured relationship between response speed and lead qualification."],
  "Työn arvo euroina": ["Värdet på arbetet i euro", "Value of the job in euros"],
  "Vastaamattomat yhteydenotot päivässä": ["Obesvarade förfrågningar per dag", "Unanswered inquiries per day"],
  "Täytä omat ja yrityksesi perustiedot.": ["Fyll i dina egna och företagets grunduppgifter.", "Enter your basic details and your company's details."],
  "Kerro Respondolle, mitä asiakkaillesi saa vastata.": ["Berätta för Respondo vad som får besvaras till dina kunder.", "Tell Respondo what it may answer to your customers."],
  "Y-tunnus · Suomi": ["FO-nummer · Finland", "Business ID · Finland"],
  "49 €/kk · kuukausi": ["49 €/mån · månadsvis", "€49/month · monthly"],
  "Suosittelukoodi": ["Rekommendationskod", "Referral code"],
  "valinnainen": ["valfritt", "optional"],
  "Hyväksyn": ["Jag godkänner", "I accept"],
  "käyttöehdot": ["användarvillkoren", "the terms of service"],
  "ja": ["och", "and"],
  "tietosuojaselosteen": ["integritetspolicyn", "the privacy policy"],
  "Jatka maksutavan lisäämiseen": ["Fortsätt till betalningsmetod", "Continue to payment method"],
  "Korttitiedot käsittelee Stripe. Respondo ei näe eikä tallenna korttinumeroasi.": ["Kortuppgifterna behandlas av Stripe. Respondo ser eller lagrar inte ditt kortnummer.", "Card details are processed by Stripe. Respondo does not see or store your card number."],
  "Automaattinen kirjautuminen ei onnistunut. Kirjaudu samalla sähköpostilla ja salasanalla, jonka loit ennen maksua.": ["Den automatiska inloggningen lyckades inte. Logga in med samma e-postadress och lösenord som du skapade före betalningen.", "Automatic sign-in failed. Sign in with the same email and password you created before payment."],
  "TYÖTILA": ["ARBETSYTA", "WORKSPACE"],
  "Näytä osio": ["Visa avsnitt", "Show section"],
  "Yleiskatsaus": ["Översikt", "Overview"],
  "Yrityksen tiedot & botti": ["Företagsuppgifter & bot", "Company details & bot"],
  "Asiakkaat": ["Kunder", "Customers"],
  "Toiminnot & integraatiot": ["Åtgärder & integrationer", "Actions & integrations"],
  "Asennus & tili": ["Installation & konto", "Installation & account"],
  "Botti käytössä": ["Botten aktiv", "Bot active"],
  "Kirjaudu ulos": ["Logga ut", "Log out"],
  "Valitse ylhäältä mitä haluat tehdä. Näytämme vain siihen liittyvät asiat.": ["Välj ovan vad du vill göra. Vi visar bara det som hör till den delen.", "Choose what you want to do above. We only show the relevant items."],
  "KÄYTTÖÖNOTTO": ["KOM IGÅNG", "SETUP"],
  "/ kohtaa valmiina": ["/ steg klara", "/ steps complete"],
  "yhteensä": ["totalt", "total"],
  "VIIMEISET 7 PV": ["SENASTE 7 DAGARNA", "LAST 7 DAYS"],
  "keskustelua": ["konversationer", "conversations"],
  "VASTATTU SUORAAN": ["BESVARADE DIREKT", "ANSWERED DIRECTLY"],
  "ilman että asiakas piti ohjata eteenpäin": ["utan att kunden behövde skickas vidare", "without routing the customer onward"],
  "YHTEYDENOTOT": ["KONTAKTFÖRFRÅGNINGAR", "CONTACT REQUESTS"],
  "VASTAUSTEN VARMENNUS": ["SVARSKONTROLL", "ANSWER VERIFICATION"],
  "% varmennettu": ["% verifierat", "% verified"],
  "/ tietoa hyväksytty · tarkistettu viimeisen 90 päivän aikana.": ["/ uppgifter godkända · kontrollerade under de senaste 90 dagarna.", "/ items approved · checked within the last 90 days."],
  "BOTIN ITSETESTI": ["BOTTENS SJÄLVTEST", "BOT SELF-TEST"],
  "Testin laajuus": ["Testets omfattning", "Test scope"],
  "500 kysymystä": ["500 frågor", "500 questions"],
  "1 000 kysymystä": ["1 000 frågor", "1,000 questions"],
  "TOIMINTOKESKUS · 30 PV": ["ÅTGÄRDSCENTER · 30 DAGAR", "ACTION CENTER · 30 DAYS"],
  "toimintoa": ["åtgärder", "actions"],
  "14 PÄIVÄÄ": ["14 DAGAR", "14 DAYS"],
  "Näin paljon asiakkaat ovat kysyneet": ["Så här mycket har kunderna frågat", "How much customers have asked"],
  "/ 30 pv": ["/ 30 dagar", "/ 30 days"],
  "Kun keskusteluja kertyy, näet kehityksen tässä.": ["När fler konversationer samlas ser du utvecklingen här.", "As conversations accumulate, you will see the trend here."],
  "TÄLLÄ VIIKOLLA": ["DEN HÄR VECKAN", "THIS WEEK"],
  "Mihin kysymyksiin vastaus vielä puuttuu?": ["Vilka frågor saknar fortfarande svar?", "Which questions still need an answer?"],
  "Kaikkiin tämän viikon kysymyksiin löytyi vastaus.": ["Alla frågor den här veckan fick ett svar.", "All questions this week had an answer."],
  "Hyvältä näyttää.": ["Det ser bra ut.", "Looks good."],
  "Kerro Respondolle tärkeimmät asiat yrityksestäsi": ["Berätta det viktigaste om ditt företag för Respondo", "Tell Respondo the key facts about your company"],
  "Täytä nämä kerran. Jos jokin muuttuu, voit päivittää tiedot milloin tahansa.": ["Fyll i detta en gång. Om något ändras kan du uppdatera uppgifterna när som helst.", "Fill these in once. If anything changes, you can update the details at any time."],
  "Perustiedot": ["Grunduppgifter", "Starter details"],
  "BOTIN ULKOASU": ["BOTTENS UTSEENDE", "BOT APPEARANCE"],
  "Nimeä botti ja valitse sille kuva": ["Namnge botten och välj en bild", "Name the bot and choose an image"],
  "Asiakas näkee nämä tiedot verkkosivusi chatissa. Voit käyttää omaa kuvaa tai valita yhden valmiista roboteista.": ["Kunden ser dessa uppgifter i chatten på din webbplats. Du kan använda en egen bild eller välja en av de färdiga robotarna.", "Customers see these details in the chat on your website. You can use your own image or choose one of the ready-made robots."],
  "Botin nimi": ["Bottens namn", "Bot name"],
  "Esim. Aino, Roope tai Yrityksen Apuri": ["T.ex. Aino, Roope eller Företagets Hjälpare", "E.g. Aino, Roope or Company Helper"],
  "Valmiit robottikuvat": ["Färdiga robotbilder", "Ready-made robot images"],
  "Lataa oma kuva": ["Ladda upp egen bild", "Upload your own image"],
  "PNG, JPG tai WebP · kuva rajataan automaattisesti neliöksi": ["PNG, JPG eller WebP · bilden beskärs automatiskt till en kvadrat", "PNG, JPG or WebP · the image is automatically cropped to a square"],
  "Ensimmäinen viesti asiakkaalle": ["Första meddelandet till kunden", "First message to the customer"],
  "Vastaustyyli": ["Svarsstil", "Response style"],
  "Lyhyt ja suora": ["Kort och direkt", "Short and direct"],
  "Asiallinen ja ammattimainen": ["Saklig och professionell", "Professional and businesslike"],
  "Puhelinnumero": ["Telefonnummer", "Phone number"],
  "Verkkosivusi osoite": ["Din webbplatsadress", "Your website address"],
  "Botti toimii vain tällä verkkosivulla.": ["Botten fungerar endast på den här webbplatsen.", "The bot only works on this website."],
  "Hae tiedot sivultani": ["Hämta uppgifter från min webbplats", "Import details from my website"],
  "Respondo etsii sivultasi palvelut ja yhteystiedot valmiiksi. Sinä tarkistat ne ennen tallennusta.": ["Respondo letar fram tjänster och kontaktuppgifter från din webbplats. Du granskar dem innan de sparas.", "Respondo finds services and contact details on your website for you. You review them before saving."],
  "Linkki tarjouspyyntöön": ["Länk till offertförfrågan", "Quote request link"],
  "Respondo voi lähettää tämän linkin asiakkaalle, joka haluaa pyytää tarjouksen.": ["Respondo kan skicka den här länken till en kund som vill be om en offert.", "Respondo can send this link to a customer who wants to request a quote."],
  "Ajanvarauslinkki": ["Bokningslänk", "Booking link"],
  "Kun asiakas haluaa varata ajan, Respondo näyttää suoran Varaa aika -toiminnon.": ["När en kund vill boka en tid visar Respondo en direkt Boka tid-funktion.", "When a customer wants to book, Respondo shows a direct Book time action."],
  "Yhden liidin arvioitu arvo (€)": ["Uppskattat värde per lead (€)", "Estimated value per lead (€)"],
  "Hallintapaneeli arvioi yhteydenottojen arvon tämän perusteella.": ["Kontrollpanelen uppskattar värdet på kontaktförfrågningar utifrån detta.", "The dashboard estimates the value of contact requests based on this."],
  "Mitä palveluja tarjoatte?": ["Vilka tjänster erbjuder ni?", "What services do you offer?"],
  "Osoite": ["Adress", "Address"],
  "Muut tärkeät tiedot": ["Övrig viktig information", "Other important information"],
  "Respondo käyttää näitä tietoja asiakkaiden kysymyksiin vastaamiseen.": ["Respondo använder dessa uppgifter för att besvara kundernas frågor.", "Respondo uses this information to answer customer questions."],
  "Voit muuttaa niitä milloin tahansa.": ["Du kan ändra dem när som helst.", "You can change them at any time."],
  "Tallenna tiedot": ["Spara uppgifter", "Save details"],
  "KOKEILE TÄSSÄ": ["TESTA HÄR", "TEST HERE"],
  "Kysy kuten asiakkaasi kysyisi": ["Fråga som en kund skulle fråga", "Ask as your customer would"],
  "paikalla nyt": ["online nu", "online now"],
  "Tämä kokeilu käyttää yllä olevia tietoja ja jo tallentamiasi vastauksia.": ["Det här testet använder uppgifterna ovan och de svar du redan har sparat.", "This test uses the information above and the answers you have already saved."],
  "Vastaukset, joita botti saa käyttää": ["Svar som botten får använda", "Answers the bot may use"],
  "kohdetta": ["objekt", "items"],
  "Botin etusivun kysymykset": ["Frågor på bottens startsida", "Bot home-screen questions"],
  "Valitse enintään 3 omaa kysymys–vastausta. Ne näkyvät asiakkaalle heti chatin avatessa.": ["Välj högst 3 egna fråge–svar-par. De visas för kunden direkt när chatten öppnas.", "Choose up to 3 of your own question-and-answer pairs. They are shown to the customer as soon as the chat opens."],
  "/3 valittu": ["/3 valda", "/3 selected"],
  "Kysy esim. “Paljonko maksaa?”": ["Fråga t.ex. ”Vad kostar det?”", "Ask e.g. “How much does it cost?”"],
  "LISÄÄ VASTAUS": ["LÄGG TILL SVAR", "ADD ANSWER"],
  "Tallenna vastaus": ["Spara svar", "Save answer"],
  "Kategoria": ["Kategori", "Category"],
  "Otsikko": ["Rubrik", "Title"],
  "Hyväksytty vastaus": ["Godkänt svar", "Approved answer"],
  "Esimerkkisanat": ["Exempelord", "Example words"],
  "Esim. Hinnoittelu": ["T.ex. Prissättning", "E.g. Pricing"],
  "ASIAKASPALVELIJAN HALTUUNOTTO": ["KUNDTJÄNST TAR ÖVER", "HUMAN TAKEOVER"],
  "Hyppää mukaan asiakkaan keskusteluun": ["Gå in i kundens konversation", "Join the customer's conversation"],
  "Kun otat keskustelun haltuun, Respondo lopettaa vastaamisen siihen keskusteluun ja verkkosivuasiakas saa viestisi suoraan chattiin.": ["När du tar över konversationen slutar Respondo svara i den och webbplatskunden får ditt meddelande direkt i chatten.", "When you take over the conversation, Respondo stops replying in that conversation and the website customer receives your message directly in the chat."],
  "aktiivista": ["aktiva", "active"],
  "VIIMEISIMMÄT KESKUSTELUT": ["SENASTE KONVERSATIONERNA", "LATEST CONVERSATIONS"],
  "Mitä asiakkaasi ovat kysyneet?": ["Vad har dina kunder frågat?", "What have your customers asked?"],
  "Näet kysymyksen, Respondon vastauksen ja sen, pitikö asiakas ohjata sinulle.": ["Du ser frågan, Respondos svar och om kunden behövde skickas vidare till dig.", "You can see the question, Respondo's answer, and whether the customer had to be routed to you."],
  "Sivulla:": ["På sidan:", "On page:"],
  "Keskusteluja ei ole vielä.": ["Det finns inga konversationer ännu.", "There are no conversations yet."],
  "Kun asiakkaat alkavat kysyä, keskustelut näkyvät tässä.": ["När kunder börjar ställa frågor visas konversationerna här.", "When customers start asking questions, the conversations will appear here."],
  "Asiakkaat, jotka haluavat yhteydenoton": ["Kunder som vill bli kontaktade", "Customers who want to be contacted"],
  "Jos vastaus puuttuu, asiakas voi jättää numeronsa tai sähköpostinsa, jotta voit ottaa yhteyttä.": ["Om ett svar saknas kan kunden lämna sitt telefonnummer eller sin e-postadress så att du kan ta kontakt.", "If an answer is missing, the customer can leave their phone number or email so you can contact them."],
  "Kukaan ei ole vielä jättänyt yhteystietoja.": ["Ingen har lämnat kontaktuppgifter ännu.", "No one has left contact details yet."],
  "Uudet yhteydenottopyynnöt näkyvät tässä.": ["Nya kontaktförfrågningar visas här.", "New contact requests will appear here."],
  "Kysymykset, joihin Respondolla ei vielä ollut vastausta": ["Frågor som Respondo ännu inte hade svar på", "Questions Respondo could not answer yet"],
  "Kirjoita vastaus tähän kerran. Sen jälkeen Respondo osaa vastata samaan asiaan myös seuraaville asiakkaille.": ["Skriv svaret här en gång. Därefter kan Respondo svara på samma sak även för kommande kunder.", "Write the answer here once. After that, Respondo can answer the same question for future customers too."],
  "ASIAKKAIDEN PYYNNÖT": ["KUNDFÖRFRÅGNINGAR", "CUSTOMER REQUESTS"],
  "Asiakkaiden pyynnöt": ["Kundförfrågningar", "Customer requests"],
  "Tarjouspyynnöt, ajanvaraukset, tilauskyselyt ja yhteydenotot näkyvät tässä.": ["Offertförfrågningar, bokningar, orderfrågor och kontaktförfrågningar visas här.", "Quote requests, bookings, order questions and contact requests appear here."],
  "avoinna": ["öppna", "open"],
  "RESPONDO-TARJOUS": ["RESPONDO-OFFERT", "RESPONDO QUOTE"],
  "VARATTU AIKA": ["BOKAD TID", "BOOKED TIME"],
  "Merkitse hoidetuksi": ["Markera som klar", "Mark as done"],
  "HINTALASKURI": ["PRISKALKYLATOR", "PRICE CALCULATOR"],
  "Anna Respondon laskea hinta": ["Låt Respondo räkna ut priset", "Let Respondo calculate the price"],
  "Määritä palvelun hinnat. Respondo laskee asiakkaalle hinnan antamiesi hintojen perusteella.": ["Ange priserna för tjänsten. Respondo räknar ut kundens pris utifrån de priser du har angett.", "Set the service prices. Respondo calculates the customer's price based on the prices you provide."],
  "Palvelun nimi": ["Tjänstens namn", "Service name"],
  "Perusmaksu €": ["Grundavgift €", "Base fee €"],
  "Hinta / yksikkö €": ["Pris / enhet €", "Price / unit €"],
  "Yksikön nimi": ["Enhetens namn", "Unit name"],
  "Minimihinta €": ["Minimipris €", "Minimum price €"],
  "ALV %": ["Moms %", "VAT %"],
  "Hinta = max(minimi, perusmaksu + määrä × yksikköhinta) + ALV": ["Pris = max(minimum, grundavgift + antal × enhetspris) + moms", "Price = max(minimum, base fee + quantity × unit price) + VAT"],
  "Tallenna hintalaskuri": ["Spara priskalkylator", "Save price calculator"],
  "AJANVARAUKSET": ["BOKNINGAR", "BOOKINGS"],
  "Luo oikeat vapaat ajat": ["Skapa verkliga lediga tider", "Create real available times"],
  "Asiakas näkee chatissa vain nämä ajat. Kun yksi varataan, se lukittuu heti pois muilta.": ["Kunden ser bara dessa tider i chatten. När en tid bokas låses den direkt för andra.", "The customer only sees these times in the chat. Once one is booked, it is immediately unavailable to others."],
  "vapaana": ["lediga", "available"],
  "Alkaen": ["Från", "From"],
  "Päättyen": ["Till", "Until"],
  "Päivä alkaa": ["Dagen börjar", "Day starts"],
  "Päivä päättyy": ["Dagen slutar", "Day ends"],
  "Ajan pituus": ["Tidslängd", "Duration"],
  "Luo vapaat ajat": ["Skapa lediga tider", "Create available times"],
  "Et ole vielä luonut vapaita aikoja.": ["Du har inte skapat några lediga tider ännu.", "You have not created any available times yet."],
  "MAKSUT": ["BETALNINGAR", "PAYMENTS"],
  "Ota maksu suoraan tarjouksesta": ["Ta betalt direkt från offerten", "Take payment directly from the quote"],
  "Yhdistä yrityksen oma Stripe. Tämän jälkeen chatissa laskettu tarjous voi avata maksun suoraan yrityksen Stripe-tilille.": ["Anslut företagets eget Stripe-konto. Därefter kan en offert som räknats ut i chatten öppna betalningen direkt till företagets Stripe-konto.", "Connect the company's own Stripe account. After that, a quote calculated in the chat can open payment directly to the company's Stripe account."],
  "ASENNUS": ["INSTALLATION", "INSTALLATION"],
  "1 sivusto": ["1 webbplats", "1 website"],
  "Kopioi tämä koodi sivustosi HTML:ään juuri ennen sulkevaa": ["Kopiera den här koden till webbplatsens HTML precis före den avslutande", "Copy this code into your website HTML just before the closing"],
  "-tagia.": ["-taggen.", " tag."],
  "🔒 SIDOTTU VERKKOSIVUUN": ["🔒 KOPPLAD TILL WEBBPLATSEN", "🔒 LINKED TO WEBSITE"],
  "Kopioi": ["Kopiera", "Copy"],
  "LASKUTUS": ["FAKTURERING", "BILLING"],
  "Hallitse tilaustasi": ["Hantera ditt abonnemang", "Manage your subscription"],
  "Voit vaihtaa maksutapaa, katsoa laskuja tai perua tilauksen Stripen asiakasportaalissa.": ["Du kan byta betalningsmetod, se fakturor eller säga upp abonnemanget i Stripes kundportal.", "You can change the payment method, view invoices or cancel the subscription in Stripe's customer portal."],
  "Avaa tilauksen hallinta": ["Öppna abonnemangshantering", "Open subscription management"],
  "MAKSU VAHVISTETTU": ["BETALNING BEKRÄFTAD", "PAYMENT CONFIRMED"],
  "Valmis.": ["Klart.", "Done."],
  "Maksu": ["Betalningen", "The payment"],
  "yritykselle": ["till företaget", "to the company"],
  "onnistui.": ["lyckades.", "was successful."],
  "Voit sulkea tämän sivun ja palata takaisin yrityksen verkkosivulle.": ["Du kan stänga den här sidan och återgå till företagets webbplats.", "You can close this page and return to the company's website."],
  "MAKSUN TARKISTUS": ["BETALNINGSKONTROLL", "PAYMENT CHECK"],
  "Maksua ei vahvistettu.": ["Betalningen kunde inte bekräftas.", "The payment was not confirmed."],
  "Tätä sivua ei löytynyt.": ["Sidan kunde inte hittas.", "This page could not be found."],
  "Palaa etusivulle": ["Tillbaka till startsidan", "Return to home page"],
  "Evästevalinnat": ["Cookieval", "Cookie choices"],
  "Yksityisyys": ["Integritet", "Privacy"],
  "Evästeet ja kävijätilastot": ["Cookies och besöksstatistik", "Cookies and visitor analytics"],
  "Käytämme välttämättömiä evästeitä palvelun toimintaan. Valinnaisella analytiikalla mittaamme sivuston käyttöä ja liikenteen lähteitä. Voit hyväksyä tai hylätä valinnaisen analytiikan.": ["Vi använder nödvändiga cookies för att tjänsten ska fungera. Med valfri analys mäter vi användningen av webbplatsen och trafikkällor. Du kan godkänna eller avvisa den valfria analysen.", "We use necessary cookies for the service to function. Optional analytics help us measure site usage and traffic sources. You can accept or reject optional analytics."],
  "Lisätiedot": ["Mer information", "More information"],
  "Hylkää": ["Avvisa", "Reject"],
  "Hyväksy kaikki": ["Godkänn alla", "Accept all"],
  "Evästeasetukset": ["Cookieinställningar", "Cookie settings"],
  "Valitse, mitä sallitaan": ["Välj vad du tillåter", "Choose what to allow"],
  "Välttämättömät evästeet tarvitaan esimerkiksi kirjautumiseen ja palvelun turvalliseen toimintaan. Valinnainen analytiikka käynnistyy vain, jos hyväksyt sen.": ["Nödvändiga cookies behövs bland annat för inloggning och säker drift av tjänsten. Valfri analys startar endast om du godkänner den.", "Necessary cookies are required for sign-in and secure operation of the service. Optional analytics only starts if you accept it."],
  "Välttämättömät": ["Nödvändiga", "Necessary"],
  "Istunto, kirjautuminen, tietoturva ja palvelun perustoiminnot.": ["Session, inloggning, säkerhet och tjänstens grundfunktioner.", "Session, sign-in, security and core service functions."],
  "Aina käytössä": ["Alltid aktiva", "Always active"],
  "Kävijätilastot": ["Besöksstatistik", "Visitor analytics"],
  "Pseudonyymi kävijätunniste, sivupolku, liikenteen lähde ja mahdolliset UTM-kampanjatiedot. Raakaa IP-osoitetta ei tallenneta tilastotauluun.": ["Pseudonym besökaridentifierare, sidväg, trafikkälla och eventuella UTM-kampanjuppgifter. Den råa IP-adressen sparas inte i statistiktabellen.", "Pseudonymous visitor identifier, page path, traffic source and any UTM campaign data. The raw IP address is not stored in the analytics table."],
  "Salli kävijätilastot": ["Tillåt besöksstatistik", "Allow visitor analytics"],
  "Lue lisää evästeistä ja tietojen käytöstä": ["Läs mer om cookies och hur data används", "Read more about cookies and data use"],
  "Hylkää valinnaiset": ["Avvisa valfria", "Reject optional"],
  "Tallenna valinta": ["Spara val", "Save choice"],
  "Ma–Pe 08:00–17:00": ["Mån–Fre 08:00–17:00", "Mon–Fri 8 AM–5 PM"],
  "Salesforce · customer research": ["Salesforce · kundundersökning", "Salesforce · customer research"],
  "€ / kk + alv": ["€ / mån + moms", "€ / month + VAT"],
  "/kk + alv": ["/mån + moms", "/month + VAT"],
  "RESPONDO keskusteluesimerkki": ["RESPONDO konversationsexempel", "RESPONDO conversation example"],
  "Ma–Pe 08–17": ["Mån–Fre 08–17", "Mon–Fri 8 AM–5 PM"],
  "Hinnasto": ["Prislista", "Price list"],
  "RESPONDO toimintaketju": ["RESPONDO arbetsflöde", "RESPONDO workflow"],
  "Täältä löydät yrityksesi tiedot, keskustelut, asennuksen ja tilauksen.": ["Här hittar du företagets uppgifter, konversationer, installation och abonnemang.", "Here you can find your company details, conversations, installation and subscription."],
  "Hei! Miten voin auttaa?": ["Hej! Hur kan jag hjälpa?", "Hi! How can I help?"],
  "Ma–Pe 8–17": ["Mån–Fre 8–17", "Mon–Fri 8 AM–5 PM"],
  "Esim. 250": ["T.ex. 250", "E.g. 250"],
  "Esim. Tampere + 50 km": ["T.ex. Tammerfors + 50 km", "E.g. Tampere + 50 km"],
  "Katuosoite, paikkakunta": ["Gatuadress, ort", "Street address, city"],
  "Esim. Muuttopalvelu": ["T.ex. Flyttjänst", "E.g. Moving service"],
}));
for (const [fi, pair] of EXTRA_UI_TEXT) {
  SV_TEXT.set(fi, pair[0]);
  EN_TEXT.set(fi, pair[1]);
}

const SV_PLACEHOLDERS = new Map(Object.entries({
  'Etunimi Sukunimi':'Förnamn Efternamn','sinä@yritys.fi':'du@foretag.fi','Yrityksen nimi':'Företagets namn','Vähintään 10 merkkiä':'Minst 10 tecken'
}));

const EN_PLACEHOLDERS = new Map(Object.entries({
  'Etunimi Sukunimi':'First name Last name',
  'sinä@yritys.fi':'you@company.com',
  'Yrityksen nimi':'Company name',
  'Vähintään 10 merkkiä':'At least 10 characters'
}));

function restorePersistentUiToFinnish() {
  const persistent = document.getElementById('rc-consent-layer');
  if (!persistent) return;
  const reverse = new Map();
  for (const [fi, value] of SV_TEXT) reverse.set(value, fi);
  for (const [fi, value] of EN_TEXT) reverse.set(value, fi);
  const walker = document.createTreeWalker(persistent, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const raw = node.nodeValue || '';
    const key = raw.trim();
    if (reverse.has(key)) node.nodeValue = raw.replace(key, reverse.get(key));
  }
  persistent.querySelectorAll('[title],[aria-label]').forEach((el) => {
    ['title','aria-label'].forEach((name) => {
      const value = el.getAttribute(name) || '';
      if (reverse.has(value)) el.setAttribute(name, reverse.get(value));
    });
  });
}

function updateDocumentLanguageMeta(lang) {
  const path = location.pathname.replace(/\/+$/, '') || '/';
  // Public language switches perform a real navigation. Keep the server-rendered
  // title, canonical, hreflang, social cards and JSON-LD as one consistent graph.
  const serverLanguage=document.querySelector('meta[name="respondo-indexable-language"]')?.content;
  if (serverLanguage===lang && document.head.querySelector('#respondo-seo-schema')) return;
  const canonicalPath = ['/ominaisuudet','/features','/funktioner'].includes(path)
    ? (lang === 'en' ? '/features' : lang === 'sv' ? '/funktioner' : '/ominaisuudet')
    : path;
  const metaPath = ['/features','/funktioner'].includes(canonicalPath) ? '/ominaisuudet' : canonicalPath;
  const canonicalOrigin = (() => {
    try {
      const serverCanonical = document.head.querySelector('link[rel="canonical"]')?.href;
      if (serverCanonical) return new URL(serverCanonical).origin;
    } catch {}
    return /^(?:localhost|127\.0\.0\.1)$/i.test(location.hostname)
      ? location.origin
      : 'https://respondoai.fi';
  })();

  const metaByPath = {
    '/': {
      fi:['AI-chatbot yrityksille – tekoälyasiakaspalvelu | Respondo AI','Respondo AI vastaa verkkosivusi asiakkaiden kysymyksiin 24/7 yrityksesi tiedoilla, kerää yhteydenottoja ja tukee ajanvarausta. Kokeile 7 päivää maksutta.'],
      sv:['Respondo AI | AI-kundservicebot för företag','Respondo AI svarar på webbplatsens kundfrågor dygnet runt med företagets egna uppgifter, samlar kontaktförfrågningar och stöder bokningar. Prova gratis i 7 dagar.'],
      en:['Respondo AI | AI Customer Service Bot for Businesses','Respondo AI answers website customer questions 24/7 using company-approved information, captures contact requests and supports bookings. Try it free for 7 days.'],
    },
    '/ominaisuudet': {
      fi:['AI-asiakaspalvelubotin ominaisuudet | Respondo AI','Tutustu Respondon ominaisuuksiin: verkkosivubotti, yrityksen oma tietopohja, yhteydenotot, ajanvaraus, keskustelut ja asiakaspalvelun hallinta yhdessä paikassa.'],
      sv:['Funktioner för AI-kundservicebot | Respondo AI','Se Respondos funktioner för kundservice, kunskapsbas, kontaktförfrågningar, bokningar och kunddialoger.'],
      en:['AI Customer Service Bot Features | Respondo AI','Explore Respondo features for customer service, your knowledge base, contact requests, bookings and customer conversations.'],
    },
    '/kenelle-sopii': {
      fi:["Kenelle Respondo AI sopii? | Toimialat ja käyttökohteet","Respondo AI sopii autokorjaamoille, LVI-yrityksille, verkkokaupoille sekä asiakaspalvelun ja ajanvarauksen tueksi. Tutustu ratkaisuihin."],
      sv:["Vem passar Respondo AI för? | Branscher och användning","Respondo AI passar bilverkstäder, VVS-företag och webbutiker och hjälper till med kundservice och bokningsförfrågningar. Upptäck lösningarna."],
      en:["Who Is Respondo AI For? | Industries and Use Cases","Respondo AI supports auto repair shops, plumbing and HVAC companies, ecommerce stores, customer support and booking enquiries."],
    },
    '/guides': {
      fi:['AI-asiakaspalvelun oppaat | Respondo AI','Käytännön oppaita AI-asiakaspalveluboteista ja yrityksen verkkosivun tietopohjan rakentamisesta.'],
      sv:['Guider till AI-kundservice | Respondo AI','Praktiska guider om AI-kundservice, webbplatsbotar och pålitliga kunskapsbaser.'],
      en:['AI Customer Support Guides | Respondo AI','Practical guides to website AI chatbots, human handoff and reliable business knowledge.'],
    },
    '/guides/ai-customer-service-chatbot': {
      fi:['Mikä on AI-asiakaspalvelubotti? | Opas yrityksille','Miten AI-asiakaspalvelubotti toimii? Opi käyttökohteet, tietopohjan merkitys ja ihmisen käsittelyyn siirtäminen.'],
      sv:['Vad är en AI-kundservicebot? | Respondo AI','En guide till hur AI-kundservicebotar fungerar, deras användning och säker hantering av osäkra svar.'],
      en:['What Is an AI Customer Service Chatbot? | Respondo AI','Understand AI customer service chatbots for small businesses, with real use cases, company data and human handoff.'],
    },
    '/guides/website-chatbot-knowledge-base': {
      fi:['Chatbotin tietopohja – käytännön opas | Respondo AI','Näin rakennat verkkosivun AI-botille luotettavan tietopohjan ja testaat vastaukset ennen käyttöönottoa.'],
      sv:['Bygg en kunskapsbas för en chatbot | Respondo AI','Praktisk checklista för en pålitlig kunskapsbas och en webbplatsbot som inte gissar.'],
      en:['Website Chatbot Knowledge Base Guide | Respondo AI','Learn how to build a trustworthy website chatbot knowledge base with real customer questions, careful imports and clear escalations.'],
    },
    '/guides/ai-chatbot-vs-live-chat': {
      fi:["Chatbot vai lomake? Käytännön vertailu | Respondo AI","Chatbot vai yhteydenottolomake? Vertaa AI-botin, livechatin ja lomakkeen vastausnopeutta, kustannuksia ja käyttötapoja. Katso valintaopas."],
      sv:["AI-chatbot eller livechatt? | Företagsguide","Praktisk jämförelse av AI-chatbot, livechatt och kontaktformulär: bemanning, svarstid, kostnader och tillförlitliga svar."],
      en:["AI Chatbot vs Live Chat vs Contact Form | Respondo AI","Compare AI chatbots, live chat and contact forms for small business: answer accuracy, speed, human support and realistic costs."],
    },
    '/guides/ai-chatbot-pricing': {
      fi:['AI-asiakaspalvelubotin hinta yritykselle | Respondo AI','Paljonko AI-chatbot maksaa yritykselle? Respondo AI 99 €/kk tai 79 €/kk vuositilauksella. Arvioi kokonaiskustannukset ja ajansäästö.'],
      sv:['Vad kostar en AI-kundservicebot? | Respondo AI','Jämför priser för AI-chatbot till företag, månads- och årsabonnemang, uppstart och verkliga kostnader.'],
      en:['AI Customer Service Chatbot Pricing Guide | Respondo AI','How much does an AI chatbot cost? Compare monthly and annual subscriptions, setup work, hidden fees and realistic ROI.'],
    },
    '/guides/multilingual-customer-support-chatbot': {
      fi:["Monikielinen asiakaspalvelubotti: 8 testiä | Respondo AI","Käytännön opas monikielisen AI-chatbotin testaamiseen: suomi, ruotsi ja englanti, jatkokysymykset ja tietojen luotettavuus."],
      sv:["Flerspråkig kundservicebot: 8 tester | Respondo AI","Praktisk guide för att testa AI-kundservicebotar på svenska, finska och engelska: följdfrågor och pålitliga svar."],
      en:["Multilingual Customer Support Chatbot: 8 Tests | Respondo AI","Eight practical tests for multilingual AI customer support bots: grounded answers, code-switching, ecommerce terms, human handoff and data isolation."],
    },
    '/asiakaspalvelubotti': {
      fi:['Asiakaspalvelijabotti ja AI-asiakaspalvelija yritykselle | Respondo AI','Asiakaspalvelijabotti verkkosivuille: AI-asiakaspalvelija vastaa yrityksen omilla tiedoilla 24/7. Toiminnot, hinnat, käyttöönotto ja demo.'],
      sv:['Kundservicebot för företag | Respondo AI','Kundservicebot för företagets webbplats: svar dygnet runt med företagets egna uppgifter, leads, bokning och överlämning till människa.'],
      en:['Customer Service Bot for Business | Respondo AI','A customer service bot for business websites: 24/7 answers from your approved company information, lead capture, bookings and human handoff.'],
    },
    '/verkkokauppa-chatbot': {
      fi:['Chatbot verkkokauppaan | Respondo AI','Verkkokaupan chatbot auttaa tuote-, hinta-, toimitus- ja palautuskysymyksissä sekä tukee Shopify- ja WooCommerce-asiakaspalvelua.'],
      sv:['Chatbot för webbutik | Respondo AI','En chatbot för webbutik hjälper med produkt-, pris-, leverans- och returfrågor samt stödjer Shopify- och WooCommerce-kundservice.'],
      en:['Ecommerce Chatbot for Online Stores | Respondo AI','An ecommerce chatbot helps with product, price, delivery and return questions and supports Shopify and WooCommerce customer service.'],
    },
    '/ajanvaraus-chatbot': {
      fi:['Ajanvaraus-chatbot yritykselle | Respondo AI','Ajanvaraus-chatbot vastaa asiakkaiden kysymyksiin, kerää ajanvarauspyyntöjä ja tukee kalenteripohjaisia asiakaspalveluprosesseja 24/7.'],
      sv:['Bokningschatbot för företag | Respondo AI','En bokningschatbot svarar på kundfrågor, samlar bokningsförfrågningar och stödjer kalenderbaserade kundserviceflöden dygnet runt.'],
      en:['Booking Chatbot for Business | Respondo AI','A booking chatbot answers customer questions, captures booking requests and supports calendar-based customer-service workflows around the clock.'],
    },
    '/autokorjaamo-chatbot': {
      fi:['Chatbot autokorjaamolle – huolto ja ajanvaraus | Respondo AI','Autokorjaamon chatbot vastaa huolto-, rengas- ja palvelukysymyksiin korjaamon omilla tiedoilla, kerää yhteydenottoja ja tukee ajanvarausta.'],
      sv:['Chatbot för bilverkstad | Respondo AI','Chatbot för bilverkstad besvarar frågor om service, däck och bokning med verkstadens egna godkända uppgifter och samlar kontaktförfrågningar.'],
      en:['Chatbot for Auto Repair Shops | Respondo AI','An auto repair chatbot answers questions about services, tyres and bookings using garage-approved information and captures customer contact requests.'],
    },
    '/lvi-chatbot': {
      fi:['Chatbot LVI-yritykselle – putkityöt ja huolto | Respondo AI','LVI-yrityksen chatbot auttaa putki-, lämmitys- ja huoltopalvelujen kysymyksissä yrityksen hyväksymillä tiedoilla ja kerää yhteydenottopyyntöjä.'],
      sv:['Chatbot för VVS-företag | Respondo AI','Chatbot för VVS-företag svarar på frågor om rör, värme och service med företagets egna godkända uppgifter.'],
      en:['Chatbot for Plumbing and HVAC Companies | Respondo AI','A plumbing and HVAC chatbot answers service, heating and maintenance questions using company-approved information and captures enquiries.'],
    },
    '/hinnat': {
      fi:['AI-chatbotin hinta yritykselle | Respondo AI','99 €/kk tai 79 €/kk vuositilauksella (948 €/vuosi, sis. ALV Suomessa). Seitsemän päivän maksuton kokeilu.'],
      sv:['Priser för AI-chatbot | Respondo AI','99 €/mån eller 79 €/mån med årsabonnemang (948 €/år, inkl. moms i Finland). Sju dagars gratis provperiod.'],
      en:['AI Chatbot Pricing | Respondo AI','€99/month or €79/month equivalent billed annually (€948/year, includes VAT in Finland). Seven-day free trial.'],
    },
    '/yhteystiedot': {
      fi:['Yhteystiedot | Respondo AI','Ota yhteyttä Respondo AI:hin. Asiakaspalvelu, verkkosivujen chatbotin käyttöönotto ja yritysten tarjouspyynnöt.'],
      sv:['Kontakt | Respondo AI','Kontakta Respondo AI om kundservicebot för företag, funktioner, priser och att komma igång.'],
      en:['Contact Respondo AI | Support and Sales','Contact Respondo AI about the business customer service chatbot, product information and getting started.'],
    },
    '/tietoturva': {
      fi:['Tietoturva ja tietosuoja | Respondo AI','Näin Respondo suojaa yrityksen ja asiakkaiden tietoja, kirjautumisia, integraatioita ja palvelun käyttöä.'],
      sv:['Datasäkerhet och integritet | Respondo AI','Så skyddar Respondo företags- och kunddata, inloggningar, integrationer och användningen av tjänsten.'],
      en:['Security and Privacy | Respondo AI','See how Respondo protects company and customer data, sign-ins, integrations and service usage.'],
    },
    '/yritystiedot': {
      fi:['Yritystiedot | Respondo AI','Respondo AI on Movexan tarjoama palvelu. Viralliset yritys- ja yhteystiedot.'],
      sv:['Företagsuppgifter | Respondo AI','Respondo AI tillhandahålls av Movexa. Företagets officiella uppgifter och kontaktinformation.'],
      en:['Company Information | Respondo AI','Respondo AI is provided by Movexa. Official business and contact details.'],
    },
    '/kayttoehdot': {
      fi:['Käyttöehdot | Respondo AI','Respondo AI -palvelun käyttöehdot yritysasiakkaille.'],
      sv:['Användarvillkor | Respondo AI','Användarvillkor för Respondo AI:s företagstjänst.'],
      en:['Terms of Service | Respondo AI','Terms of service for Respondo AI business customers.'],
    },
    '/tietosuoja': {
      fi:['Tietosuojaseloste | Respondo AI','Tietosuojaseloste kertoo, mitä henkilötietoja Respondo käsittelee, miksi niitä käsitellään ja miten tiedot suojataan.'],
      sv:['Integritetspolicy | Respondo AI','Information om vilka personuppgifter Respondo behandlar, varför de behandlas och hur de skyddas.'],
      en:['Privacy Policy | Respondo AI','Learn what personal data Respondo processes, why it is processed and how it is protected.'],
    },
    '/evasteet': {
      fi:['Evästeet | Respondo AI','Tietoa Respondon välttämättömistä evästeistä, valinnaisesta kävijätilastoinnista ja evästevalintojen hallinnasta.'],
      sv:['Cookies | Respondo AI','Information om nödvändiga cookies, valfri besöksstatistik och hantering av cookieinställningar.'],
      en:['Cookies | Respondo AI','Information about necessary cookies, optional visitor analytics and cookie preference management.'],
    },
    '/dpa': {
      fi:['Tietojenkäsittely | Respondo AI','Tietoa henkilötietojen käsittelystä, kun Respondo toimii yritysasiakkaan henkilötietojen käsittelijänä.'],
      sv:['Databehandling | Respondo AI','Information om personuppgiftsbehandling när Respondo fungerar som personuppgiftsbiträde för företagskunden.'],
      en:['Data Processing | Respondo AI','Information about personal-data processing when Respondo acts as a processor for a business customer.'],
    },
    '/assistant': {
      fi:['Testaa asiakaspalvelubottia | Respondo AI','Kokeile, miten Respondo vastaa asiakkaiden kysymyksiin yrityksen omilla tiedoilla.'],
      sv:['Testa kundservicebotten | Respondo AI','Prova hur Respondo svarar på kundfrågor med företagets egna uppgifter.'],
      en:['Try the Customer Service Bot | Respondo AI','Try how Respondo answers customer questions using company-provided information.'],
    },
    '/tilaus': {
      fi:['Aloita kokeilu | Respondo AI','Luo Respondo-tili ja aloita palvelun kokeilu.'],
      sv:['Starta provperiod | Respondo AI','Skapa ett Respondo-konto och starta provperioden.'],
      en:['Start Trial | Respondo AI','Create a Respondo account and start your trial.'],
    },
    '/kirjaudu': {
      fi:['Kirjaudu | Respondo AI','Kirjaudu Respondo-hallintapaneeliin.'],
      sv:['Logga in | Respondo AI','Logga in på Respondos kontrollpanel.'],
      en:['Log In | Respondo AI','Log in to the Respondo dashboard.'],
    },
    '/app': {
      fi:['Hallintapaneeli | Respondo AI','Respondon asiakashallinta.'],
      sv:['Kontrollpanel | Respondo AI','Respondos kundpanel.'],
      en:['Dashboard | Respondo AI','Respondo customer dashboard.'],
    },
    '/maksu-valmis': {
      fi:['Maksu vahvistettu | Respondo AI','Respondon maksuvahvistus.'],
      sv:['Betalning bekräftad | Respondo AI','Respondos betalningsbekräftelse.'],
      en:['Payment Confirmed | Respondo AI','Respondo payment confirmation.'],
    },
  };

  const indexable = new Set(['/', '/ominaisuudet', '/features', '/funktioner', '/kenelle-sopii', ...GLOBAL_GUIDE_PATHS, '/asiakaspalvelubotti', ...AI_TOPIC_PATHS, ...SEO_INTENT_PATHS, '/verkkokauppa-chatbot', '/ajanvaraus-chatbot', '/autokorjaamo-chatbot', '/lvi-chatbot', ...VERTICAL_LANDING_PATHS, '/hinnat', '/yhteystiedot', '/tietoturva', '/kayttoehdot', '/yritystiedot', '/tietosuoja', '/evasteet', '/dpa']);
  const guideMeta = GLOBAL_GUIDE_PATHS.includes(metaPath) ? Object.fromEntries(['fi','sv','en'].map(l => { const article=globalGuideData(metaPath,l); return [l,article?[article.title+' | Respondo AI',article.subtitle]:null]; })) : null;
  const baseMeta = metaByPath[metaPath] || (guideMeta?.fi ? guideMeta : null) || verticalMetaForPath(metaPath) || (AI_TOPIC_PATHS.includes(metaPath) ? Object.fromEntries(['fi','sv','en'].map(l => [l,aiTopicMeta(metaPath,l)])) : null) || (SEO_INTENT_PATHS.includes(metaPath) ? Object.fromEntries(['fi','sv','en'].map(l => [l,seoIntentMeta(metaPath,l)])) : null) || metaByPath['/'];
  const pair = (metaPath === '/verkkokauppa-chatbot' ? ecommerceCustomerServiceMeta(lang) : null) || baseMeta[lang] || baseMeta.fi;
  const pageTitle = pair[0];
  const metaDescription = pair[1];
  const robots = indexable.has(path)
    ? 'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1'
    : 'noindex,nofollow';

  document.title = pageTitle;

  const upsertMeta = (attr, key, value) => {
    let el = document.head.querySelector('meta[' + attr + '="' + key + '"]');
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', value);
  };
  const upsertLink = (rel, href) => {
    let el = document.head.querySelector('link[rel="' + rel + '"]');
    if (!el) {
      el = document.createElement('link');
      el.rel = rel;
      document.head.appendChild(el);
    }
    el.dataset.respondoSeo = '1';
    el.href = href;
  };

  upsertMeta('name','description',metaDescription);
  upsertMeta('name','robots',robots);
  upsertMeta('property','og:title',pageTitle);
  upsertMeta('property','og:description',metaDescription);
  upsertMeta('property','og:type','website');
  upsertMeta('property','og:site_name','RESPONDO AI');
  upsertMeta('property','og:locale',lang === 'sv' ? 'sv_SE' : lang === 'en' ? 'en_GB' : 'fi_FI');
  upsertMeta('name','twitter:card','summary_large_image');
  upsertMeta('name','twitter:title',pageTitle);
  upsertMeta('name','twitter:description',metaDescription);

  const canonical = new URL(canonicalOrigin + canonicalPath);
  if (lang !== 'en' && !['/ominaisuudet','/features','/funktioner'].includes(canonicalPath)) canonical.searchParams.set('lang',lang);
  upsertLink('canonical',canonical.toString());
  upsertMeta('property','og:url',canonical.toString());
  upsertMeta('property','og:image',canonicalOrigin+'/respondo-approved-arrow-20261012.png');
  upsertMeta('name','twitter:image',canonicalOrigin+'/respondo-approved-arrow-20261012.png');

  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
  if (indexable.has(path)) {
    const alternatePaths = metaPath === '/ominaisuudet'
      ? { fi:'/ominaisuudet', sv:'/funktioner', en:'/features' }
      : {
          fi:metaPath + (metaPath.includes('?') ? '&' : '?') + 'lang=fi',
          sv:metaPath + (metaPath.includes('?') ? '&' : '?') + 'lang=sv',
          en:metaPath,
        };
    const alternates = [
      ['en', alternatePaths.en],
      ['x-default', alternatePaths.en],
    ];
    alternates.forEach(([hreflang, href]) => {
      const el = document.createElement('link');
      el.rel = 'alternate';
      el.hreflang = hreflang;
      el.href = new URL(href, canonicalOrigin).toString();
      el.dataset.respondoHreflang = '1';
      document.head.appendChild(el);
    });
  }
}
function applyLanguage() {
  const lang = currentLang();
  document.documentElement.lang = lang;
  restorePersistentUiToFinnish();
  updateDocumentLanguageMeta(lang);
  if (lang === 'fi') {
    window.RespondoI18n?.apply(document);
    return;
  }
  const textMap = lang === 'sv' ? SV_TEXT : EN_TEXT;
  const placeholderMap = lang === 'sv' ? SV_PLACEHOLDERS : EN_PLACEHOLDERS;
  const root = document.body || document.getElementById('app');
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const parent = node.parentElement;
    if (!parent || ['SCRIPT','STYLE','CODE','PRE','TEXTAREA'].includes(parent.tagName)) continue;
    const raw = node.nodeValue || '';
    const trimmed = raw.trim();
    if (!trimmed) continue;
    if (textMap.has(trimmed)) node.nodeValue = raw.replace(trimmed, textMap.get(trimmed));
  }
  root.querySelectorAll('input[placeholder], textarea[placeholder], [title], [aria-label]').forEach((el) => {
    ['placeholder','title','aria-label'].forEach((name) => {
      const value = el.getAttribute(name) || '';
      if (textMap.has(value)) el.setAttribute(name, textMap.get(value));
      else if (name === 'placeholder' && placeholderMap.has(value)) el.setAttribute(name, placeholderMap.get(value));
    });
  });
  window.RespondoI18n?.apply(root);
  // All application UI copy is translated from static dictionaries. User and customer content is never auto-translated.

}

window.addEventListener('respondo:languagechange', () => {
  if (typeof route === 'function') route();
  else applyLanguage();
});

function languageChangeUrl(language, href = location.href) {
  const lang = ['fi','sv','en'].includes(language) ? language : 'en';
  const next = new URL(href, location.origin);
  // Feature page aliases represent a particular language and would otherwise
  // override the visitor's freshly selected locale.
  if (['/ominaisuudet','/features','/funktioner'].includes(next.pathname)) {
    next.pathname = lang === 'en' ? '/features' : lang === 'sv' ? '/funktioner' : '/ominaisuudet';
  }
  // Keep checkout plan, referral code, fragment and unrelated URL options.
  next.searchParams.set('lang', lang);
  return next.pathname + next.search + next.hash;
}

function bindLanguageSwitch() {
  try { localStorage.removeItem('respondo-lang'); } catch {}

  const setLanguage = (value) => {
    const lang = ['fi','sv','en'].includes(value) ? value : 'en';
    // Rewrite the current URL first: a stale ?lang=fi used to cancel
    // language-switch clicks on the contact, pricing and legal pages.
    const nextUrl = languageChangeUrl(lang);
    if (document.querySelector('meta[name="respondo-indexable-language"]') && lang!==currentLang()) {
      try { localStorage.setItem('respondo_lang',lang); } catch {}
      window.location.assign(nextUrl);
      return;
    }
    if (nextUrl !== location.pathname + location.search + location.hash) {
      history.replaceState(history.state, '', nextUrl);
    }
    localStorage.setItem('respondo_lang', lang);
    document.documentElement.lang = lang;
    // The shared setter emits respondo:languagechange and rerenders once.
    if (window.RespondoI18n?.setLanguage) window.RespondoI18n.setLanguage(lang);
    else route();
    // Anonymous visitors already persist the language in localStorage.
    // Only the authenticated dashboard needs to persist the preference server-side.
    if (location.pathname === '/app') {
      api('/api/auth/language', { method:'POST', body:JSON.stringify({ language:lang }) }).catch(() => {});
    }
  };

  document.querySelectorAll('[data-lang-select]').forEach((select) => {
    select.value = currentLang();
    if (select.dataset.bound === '1') return;
    select.dataset.bound = '1';
    select.addEventListener('change', () => setLanguage(select.value));
  });

  document.querySelectorAll('[data-lang-button]').forEach((button) => {
    if (button.dataset.bound === '1') return;
    button.dataset.bound = '1';
    button.addEventListener('click', () => setLanguage(button.getAttribute('data-lang-button')));
  });
}


function nav() {
  // Public header: official arrow, FI/SV/EN selector, and a direct sign-in link.
  return `<header class="nav">
    <div class="container navin public-simple-navin">
      ${logo()}
      <div class="navactions">${languageSwitch()}</div>
      <a class="public-header-login" href="/kirjaudu?lang=${currentLang()}">${appText('Kirjaudu','Logga in','Log in')}</a>
    </div>
  </header>`;
}


// The homepage CTA is shown in the sticky header only after its hero counterpart
// has scrolled behind the header. Scrolling back restores the uncluttered header.
// First-party hero actions must remain navigable even if another effects layer
// installs delegated navigation handlers. Modifier clicks preserve native behavior.
function bindHomeHeroActions() {
  document.querySelectorAll('.apple-home-page .apple-hero-actions a[data-respondo-hero-cta]').forEach((link) => {
    if (link.dataset.respondoHeroBound === '1') return;
    link.dataset.respondoHeroBound = '1';
    link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (link.target === '_blank' || link.hasAttribute('download')) return;
      let destination;
      try { destination = new URL(link.href, location.href); } catch { return; }
      if (destination.origin !== location.origin) return;
      event.preventDefault();
      window.location.assign(destination.href);
    });
  });
}

function socialAuthButtons(flow = 'signup', plan = '') {
  const googleLabel = flow === 'login'
    ? appText('Kirjaudu Googlella','Logga in med Google','Sign in with Google')
    : appText('Jatka Googlella','Fortsätt med Google','Continue with Google');
  const emailDivider = appText('tai sähköpostilla','eller med e-post','or with email');
  const signupParams = flow === 'signup' && plan ? '&plan=' + encodeURIComponent(plan) + '&lang=' + encodeURIComponent(currentLang()) : '';
  return `<div class="social-auth">
    <a class="social-auth-btn" href="/api/auth/oauth/google/start?flow=${flow}${signupParams}" aria-label="${googleLabel}">
      <span class="social-auth-icon google-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" role="img" aria-label="Google">
          <path fill="#4285F4" d="M21.6 12.23c0-.71-.06-1.4-.18-2.07H12v3.91h5.38a4.6 4.6 0 0 1-2 3.02v2.54h3.24c1.9-1.75 2.98-4.33 2.98-7.4Z"/>
          <path fill="#34A853" d="M12 22c2.7 0 4.98-.9 6.64-2.43l-3.24-2.54c-.9.6-2.05.96-3.4.96-2.61 0-4.82-1.76-5.61-4.13H3.04v2.62A10 10 0 0 0 12 22Z"/>
          <path fill="#FBBC05" d="M6.39 13.86A6.02 6.02 0 0 1 6.08 12c0-.65.11-1.28.31-1.86V7.52H3.04A10 10 0 0 0 2 12c0 1.61.38 3.14 1.04 4.48l3.35-2.62Z"/>
          <path fill="#EA4335" d="M12 6.01c1.47 0 2.78.5 3.82 1.49l2.88-2.88A9.65 9.65 0 0 0 12 2a10 10 0 0 0-8.96 5.52l3.35 2.62C7.18 7.77 9.39 6.01 12 6.01Z"/>
        </svg>
      </span>
      <span>${googleLabel}</span>
    </a>
    <div class="auth-divider"><span>${emailDivider}</span></div>
  </div>`;
}

function oauthErrorMessage() {
  const p = new URLSearchParams(location.search);
  const code = p.get('oauth_error');
  const providerKey = String(p.get('provider') || 'google').toLowerCase();
  const provider = providerKey === 'apple' ? 'Apple' : 'Google';
  if (!code) return '';
  const messages = {
    not_configured: `${provider}-kirjautuminen ei ole vielä käytettävissä. Voit jatkaa sähköpostilla.`,
    state: 'Kirjautumisistunto vanheni. Yritä uudelleen.',
    failed: `${provider}-kirjautuminen epäonnistui. Yritä uudelleen.`,
    no_account: 'Tällä tilillä ei ole vielä RESPONDO AI -käyttäjää. Luo tili ensin.',
    pending: 'Tili on luotu, mutta tilaus pitää vielä viimeistellä.',
  };
  return messages[code] || 'Kirjautuminen epäonnistui. Yritä uudelleen.';
}
function stickyProductNav() {
  return `<div class="product-subnav" aria-label="${esc(appText('Sivun osiot','Sidans avsnitt','Page sections'))}">
    <div class="container product-subnav-inner">
      <span class="subnav-title">RESPONDO AI</span>
      <nav class="home-swipe-nav" aria-label="${esc(appText('Etusivun osiot','Startsidesavsnitt','Homepage sections'))}">
        <a href="#how">${appText('Näin se toimii','Så fungerar det','How it works')}</a>
        <a href="#features">${appText('Ominaisuudet','Funktioner','Features')}</a>
        <a class="all-features-link" href="/ominaisuudet?lang=${currentLang()}">${appText('Katso kaikki ominaisuudet','Se alla funktioner','See all features')}</a>
        <a href="#calculator">${appText('Laske hyöty','Beräkna nyttan','Calculate value')}</a>
        <a href="#pricing">${appText('Hinnat','Priser','Pricing')}</a>
        <a href="mailto:info@respondoai.fi">${appText('Ota yhteyttä','Kontakta oss','Contact')}</a>
      </nav>
    </div>
  </div>`;
}

function premiumVisualSection() {
  return `<section class="section visual-showcase" id="features">
    <div class="container">
      <div class="section-kicker">Mitä saat</div>
      <div class="split-head">
        <h2>Vähemmän säätöä.<br><em>Enemmän vastauksia.</em></h2>
        <p>RESPONDO AI yhdistää tietopohjan, keskustelut ja jatkuvasti paranevan asiakaspalvelun yhteen näkymään.</p>
      </div>

      <div class="visual-grid">
        <article class="visual-card visual-card-large">
          <div class="visual-copy">
            <small>TIETOPOHJA</small>
            <h3>Kaikki olennainen yhdessä paikassa.</h3>
            <p>Hinnat, aukioloajat, palvelut ja omat kysymys–vastausparit pysyvät hallinnassa.</p>
          </div>
          <figure class="visual-frame knowledge-visual" aria-label="Tietopohjan esimerkkikuva">
            <svg viewBox="0 0 760 500" role="img" aria-hidden="true">
              <defs>
                <linearGradient id="softBg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#ffffff"/>
                  <stop offset="100%" stop-color="#ececee"/>
                </linearGradient>
                <filter id="shadowA"><feDropShadow dx="0" dy="18" stdDeviation="22" flood-opacity=".12"/></filter>
              </defs>
              <rect width="760" height="500" rx="40" fill="url(#softBg)"/>
              <rect x="54" y="52" width="652" height="396" rx="28" fill="#fff" stroke="#d9d9dc" filter="url(#shadowA)"/>
              <rect x="84" y="88" width="138" height="18" rx="9" fill="#1d1d1f"/>
              <rect x="84" y="124" width="250" height="10" rx="5" fill="#c8c8cc"/>
              <g fill="#f5f5f7" stroke="#e4e4e7">
                <rect x="84" y="170" width="592" height="66" rx="16"/>
                <rect x="84" y="250" width="592" height="66" rx="16"/>
                <rect x="84" y="330" width="592" height="66" rx="16"/>
              </g>
              <g fill="#1d1d1f">
                <rect x="108" y="193" width="92" height="10" rx="5"/>
                <rect x="108" y="273" width="120" height="10" rx="5"/>
                <rect x="108" y="353" width="84" height="10" rx="5"/>
              </g>
              <g fill="#b9b9bd">
                <rect x="226" y="193" width="265" height="10" rx="5"/>
                <rect x="254" y="273" width="300" height="10" rx="5"/>
                <rect x="218" y="353" width="238" height="10" rx="5"/>
              </g>
              <g fill="#1d1d1f">
                <circle cx="638" cy="203" r="14"/>
                <circle cx="638" cy="283" r="14"/>
                <circle cx="638" cy="363" r="14"/>
              </g>
              <g stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none">
                <path d="M631 203l5 5 9-11"/>
                <path d="M631 283l5 5 9-11"/>
                <path d="M631 363l5 5 9-11"/>
              </g>
            </svg>
          </figure>
        </article>

        <article class="visual-card">
          <div class="visual-copy">
            <small>KESKUSTELUT</small>
            <h3>Näet, mitä asiakkaat oikeasti kysyvät.</h3>
          </div>
          <figure class="visual-frame chat-visual" aria-label="Keskustelun esimerkkikuva">
            <svg viewBox="0 0 560 420" role="img" aria-hidden="true">
              <rect width="560" height="420" rx="34" fill="#f2f2f4"/>
              <rect x="48" y="48" width="464" height="324" rx="28" fill="#fff" stroke="#dddddf"/>
              <circle cx="88" cy="88" r="16" fill="#1d1d1f"/>
              <rect x="116" y="78" width="102" height="9" rx="5" fill="#1d1d1f"/>
              <rect x="116" y="96" width="72" height="7" rx="4" fill="#c1c1c5"/>
              <rect x="172" y="148" width="300" height="54" rx="18" fill="#1d1d1f"/>
              <rect x="194" y="169" width="214" height="10" rx="5" fill="#fff" opacity=".92"/>
              <rect x="84" y="228" width="326" height="82" rx="20" fill="#f2f2f4"/>
              <rect x="108" y="252" width="212" height="9" rx="5" fill="#5f5f64"/>
              <rect x="108" y="272" width="254" height="9" rx="5" fill="#b0b0b5"/>
              <circle cx="474" cy="334" r="15" fill="#1d1d1f"/>
            </svg>
          </figure>
        </article>

        <article class="visual-card">
          <div class="visual-copy">
            <small>KEHITYS</small>
            <h3>Kun vastaan tulee uusi kysymys, lisäät vastauksen kerran.</h3>
          </div>
          <figure class="visual-frame analytics-visual" aria-label="Analytiikan esimerkkikuva">
            <svg viewBox="0 0 560 420" role="img" aria-hidden="true">
              <rect width="560" height="420" rx="34" fill="#eeeeef"/>
              <rect x="50" y="54" width="460" height="312" rx="26" fill="#fff" stroke="#d9d9dc"/>
              <rect x="82" y="88" width="126" height="12" rx="6" fill="#1d1d1f"/>
              <rect x="82" y="118" width="72" height="8" rx="4" fill="#c4c4c7"/>
              <g transform="translate(84 164)">
                <rect x="0" y="92" width="42" height="48" rx="10" fill="#d3d3d6"/>
                <rect x="62" y="68" width="42" height="72" rx="10" fill="#bcbcc1"/>
                <rect x="124" y="42" width="42" height="98" rx="10" fill="#9d9da2"/>
                <rect x="186" y="16" width="42" height="124" rx="10" fill="#747479"/>
                <rect x="248" y="0" width="42" height="140" rx="10" fill="#1d1d1f"/>
              </g>
              <rect x="390" y="174" width="84" height="34" rx="17" fill="#1d1d1f"/>
              <rect x="410" y="187" width="44" height="8" rx="4" fill="#fff"/>
            </svg>
          </figure>
        </article>
      </div>
    </div>
  </section>`;
}

function uiText(fi, sv, en) {
  const lang = currentLang();
  return lang === 'sv' ? sv : lang === 'en' ? en : fi;
}

function contactSection() {
  return `<section class="section contact-section" id="contact">
    <div class="container">
      <div class="contact-shell">
        <div>
          <div class="section-kicker">${uiText('Ota yhteyttä','Kontakta oss','Contact')}</div>
          <h2>${uiText('Jäikö jotain mieleen?','Har du fortfarande en fråga?','Still have a question?')}<br><em>${uiText('Laita meille viestiä.','Skicka ett meddelande till oss.','Send us a message.')}</em></h2>
        </div>
        <div class="contact-actions">
          <button class="contact-form-toggle" id="contactFormToggle" type="button" aria-expanded="false">
            ${uiText('Avaa yhteydenottolomake','Öppna kontaktformuläret','Open contact form')}
            <span>＋</span>
          </button>
          <form class="home-contact-form" id="homeContactForm" hidden>
            <label>
              <span>${uiText('Nimi','Namn','Name')}</span>
              <input name="name" type="text" autocomplete="name" maxlength="120" required placeholder="${uiText('Nimesi','Ditt namn','Your name')}">
            </label>
            <label>
              <span>${uiText('Sähköposti','E-post','Email')}</span>
              <input name="email" type="email" autocomplete="email" maxlength="220" required placeholder="${uiText('sinä@yritys.fi','du@foretag.fi','you@company.com')}">
            </label>
            <label>
              <span>${uiText('Viesti','Meddelande','Message')}</span>
              <textarea name="message" rows="5" maxlength="2000" required placeholder="${uiText('Kirjoita viestisi tähän…','Skriv ditt meddelande här…','Write your message here…')}"></textarea>
            </label>
            <button class="btn ink home-contact-submit" type="submit">
              ${uiText('Lähetä viesti','Skicka meddelande','Send message')} <span>→</span>
            </button>
            <div class="home-contact-status" id="homeContactStatus" role="status" aria-live="polite"></div>
          </form>
          <p>RESPONDO AI · ${uiText('Suomi','Finland','Finland')}</p>
          <a class="btn ink" href="/tilaus">${uiText('Kokeile 7 päivää ilmaiseksi','Prova gratis i 7 dagar','Try free for 7 days')}</a>
        </div>
      </div>
    </div>
  </section>`;
}

function contactPage() {
  const demoRequest = new URLSearchParams(location.search).get('intent') === 'demo';
  const demoIntro = appText(
    'Kerro yrityksesi verkkosivun osoite. Voimme valmistella esittelyn sivustollasi näkyvien tietojen perusteella. Pyynnön lähettäminen ei sido tilaukseen.',
    'Ange adressen till företagets webbplats. Vi kan förbereda en demonstration med hjälp av uppgifter som finns på er webbplats. Förfrågan är inte bindande.',
    'Enter your company website. We can prepare a demonstration using information publicly available on your site. Your request does not obligate you to subscribe.'
  );
  return `<div class="contact-page">${nav()}<main style="padding:clamp(70px,9vw,130px) 0 110px;min-height:65vh;background:#f8fafc"><div class="container" style="max-width:1050px">
    <div class="section-kicker">${appText('YHTEYSTIEDOT','KONTAKT','CONTACT')}</div>
    <h1 style="font-size:clamp(38px,6vw,68px);letter-spacing:-.05em;line-height:1.1;margin:14px 0 20px">${demoRequest
      ? appText('Pyydä esittely omalle verkkosivullesi','Be om en demo för er webbplats','Request a demo for your website')
      : appText('Miten voimme auttaa?','Hur kan vi hjälpa dig?','How can we help?')}</h1>
    <p style="font-size:clamp(16px,2vw,20px);color:#64748b;line-height:1.7;max-width:670px;margin-bottom:44px">${demoRequest?demoIntro:appText('Kysyttävää Respondo AI:sta, tilauksista tai käyttöönotosta? Lähetä meille viesti.','Frågor om Respondo AI, abonnemang eller installation? Skicka ett meddelande.','Questions about Respondo AI, subscriptions or setup? Send us a message.')}</p>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:24px;align-items:start">
      <section style="background:white;border:1px solid #e2e8f0;border-radius:24px;padding:clamp(24px,4vw,40px);box-shadow:0 14px 35px rgba(15,23,42,.04)"><h2 style="font-size:23px;margin:0 0 16px">${demoRequest?appText('Pyydä yrityskohtainen demo','Begär en företagsanpassad demo','Request a tailored demo'):appText('Lähetä viesti','Skicka meddelande','Send a message')}</h2>
        <form class="home-contact-form" id="homeContactForm" style="display:grid;gap:17px">
          <label><span>${appText('Nimi','Namn','Name')}</span><input name="name" type="text" autocomplete="name" maxlength="120" required></label>
          <label><span>${appText('Sähköposti','E-post','Email')}</span><input name="email" type="email" autocomplete="email" maxlength="220" required></label>
          ${demoRequest ? `<label><span>${appText('Yrityksen verkkosivu','Företagets webbplats','Company website')}</span><input name="website" type="text" inputmode="url" autocomplete="url" maxlength="255" placeholder="https://yritys.fi" required aria-describedby="demoWebsiteHint"></label>
          <p id="demoWebsiteHint" class="demo-website-hint">${appText('Voit kirjoittaa myös pelkän osoitteen, esimerkiksi yritys.fi.','Du kan också ange bara adressen, till exempel foretag.fi.','You can also enter just the domain, for example company.fi.')}</p>
          <label><span>${appText('Yrityksen logo (valinnainen)','Företagets logotyp (valfritt)','Company logo (optional)')}</span><input name="demoLogo" type="file" accept="image/png,image/jpeg,image/webp"><small>${appText('PNG, JPG tai WebP, enintään 500 kt.','PNG, JPG eller WebP, högst 500 kB.','PNG, JPG or WebP, up to 500 KB.')}</small></label>
          <label><span>${appText('Botin nimi (valinnainen)','Bottens namn (valfritt)','Bot name (optional)')}</span><input name="demoBotName" maxlength="60" placeholder="AI-assistent"></label>
          <label><span>${appText('Tervehdysviesti (valinnainen)','Hälsningsmeddelande (valfritt)','Greeting (optional)')}</span><textarea name="demoGreeting" rows="2" maxlength="220" placeholder="${appText('Hei! Miten voin auttaa?','Hej! Hur kan jag hjälpa?','Hi! How can I help?')}"></textarea></label>
          <label><span>${appText('Botin vastaustyyli','Bottens svarsstil','Bot response style')}</span><select name="demoTone"><option value="">${appText('Ei erityistä toivetta','Inget särskilt önskemål','No preference')}</option><option value="friendly">${appText('Luonteva ja ystävällinen','Naturlig och vänlig','Natural and friendly')}</option><option value="direct">${appText('Selkeä ja suora','Tydlig och direkt','Clear and direct')}</option><option value="professional">${appText('Asiallinen ja ammattimainen','Saklig och professionell','Professional')}</option><option value="sales">${appText('Palveluhenkinen ja myynnillinen','Service- och säljinriktad','Helpful and sales-oriented')}</option></select></label>
          <label><span>${appText('Botin päätehtävä (valinnainen)','Bottens huvuduppgift (valfritt)','Primary goal (optional)')}</span><select name="demoGoal"><option value="">${appText('Valitse halutessasi','Välj om du vill','Select if desired')}</option><option value="support">${appText('Asiakaskysymyksiin vastaaminen','Kundfrågor','Customer questions')}</option><option value="leads">${appText('Yhteydenottojen kerääminen','Samla leads','Lead capture')}</option><option value="booking">${appText('Ajanvaraukset','Bokningar','Bookings')}</option><option value="all">${appText('Kaikki edellä mainitut','Alla ovanstående','All of the above')}</option></select></label>
          <label><span>${appText('Mitä haluat botin osaavan?','Vad ska botten kunna svara på?','What should the bot be able to answer?')} <small>${appText('(valinnainen)','(valfritt)','(optional)')}</small></span><textarea name="message" rows="4" maxlength="1000" placeholder="${appText('Esim. hinnat, palvelut ja ajanvaraus','T.ex. priser, tjänster och bokningar','e.g. pricing, services and bookings')}"></textarea></label>
          <p class="demo-request-privacy">${appText('Käytämme lähettämiäsi tietoja vain yhteydenottoosi vastaamiseen ja demon valmisteluun.','Vi använder dina uppgifter endast för att besvara förfrågan och förbereda demon.','We use the information you provide only to respond to your request and prepare the demo.')}</p>` : `<label><span>${appText('Viesti','Meddelande','Message')}</span><textarea name="message" rows="6" maxlength="2000" required></textarea></label>`}
          <button class="btn ink home-contact-submit" type="submit">${demoRequest?appText('Lähetä demopyyntö','Skicka demoförfrågan','Send demo request'):appText('Lähetä viesti','Skicka meddelande','Send message')} →</button>
          <div class="home-contact-status" id="homeContactStatus" role="status" aria-live="polite"></div>
        </form>
      </section>
      <aside style="background:white;border:1px solid #e2e8f0;border-radius:24px;padding:clamp(24px,4vw,40px)"><h2 style="font-size:23px;margin:0 0 22px">${appText('Ota yhteyttä','Kontakta oss','Get in touch')}</h2>
        <p style="color:#64748b;font-size:13px;margin:0 0 8px">${appText('Sähköposti','E-post','Email')}</p><a style="font-size:18px;overflow-wrap:anywhere;color:#2563eb" href="mailto:${esc(cfg.supportEmail)}">${esc(cfg.supportEmail)}</a>
        <p style="color:#64748b;font-size:13px;margin:30px 0 8px">${appText('Sijainti','Plats','Location')}</p><p style="font-weight:650;margin:0">${appText('Suomi','Finland','Finland')}</p>
        <div style="border-top:1px solid #e2e8f0;margin:30px 0"></div><p style="line-height:1.7;color:#64748b">${appText('Voit myös tutustua usein kysyttyihin kysymyksiin ja palvelun ominaisuuksiin.','Du kan också läsa om tjänstens funktioner.','You can also explore the service features.')}</p>
        <a class="btn ghost" href="/ominaisuudet?lang=${currentLang()}">${appText('Tutustu ominaisuuksiin','Se funktionerna','Explore features')} →</a>
      </aside>
    </div>
  </div></main>${footer()}</div>`;
}

function footer() {
  return `<footer class="footer compact-legal-footer"><div class="container"><nav aria-label="${appText("Lakiasiat","Juridik","Legal")}" style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:12px 20px;font-size:12px">
    <a href="/yritystiedot?lang=${currentLang()}">${appText("Yritystiedot","Företagsuppgifter","Company information")}</a>
    <a href="/kayttoehdot?lang=${currentLang()}">${appText("Käyttöehdot","Användarvillkor","Terms of Service")}</a>
    <a href="/tietosuoja?lang=${currentLang()}">${appText("Tietosuojaseloste","Integritetspolicy","Privacy Policy")}</a>
    <a href="/evasteet?lang=${currentLang()}">${appText("Evästeet","Cookies","Cookies")}</a>
    <button type="button" class="cookie-settings-link" onclick="window.openRespondoCookieSettings?.()">${appText("Evästeasetukset","Cookieinställningar","Cookie Settings")}</button>
    <a href="/dpa?lang=${currentLang()}">${appText("Tietojenkäsittely","Personuppgiftsbehandling","Data Processing")}</a>
    <a href="/tietoturva?lang=${currentLang()}">${appText("Tietoturva","Informationssäkerhet","Security")}</a>
    <a href="mailto:${esc(cfg.supportEmail)}">${esc(cfg.supportEmail)}</a>
    </nav><div class="legalbar"><span>© ${new Date().getFullYear()} RESPONDO AI · ${appText("Kaikki oikeudet pidätetään.","Alla rättigheter förbehållna.","All rights reserved.")}</span></div></div></footer>`;
}

function heroVisual() {
  return `<div class="signal-console" aria-label="RESPONDO AI käyttöliittymäesimerkki">
    <div class="console-top">
      <div class="console-brand"><span class="pulse"></span> RESPONDO AI / PÄÄLLÄ</div>
      <div class="console-time">24/7</div>
    </div>
    <div class="console-grid">
      <aside class="console-rail">
        <span class="rail-label">HALLINTA</span>
        <div class="rail-item active"><i></i> Vastaukset</div>
        <div class="rail-item"><i></i> Tietopohja</div>
        <div class="rail-item"><i></i> Epävarmat</div>
        <div class="rail-item"><i></i> Asennus</div>
        <div class="rail-spacer"></div>
        <div class="rail-health"><span></span> Järjestelmä aktiivinen</div>
      </aside>
      <div class="console-main">
        <div class="console-header">
          <div>
            <small>ASIAKASPALVELU</small>
            <h3>Vastaukset perustuvat yrityksesi antamiin tietoihin.</h3>
          </div>
          <span class="verified">✓ tieto löytyi</span>
        </div>
        <div class="conversation">
          <div class="msg customer">
            <div class="msg-meta">ASIAKAS · 22:43</div>
            Paljonko huolto maksaa ja palveletteko myös viikonloppuna?
          </div>
          <div class="answer-card">
            <div class="answer-head">
              <span class="mini-mark">R</span>
              <b>YRITYKSESI</b>
              <span class="confidence">Tieto löytyi</span>
            </div>
            <p>Perushuolto alkaa 89 eurosta. Lauantaisin palvelemme klo 10–14.</p>
            <div class="source-line"><span>01</span> Hinnasto / Aukioloajat</div>
          </div>
          <div class="msg customer muted-msg">
            <div class="msg-meta">ASIAKAS · 22:44</div>
            Voitteko luvata valmistumisen huomiseksi?
          </div>
          <div class="handoff-card">
            <span class="handoff-icon">↳</span>
            <div><b>Tähän ei löydy varmaa vastausta.</b><small>Kysymys ohjataan sinulle vastattavaksi.</small></div>
          </div>
        </div>
        <div class="console-stats">
          <div><b>24/7</b><span>verkossa</span></div>
          <div><b>1</b><span>hallintapaneeli</span></div>
          <div><b>1</b><span>oma tietopohja</span></div>
        </div>
      </div>
    </div>
  </div>`;
}

function workflow() {
  return `<section class="section workflow" id="how">
    <div class="container">
      <div class="section-kicker">Tuote</div>
      <div class="split-head">
        <h2>Lisää tiedot kerran.<br><em>RESPONDO hoitaa toistuvat kysymykset.</em></h2>
        <p>Lisää hinnat, palvelut, aukioloajat ja omat vastaukset. Botti käyttää niitä asiakkaiden kysymyksiin vastaamiseen.</p>
      </div>
      <div class="flowline">
        <article class="flowstep">
          <div class="flow-num">01</div>
          <div class="flow-glyph">＋</div>
          <h3>Lisää yrityksesi tieto</h3>
          <p>Hinnat, palvelut, aukioloajat ja omat kysymys–vastausparit.</p>
        </article>
        <article class="flowstep">
          <div class="flow-num">02</div>
          <div class="flow-glyph">⌁</div>
          <h3>Asiakas kysyy</h3>
          <p>Luonnollisesti. Omilla sanoillaan.</p>
        </article>
        <article class="flowstep">
          <div class="flow-num">03</div>
          <div class="flow-glyph">↳</div>
          <h3>Asiakas saa vastauksen</h3>
          <p>Jos varmaa tietoa ei löydy, kysymys ohjataan sinulle eikä vastausta keksitä.</p>
        </article>
      </div>
    </div>
  </section>`;
}

function controlSection() {
  return `<section class="section control" id="control">
    <div class="container control-grid">
      <div class="control-copy">
        <div class="section-kicker light">Tietopohja</div>
        <h2>Sinun tietosi.<br><em>Asiakkaalle oikea vastaus.</em></h2>
        <p>Sinä päätät, mitä yrityksestäsi kerrotaan. Muutokset päivittyvät botille yhdestä paikasta.</p>
        <div class="control-list">
          <div><span>01</span><b>Helppo ylläpitää</b><small>Muuta tietoa yhdestä paikasta.</small></div>
          <div><span>02</span><b>Ei arvailua</b><small>Puuttuva tieto ei muutu keksityksi vastaukseksi.</small></div>
          <div><span>03</span><b>Helppo asentaa</b><small>Yksi asennusrivi verkkosivulle.</small></div>
        </div>
      </div>
      <div class="truth-card">
        <div class="truth-top"><span>4 HYVÄKSYTTYÄ TIETOA</span><span class="truth-status">AJAN TASALLA</span></div>
        <div class="truth-title">Hyväksytty tietopohja</div>
        <div class="knowledge-row"><span class="k-index">01</span><div><b>Hinnoittelu</b><small>Respondo AI 99 €/kk</small></div><i>✓</i></div>
        <div class="knowledge-row"><span class="k-index">02</span><div><b>Aukioloajat</b><small>Ma–Pe 08:00–17:00</small></div><i>✓</i></div>
        <div class="knowledge-row"><span class="k-index">03</span><div><b>Toimialue</b><small>Suomi</small></div><i>✓</i></div>
        <div class="knowledge-row"><span class="k-index">04</span><div><b>Poikkeustilanteet</b><small>Ohjaa yhteydenottoon</small></div><i>✓</i></div>
        <div class="truth-footer"><span>Viimeksi päivitetty</span><b>juuri nyt</b></div>
      </div>
    </div>
  </section>`;
}

function proofStrip() {
  return `<section class="proof-strip">
    <div class="container proof-grid">
      <div><span>VASTAA</span><b>24/7</b><small>asiakkaillesi</small></div>
      <div><span>PERUSTUU</span><b>sinun hallinnassa</b><small>aina</small></div>
      <div><span>ALKAEN</span><b>99 € / kk</b></div>
      <div><span>KOKEILU</span><b>7 päivää</b><small>maksutta</small></div>
    </div>
  </section>`;
}

function researchStatsSection() {
  return `<section class="section research-stats" id="research">
    <div class="container">
      <div class="section-kicker">Miksi nopeus ratkaisee</div>
      <div class="split-head research-head">
        <h2>Asiakas ei halua odottaa.<br><em>Nopea vastaus näkyy kokemuksessa.</em></h2>
        <p>Alla olevat luvut perustuvat julkaistuihin tutkimuksiin ja raportteihin. Lähde, vuosi ja tutkimuskonteksti näkyvät jokaisen luvun yhteydessä.</p>
      </div>

      <div class="research-grid">
        <article class="research-stat research-stat-dark">
          <span class="research-number">23%</span>
          <h3>ei vastannut verkkoliidiin lainkaan</h3>
          <p>Harvard Business Review’n auditissa 2 241 yhdysvaltalaisesta yrityksestä lähes joka neljäs ei vastannut testiliidiin 30 päivän aikana.</p>
          <a href="https://hbr.org/2011/03/the-short-life-of-online-sales-leads" target="_blank" rel="noopener noreferrer">Harvard Business Review · 2011 <span>↗</span></a>
        </article>

        <article class="research-stat">
          <span class="research-number">37%</span>
          <h3>vastasi ensimmäisen tunnin aikana</h3>
          <p>Samassa HBR-auditissa vain 37 % yrityksistä reagoi verkkoliidiin tunnin sisällä. Erillisessä 1,25 miljoonan liidin analyysissä alle tunnissa yhteyttä ottaneet olivat lähes 7× todennäköisempiä kvalifioimaan liidin kuin myöhemmin vastanneet.</p>
          <a href="https://hbr.org/2011/03/the-short-life-of-online-sales-leads" target="_blank" rel="noopener noreferrer">Harvard Business Review · 2011 <span>↗</span></a>
        </article>

        <article class="research-stat">
          <span class="research-number">77%</span>
          <h3>odottaa välitöntä vuorovaikutusta</h3>
          <p>Salesforcen asiakastutkimuksen mukaan 77 % asiakkaista odottaa voivansa olla vuorovaikutuksessa yrityksen kanssa heti yhteydenottohetkellä.</p>
          <a href="https://www.salesforce.com/eu/service/digital-customer-engagement-platform/what-is-customer-engagement/" target="_blank" rel="noopener noreferrer">Salesforce · customer research <span>↗</span></a>
        </article>

        <article class="research-stat">
          <span class="research-number">74%</span>
          <h3>odottaa asiakaspalvelua 24/7</h3>
          <p>Zendesk CX Trends 2026 -tutkimuksessa 74 % kuluttajista sanoi AI:n nostaneen odotuksen siitä, että asiakaspalvelu on saatavilla vuorokauden ympäri.</p>
          <a href="https://cxtrends.zendesk.com/" target="_blank" rel="noopener noreferrer">Zendesk CX Trends · 2026 <span>↗</span></a>
        </article>

        <article class="research-stat research-stat-wide">
          <div>
            <span class="research-number">86%</span>
            <h3>pitää nopeutta ja oikeaa ratkaisua ostopäätökseen vaikuttavana</h3>
          </div>
          <div>
            <p>Zendesk raportoi yli 11 000 kuluttajan ja yritysjohtajan aineistosta 22 maassa, että 86 % kuluttajista sanoo palvelun reagointinopeuden ja oikean ratkaisun vaikuttavan vahvasti heidän ostohalukkuuteensa.</p>
            <a href="https://www.zendesk.com/newsroom/press-releases/contextual-intelligence-becomes-the-new-standard-for-exceptional-customer-experience-in-2026/" target="_blank" rel="noopener noreferrer">Zendesk · CX Trends 2026 <span>↗</span></a>
          </div>
        </article>
      </div>

      <div class="research-note">
        <span>HUOM</span>
        <p>HBR:n lead response -tutkimus on vuodelta 2011 ja tehtiin Yhdysvalloissa, joten sitä ei esitetä nykyisten suomalaisyritysten suorana keskiarvona. Se kertoo mitatusta yhteydestä vastausnopeuden ja liidin kvalifioinnin välillä.</p>
      </div>
    </div>
  </section>`;
}

function calculatorSection() {
  return `<section class="section value-calculator" id="calculator">
    <div class="container">
      <div class="section-kicker">Mitä yksi menetetty yhteydenotto voi maksaa?</div>
      <div class="split-head calculator-head">
        <h2>Paljonko rahaa voi jäädä pöydälle,<br><em>jos asiakkaalle ei vastata?</em></h2>
        <p>Säädä työn arvo ja päivässä vastaamatta jäävien yhteydenottojen määrä. Laske itse näyttää niiden potentiaalisen myyntiarvon.</p>
      </div>

      <div class="calculator-shell">
        <div class="calculator-controls">
          <div class="calc-control">
            <div class="calc-control-head">
              <div>
                <small>KESKIMÄÄRÄINEN KAUPPA</small>
                <b>Paljonko yksi asiakas tuo keskimäärin?</b>
              </div>
              <output id="jobValueOutput">500 €</output>
            </div>
            <input id="jobValueSlider" class="premium-range" type="range" min="0" max="10000" step="50" value="500" aria-label="Työn arvo euroina">
            <div class="range-labels"><span>0 €</span><span>10 000 €</span></div>
          </div>

          <div class="calc-control">
            <div class="calc-control-head">
              <div>
                <small>ILMAN VASTAUSTA / PÄIVÄ</small>
                <b>Montako yhteydenottoa jää ilman vastausta?</b>
              </div>
              <output id="missedOutput">3</output>
            </div>
            <input id="missedSlider" class="premium-range" type="range" min="0" max="100" step="1" value="3" aria-label="Vastaamattomat yhteydenotot päivässä">
            <div class="range-labels"><span>0</span><span>100</span></div>
          </div>
        </div>

        <div class="calculator-result">
          <small>MAHDOLLINEN ARVO / 30 PÄIVÄÄ</small>
          <div class="calc-main-value" id="monthlyValue">45 000 €</div>
          <div class="calc-result-grid">
            <div><span>Päivässä</span><b id="dailyValue">1 500 €</b></div>
            <div><span>Vuodessa</span><b id="yearlyValue">547 500 €</b></div>
            <div><span>RESPONDO AI</span><b>${cfg.monthlyNet || 99} € / kk</b></div>
          </div>
          <p>Laskelma on suuntaa-antava. Se näyttää yhteydenottojen arvon tilanteessa, jossa jokainen niistä vastaisi yhtä keskimääräistä kauppaa. Todellinen tulos riippuu siitä, kuinka moni yhteydenotto muuttuu asiakkaaksi.</p>
        </div>
      </div>
    </div>
  </section>`;
}

function pricingSection() {
  const features = [
    appText('AI-asiakaspalvelija 24/7','AI-kundservice dygnet runt','24/7 AI customer service'),
    appText('Suomi, ruotsi ja englanti','Finska, svenska och engelska','Finnish, Swedish and English'),
    appText('Yrityskohtainen tietopohja ja verkkosivun tietojen tuonti','Företagsspecifik kunskapsbas och webbimport','Company knowledge base and website import'),
    appText('Yhteydenotot, liidit ja ajanvarauspyynnöt','Kontaktförfrågningar, leads och bokningsförfrågningar','Enquiries, leads and booking requests'),
    appText('Tiimikäyttö ja keskusteluhistoria','Teamarbete och konversationshistorik','Team access and conversation history'),
    appText('Tarjouspyyntöjen käsittely','Hantering av offertförfrågningar','Quote request management'),
    appText('Hallintapaneelin AI Assistant','Kontrollpanelens AI Assistant','Dashboard AI Assistant')
  ];
  return `<section class="section pricing-section" id="pricing"><div class="container">
    <div class="section-kicker">${appText('Hinta','Pris','Pricing')}</div>
    <div class="split-head"><h2>${appText('Yksi tilaus. Kaikki ydintoiminnot.','Ett abonnemang. Alla kärnfunktioner.','One subscription. All core capabilities.')}</h2><p>${appText('Valitse kuukausi- tai vuosilaskutus. Samojen ydintoimintojen käyttö sisältyy molempiin.','Välj månads- eller årsbetalning. Samma kärnfunktioner ingår i båda.','Choose monthly or annual billing. Both include the same core capabilities.')}</p></div>
    <div class="pricing-wrap" style="grid-template-columns:minmax(0,560px);justify-content:center">
      <article class="price-card featured pricing-choice-card" data-plan-code="respondo" data-monthly-price="99 €" data-yearly-monthly-price="79 €" data-monthly-note="${appText('Sis. ALV Suomessa · Kuukausilaskutus','Inkl. moms i Finland · Månadsvis fakturering','Includes VAT in Finland · Monthly billing')}" data-yearly-note="${appText('948 € laskutetaan kerran vuodessa · Sis. ALV Suomessa','948 € faktureras en gång per år · Inkl. moms i Finland','€948 billed once per year · Includes VAT in Finland')}"><div class="price-top"><span>RESPONDO AI</span></div><h3>Respondo AI</h3>
        <div class="pricing-billing-switch" role="group" aria-label="${appText('Laskutusjakso','Faktureringsperiod','Billing period')}"><button type="button" class="btn pricing-period-option is-active" data-billing-period="monthly" aria-pressed="true">${appText('Kuukausi','Månad','Monthly')}</button><button type="button" class="btn pricing-period-option" data-billing-period="yearly" aria-pressed="false">${appText('Vuosi −20 %','År −20 %','Annual −20 %')}</button></div><div class="pricevalue"><span data-plan-price>99 €</span><small>${appText('/kk','/mån','/month')}</small></div>
        <p class="pricing-billing-note" data-plan-note>${appText('Sis. ALV Suomessa · Kuukausilaskutus','Inkl. moms i Finland · Månadsvis fakturering','Includes VAT in Finland · Monthly billing')}</p><p>${appText('Vuositilauksella 79 €/kk, säästä 240 €/vuosi.','Årsabonnemang 79 €/mån, spara 240 €/år.','Annual plan €79/month equivalent, save €240/year.')}</p><div class="price-rule"></div>
        <ul>${features.map(x=>`<li>${x}</li>`).join('')}</ul><div class="price-rule"></div>
        <div class="price-actions"><a class="btn price-btn pricing-select-btn" href="/tilaus?plan=respondo_monthly&amp;lang=${currentLang()}">${appText('Kokeile ilmaiseksi','Prova gratis','Try free')} →</a><a class="pricing-feature-link" href="/demo?lang=${currentLang()}">${appText('Varaa demo','Boka demo','Book a demo')} →</a><a class="pricing-feature-link" href="/ominaisuudet?lang=${currentLang()}">${appText('Katso ominaisuudet','Se funktioner','See features')} →</a></div>
      </article></div></div></section>`;
}
function bindPricingPeriodSwitch() {
  document.querySelectorAll('#app .pricing-section').forEach((section) => {
    const controls = Array.from(section.querySelectorAll('.pricing-period-option'));
    if (!controls.length) return;
    const update = (period) => {
      const yearly = period === 'yearly';
      for (const control of controls) {
        const active = control.dataset.billingPeriod === period;
        control.classList.toggle('is-active',active);
        control.setAttribute('aria-pressed',String(active));
      }
      section.querySelectorAll('.pricing-choice-card').forEach((card) => {
        const price = yearly ? card.dataset.yearlyMonthlyPrice : card.dataset.monthlyPrice;
        const display = card.querySelector('[data-plan-price]');
        const note = card.querySelector('[data-plan-note]');
        const link = card.querySelector('.pricing-select-btn');
        if (display) display.textContent = price;
        if (note) note.textContent = yearly ? card.dataset.yearlyNote : card.dataset.monthlyNote;
        if (link) {
          const params = new URLSearchParams({plan:card.dataset.planCode + (yearly ? '_yearly' : '_monthly'),lang:currentLang()});
          const referral = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('ref') : null;
          if (referral) params.set('ref', referral);
          link.href = '/tilaus?' + params.toString();
        }
      });
    };
    controls.forEach((control) => control.addEventListener('click',() => update(control.dataset.billingPeriod)));
    update('monthly');
  });
}


function cinematicConversationScene() {
  return `<section class="cinema-conversation" aria-label="RESPONDO keskusteluesimerkki">
    <div class="cinema-stage">
      <div class="cinema-orbit orbit-a"></div>
      <div class="cinema-orbit orbit-b"></div>
      <div class="cinema-kicker">01 / ASIAKAS KYSYY</div>
      <div class="cinema-word">KYSYMYS</div>
      <div class="cinema-phone" aria-hidden="true">
        <div class="cinema-phone-top"><span></span><b>YRITYKSESI</b><i>24/7</i></div>
        <div class="cinema-chat">
          <div class="cinema-bubble customer">Paljonko huoltokäynti maksaa?</div>
          <div class="cinema-typing"><i></i><i></i><i></i></div>
          <div class="cinema-bubble bot">Perushuolto alkaa 89 eurosta. Haluatko myös vapaat ajat?</div>
          <div class="cinema-status"><span></span> vastaus löytyi yrityksen tiedoista</div>
        </div>
      </div>
      <div class="cinema-float float-a"><small>ASIAKAS</small><b>22:48</b><span>kysymys tuli juuri</span></div>
      <div class="cinema-float float-b"><small>VASTAUS</small><b>&lt; 1 s</b><span>vastaus heti</span></div>
      <div class="cinema-float float-c"><small>TIETO</small><b>✓</b><span>tieto löytyy</span></div>
      <a class="cinema-next" href="#how">vieritä alas <span>↓</span></a>
    </div>
  </section>`;
}

function horizontalProductStory() {
  return `<section class="story-horizontal" id="how">
    <div class="story-sticky">
      <div class="story-progress"><i></i></div>
      <div class="story-counter"><span id="storyCurrent">01</span><b>/ 03</b></div>
      <div class="story-track">
        <article class="story-panel story-panel-one">
          <div class="story-panel-copy">
            <small>01 / LISÄÄ YRITYKSESI TIEDOT</small>
            <h2>Kerro, mitä<br><em>asiakkaalle saa vastata.</em></h2>
          </div>
          <div class="story-visual knowledge-machine" aria-hidden="true">
            <div class="km-back"></div>
            <div class="km-window">
              <div class="km-bar"><span></span><span></span><span></span><b>TIETOPOHJA</b></div>
              <div class="km-row"><i>01</i><div><small>HINNAT</small><b>Huolto alkaen 89 €</b></div><span>✓</span></div>
              <div class="km-row"><i>02</i><div><small>AUKIOLO</small><b>Ma–Pe 08–17</b></div><span>✓</span></div>
              <div class="km-row"><i>03</i><div><small>TOIMIALUE</small><b>Pirkanmaa</b></div><span>✓</span></div>
            </div>
            <div class="km-chip chip-1">HINTA</div>
            <div class="km-chip chip-2">PALVELUT</div>
            <div class="km-chip chip-3">AUKIOLO</div>
          </div>
        </article>

        <article class="story-panel story-panel-two">
          <div class="story-panel-copy">
            <small>02 / ASIAKAS KYSYY OMILLA SANOILLAAN</small>
            <h2>Niin kuin ihmiset<br><em>oikeasti kysyvät.</em></h2>
          </div>
          <div class="story-visual message-space" aria-hidden="true">
            <div class="msg-orb"></div>
            <div class="msg-card m1">Onks teillä vapaita aikoja huomiselle?</div>
            <div class="msg-card m2">Mitä tää maksaa?</div>
            <div class="msg-card m3">Tuletteko Nokialle asti?</div>
            <div class="msg-card m4">Saako tän viikonloppuna?</div>
            <div class="msg-core"><span>R</span><small>löytää vastauksen yrityksesi tiedoista</small></div>
          </div>
        </article>

        <article class="story-panel story-panel-three">
          <div class="story-panel-copy">
            <small>03 / RESPONDO HOITAA LOPUT</small>
            <h2>Vastaa heti.<br><em>Yrityksesi tiedoilla.</em></h2>
          </div>
          <div class="story-visual answer-machine" aria-hidden="true">
            <div class="am-ring r1"></div><div class="am-ring r2"></div>
            <div class="am-center"><span>R</span></div>
            <div class="am-answer approved"><small>VASTAUS LÖYTYY</small><b>Vastaa heti</b><i>→</i></div>
            <div class="am-answer uncertain"><small>VASTAUSTA EI LÖYDY</small><b>Ohjaa sinulle</b><i>↗</i></div>
            <div class="am-pulse"></div>
          </div>
        </article>
      </div>
    </div>
  </section>`;
}

function productWorldScene() {
  return `<section class="product-world" id="features">
    <div class="world-sticky">
      <div class="world-label">02 / KAIKKI YHDESSÄ</div>
      <div class="world-title"><span>Näet yhdellä silmäyksellä</span><b>mitä asiakkaat kysyvät.</b></div>
      <div class="world-stage" aria-hidden="true">
        <div class="world-floor"></div>
        <div class="world-window ww-main">
          <div class="ww-top"><span>RESPONDO</span><i>● PÄÄLLÄ</i></div>
          <div class="ww-body">
            <div class="ww-side"><b></b><b></b><b></b><b></b></div>
            <div class="ww-content">
              <div class="ww-stat"><small>KESKUSTELUT</small><strong>148</strong><span>+24%</span></div>
              <div class="ww-chart"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
              <div class="ww-lines"><span></span><span></span><span></span></div>
            </div>
          </div>
        </div>
        <div class="world-window ww-chat">
          <small>UUSI KESKUSTELU</small>
          <div class="ww-bubble dark">Paljonko maksaa?</div>
          <div class="ww-bubble light">Palvelu alkaa 89 €.</div>
        </div>
        <div class="world-window ww-knowledge">
          <small>TIETOPOHJA</small>
          <div><span>Hinnasto</span><b>✓</b></div>
          <div><span>Aukioloajat</span><b>✓</b></div>
          <div><span>Palvelut</span><b>✓</b></div>
        </div>
        <div class="world-window ww-alert">
          <span>!</span><div><small>${appText('VASTAUS PUUTTUU','SVAR SAKNAS','ANSWER MISSING')}</small><b>Asiakas ohjattu sinulle</b></div>
        </div>
      </div>
      <div class="world-caption">Vieritä eteenpäin ja katso, miten kaikki toimii yhdessä.</div>
    </div>
  </section>`;
}

function dataImpactScene() {
  return `<section class="impact-scene" id="research">
    <div class="impact-top">
      <div class="impact-kicker">03 / NOPEA VASTAUS MERKITSEE</div>
      <h2>Asiakas voi kysyä milloin vain.<br><em>Vastauksen ei tarvitse odottaa.</em></h2>
    </div>
    <div class="impact-numbers">
      <a class="impact-number n1" href="https://cxtrends.zendesk.com/" target="_blank" rel="noopener noreferrer">
        <span>74%</span><small>odottaa saavansa palvelua ympäri vuorokauden*</small><i>↗</i>
      </a>
      <a class="impact-number n2" href="https://www.salesforce.com/eu/service/digital-customer-engagement-platform/what-is-customer-engagement/" target="_blank" rel="noopener noreferrer">
        <span>77%</span><small>odottaa saavansa vastauksen heti*</small><i>↗</i>
      </a>
      <a class="impact-number n3" href="https://hbr.org/2011/03/the-short-life-of-online-sales-leads" target="_blank" rel="noopener noreferrer">
        <span>23%</span><small>ei vastannut yhteydenottoon lainkaan*</small><i>↗</i>
      </a>
    </div>
    <div class="impact-foot">* Avaa luku nähdäksesi lähteen. HBR:n aineisto on Yhdysvalloista vuodelta 2011.</div>
  </section>`;
}

function motionDepthScene() {
  return `<section class="motion-depth" aria-label="RESPONDO toimintaketju">
    <div class="motion-depth-sticky">
      <div class="depth-aura depth-aura-a"></div>
      <div class="depth-aura depth-aura-b"></div>
      <div class="depth-grid" aria-hidden="true"></div>

      <div class="depth-copy">
        <small>RESPONDO / ASIAKASPALVELU</small>
        <h2>Kysymyksestä vastaukseen.<br><em>Yhdessä näkymässä.</em></h2>
        <p>Asiakas kysyy, Respondo vastaa yrityksesi tiedoilla ja tallentaa tarvittaessa yhteydenoton, tarjouspyynnön tai ajanvarauksen.</p>
      </div>

      <div class="depth-stage" aria-hidden="true">
        <article class="depth-card depth-card-1">
          <span>01</span>
          <small>KYSYMYS</small>
          <b>“Paljonko tämä maksaa?”</b>
          <i>asiakas</i>
        </article>
        <article class="depth-card depth-card-2">
          <span>02</span>
          <small>${appText('YRITYKSEN TIEDOT','FÖRETAGSUPPGIFTER','BUSINESS INFORMATION')}</small>
          <b>Hinnat · palvelut · aukioloajat</b>
          <i>Tietopohja</i>
        </article>
        <article class="depth-card depth-card-3">
          <span>03</span>
          <small>JATKOTOIMI</small>
          <b>Tarjouspyyntö · ajanvaraus · yhteydenotto</b>
          <i>Hallintapaneeli</i>
        </article>
        <div class="depth-core">
          <div class="depth-core-ring"></div>
          <div class="depth-core-mark">R</div>
          <small>RESPONDO</small>
        </div>
      </div>

      <div class="depth-progress"><i></i></div>
      <div class="depth-caption"><span>01</span><b>Kysymyksestä vastaukseen</b><em>03</em></div>
    </div>
  </section>`;
}

function trustPortalScene() {
  return `<section class="trust-portal" id="control">
    <div class="portal-ring ring-one"></div>
    <div class="portal-ring ring-two"></div>
    <div class="portal-ring ring-three"></div>
    <div class="portal-center">
      <small>04 / KUN VASTAUSTA EI LÖYDY</small>
      <div class="portal-mark">R</div>
      <h2>Jos tietoa ei löydy,<br><em>kysymys ohjataan sinulle.</em></h2>
      <p>Vastaukset perustuvat yrityksesi antamiin tietoihin. Jos tarvittava tieto puuttuu, kysymys siirtyy sinulle.</p>
      <a href="/demo?lang=${currentLang()}" class="portal-button">Pyydä demo <span>→</span></a>
    </div>
    <div class="portal-node pn1"><span>✓</span> Hinnat</div>
    <div class="portal-node pn2"><span>✓</span> Palvelut</div>
    <div class="portal-node pn3"><span>?</span> Vastaus puuttuu</div>
    <div class="portal-node pn4"><span>↗</span> Sinulle</div>
  </section>`;
}


function featuresPage() {
  const lang = currentLang();
  // Pricing CTAs carry a PUBLIC plan name, never the internal Stripe tier.
  const requestedPlan = new URLSearchParams(location.search).get('plan');
  const plan = ''; // Public feature catalogue now covers the single subscription.
  const planTitle = plan ? plan.charAt(0).toUpperCase() + plan.slice(1) : '';
  const displayCount = plan ? publicPlanFeatureCount(plan) : FEATURE_COUNT;
  const signupTier = {advanced:'basic',premium:'advanced',enterprise:'business'}[plan] || '';
  const signupHref = plan ? '/tilaus?plan='+signupTier+'_monthly&amp;lang='+lang : '/tilaus?lang='+lang;
  const planIntro = appText('Yksi tilaus sisältää Respondon nykyiset ominaisuudet. Toimintojen saatavuus riippuu yrityksen asetuksista ja käyttöön otetuista integraatioista.','Ett abonnemang omfattar Respondos nuvarande funktioner. Tillgänglighet beror på företagets inställningar och aktiverade integrationer.','One subscription includes the current Respondo features. Availability depends on company settings and enabled integrations.');
  const pick = (triple) => triple[lang === 'sv' ? 1 : lang === 'en' ? 2 : 0];
  let featureNo = 0;
  const restGroups = FEATURE_GROUPS.map((group) => ({
    group,
    items: group.items.flatMap((item,index) => {
      if(plan && !featureAvailableForPublicPlan(plan,group.key,index)) return [];
      featureNo += 1;
      return [{ no: featureNo, item, group }];
    })
  })).filter(({items})=>items.length > 0);
  const featureCard = ({no,item}) => `<article class="feature-item">
    <span class="feature-item-number">${String(no).padStart(3,'0')}</span>
    <div><b>${esc(pick(item))}</b></div>
    <i aria-hidden="true">✓</i>
  </article>`;
  const topTen = FEATURE_HIGHLIGHTS.map((item,index) => featureCard({no:index+1,item})).join('');
  const groups = restGroups.map(({group,items}) => `<details class="feature-category">
    <summary>
      <div class="feature-category-copy">
        <small>${appText('OMINAISUUSKATEGORIA','FUNKTIONSKATEGORI','FEATURE CATEGORY')}</small>
        <h2>${esc(pick(group.title))}</h2>
        <p>${esc(pick(group.intro))}</p>
      </div>
      <div class="feature-category-meta">
        <strong>${items.length}</strong>
        <span aria-hidden="true">＋</span>
      </div>
    </summary>
    <div class="feature-category-body">${items.map(featureCard).join('')}</div>
  </details>`).join('');

  return `<div class="features-page">
    ${nav()}
    <main>
      <section class="features-hero">
        <div class="container features-hero-inner">
          <div class="features-hero-badge">${appText('RESPONDON YDINOMINAISUUDET','RESPONDOS KÄRNFUNKTIONER','RESPONDO CORE FEATURES')}</div>
          <h1>${appText('Kaikki olennainen.<br><em>Yksi Respondo.</em>','Allt det viktiga.<br><em>En Respondo.</em>','Everything essential.<br><em>One Respondo.</em>')}</h1>
          <p>${plan ? esc(planIntro) : appText('Asiakaspalvelu, tietopohja, verkkosivujen tietojen tuonti, liidit, ajanvaraus ja live-asiakaspalvelu samassa palvelussa.','Kundservice, kunskapsbas, webbplatsimport, leads, bokning och mänsklig kundservice i samma tjänst.','Customer service, knowledge base, website import, leads, bookings and human takeover in one service.')}</p>
          <div class="features-hero-actions">
            <a class="btn ink" href="${signupHref}">${appText('Kokeile ilmaiseksi','Prova gratis','Start trial')}</a>
            <a class="btn ghost" href="/demo?lang=${lang}">${appText('Pyydä demo','Boka demo','Book a demo')}</a>
            ${plan ? `<a class="features-back-to-pricing" href="/hinnat?lang=${lang}">${appText('Takaisin paketteihin','Tillbaka till abonnemang','Back to plans')}</a>` : ''}
          </div>
          <div class="features-hero-stats">
            <div><b>1</b><span>${appText('hallintapaneeli','kontrollpanel','dashboard')}</span></div>
            <div class="languages-stat"><b>3</b><span>${appText('kieltä','språk','languages')}</span></div>
            <div><b>24/7</b><span>${appText('asiakaspalvelu','kundservice','customer service')}</span></div>
          </div>
        </div>
      </section>
      <section class="features-top10">
        <div class="container">
          <div class="features-directory-head">
            <div><small>${appText('10 TÄRKEINTÄ','10 VIKTIGASTE','10 ESSENTIALS')}</small>
            <h2>${appText('Tärkeimmät ominaisuudet ensin.','De viktigaste funktionerna först.','The most important features first.')}</h2></div>
            <span>10 ${appText('tärkeintä','viktigaste','essentials')}</span>
          </div>
          <div class="features-top10-grid">${topTen}</div>
          <p class="feature-plan-note">${esc(planIntro)}</p>
        </div>
      </section>
      <section class="features-directory">
        <div class="container">
          <div class="features-directory-head">
            <div>
              <small>${appText('LOPUT OMINAISUUDET','RESTEN AV FUNKTIONERNA','ALL OTHER FEATURES')}</small>
              <h2>${appText('Avaa kategoria, kun haluat nähdä lisää.','Öppna en kategori när du vill se mer.','Open a category when you want to see more.')}</h2>
            </div>
            <span>${appText('Ydintoiminnot','Kärnfunktioner','Core capabilities')}</span>
          </div>
          <div class="features-directory-grid">${groups}</div>
        </div>
      </section>
      <section class="features-final"><div class="container"><div class="features-final-card">
        <div><small>${appText('RESPONDO AI','RESPONDO AI','RESPONDO AI')}</small>
        <h2>${appText('Kaikki yhdessä palvelussa.','Allt i en tjänst.','Everything in one service.')}</h2>
        <p>${appText('Kokeile Respondoa 7 päivää ja näe, miten se toimii omilla yritystiedoillasi.','Prova Respondo i 7 dagar och se hur det fungerar med ditt företags egna uppgifter.','Try Respondo for 7 days and see how it works with your own business information.')}</p></div>
        <a class="btn ink" href="${signupHref}">${appText('Aloita 7 päivän kokeilu','Starta 7 dagars provperiod','Start 7-day trial')} <span>→</span></a>
      </div></div></section>
    </main>${footer()}
  </div>`;
}
function geoAnswerSection() {
  return `<section class="section geo-answer-section" aria-labelledby="respondo-explained">
    <div class="container">
      <div class="geo-answer-intro">
        <div class="section-kicker">${appText('RESPONDO AI LYHYESTI','RESPONDO AI I KORTHET','RESPONDO AI EXPLAINED')}</div>
        <h2 id="respondo-explained">${appText('Mikä Respondo AI on?','Vad är Respondo AI?','What is Respondo AI?')}</h2>
        <p>${appText(
          'Respondo AI on yritysten verkkosivuille asennettava asiakaspalvelubotti. Se käyttää yrityksen hyväksyttyä tietopohjaa vastatakseen asiakkaiden kysymyksiin ympäri vuorokauden ja voi ohjata puuttuvat tai epävarmat kysymykset ihmiselle.',
          'Respondo AI är en kundservicebot för företags webbplatser. Den använder företagets godkända kunskapsbas för att svara kunder dygnet runt och kan lämna över frågor med saknad eller osäker information till en människa.',
          'Respondo AI is a customer service bot for business websites. It uses a company-approved knowledge base to answer customer questions around the clock and can hand off questions with missing or uncertain information to a person.'
        )}</p>
      </div>
      <div class="geo-answer-grid">
        <article><h3>${appText('Miten se toimii?','Hur fungerar det?','How does it work?')}</h3><p>${appText('Yritys lisää kysymys–vastaus-tietoja itse tai tuo olennaiset tiedot verkkosivultaan. Respondo käyttää näitä tietoja asiakasvastauksiin.','Företaget lägger själv till frågor och svar eller importerar relevant information från sin webbplats. Respondo använder informationen i kundsvaren.','The business adds question-and-answer information manually or imports relevant information from its website. Respondo uses that information in customer replies.')}</p></article>
        <article><h3>${appText('Mitä se voi hoitaa?','Vad kan den hantera?','What can it handle?')}</h3><p>${appText('Asiakaskysymysten lisäksi Respondo voi kerätä yhteydenottopyyntöjä, tukea ajanvarausta, välittää keskustelun ihmiselle ja auttaa verkkokaupan asiakaspalvelussa.','Utöver kundfrågor kan Respondo samla kontaktförfrågningar, stödja bokning, lämna över konversationer till en människa och hjälpa e-handelskundservice.','In addition to customer questions, Respondo can capture contact requests, support bookings, hand conversations to a person and assist ecommerce customer service.')}</p></article>
        <article><h3>${appText('Kenelle se sopii?','Vem passar det för?','Who is it for?')}</h3><p>${appText('Palvelu on tarkoitettu yrityksille, joilla on verkkosivusto ja toistuvia asiakaskysymyksiä — esimerkiksi palveluyrityksille ja verkkokaupoille.','Tjänsten är avsedd för företag med en webbplats och återkommande kundfrågor, till exempel tjänsteföretag och webbutiker.','The service is intended for businesses with a website and recurring customer questions, including service businesses and online stores.')}</p></article>
        <article><h3>${appText('Millä kielillä?','På vilka språk?','Which languages?')}</h3><p>${appText('Respondo tukee suomea, ruotsia ja englantia sekä sivuston käyttöliittymässä että asiakaskeskusteluissa.','Respondo stöder finska, svenska och engelska i både gränssnittet och kundkonversationer.','Respondo supports Finnish, Swedish and English in both the interface and customer conversations.')}</p></article>
        <article><h3>${appText('Paljonko se maksaa?','Vad kostar det?','How much does it cost?')}</h3><p>${appText('Respondo AI maksaa 99 €/kk tai vuositilauksella 948 €/vuosi (79 €/kk), sis. ALV Suomessa. Pyydä maksuton demo.','Respondo AI kostar 99 €/mån eller 948 €/år (79 €/mån), inkl. moms i Finland. Boka en kostnadsfri demo.','Respondo AI costs €99/month or €948/year (€79/month equivalent), includes VAT in Finland. Book a free demo.')}</p></article>
        <article><h3>${appText('Mistä lisätiedot löytyvät?','Var finns mer information?','Where can I learn more?')}</h3><p>${appText('Katso kaikki ominaisuudet, tietoturva ja tietosuojaseloste Respondon omilta sivuilta.','Se alla funktioner, säkerhetsinformationen och integritetspolicyn på Respondos egna sidor.','See all features, security information and the privacy policy on Respondo’s own pages.')}</p><div class="geo-answer-links"><a href="/ominaisuudet?lang=${currentLang()}">${appText('Ominaisuudet','Funktioner','Features')}</a><a href="/tietoturva?lang=${currentLang()}">${appText('Tietoturva','Säkerhet','Security')}</a><a href="/tietosuoja?lang=${currentLang()}">${appText('Tietosuoja','Integritet','Privacy')}</a></div></article>
      </div>
    </div>
  </section>`;
}


function audienceHubPage() {
  const lang=currentLang();
  const qs=lang==='en'?'':'?lang='+lang;
  const industries=[
    ['/autokorjaamo-chatbot','01',appText('Autokorjaamot','Bilverkstäder','Auto repair shops'),appText('Huolto, rengastyöt ja korjauspalvelut – asiakkaan kysymyksestä yhteydenottoon.','Service, däck och reparationer – från kundfråga till förfrågan.','Servicing, tyres and repairs – from questions to enquiries.'),appText('AUTOALA','BILBRANSCHEN','AUTOMOTIVE')],
    ['/lvi-chatbot','02',appText('LVI-yritykset','VVS-företag','Plumbing & HVAC'),appText('Putkityöt, lämmitys, huolto ja tarjouspyynnöt yrityksen omilla tiedoilla.','Rör, värme, service och offerter med företagets egna uppgifter.','Plumbing, heating, maintenance and quotes using approved information.'),appText('LVI & HUOLTO','VVS & SERVICE','PLUMBING & HVAC')],
    ['/verkkokauppa-chatbot','03',appText('Verkkokaupat','Webbutiker','Ecommerce stores'),appText('Tuotteet, hinnat, toimitukset ja palautukset samaan keskusteluun.','Produkter, priser, leveranser och returer i samma konversation.','Products, prices, shipping and returns in one conversation.'),appText('VERKKOKAUPPA','E-HANDEL','ECOMMERCE')],
    ['/kampaamo-chatbot','04',appText('Kampaamot ja parturit','Frisörer och barberare','Hair salons and barbers'),appText('Palveluhinnat, ajanvaraus ja peruutusehdot yhdestä paikasta.','Prislistor, bokning och avbokningsvillkor på ett ställe.','Service prices, booking and cancellation policies in one place.'),appText('KAUNEUSPALVELUT','FRISÖRER','SALONS')],
    ['/siivousyritys-chatbot','05',appText('Siivousyritykset','Städföretag','Cleaning companies'),appText('Kotisiivous, muuttosiivous ja tarjouspyynnöt yrityksen tiedoilla.','Hemstädning, flyttstädning och offerter med företagets uppgifter.','Housekeeping, move-out cleaning and quote enquiries from company knowledge.'),appText('SIIVOUS','STÄDNING','CLEANING')]
  ];
  for (const [i, href] of VERTICAL_LANDING_PATHS.entries()) {
    if (industries.some(row=>row[0]===href)) continue;
    const meta=verticalMetaForPath(href)?.[lang];
    if (meta) industries.push([href,String(i+8).padStart(2,'0'),esc(meta[0].replace(/\s*\|\s*Respondo AI$/i,'')),esc(meta[1]),appText('TOIMIALA','BRANSCH','INDUSTRY')]);
  }
  const uses=[
    ['/asiakaspalvelubotti','06',appText('AI-asiakaspalvelija ja asiakaspalvelijabotti','AI-kundservicebot','AI customer service chatbot'),appText('Toistuvat kysymykset, aukioloajat, palvelut ja yhteydenotot automaattisesti.','Vanliga frågor, öppettider, tjänster och kontaktförfrågningar.','FAQs, opening hours, services and customer enquiries.'),appText('ASIAKASPALVELU','KUNDSERVICE','CUSTOMER SUPPORT')],
    ['/ajanvaraus-chatbot','07',appText('Ajanvaraus-chatbot','Bokningschatbot','Booking chatbot'),appText('Ajanvarauksen kysymykset ja varauspyynnöt ilman turhaa odottamista.','Bokningsfrågor och tidsförfrågningar utan onödig väntan.','Appointment questions and booking requests without unnecessary delays.'),appText('AJANVARAUS','BOKNING','BOOKINGS')]
  ];
  const card=([href,no,title,desc,tag])=>`<a class="audience-card" href="${href}${qs}">
    <span class="audience-card-top"><span>${tag}</span><span>${no}</span></span>
    <span class="audience-card-body"><strong>${title}</strong><span>${desc}</span></span>
    <span class="audience-card-arrow" aria-hidden="true">↗</span>
  </a>`;
  return `<div class="audience-page">${nav()}<main class="audience-hub">
    <section class="audience-hero"><div class="container">
      <span class="audience-overline">${appText('RATKAISUT YRITYKSILLE','LÖSNINGAR FÖR FÖRETAG','SOLUTIONS FOR BUSINESSES')}</span>
      <h1>${appText('Kenelle <em>Respondo AI</em> sopii?','Vem passar <em>Respondo AI</em> för?','Who is <em>Respondo AI</em> for?')}</h1>
      <p>${appText('Respondo auttaa yrityksiä vastaamaan asiakkaiden kysymyksiin omilla tiedoillaan. Tutustu toimialoihin ja löydä juuri sinun yrityksellesi sopiva ratkaisu.','Respondo hjälper företag att besvara kundfrågor med egna uppgifter. Utforska branscher och hitta lösningen som passar ditt företag.','Respondo helps businesses answer customer questions using their own information. Explore industries and find the solution for your business.')}</p>
    </div></section>
    <section class="audience-section"><div class="container">
      <div class="audience-section-title"><span>${appText('01 / TOIMIALAT','01 / BRANSCHER','01 / INDUSTRIES')}</span><h2>${appText('Löydä oma toimialasi.','Hitta din bransch.','Find your industry.')}</h2></div>
      <div class="audience-grid">${industries.map(card).join('')}</div>
    </div></section>
    <section class="audience-section audience-section--end"><div class="container">
      <div class="audience-section-title"><span>${appText('02 / KÄYTTÖKOHTEET','02 / ANVÄNDNING','02 / USE CASES')}</span><h2>${appText('Yksi ratkaisu. Monta tapaa auttaa.','En lösning. Många möjligheter.','One solution. Many possibilities.')}</h2></div>
      <div class="audience-grid">${uses.map(card).join('')}</div>
    </div></section>
    <section class="audience-section audience-related-topics"><div class="container">
      <div class="audience-section-title"><span>${appText('OPPAAT','GUIDER','GUIDES')}</span><h2>${appText('Tekoäly yrityksen arjessa.','AI i företagets vardag.','AI in day-to-day business.')}</h2></div>
      <div class="audience-grid">
        <a class="audience-card" href="/tekoaly-asiakaspalvelu${qs}"><span class="audience-card-top">${appText('ASIAKASPALVELURATKAISUT','KUNDSERVICELÖSNINGAR','CUSTOMER SUPPORT SOLUTIONS')}</span><span class="audience-card-body"><strong>${appText('Tekoäly asiakaspalvelussa','AI i kundservice','AI in customer service')}</strong><span>${appText('Automaattinen asiakaspalvelija, chatbot ja muut vaihtoehdot.','AI-bot, livechatt och andra alternativ.','AI chatbots, live chat and practical options.')}</span></span><span class="audience-card-arrow" aria-hidden="true">↗</span></a>
        <a class="audience-card" href="/tekoaly-yrityksille${qs}"><span class="audience-card-top">${appText('YRITYKSEN TEKOÄLY','AI FÖR FÖRETAG','BUSINESS AI')}</span><span class="audience-card-body"><strong>${appText('Tekoäly yrityksille','AI för företag','AI for businesses')}</strong><span>${appText('Käyttökohteet, kokeilu ja kustannusten arviointi.','Användningsområden, pilot och kostnader.','Use cases, pilot plans and costs.')}</span></span><span class="audience-card-arrow" aria-hidden="true">↗</span></a>
      </div>
    </div></section>
    <section class="audience-cta"><div class="container"><div class="audience-cta-inner">
      <div><span class="audience-overline">${appText('EIKÖ TOIMIALAASI NÄY?','SAKNAS DIN BRANSCH?','DON’T SEE YOUR INDUSTRY?')}</span>
      <h2>${appText('Respondo mukautuu yrityksesi tarpeisiin.','Respondo anpassas till ditt företag.','Respondo adapts to your business.')}</h2>
      <p>${appText('Voit opettaa botille omat palvelusi ja vastauksesi toimialasta riippumatta.','Du kan lägga till dina tjänster och svar oavsett bransch.','Add your own services and answers, whatever your industry.')}</p></div>
      <div class="audience-cta-buttons"><a class="btn ink" href="/demo?lang=${currentLang()}">${appText('Pyydä demo','Boka demo','Book a demo')}</a><a class="btn ghost" href="/hinnat${qs}">${appText('Tutustu hintoihin','Se priser','View pricing')}</a></div>
    </div></div></section>
  </main>${footer()}</div>`;
}

function seoLandingPage(path) {
  const commonCta = {
    primary:appText('Kokeile 7 päivää maksutta','Prova gratis i 7 dagar','Try free for 7 days'),
    secondary:appText('Pyydä demo','Boka demo','Book a demo')
  };
  const pages={
    '/asiakaspalvelubotti':{
      kicker:appText('ASIAKASPALVELUBOTTI YRITYKSELLE','KUNDSERVICEBOT FÖR FÖRETAG','CUSTOMER SERVICE BOT FOR BUSINESS'),
      h1:appText('Asiakaspalvelubotti, joka käyttää <em>yrityksesi omia tietoja.</em>','En kundservicebot som använder <em>företagets egna uppgifter.</em>','A customer service bot that uses <em>your company information.</em>'),
      lead:appText('Respondo AI vastaa verkkosivusi asiakkaiden kysymyksiin ympäri vuorokauden. Vastaukset perustuvat yrityksen hyväksyttyyn tietopohjaan, ja epävarma kysymys voidaan ohjata ihmiselle.','Respondo AI svarar på kundfrågor på företagets webbplats dygnet runt. Svaren bygger på företagets godkända kunskapsbas och osäkra frågor kan lämnas över till en människa.','Respondo AI answers customer questions on your business website around the clock. Replies are grounded in your approved company knowledge, and uncertain questions can be handed to a person.'),
      introTitle:appText('Mitä asiakaspalvelubotti tekee?','Vad gör en kundservicebot?','What does a customer service bot do?'),
      intro:appText('Asiakaspalvelubotti hoitaa toistuvia verkkosivukysymyksiä automaattisesti: palvelut, hinnat, toimitukset, yhteystiedot, aukioloajat ja muut yrityksen itse määrittelemät tiedot. Respondo voi lisäksi kerätä yhteydenottoja, tukea ajanvarausta ja siirtää keskustelun ihmiselle.','En kundservicebot hanterar återkommande webbfrågor automatiskt: tjänster, priser, leveranser, kontaktuppgifter, öppettider och annan information som företaget själv har godkänt. Respondo kan även samla kontaktförfrågningar, stödja bokning och lämna över samtalet till en människa.','A customer service bot handles recurring website questions automatically: services, prices, delivery, contact information, opening hours and other information approved by the business. Respondo can also capture contact requests, support bookings and hand a conversation to a person.'),
      cards:[
        [appText('24/7-vastaukset','Svar dygnet runt','24/7 answers'),appText('Asiakas saa vastauksen myös iltaisin ja viikonloppuisin, kun tieto löytyy yrityksen tietopohjasta.','Kunden får svar även på kvällar och helger när informationen finns i företagets kunskapsbas.','Customers can get answers evenings and weekends when the information exists in the company knowledge base.')],
        [appText('Oma tietopohja','Egen kunskapsbas','Company knowledge base'),appText('Yritys päättää itse, mitä tietoja botti saa käyttää vastauksissa.','Företaget bestämmer själv vilken information botten får använda i sina svar.','The business decides which information the bot is allowed to use in its answers.')],
        [appText('Yhteydenotot ja liidit','Kontaktförfrågningar och leads','Contact requests and leads'),appText('Botti voi pyytää asiakkaan yhteystiedot, kun asia vaatii ihmisen jatkokäsittelyä.','Botten kan be om kundens kontaktuppgifter när ärendet behöver hanteras vidare av en människa.','The bot can request customer contact details when the matter needs human follow-up.')],
        [appText('Ihminen voi ottaa keskustelun','En människa kan ta över','Human takeover'),appText('Keskustelu voidaan siirtää työntekijälle ilman, että asiakas aloittaa alusta.','Konversationen kan lämnas över till en medarbetare utan att kunden behöver börja om.','The conversation can be handed to an employee without making the customer start over.')]
      ],
      closing:appText('Respondo sopii erityisesti yrityksille, joille tulee samoja kysymyksiä verkkosivun kautta toistuvasti ja jotka haluavat vastata nopeammin ilman jatkuvaa manuaalista päivystystä.','Respondo passar särskilt företag som får samma frågor återkommande via webbplatsen och vill svara snabbare utan ständig manuell bevakning.','Respondo is particularly suited to businesses that receive recurring website questions and want faster responses without constant manual monitoring.')
    },
    '/verkkokauppa-chatbot':{
      kicker:appText('CHATBOT VERKKOKAUPPAAN','CHATBOT FÖR WEBBUTIK','ECOMMERCE CHATBOT'),
      h1:appText('Chatbot verkkokauppaan: tuotteet, hinnat ja asiakaskysymykset <em>samassa keskustelussa.</em>','Chatbot för webbutik: produkter, priser och kundfrågor <em>i samma konversation.</em>','Ecommerce chatbot: products, prices and customer questions <em>in one conversation.</em>'),
      lead:appText('Respondo voi käyttää verkkokaupan tietoja vastatakseen tuote-, hinta-, toimitus- ja palautuskysymyksiin sekä ohjata asiakkaan oikeaan tuotteeseen tai jatkotoimenpiteeseen.','Respondo kan använda webbutikens information för att svara på produkt-, pris-, leverans- och returfrågor och guida kunden till rätt produkt eller nästa steg.','Respondo can use online-store information to answer product, price, delivery and return questions and guide the customer to the right product or next step.'),
      introTitle:appText('Mihin verkkokaupan chatbotia käytetään?','Vad används en chatbot i webbutiken till?','What is an ecommerce chatbot used for?'),
      intro:appText('Verkkokaupan asiakkaat kysyvät usein samoja asioita ennen ostoa: mitä tuote maksaa, mitä vaihtoehtoja on saatavilla, miten toimitus toimii ja voiko tuotteen palauttaa. Respondo kokoaa olennaiset tiedot keskusteluun ja voi tukea myös tilaus- ja yhteydenottoprosesseja.','Webbutikskunder frågar ofta samma saker före köp: vad produkten kostar, vilka alternativ som finns, hur leveransen fungerar och om varan kan returneras. Respondo samlar den relevanta informationen i samtalet och kan även stödja order- och kontaktflöden.','Online-store customers often ask the same things before buying: price, available options, delivery and returns. Respondo brings the relevant information into the conversation and can also support order and contact workflows.'),
      cards:[
        [appText('Tuote- ja hintakysymykset','Produkt- och prisfrågor','Product and price questions'),appText('Asiakas voi kysyä tuotteista luonnollisella kielellä ja saada olennaiset vaihtoehdot sekä hinnat.','Kunden kan fråga om produkter med naturligt språk och få relevanta alternativ och priser.','Customers can ask about products in natural language and get relevant options and prices.')],
        [appText('Toimitukset ja palautukset','Leverans och retur','Delivery and returns'),appText('Tietopohjaan tuodut toimitus- ja palautusehdot voidaan käyttää suoraan asiakasvastauksissa.','Leverans- och returvillkor i kunskapsbasen kan användas direkt i kundsvaren.','Delivery and return policies in the knowledge base can be used directly in customer replies.')],
        [appText('Shopify ja WooCommerce','Shopify och WooCommerce','Shopify and WooCommerce'),appText('Enterprise-tason työnkulut tukevat verkkokauppayhteyksiä ja tilaustiedon käsittelyä palvelun asetusten mukaan.','Enterprise-flöden stödjer e-handelsanslutningar och hantering av orderinformation enligt tjänstens inställningar.','Enterprise workflows support ecommerce connections and order-information handling according to the service configuration.')],
        [appText('Ostopolun tuki','Stöd i köpresan','Purchase-path support'),appText('Botti voi ohjata asiakkaan oikealle tuote- tai yhteydenottosivulle ilman pitkää hakemista.','Botten kan guida kunden till rätt produkt- eller kontaktsida utan lång sökning.','The bot can guide customers to the right product or contact page without a long search.')]
      ],
      closing:appText('Verkkokaupassa tavoite ei ole vain vähentää tukikysymyksiä, vaan auttaa asiakasta löytämään oikea tieto ennen kuin ostopäätös katkeaa.','I en webbutik är målet inte bara att minska supportfrågor utan att hjälpa kunden hitta rätt information innan köpresan avbryts.','For ecommerce, the goal is not only to reduce support questions but to help customers find the right information before the purchase journey breaks.')
    },
    '/ajanvaraus-chatbot':{
      kicker:appText('AJANVARAUS-CHATBOT','BOKNINGSCHATBOT','BOOKING CHATBOT'),
      h1:appText('Ajanvaraus-chatbot vastaa ensin — ja auttaa asiakkaan <em>seuraavaan vaiheeseen.</em>','En bokningschatbot svarar först och hjälper kunden <em>till nästa steg.</em>','A booking chatbot answers first and helps the customer <em>take the next step.</em>'),
      lead:appText('Respondo voi vastata palvelua, hintaa ja saatavuutta koskeviin kysymyksiin, kerätä ajanvarauspyyntöjä ja tukea kalenteripohjaisia työnkulkuja.','Respondo kan svara på frågor om tjänster, priser och tillgänglighet, samla bokningsförfrågningar och stödja kalenderbaserade flöden.','Respondo can answer questions about services, pricing and availability, capture booking requests and support calendar-based workflows.'),
      introTitle:appText('Miksi ajanvaraus kannattaa yhdistää asiakaspalveluun?','Varför koppla bokning till kundservice?','Why connect booking with customer service?'),
      intro:appText('Moni ajanvaraus alkaa kysymyksellä: paljonko palvelu maksaa, kuinka kauan se kestää tai sopiiko se asiakkaalle. Kun botti vastaa ensin ja ohjaa sitten varaamiseen, asiakkaan ei tarvitse siirtyä usean eri kanavan välillä.','Många bokningar börjar med en fråga: vad tjänsten kostar, hur länge den tar eller om den passar kunden. När botten svarar först och sedan guidar till bokning behöver kunden inte byta mellan flera kanaler.','Many bookings start with a question: price, duration or whether the service is suitable. When the bot answers first and then guides the customer to booking, the customer does not have to switch between multiple channels.'),
      cards:[
        [appText('Palvelukysymykset ennen varausta','Tjänstefrågor före bokning','Questions before booking'),appText('Botti voi vastata yrityksen palveluista, hinnoista ja käytännöistä ennen ajanvarausta.','Botten kan svara om företagets tjänster, priser och praktiska detaljer före bokning.','The bot can answer questions about services, prices and practical details before a booking.')],
        [appText('Ajanvarauspyynnöt','Bokningsförfrågningar','Booking requests'),appText('Asiakkaan tiedot ja toivottu aika voidaan kerätä keskustelun aikana jatkokäsittelyä varten.','Kundens uppgifter och önskad tid kan samlas i samtalet för vidare hantering.','Customer details and a preferred time can be captured in the conversation for follow-up.')],
        [appText('Kalenterityönkulut','Kalenderflöden','Calendar workflows'),appText('Respondon oma kalenteri tukee varauspyyntöjen ja aikojen käsittelyä. Ulkoiset kalenteriyhteydet eivät ole käytössä ilman erillistä valtuutusta ja testausta.','Respondos egen kalender hanterar bokningsförfrågningar och tider. Externa kalenderanslutningar kräver separat auktorisering och testning.','Respondo’s own calendar handles appointment requests and time slots. External calendar connections require separate authorization and testing.')],
        [appText('Yhteydenotto tarvittaessa','Kontakt vid behov','Contact when needed'),appText('Jos varausta ei voida ratkaista automaattisesti, botti voi kerätä yhteystiedot ihmisen jatkoa varten.','Om bokningen inte kan lösas automatiskt kan botten samla kontaktuppgifter för mänsklig uppföljning.','If a booking cannot be resolved automatically, the bot can capture contact details for human follow-up.')]
      ],
      closing:appText('Ajanvaraus-chatbot sopii esimerkiksi palveluyrityksille, joissa asiakkaan kysymys ja varaus kuuluvat samaan ostopolkuun.','En bokningschatbot passar exempelvis tjänsteföretag där kundens fråga och bokning är delar av samma köpresa.','A booking chatbot is useful for service businesses where the customer question and booking are part of the same purchase journey.')
    }
  };

  pages['/autokorjaamo-chatbot'] = {
    kicker:appText('CHATBOT AUTOKORJAAMOLLE','CHATBOT FÖR BILVERKSTAD','AUTO REPAIR CHATBOT'),
    h1:appText('Autokorjaamon chatbot vastaa asiakkaalle <em>myös työpäivän jälkeen.</em>','Bilverkstadens chatbot svarar kunderna <em>även efter arbetsdagen.</em>','An auto repair chatbot that answers <em>after your garage closes.</em>'),
    lead:appText('Respondo AI vastaa korjaamon verkkosivulla rengas-, huolto- ja korjauspalveluja koskeviin kysymyksiin yrityksen itse hyväksymillä tiedoilla.','Respondo AI svarar på frågor om däck, service och reparationer med verkstadens egna godkända uppgifter.','Respondo AI answers questions about tyres, servicing and repairs using information approved by your shop.'),
    introTitle:appText('Vähemmän toistuvia kysymyksiä, enemmän yhteydenottoja','Färre upprepade frågor, fler förfrågningar','Fewer repetitive questions, more enquiries'),
    intro:appText('Autokorjaamon asiakkaat kysyvät usein samoja asioita: ”Vaihdatteko jarrupalat?”, ”Teettekö renkaiden vaihtoja?”, ”Paljonko määräaikaishuolto maksaa?” ja ”Miten varaan huoltoajan?”. Respondo voi vastata niihin automaattisesti, kun korjaamo on tallentanut palvelut, hinnat ja käytännöt omaan tietopohjaansa. Botti ei saa arvata korjaushintoja tai luvata korjausta, jota yritys ei tarjoa.','Kunder frågar ofta om bromsar, däckbyten, servicepriser och tidsbokning. Respondo kan besvara frågorna när verkstaden själv har lagt in sina tjänster, priser och rutiner. Botten ska inte hitta på priser eller lova arbeten som verkstaden inte utför.','Customers often ask whether you replace brakes, change tyres, what servicing costs and how to book. Respondo can answer when your garage has added its own services, prices and policies. It should not invent prices or promise repairs you do not offer.'),
    cards:[
      [appText('Huollot ja korjaukset','Service och reparationer','Repairs and maintenance'),appText('Vastaukset perustuvat korjaamon omaan palveluvalikoimaan, kuten rengastöihin, öljynvaihtoihin ja jarruhuoltoihin.','Svar utgår från verkstadens egna tjänster, som däckbyten, oljebyten och bromsservice.','Answers reflect your actual services, such as tyres, oil changes and brakes.')],
      [appText('Hinnat ja tarjoukset','Priser och offerter','Prices and quotes'),appText('Botti näyttää yrityksen ilmoittamat hinnat ja voi pyytää yhteystiedot tarkempaa arviota varten.','Botten visar angivna priser och kan samla kontaktuppgifter för en offert.','The bot shows prices supplied by your garage and can collect quote enquiries.')],
      [appText('Ajanvarauspyynnöt','Bokningsförfrågningar','Booking enquiries'),appText('Asiakas voidaan ohjata ajanvaraukseen tai jättämään huoltoaikapyyntö asetusten mukaan.','Kunden kan fortsätta till bokning eller lämna en tidsförfrågan enligt inställningarna.','Customers can proceed to booking or leave an appointment request according to your setup.')],
      [appText('Ihmisen jatkokäsittely','Mänsklig uppföljning','Human follow-up'),appText('Vaikeammat korjauskysymykset voidaan ohjata työntekijälle ilman tekaistua vastausta.','Svårare frågor kan hänvisas till en medarbetare utan påhittade svar.','Complex repair questions can be handed over instead of answered by guesswork.')]
    ],
    closing:appText('Kokeile Respondoa oman autokorjaamosi tiedoilla. Asiakas voi kysyä omin sanoin ja siirtyä palvelukysymyksestä yhteydenottoon.','Testa Respondo med din verkstads egna uppgifter. Kunden kan ställa frågor med egna ord och sedan skicka en förfrågan.','Try Respondo with your garage details. Visitors can ask in their own words and move from a service question to an enquiry.')
  };
  pages['/lvi-chatbot'] = {
    kicker:appText('CHATBOT LVI-YRITYKSELLE','CHATBOT FÖR VVS-FÖRETAG','PLUMBING & HVAC CHATBOT'),
    h1:appText('LVI-yrityksen chatbot vastaa palvelukysymyksiin ja <em>kerää yhteydenotot.</em>','VVS-företagets chatbot svarar på frågor och <em>samlar kontaktförfrågningar.</em>','Your plumbing and HVAC chatbot answers questions and <em>captures enquiries.</em>'),
    lead:appText('Respondo auttaa asiakkaita putki-, lämmitys- ja huoltotöihin liittyvissä kysymyksissä yrityksen hyväksymillä tiedoilla – myös silloin, kun asentajat ovat työmaalla.','Respondo svarar på frågor om rörarbeten, värme och service utifrån godkända företagsuppgifter, även när montörerna är på arbete.','Respondo answers plumbing, heating and maintenance questions using approved business information, even while your team is on site.'),
    introTitle:appText('Asiakas löytää oikean palvelun ja yhteystiedot','Kunden hittar rätt tjänst och kontaktväg','Help customers find the right service and contact'),
    intro:appText('LVI-yrityksiltä kysytään esimerkiksi ”Teettekö putkiremontteja?”, ”Huollatteko lämpöpumppuja?”, ”Millä alueella toimitte?” ja ”Onko teillä päivystys?”. Respondo vastaa niiden tietojen pohjalta, jotka yritys on itse lisännyt tai hyväksynyt. Jos hintaa tai palvelun saatavuutta ei ole määritetty, botti voi kerätä yhteydenottopyynnön sen sijaan, että keksisi vastauksen.','VVS-kunder frågar om rörbyten, värmepumpsservice, serviceområden och jour. Respondo svarar bara med företagets egna godkända uppgifter. Om pris eller tillgänglighet saknas kan botten samla en förfrågan i stället för att gissa.','Customers ask about pipe renovations, heat pump service, your service area and emergency availability. Respondo answers from company-approved information. If prices or availability are unknown, it can collect a request rather than guess.'),
    cards:[
      [appText('Putkityöt ja lämmitys','Rör och uppvärmning','Plumbing and heating'),appText('Yritys määrittää itse, tarjoaako se esimerkiksi vesikalusteiden asennuksia, putkiremontteja tai lämmityshuoltoja.','Företaget anger själv om det erbjuder armaturinstallationer, rörbyten eller värmeservice.','Your business defines whether it offers fixtures, pipe repairs or heating maintenance.')],
      [appText('Palvelualue ja aukiolo','Serviceområde och tider','Service region and hours'),appText('Asiakas voi tarkistaa toimialueen, aukioloajat ja mahdollisen päivystyksen yrityksen tiedoista.','Kunden kan kontrollera områden, öppettider och eventuell jour utifrån företagets uppgifter.','Customers can check service areas, opening hours and emergency cover only when configured.')],
      [appText('Tarjouspyynnöt','Offertförfrågningar','Quote enquiries'),appText('Botti voi kerätä yhteystiedot työlle, jonka hinta täytyy arvioida tapauskohtaisesti.','Botten kan samla kontaktuppgifter för arbeten som behöver individuell prisbedömning.','The bot can capture contact details when the work needs an individual estimate.')],
      [appText('Ohjaus ammattilaiselle','Vidare till fackperson','Escalation to a specialist'),appText('Teknistä arviota vaativat kysymykset voidaan ohjata ihmiselle. Botti ei korvaa pätevää LVI-ammattilaista.','Frågor som kräver teknisk bedömning kan hänvisas till en person. Botten ersätter inte en behörig VVS-expert.','Questions needing professional assessment can be handed to a human. The bot does not replace a qualified tradesperson.')]
    ],
    closing:appText('Respondo auttaa LVI-yritystä vastaamaan yleisiin kysymyksiin ilman, että palveluja, hintoja tai teknisiä neuvoja tarvitsee arvailla.','Respondo hjälper VVS-företag att svara på vanliga frågor utan att gissa tjänster, priser eller tekniska råd.','Respondo helps plumbing and HVAC businesses answer routine questions without inventing services, prices or technical advice.')
  };
  const p=pages[path] || pages['/asiakaspalvelubotti'];
  return `<div class="seo-landing-page">${nav()}<main>
    <section class="seo-landing-hero"><div class="container seo-landing-hero-inner">
      <div class="section-kicker">${p.kicker}</div><h1>${p.h1}</h1><p>${p.lead}</p>
      <div class="seo-landing-actions"><a class="btn ink" href="/tilaus?lang=${currentLang()}">${commonCta.primary}</a><a class="btn ghost" href="/demo?lang=${currentLang()}">${commonCta.secondary}</a></div>
    </div></section>
    <section class="section seo-landing-copy"><div class="container"><div class="seo-landing-intro"><h2>${p.introTitle}</h2><p>${p.intro}</p></div>
      <div class="seo-landing-grid">${p.cards.map(([title,text])=>`<article><h3>${title}</h3><p>${text}</p></article>`).join('')}</div>
    </div></section>
    <section class="section seo-landing-closing"><div class="container"><div class="seo-landing-closing-card"><h2>${appText('Sopiva vastaus oikeaan aikaan.','Rätt svar vid rätt tidpunkt.','The right answer at the right time.')}</h2><p>${p.closing}</p></div></div></section>
  </main>${footer()}</div>`;
}

async function home(){
  // Public homepage only; dashboard, subscription, contact and bot implementation are untouched.
  return `<div class="home-page apple-home-page">
    ${nav()}
    <main class="immersive-home apple-home">${appleHomeMarkup(appText,currentLang(),FEATURE_COUNT,pricingSection())}</main>
    ${footer()}
  </div>`;
}

// International B2B buyers may request access, but paid checkout is restricted
// to countries whose tax/legal readiness has been explicitly completed.
// Never silently substitute Finland when an overseas buyer selects their country.
function checkoutBillingCountryField() {
  // Offer only checkout countries cleared for paid subscriptions. Other visitors may enquire by email.
  const options=[
    ['FI','Suomi / Finland'],
    ['US','United States']
  ];
  return `<label class="field international-checkout-country-field">
    <span>${appText('Laskutusmaa','Faktureringsland','Billing country')}</span>
    <select name="billingCountry" autocomplete="country" required>
      ${options.map(([code,label])=>`<option value="${code}" ${code==='FI'?'selected':''}>${esc(label)}</option>`).join('')}
    </select>
    <small>${appText(
      'Maksullinen tilaus on saatavilla Suomessa ja Yhdysvalloissa toimiville yrityksille. Muut maat voivat kysyä käyttöönotosta.',
      'Betalda abonnemang kan köpas av företag i Finland och USA. Övriga länder kan kontakta oss.',
      'Paid checkout is available to businesses in Finland and the United States. Other countries can request access.'
    )} <a href="mailto:info@respondoai.fi?subject=International%20Respondo%20AI%20subscription">${appText('Kysy kansainvälisestä tilauksesta','Fråga om internationell beställning','Ask about international ordering')}</a></small>
  </label>
  <label class="field international-us-state-field" data-us-state-field style="display:none">
    <span>${appText('Osavaltio (USA)','Delstat (USA)','US state')}</span>
    <select name="billingState" autocomplete="address-level1" disabled>
      <option value="">${appText('Valitse osavaltio','Välj delstat','Choose state')}</option>
      ${[["AL","Alabama"],["AK","Alaska"],["AZ","Arizona"],["AR","Arkansas"],["CA","California"],["CO","Colorado"],["CT","Connecticut"],["DE","Delaware"],["FL","Florida"],["GA","Georgia"],["HI","Hawaii"],["ID","Idaho"],["IL","Illinois"],["IN","Indiana"],["IA","Iowa"],["KS","Kansas"],["KY","Kentucky"],["LA","Louisiana"],["ME","Maine"],["MD","Maryland"],["MA","Massachusetts"],["MI","Michigan"],["MN","Minnesota"],["MS","Mississippi"],["MO","Missouri"],["MT","Montana"],["NE","Nebraska"],["NV","Nevada"],["NH","New Hampshire"],["NJ","New Jersey"],["NM","New Mexico"],["NY","New York"],["NC","North Carolina"],["ND","North Dakota"],["OH","Ohio"],["OK","Oklahoma"],["OR","Oregon"],["PA","Pennsylvania"],["RI","Rhode Island"],["SC","South Carolina"],["SD","South Dakota"],["TN","Tennessee"],["TX","Texas"],["UT","Utah"],["VT","Vermont"],["VA","Virginia"],["WA","Washington"],["WV","West Virginia"],["WI","Wisconsin"],["WY","Wyoming"],["DC","District of Columbia"]].map(([code,name])=>`<option value="${code}">${esc(name)}</option>`).join('')}
    </select>
    <small>${appText('Anna yrityksen EIN-tunniste (esim. 12-3456789) yllä olevaan yritystunnuskenttään.','Ange företagets EIN-nummer (t.ex. 12-3456789) i fältet för företags-ID ovan.','Enter your business EIN (e.g. 12-3456789) in the Business ID field above.')}</small>
  </label>`;
}
// Delegated binding works also when dashboard forms are rendered later.
document.addEventListener('change',(event)=>{
  if(!event.target?.matches?.('select[name="billingCountry"]'))return;
  const form=event.target.closest('form');
  if(!form)return;
  const isUS=event.target.value==='US';
  const stateField=form.querySelector('[data-us-state-field]');
  const state=stateField?.querySelector('select[name="billingState"]');
  if(stateField)stateField.style.display=isUS?'':'none';
  if(state){state.disabled=!isUS;state.required=isUS;if(!isUS)state.value='';}
  const businessId=form.querySelector('input[name="businessId"]');
  if(businessId){
    businessId.required=isUS;
    businessId.placeholder=isUS?'12-3456789':'1234567-8';
    if(isUS)businessId.setAttribute('pattern','[0-9]{2}-?[0-9]{7}');
    else businessId.removeAttribute('pattern');
  }
});
function billingCountryNotice() {
  return appText(
    'Maksulliset tilaukset ovat saatavilla Suomessa ja Yhdysvalloissa toimiville yrityksille. Muiden maiden myynti avataan myöhemmin. Kysy: info@respondoai.fi.',
    'Betalda abonnemang är tillgängliga för företag i Finland och USA. Andra länder öppnas senare. Kontakt: info@respondoai.fi.',
    'Paid subscriptions are available to businesses in Finland and the United States. Other countries are not open for paid orders yet. Contact: info@respondoai.fi.'
  );
}

// A single explicit acceptance covers the business-only nature of the terms.
// Retain the existing API businessPurchase marker for checkout records and server checks.
function checkoutBusinessTerms(name='terms', classes='') {
  const lang=currentLang();
  return `<label class="business-terms-consent ${classes}">
    <input type="checkbox" name="${name}" required>
    <span>
      ${appText('Hyväksyn','Jag godkänner','I accept')}
      <a href="/kayttoehdot?lang=${lang}" target="_blank" rel="noopener noreferrer">${appText('käyttöehdot','användarvillkoren','the terms of service')}</a> ${appText('sekä','och','and')} <a href="/dpa?lang=${lang}" target="_blank" rel="noopener noreferrer">${appText('henkilötietojen käsittelysopimuksen','personuppgiftsbiträdesavtalet','the data processing agreement')} (${DPA_VERSION})</a>
      ${appText('ja vahvistan, että tilaus tehdään yrityskäyttöön. Olen tutustunut','och bekräftar att beställningen gäller företagsverksamhet. Jag har läst','and confirm that this purchase is for business use. I have read')}
      <a href="/tietosuoja?lang=${lang}" target="_blank" rel="noopener noreferrer">${appText('tietosuojaselosteeseen','integritetspolicyn','the privacy policy')}</a>.
    </span>
  </label>`;
}

// Historical assisted setup form retained for legacy contract coverage only; never rendered in new checkout.
function setupServiceOption() {
  return `<div class="setup-service-wrap field full">
    <label class="setup-service-option">
      <input type="checkbox" name="setupService" value="1">
      <span class="setup-service-copy">
        <span class="setup-service-title"><strong>${appText('Käyttöönottopalvelu','Installationstjänst','Setup service')}</strong><b data-setup-price>200 €</b></span>
        <small data-setup-copy>${appText('Valinnainen kertamaksu. Analysoimme verkkosivusi, otamme botin käyttöön puolestasi ja lähetämme kirjautumistiedot henkilökohtaisesti sähköpostitse viimeistään viikon kuluessa. Tilauspaketin laskutus alkaa vasta, kun olemme toimittaneet kirjautumistiedot ja vahvistaneet luovutuksen. Tämän jälkeen alkaa 7 päivän maksuton kokeilu.','Valfri engångsavgift. Vi analyserar din webbplats, installerar botten och skickar inloggningsuppgifterna personligen via e-post inom en vecka. Abonnemanget debiteras först efter att vi har levererat inloggningsuppgifterna och bekräftat överlämningen. Därefter börjar en gratis provperiod på 7 dagar.','Optional one-time fee. We review your website, set up the bot for you and personally email the login details within one week. Subscription billing is held until we deliver your login credentials and confirm handover. Your 7-day free trial begins after confirmation.')}</small>
      </span>
    </label>
    <label class="setup-service-website" hidden>
      <span>${appText('Analysoitavan yrityssivuston osoite','Webbplats som ska analyseras','Website to analyze')}</span>
      <input type="text" name="setupWebsite" inputmode="url" autocomplete="url" maxlength="300" placeholder="https://company.fi" disabled>
      <small>${appText('Anna verkkosivusi osoite, jotta voimme aloittaa käyttöönottotyön.','Ange din webbplatsadress så att vi kan påbörja installationen.','Enter your website address so we can start the setup.')}</small>
    </label>
    <label class="setup-reference-image" hidden>
      <span>${appText('Lataa kuva botille (esim. yrityksen logo) *','Ladda upp en bild för botten (t.ex. företagets logotyp) *','Upload an image for the bot (e.g. company logo) *')}</span>
      <input type="file" name="setupReferenceImage" accept="image/png,image/jpeg,image/webp" disabled>
      <small>${appText('Pakollinen käyttöönottopalvelussa. PNG, JPG tai WebP, enintään 8 Mt.','Obligatoriskt vid installation. PNG, JPG eller WebP, högst 8 MB.','Required for setup. PNG, JPG or WebP, up to 8 MB.')}</small>
      <img class="setup-image-preview" alt="${appText('Kuvan esikatselu','Förhandsgranskning av bild','Image preview')}" hidden>
    </label>
    <label class="setup-greeting-field" hidden>
      <span>${appText('Botin toivottu tervehdysviesti (valinnainen)','Önskad hälsningsfras för botten (valfritt)','Preferred bot greeting message (optional)')}</span>
      <textarea name="setupGreeting" rows="3" maxlength="220" disabled placeholder="${appText('Hei! Miten voimme auttaa?','Hej! Hur kan vi hjälpa dig?','Hello! How can we help?')}"></textarea>
      <small>${appText('Voit jättää tämän tyhjäksi. Enintään 220 merkkiä.','Du kan lämna detta tomt. Högst 220 tecken.','You can leave this blank. Maximum 220 characters.')}</small>
    </label>
  </div>`;
}

async function uploadSetupImage(formData) {
  if(formData.get('setupService')!=='1')return '';
  const file=formData.get('setupReferenceImage');
  if(!(file instanceof File)||!file.size)
    throw new Error(appText('Valitse kuva botille.','Välj en bild för botten.','Please choose a bot image.'));
  if(file.size>8*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type))
    throw new Error(appText('Kuvan on oltava PNG, JPG tai WebP (enintään 8 Mt).','Bilden måste vara PNG, JPG eller WebP (högst 8 MB).','Use a PNG, JPG or WebP image (max 8 MB).'));
  const response=await fetch('/api/public/setup-image-upload',{
    method:'POST',credentials:'same-origin',headers:{'Content-Type':file.type,'Accept':'application/json'},body:file,
  });
  const result=await response.json().catch(()=>({}));
  if(!response.ok||!result.imageToken)
    throw new Error(result.error||appText('Kuvan lataaminen epäonnistui.','Det gick inte att ladda upp bilden.','Image upload failed.'));
  return result.imageToken;
}

function bindSetupServiceOptions() {
  document.querySelectorAll('#app .setup-service-wrap').forEach((wrap) => {
    const checkbox=wrap.querySelector('input[name="setupService"]');
    const label=wrap.querySelector('.setup-service-website');
    const url=label?.querySelector('input[name="setupWebsite"]');
    const imageLabel=wrap.querySelector('.setup-reference-image');
    const fileInput=imageLabel?.querySelector('input[name="setupReferenceImage"]');
    const preview=imageLabel?.querySelector('.setup-image-preview');
    const greetingLabel=wrap.querySelector('.setup-greeting-field');
    const greeting=greetingLabel?.querySelector('textarea[name="setupGreeting"]');
    if (!checkbox || !label || !url || !fileInput || !greeting) return;
    let previewUrl='';
    fileInput.addEventListener('change',()=>{
      if(previewUrl)URL.revokeObjectURL(previewUrl);
      previewUrl='';
      const file=fileInput.files?.[0];
      if(preview){
        preview.hidden=!file;
        if(file){previewUrl=URL.createObjectURL(file);preview.src=previewUrl;}
        else preview.removeAttribute('src');
      }
    });
    const sync=()=>{
      label.hidden=!checkbox.checked;
      url.disabled=!checkbox.checked;
      url.required=checkbox.checked;
      if(!checkbox.checked) url.value='';
      imageLabel.hidden=!checkbox.checked;
      greetingLabel.hidden=!checkbox.checked;
      fileInput.required=checkbox.checked;
      fileInput.disabled=!checkbox.checked;
      greeting.disabled=!checkbox.checked;
      if(!checkbox.checked){
        fileInput.value='';
        greeting.value='';
        if(previewUrl)URL.revokeObjectURL(previewUrl);
        previewUrl='';
        if(preview){preview.hidden=true;preview.removeAttribute('src');}
      }
      // For assisted setup, the owner assigns the login email and temporary
      // password manually after the bot has been prepared.
      const form=wrap.closest('form#signup');
      if(form) {
        const passwordField=form.querySelector('#signupPasswordField');
        const passwordInput=passwordField?.querySelector('input[name="password"]');
        const socialSignup=form.dataset.oauthVerified==='true';
        if(passwordField) passwordField.hidden=checkbox.checked||socialSignup;
        if(passwordInput) {
          passwordInput.required=!checkbox.checked&&!socialSignup;
          passwordInput.disabled=checkbox.checked||socialSignup;
          if(checkbox.checked) passwordInput.value='';
        }
      }
    };
    checkbox.addEventListener('change',sync);
    sync();
    // Never embed the private founder code in client assets. Price is verified
    // on the server whenever the buyer supplies or changes a code.
    const parentForm=wrap.closest('form');
    const promoInput=parentForm?.querySelector('input[name="referralCode"]');
    const price=wrap.querySelector('[data-setup-price]');
    const note=wrap.querySelector('[data-setup-copy]');
    const baseNote=note?.textContent||'';
    const planPrice=parentForm?.querySelector('.signup-plan-summary-main b');
    const basePlanPrice=planPrice?.textContent||'';
    const hint=parentForm?.querySelector('#referralHint, #workspaceReferralHint');
    const baseHint=hint?.textContent||'';
    const promoDescription=appText(
      'Henkilökohtaisella kampanjakoodilla käyttöönotto ja tilauspaketti ovat 0 €. Valitsemme yrityksellesi sopivat bottiasetukset ja toimitamme kirjautumistiedot henkilökohtaisesti viikon sisällä. Maksuja ei veloiteta myöhemminkään.',
      'Med din personliga kampanjkod kostar både installationen och abonnemanget 0 €. Vi konfigurerar botten och mejlar inloggningsuppgifterna personligen inom en vecka. Inga avgifter debiteras senare.',
      'With your personal promotion code, both setup and the subscription cost €0. We configure your bot and personally email login details within one week. No fees will be collected later.'
    );
    let lastCode=null,seq=0;
    const showPromo=(free)=>{
      if(price) price.textContent=free?'0 €':'200 €';
      if(note) note.textContent=free?promoDescription:baseNote;
      if(planPrice) planPrice.textContent=free?'0 €':basePlanPrice;
      if(hint) hint.textContent=free
        ? appText('Henkilökohtainen kampanjakoodi hyväksytty: paketti ja käyttöönotto 0 €.','Personlig kampanjkod godkänd: abonnemang och installation 0 €.','Personal promo accepted: subscription and setup €0.')
        : (xmasCheckoutNotice(parentForm?.elements?.plan?.value, promoInput?.value) || baseHint);
      const submit=parentForm?.querySelector('button[type="submit"]');
      if(submit && parentForm.id==='signup') {
        submit.innerHTML=free
          ? appText('Jatka maksuttomaan tilaukseen →','Fortsätt med gratis beställning →','Continue with free order →')
          : appText('Jatka maksutavan lisäämiseen →','Fortsätt till betalningsmetod →','Continue to payment method →');
      }
    };
    const refreshPromo=async()=>{
      if(!promoInput) return;
      const code=String(promoInput.value||'').trim();
      if(code===lastCode) return;
      lastCode=code;
      const request=++seq;
      showPromo(false);
      if(!code || code.toUpperCase()==='XMAS26') return;
      try{
        const quote=await api('/api/public/owner-promo-preview',{
          method:'POST',body:JSON.stringify({code}),
        });
        if(request===seq)showPromo(quote?.freeSetup===true && quote?.setupPriceCents===0);
      }catch{if(request===seq)lastCode=null;}
    };
    promoInput?.addEventListener('change',refreshPromo);
    promoInput?.addEventListener('blur',refreshPromo);
    if(promoInput?.value)refreshPromo();
  });
}

function xmasCheckoutNotice(plan, code) {
  if (String(code || '').trim().toUpperCase() !== 'XMAS26') return '';
  return plan === 'respondo_monthly'
    ? appText('XMAS26: 20 % alennus kolmesta ensimmäisestä maksullisesta kuukaudesta, voimassa 31.12.2026 asti.','XMAS26: 20 % rabatt på de tre första betalda månaderna, giltig till 31.12.2026.','XMAS26: 20% off the first three paid months, valid until 31 December 2026.')
    : plan === 'respondo_yearly'
      ? appText('XMAS26: ensimmäinen vuosi 758,40 € (−20 %), seuraavat vuodet 948 €. Voimassa 31.12.2026 asti.','XMAS26: första året 758,40 € (−20 %), följande år 948 €. Giltig till 31.12.2026.','XMAS26: €758.40 for the first year (20% off), then €948 per year. Valid until 31 December 2026.')
      : appText('XMAS26 käy normaaliin kuukausi- tai vuositilaukseen.','XMAS26 gäller vanliga månads- och årsabonnemang.','XMAS26 is valid for standard monthly and annual subscriptions.');
}

function checkoutSignupErrorMessage(err) {
  const message = String(err?.serverMessage || err?.message || '');
  const translations = {
    'XMAS26 is valid for Respondo monthly and annual subscriptions until 31 December 2026.': ['XMAS26 käy kuukausi- ja vuositilauksiin 31.12.2026 asti.','XMAS26 gäller månads- och årsabonnemang till 31.12.2026.','XMAS26 is valid for monthly and annual subscriptions until 31 December 2026.'],
    'Tällä sähköpostilla on jo tili.': ['Tällä sähköpostiosoitteella on jo tili. Kirjaudu sisään tai palauta salasanasi.','Det finns redan ett konto med den här e-postadressen. Logga in eller återställ lösenordet.','An account already exists for this email. Sign in or reset your password.'],
    'Täytä kaikki pakolliset tiedot.': ['Täytä kaikki pakolliset tiedot ja hyväksy ajantasaiset ehdot.','Fyll i alla obligatoriska uppgifter och godkänn de aktuella villkoren.','Complete all required fields and accept the current terms.'],
    'Valitse yrityksen laskutusmaa.': ['Valitse yrityksen laskutusmaa.','Välj företagets faktureringsland.','Choose your company billing country.'],
    'Tämän maan tilaaminen ei ole vielä saatavilla. Ota yhteyttä info@respondoai.fi.': ['Tämän maan tilaaminen ei ole vielä saatavilla. Ota yhteyttä info@respondoai.fi.','Betalda beställningar stöds ännu inte för detta land. Kontakta info@respondoai.fi.','Paid checkout is not available in this country. Contact info@respondoai.fi.'],
    'Valitse yhdysvaltalaisen yrityksen osavaltio.': ['Valitse yhdysvaltalaisen yrityksen osavaltio.','Välj delstat för det amerikanska företaget.','Choose the US state for your business.'],
    'Anna yhdysvaltalaisen yrityksen yhdeksännumeroinen EIN (XX-XXXXXXX).': ['Anna yhdysvaltalaisen yrityksen yhdeksännumeroinen EIN (XX-XXXXXXX).','Ange företagets niosiffriga amerikanska EIN (XX-XXXXXXX).','Enter your company nine-digit EIN (XX-XXXXXXX).'],
    'Vahvista, että tilaat palvelun yrityskäyttöön.': ['Vahvista, että tilaat palvelun yrityskäyttöön.','Bekräfta att beställningen görs för företagets bruk.','Confirm that this subscription is for business use.'],
    'Anna yrityksen nimi.': ['Anna yrityksen nimi.','Ange företagets namn.','Enter the company name.'],
    'Suosittelukoodi toimii vain kuukausitilauksessa.': ['Suosittelukoodi toimii vain kuukausitilauksessa.','Vanliga rekommendationskoder gäller bara månadsabonnemang.','Standard referral codes work with monthly billing only.'],
    'Suosittelukoodi ei ole voimassa.': ['Suosittelukoodi ei ole voimassa.','Rekommendationskoden är ogiltig.','This referral code is invalid.'],
    'Et voi käyttää omaa suosittelukoodiasi.': ['Et voi käyttää omaa suosittelukoodiasi.','Du kan inte använda din egen rekommendationskod.','You cannot use your own referral code.'],
    'Tämä suosittelukoodi on jo käytetty.': ['Tämä suosittelukoodi on jo käytetty.','Den här rekommendationskoden har redan använts.','This referral code has already been used.'],
    'Vahvista sähköpostiosoitteesi ennen tilauksen aloittamista.': ['Vahvista sähköpostiosoitteesi ennen tilauksen aloittamista.','Bekräfta din e-postadress innan du startar beställningen.','Verify your email address before starting checkout.'],
    'Stripe-maksuja ei ole yhdistetty.': ['Maksupalvelu ei ole tällä hetkellä käytettävissä.','Betaltjänsten är för närvarande inte tillgänglig.','Payments are currently unavailable.'],
  };
  if (Object.hasOwn(translations, message)) return appText(...translations[message]);
  if (message.endsWith(' is only valid for US business subscriptions on Advanced, Premium and Enterprise.'))
    return appText('Tämä kampanjakoodi on tarkoitettu vain yhdysvaltalaisille Advanced-, Premium- ja Enterprise-yritystilauksille.','Den här kampanjkoden gäller endast amerikanska företagsabonnemang på Advanced, Premium och Enterprise.','This promotion is valid only for US business subscriptions on Advanced, Premium and Enterprise.');
  // Unknown server errors may be English, Finnish, or technical; never display
  // untranslated checkout diagnostics to a customer in the wrong language.
  if (currentLang() === 'fi') return message || 'Tilauksen aloittaminen epäonnistui.';
  return appText('Tilauksen aloittaminen epäonnistui. Yritä uudelleen tai ota yhteyttä info@respondoai.fi.','Beställningen kunde inte startas. Försök igen eller kontakta info@respondoai.fi.','Checkout could not be started. Try again or contact info@respondoai.fi.');
}

function signup() {
  const params = new URLSearchParams(location.search);
  const ownerTestAccessToken = String(params.get('owner-test-token') || '').trim();
  const ownerTestAccess = params.get('owner-test') === '1' && cfg.ownerTestEnabled === true && Boolean(ownerTestAccessToken);
  const requestedPlan = params.get('plan') || 'respondo_monthly';
  const plan = requestedPlan === 'owner_test' && ownerTestAccess ? 'owner_test' : requestedPlan === 'respondo_yearly' ? 'respondo_yearly' : 'respondo_monthly';
  const referralCode = String(params.get('ref') || '').trim().toUpperCase();
  const planDetails = { name:'Respondo AI', monthly:99, yearly:79, yearlyTotal:948 };
  const annualBilling = plan === 'respondo_yearly';
  const testBilling = plan === 'owner_test';
  const selectedPrice = testBilling ? '0,50 €' : (annualBilling ? planDetails.yearly : planDetails.monthly) + ' €' + appText('/kk','/mån','/month');
  const billingExplanation = testBilling
    ? appText('Kertaveloitus heti.','Engångsdebitering direkt.','One-time payment charged now.')
    : annualBilling
      ? appText(planDetails.yearlyTotal + ' € veloitetaan vuosittain 7 päivän kokeilun jälkeen.',planDetails.yearlyTotal + ' € debiteras årligen efter 7 dagars provperiod.','€' + planDetails.yearlyTotal + ' is billed annually after the 7-day trial.')
      : appText('Laskutus kuukausittain 7 päivän kokeilun jälkeen.','Debiteras månadsvis efter 7 dagars provperiod.','Billed monthly after the 7-day trial.');
  return `<div class="signup-dark-shell">
    <main class="formpage signup-page">
      <div class="container checkout-layout signup-layout">
        <section class="cinematic-checkout-heading"><img src="/respondo-symbol.svg" width="48" height="48" alt="Respondo AI"><h1>${appText('Viimeistele tilisi.','Slutför ditt konto.','Make it yours.')}</h1><p>${testBilling ? appText('Omistajan testitilaus.','Ägarens testbeställning.','Owner test checkout.') : appText('7 päivää maksutonta kokeilua. Ei sitoutumista.','7 dagars gratis provperiod. Ingen bindningstid.','7 days free. No commitment.')}</p></section>
        <form class="formcard premium-form" id="signup">
          <div class="form-head"><span>${appText('LUO TILI','SKAPA KONTO','CREATE ACCOUNT')}</span><b>${plan === 'owner_test' ? appText('0,50 € · veloitus heti','0,50 € · debiteras direkt','€0.50 · charged now') : appText('7 päivää ilmaiseksi','7 dagar gratis','7 days free')}</b></div>
          ${socialAuthButtons('signup',plan)}
          <div class="formgrid">
            <div class="field"><label>${appText('Nimi','Namn','Name')}</label><input name="fullName" autocomplete="name" required placeholder="${appText('Etunimi Sukunimi','Förnamn Efternamn','First name Last name')}"></div>
            <div class="field"><label>${appText('Sähköposti','E-post','Email')}</label><input name="email" type="email" autocomplete="email" required placeholder="${appText('sinä@yritys.fi','du@foretag.se','you@company.com')}"></div>
            <div class="field"><label>${appText('Yritys','Företag','Company')}</label><input name="companyName" required placeholder="${appText('Yrityksen nimi','Företagets namn','Company name')}"></div>
            <div class="field"><label>${appText('Y-tunnus','FO-nummer','Business ID')}</label><input name="businessId" placeholder="1234567-8"></div>
            ${checkoutBillingCountryField()}
            <div class="field full" id="signupPasswordField"><label>${appText('Salasana','Lösenord','Password')}</label><input name="password" type="password" data-customer-password minlength="8" maxlength="200" autocomplete="new-password" required placeholder="${appText('Vähintään 8 merkkiä','Minst 8 tecken','At least 8 characters')}">${passwordStrengthMarkup()}</div>
            <input type="hidden" name="plan" value="${plan}">
            <div class="signup-plan-summary field full" role="note" aria-label="${appText('Valittu paketti','Valt abonnemang','Selected plan')}">
              <div class="signup-plan-summary-top">
                <span>${appText('VALITSEMASI PAKETTI','DITT VALDA ABONNEMANG','YOUR SELECTED PLAN')}</span>
                ${testBilling ? '' : `<a href="/tilaus?plan=${annualBilling ? 'respondo_monthly' : 'respondo_yearly'}&amp;lang=${currentLang()}${params.get('demo')==='1' ? '&amp;demo=1' : ''}" class="signup-change-plan">${annualBilling ? appText('Vaihda kuukausitilaukseen','Byt till månadsabonnemang','Switch to monthly') : appText('Vaihda vuositilaukseen','Byt till årsabonnemang','Switch to annual')}</a>`}
              </div>
              <div class="signup-plan-summary-main">
                <strong>${testBilling ? appText('Omistajan testi','Ägarens test','Owner test') : planDetails.name}</strong>
                <b>${selectedPrice}</b>
              </div>
              <p>${billingExplanation}</p><small>${appText('Hinta sisältää ALV:n Suomessa.','Priset inkluderar moms i Finland.','Price includes VAT in Finland.')}</small>
            </div>
            <div class="field full referral-signup-field">
              <label>${appText('Suosittelukoodi','Rekommendationskod','Referral code')} <span>${appText('valinnainen','valfri','optional')}</span></label>
              <input name="referralCode" maxlength="32" autocomplete="off" value="${esc(referralCode)}" placeholder="${appText('Syötä suosittelukoodi','Ange rekommendationskod','Enter referral code')}">
              <small id="referralHint">${appText('Tavalliset suosittelukoodit koskevat ensimmäistä maksullista kuukautta. Muiden kampanjoiden ehdot tarkistetaan tilauksen yhteydessä.','Vanliga rekommendationskoder gäller den första betalda månaden. Villkor för andra kampanjer kontrolleras vid beställning.','Standard referral codes apply to the first paid month. Other promotion terms are checked during checkout.')}</small>
            </div>
            ${checkoutBusinessTerms('terms', 'checkrow field full')}
          </div>
          ${ownerTestAccess ? `<input type="hidden" name="ownerTestAccessToken" value="${esc(ownerTestAccessToken)}">` : ''}
          <button class="btn checkout-button" type="submit">${appText('Jatka maksutavan lisäämiseen','Fortsätt till betalningsmetod','Continue to payment method')} <span>→</span></button>
          <div id="signupVerifyPanel" class="notice" hidden style="display:none;margin-top:20px">
            <h3>${appText( 'Vahvista sähköpostisi','Bekräfta din e-postadress','Verify your email' )}</h3>
            <p id="signupVerifyInfo"></p>
            <label class="field" for="signupVerifyCode">${appText('Vahvistuskoodi','Bekräftelsekod','Verification code')}
              <input id="signupVerifyCode" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" placeholder="123456">
            </label>
            <button type="button" id="signupVerifyConfirm" class="btn checkout-button">${appText('Vahvista ja jatka','Bekräfta och fortsätt','Verify and continue')} →</button>
            <button type="button" id="signupVerifyResend" class="password-reset-link">${appText('Lähetä uusi koodi','Skicka ny kod','Send a new code')}</button>
            <button type="button" id="signupVerifyChange" class="password-reset-link">${appText('Vaihda sähköpostiosoitetta','Ändra e-postadress','Change email address')}</button>
            <div id="signupVerifyMsg" role="status" aria-live="polite"></div>
          </div>
          <div class="form-security"><span>◈</span> ${appText('Korttitiedot käsittelee Stripe. Respondo ei näe eikä tallenna korttinumeroasi.','Kortuppgifterna behandlas av Stripe. Respondo ser eller lagrar inte ditt kortnummer.','Card details are processed by Stripe. Respondo does not see or store your card number.')}</div>
          <div id="msg">${oauthErrorMessage() ? `<div class="notice error">${esc(oauthErrorMessage())}</div>` : ''}</div>
        </form>
        <div class="signup-seller-note">
          <small>${appText('Y-tunnus','FO-nummer','Business ID')} ${esc(cfg.businessId || '3599437-5')} · ${esc(cfg.sellerName || 'Movexa')} · ${appText('Suomi','Finland','Finland')}</small>
        </div>
      </div>
    </main>
  </div>`;
}

function setupOrderConfirmation() {
  const emailed=new URLSearchParams(location.search).get('email')==='sent';
  return `<div class="setup-confirmation-page">
    ${nav()}
    <main class="setup-confirmation-main">
      <section class="setup-confirmation-card" aria-labelledby="setupConfirmationTitle">
        <img class="rb-welcome-mascot" src="/respondo-mascot.svg" alt="" width="86" height="86"><div class="setup-confirmation-mark" aria-hidden="true">✓</div>
        <small class="setup-confirmation-eyebrow">${appText('KÄYTTÖÖNOTTOPALVELU','INSTALLATIONSTJÄNST','SETUP SERVICE')} · RESPONDO AI</small>
        <h1 id="setupConfirmationTitle">${emailed
          ? appText('Olemme lähettäneet sinulle sähköpostia.','Vi har skickat ett mejl till dig.','We have sent you an email.')
          : appText('Tilauksesi on vastaanotettu.','Vi har tagit emot din beställning.','Your order has been received.')}</h1>
        <p class="setup-confirmation-lead">${appText(
          'Kiitos tilauksestasi. Käyttöönottopalvelusi on käsittelyssä. Analysoimme verkkosivusi ja otamme Respondo-botin käyttöön puolestasi. Saat kirjautumistiedot henkilökohtaisella sähköpostilla viimeistään viikon kuluessa tilauksesta. Tilauspaketin laskutus käynnistyy vasta luovutuksen vahvistamisen jälkeen, jolloin alkaa seitsemän päivän maksuton kokeilu.',
          'Tack för din beställning. Vi behandlar din beställning, granskar webbplatsen och installerar botten åt dig. Du får inloggningsuppgifterna personligen via e-post inom en vecka. Abonnemanget börjar debiteras först efter bekräftad överlämning och en gratis provperiod på sju dagar.',
          'Thank you for your order. Your setup service is being processed. We will review your website and set up your Respondo bot. Your login credentials will arrive in a personal email within one week. Subscription billing starts only after handover confirmation and a seven-day free trial.'
        )}</p>
        <div class="setup-confirmation-steps">
          <div><span>01</span><div><strong>${appText('Tilaus vastaanotettu','Beställning mottagen','Order received')}</strong><small>${appText('Käyttöönottopalvelusi on tilattu.','Din installationstjänst är beställd.','Your setup service has been ordered.')}</small></div></div>
          <div><span>02</span><div><strong>${appText('Verkkosivun analysointi ja viimeistely','Analys och konfiguration','Website review and setup')}</strong><small>${appText('Valmistelemme botin yrityksesi tietojen perusteella.','Vi förbereder botten med företagets information.','We prepare your bot using your business information.')}</small></div></div>
          <div><span>03</span><div><strong>${appText('Saat botin ja kirjautumistiedot viikon sisällä','Botten och inloggningen inom en vecka','Bot and login details within one week')}</strong><small>${appText('Lähetämme sinulle kirjautumissähköpostin ja väliaikaisen salasanan henkilökohtaisesti viikon sisällä. Voit vaihtaa salasanan asetuksissa.','Du får din inloggningsadress och ett tillfälligt lösenord personligen via e-post inom en vecka. Du kan ändra lösenordet senare.','You will receive your login email and temporary password personally within one week. You can change your password later in Settings.')}</small></div></div>
        </div>
        <p class="setup-confirmation-footnote">${emailed
          ? appText('Tarkista myös roskapostikansiosi.','Kontrollera även din skräppost.','Remember to check your spam folder.')
          : appText('Vahvistussähköposti on käsittelyssä. Tarvittaessa voit ottaa yhteyttä osoitteeseen info@respondoai.fi.','Bekräftelsemejlet behandlas. Vid behov kan du kontakta info@respondoai.fi.','Your confirmation email is being processed. Contact info@respondoai.fi if you need assistance.')}</p>
        <details class="rb-confirmation-help"><summary>${appText("Mitä tapahtuu seuraavaksi?","Vad händer härnäst?","What happens next?")}</summary><p>${appText("Tarkista sähköpostisi ja odota henkilökohtaista luovutusviestiä. Jos tarvitset apua, ota yhteyttä tukeen.","Kontrollera din e-post och invänta det personliga överlämningsmeddelandet. Kontakta supporten om du behöver hjälp.","Check your email and wait for the personal handover message. Contact support if you need assistance.")}</p><a href="mailto:info@respondoai.fi">info@respondoai.fi</a></details><a href="/" class="setup-confirmation-back">${appText('Takaisin etusivulle','Tillbaka till startsidan','Back to homepage')} <span aria-hidden="true">→</span></a>
      </section>
    </main>
    ${footer()}
  </div>`;
}

function login() {
  const loginParams = new URLSearchParams(location.search);
  const initialSetupPassword = loginParams.get('setup') === '1' && Boolean(loginParams.get('reset'));
  const checkoutError = loginParams.get('checkout_error') === '1';
  const passwordResetDone = loginParams.get('password_reset') === '1';
  const resetMode = Boolean(loginParams.get('reset'));
  return `<div class="respondo-auth-shell${resetMode ? ' login-reset-mode' : ''}">
    <header class="respondo-auth-header">
      <a class="respondo-auth-brand" href="/" aria-label="Respondo AI"><img src="/respondo-symbol.svg" width="32" height="32" alt=""><span>RESPONDO AI</span></a>
      ${languageSwitch()}
    </header>
    <main class="respondo-auth-main">
      <div class="respondo-auth-stack">
        <section class="respondo-auth-title">
          <h1>${resetMode ? (initialSetupPassword ? appText('Luo salasanasi.','Skapa ditt lösenord.','Create your password.') : appText('Uusi salasana.','Nytt lösenord.','Reset your password.')) : appText('Tervetuloa takaisin.','Välkommen tillbaka.','Welcome back.')}</h1>
          <p>${resetMode ? appText('Valitse uusi turvallinen salasana tilillesi.','Välj ett nytt säkert lösenord för ditt konto.','Choose a new secure password for your account.') : appText('Kirjaudu Respondo-työtilaasi.','Logga in på din Respondo-arbetsyta.','Sign in to your Respondo workspace.')}</p>
        </section>
        <button type="button" class="auth-staff-toggle" id="showAgentLogin" aria-expanded="false" aria-controls="agentLoginPanel">${appText('Työntekijän kirjautuminen','Medarbetarinloggning','Staff login')} <span aria-hidden="true">↗</span></button>
        <div id="agentLoginPanel" hidden>
        <section class="formcard premium-form agent-login-card">
          <div class="form-head"><span>${appText('ASIAKASPALVELIJA','KUNDSERVICE','SUPPORT AGENT')}</span><b>${appText('Työntekijän kirjautuminen','Medarbetarinloggning','Staff login')}</b></div>
          <p class="agent-login-intro">${appText('Kirjaudu yrityksesi työntekijätunnuksella.','Logga in med företagets medarbetarkonto.','Log in with your company staff account.')}</p>
          <div class="agent-login-fields">
            <div class="field"><label for="agentUsername">${appText('Käyttäjänimi','Användarnamn','Username')}</label><input id="agentUsername" name="agentUsername" autocomplete="username" minlength="3"></div>
            <div class="field"><label for="agentPassword">${appText('Salasana','Lösenord','Password')}</label><input id="agentPassword" name="agentPassword" type="password" autocomplete="current-password"></div>
            <button class="btn checkout-button" type="button" id="submitAgentLogin">${appText('Kirjaudu työntekijänä','Logga in som medarbetare','Log in as staff')} <span>→</span></button>
            <small>${appText('Unohtuiko työntekijän salasana? Yrityksen pääkäyttäjä voi vaihtaa sen hallintapaneelista.','Glömt medarbetarlösenordet? Företagets huvudanvändare kan byta det i kontrollpanelen.','Forgot the staff password? The company owner can reset it from the dashboard.')}</small>
            <div id="agentLoginMsg" role="status" aria-live="polite"></div>
          </div>
        </section>
        </div>
        <form class="formcard premium-form login-card" id="login">
          <div class="form-head"><span>${appText('KIRJAUDU','LOGGA IN','LOG IN')}</span></div>
          ${socialAuthButtons('login')}
          <div class="field"><label for="customerLoginEmail">${appText('Sähköposti tai kirjautumistunnus','E-postadress eller inloggnings-ID','Email or login ID')}</label><input id="customerLoginEmail" name="email" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="254" required placeholder="${appText('sinä@yritys.fi tai RSP-XXXXXXXXXXXX','du@foretag.se eller RSP-XXXXXXXXXXXX','you@company.com or RSP-XXXXXXXXXXXX')}"></div>
          <div class="field"><label for="customerLoginPassword">${appText('Salasana','Lösenord','Password')}</label><input id="customerLoginPassword" name="password" type="password" autocomplete="current-password" required placeholder="••••••••••"></div>
          <button class="btn checkout-button" type="submit">${appText('Kirjaudu sisään','Logga in','Log in')} <span>→</span></button>
          ${cfg.passwordResetAvailable
            ? `<button class="password-reset-link" type="button" id="showPasswordReset" aria-expanded="false" aria-controls="passwordResetRequestPanel">${appText('Unohtuiko salasana?','Glömt lösenordet?','Forgot password?')}</button>
          <div id="passwordResetRequestPanel" hidden>
            <div class="agent-login-fields">
              <div class="field"><label for="resetEmail">${appText('Tilisi sähköposti','Kontots e-postadress','Account email')}</label><input id="resetEmail" type="email" autocomplete="email" placeholder="${appText('sinä@yritys.fi','du@foretag.se','you@company.com')}"></div>
              <button class="btn checkout-button" type="button" id="requestPasswordReset">${appText('Lähetä palautuslinkki','Skicka återställningslänk','Send reset link')} →</button>
              <div id="passwordResetRequestMsg" role="status" aria-live="polite"></div>
            </div>
          </div>`
            : `<a class="password-reset-link" href="mailto:${esc(cfg.supportEmail)}?subject=${encodeURIComponent('Salasanan palautus / Respondo AI')}">${appText('Unohtuiko salasana? Ota yhteyttä tukeen.','Glömt lösenordet? Kontakta supporten.','Forgot password? Contact support.')}</a>`}
          <div id="passwordResetConfirmPanel" hidden>
            <div class="agent-login-fields">
              <div class="field"><label for="resetNewPassword">${initialSetupPassword ? appText('Luo salasana Respondo-tilillesi','Skapa lösenord till ditt Respondo-konto','Create your Respondo password') : appText('Uusi salasana','Nytt lösenord','New password')}</label><input id="resetNewPassword" type="password" autocomplete="new-password" data-customer-password minlength="8" maxlength="200">${passwordStrengthMarkup()}</div>
              <div class="field"><label for="resetConfirmPassword">${appText('Uusi salasana uudelleen','Upprepa nytt lösenord','Repeat new password')}</label><input id="resetConfirmPassword" type="password" autocomplete="new-password" minlength="10" maxlength="200"></div>
              <button class="btn checkout-button" type="button" id="confirmPasswordReset">${initialSetupPassword ? appText('Ota tili käyttöön','Aktivera konto','Activate account') : appText('Tallenna uusi salasana','Spara nytt lösenord','Save new password')} →</button>
              <div id="passwordResetConfirmMsg" role="status" aria-live="polite"></div>
            </div>
          </div>
          <div class="respondo-signup-prompt">${appText('Eikö sinulla ole vielä tiliä?','Har du inget konto ännu?',"Don't have an account yet?")} <a href="/tilaus" class="respondo-signup-link">${appText('Rekisteröidy tästä','Registrera dig här','Sign up here')}</a></div>
          ${resetMode ? `<a class="auth-back-login" href="/kirjaudu?lang=${currentLang()}">${appText('Takaisin kirjautumiseen','Tillbaka till inloggning','Back to login')}</a>` : ''}
          <div id="msg" role="status" aria-live="polite">${passwordResetDone
            ? `<div class="notice success">${appText('Salasana vaihdettu. Voit nyt kirjautua uudella salasanalla.','Lösenordet har ändrats. Du kan nu logga in med det nya lösenordet.','Password changed. You can now log in with your new password.')}</div>`
            : oauthErrorMessage()
              ? `<div class="notice error">${esc(oauthErrorMessage())}</div>`
              : (checkoutError ? `<div class="notice error">${appText('Automaattinen kirjautuminen ei onnistunut. Kirjaudu samalla sähköpostilla ja salasanalla, jonka loit ennen maksua.','Automatisk inloggning misslyckades. Logga in med samma e-postadress och lösenord som du skapade före betalningen.','Automatic sign-in failed. Log in with the same email and password you created before payment.')}</div>` : '')}</div>
        </form>
      </div>
    </main>
    <footer class="respondo-auth-footer">
      <a href="/tietosuoja?lang=${currentLang()}">${appText('Tietosuoja','Integritet','Privacy')}</a>
      <a href="/kayttoehdot?lang=${currentLang()}">${appText('Käyttöehdot','Villkor','Terms')}</a>
      <a href="/trust?lang=${currentLang()}">Trust Center</a><a href="/status?lang=${currentLang()}">Status</a><a href="mailto:${esc(cfg.supportEmail || 'info@respondoai.fi')}">${appText('Tuki','Support','Support')}</a>
    </footer>
  </div>`;
}

function agentLoginDialog() {
  const username=prompt(appText('Käyttäjänimi','Användarnamn','Username'));
  if (!username) return;
  const password=prompt(appText('Salasana','Lösenord','Password'));
  if (!password) return;
  api('/api/auth/agent-login',{method:'POST',body:JSON.stringify({username,password})}).then(()=>{ location.href='/app'; }).catch((e)=>alert(e.message));
}

const LEGAL = {
  kayttoehdot: {
    label: 'LAKIASIAT / 01',
    title: 'Käyttöehdot',
    intro: 'Näissä ehdoissa kerrotaan, millä ehdoilla yritysasiakkaat voivat käyttää Respondo AI -palvelua.',
    sections: [
      ['1. Palveluntarjoaja', `Respondo AI on Movexan tarjoama palvelu. Sopimuskumppani on Movexa, Y-tunnus ${cfg.businessId || '3599437-5'}, Suomi. Yhteydenotot: ${cfg.supportEmail}.`],
      ['2. Palvelu', 'Respondo AI on yrityksille tarkoitettu asiakaspalvelu- ja ajanvarauspalvelu. Palveluun voi kuulua verkkosivubotti, yrityksen tietopohja, asiakasviestien käsittely, live-asiakaspalvelu erillisillä työntekijätileillä, kielitaitoon perustuva keskustelujen ohjaus, tarjous- ja yhteydenottopyynnöt, ajanvaraukset sekä asiakkaan erikseen yhdistämät ulkopuoliset palvelut, kuten Google Calendar. Käytettävissä olevat ominaisuudet voivat riippua asiakkaan asetuksista ja tilauksesta.'],
      ['3. Automaattiset vastaukset', 'Respondo AI tuottaa asiakasvastauksia yrityksen palveluun lisäämien tietojen ja käytössä olevien toimintojen perusteella. Automaattinen vastaus voi olla virheellinen tai puutteellinen, joten asiakasyritys vastaa omien tietojensa oikeellisuudesta ja siitä, missä tilanteissa automaattisia vastauksia käytetään. Palvelua ei tule käyttää lainvastaisiin tarkoituksiin tai sellaisiin korkean riskin päätöksiin, joissa automaattinen vastaus yksin voi aiheuttaa olennaista vahinkoa.'],
      ['4. Google Calendar ja muut integraatiot', 'Asiakas voi vapaaehtoisesti yhdistää Google Calendarin tai muun tuetun palvelun. Respondo käyttää asiakkaan myöntämiä oikeuksia vain kyseisen käyttäjälle näkyvän toiminnon toteuttamiseen, kuten varausten saatavuuden tarkistamiseen ja kalenteritapahtumien luomiseen. Asiakas voi poistaa integraation käytöstä palvelun asetuksista tai kyseisen ulkopuolisen palvelun tiliasetuksista.'],
      ['5. Kokeilu ja tilaus', `Palvelua voi kokeilla ${cfg.trialDays || 7} päivää ilmaiseksi. Maksutapa voidaan lisätä kokeilun alussa. Ellei tilausta peruta ennen kokeilun päättymistä, tilaus jatkuu valitun laskutusjakson mukaisena maksullisena tilauksena.`],
      ['6. Hinnat ja verot', 'Uusille asiakkaille tarjotaan 99 €/kk kuukausitilaus tai 948 €/vuosi vuositilaus (79 €/kk laskennallinen hinta), joka veloitetaan kokonaisuudessaan kerran vuodessa. Aiemmat tilaukset jatkuvat sopimusehtojensa mukaisesti. Suomessa verollisen kotimaan myynnin hinnat sisältävät 25,5 % arvonlisäveron. Ennen maksamista asiakkaalle näytetään valittu paketti, kokonaishinta ja laskutusjakso.'],
      ['7. Maksaminen ja uusiminen', 'Maksut käsitellään Stripen kautta. Jatkuva tilaus uusiutuu valitun laskutusjakson mukaisesti, kunnes se perutaan. Maksun epäonnistuminen voi johtaa palvelun rajoittamiseen tai keskeyttämiseen.'],
      ['8. Peruminen', 'Tilauksen voi perua milloin tahansa. Peruminen estää seuraavan laskutusjakson uusiutumisen. Jo maksettu laskutuskausi jatkuu normaalisti kauden loppuun, ellei pakottava lainsäädäntö tai erikseen sovittu ehto edellytä muuta.'],
      ['9. Asiakkaan vastuu', 'Asiakas vastaa käyttäjätilinsä suojaamisesta, palveluun lisäämiensä tietojen oikeellisuudesta, tarvittavista oikeuksista ja suostumuksista sekä siitä, että palvelun käyttö, asiakasviestintä ja henkilötietojen käsittely ovat sovellettavan lain mukaisia.'],
      ['10. Palvelun saatavuus ja muutokset', 'Palvelua kehitetään jatkuvasti. Huollot, tietoliikennehäiriöt tai ulkopuolisten palvelujen häiriöt voivat aiheuttaa käyttökatkoja. Ominaisuuksia voidaan muuttaa tietoturvan, lain, palveluntarjoajien vaatimusten tai palvelun kehittämisen vuoksi. Olennaisista asiakkaan oikeuksiin vaikuttavista muutoksista pyritään ilmoittamaan kohtuullisesti etukäteen.'],
      ['11. Immateriaalioikeudet', 'Respondo AI -palvelun ohjelmisto, ulkoasu ja palveluntarjoajan aineistot kuuluvat palveluntarjoajalle tai sen lisenssinantajille. Asiakas säilyttää oikeudet itse palveluun lisäämäänsä aineistoon ja antaa Respondolle vain palvelun toteuttamiseen tarvittavan käyttöoikeuden.'],
      ['12. Vastuun rajoitus', 'Pakottavan lain sallimissa rajoissa Respondo AI ei vastaa välillisistä vahingoista, menetetystä liikevaihdosta tai vahingoista, jotka johtuvat asiakkaan virheellisistä tiedoista, ulkopuolisen palvelun häiriöstä tai automaattisen vastauksen käyttämisestä ilman asianmukaista tarkistusta. Tämä kohta ei rajoita vastuuta siltä osin kuin vastuuta ei lain mukaan voida rajoittaa.'],
      ['13. Ehtojen soveltaminen', 'Näihin ehtoihin sovelletaan Suomen lakia. Mahdolliset erimielisyydet pyritään ensisijaisesti ratkaisemaan neuvottelemalla.'],
    ],
  },
  tietosuoja: {
    label: 'LAKIASIAT / 02',
    title: 'Tietosuojaseloste',
    intro: 'Tässä kerrotaan, mitä henkilötietoja Respondo AI käsittelee, miksi niitä käsitellään ja miten Google-käyttäjädataa käytetään.',
    sections: [
      ['1. Rekisterinpitäjä', `Movexa (Y-tunnus ${cfg.businessId || '3599437-5'}) tarjoaa Respondo AI:n. Tietosuoja- ja muut yhteydenotot: ${cfg.supportEmail}.`],
      ['2. Käsiteltävät tiedot', 'Voimme käsitellä käyttäjän nimeä, sähköpostiosoitetta, kirjautumis- ja tilitietoja, yrityksen nimeä, yhteystietoja ja Y-tunnusta, tilaus- ja laskutustunnisteita, yrityksen tietopohjaan lisäämiä tietoja, palvelun asetuksia sekä asiakkaiden chat-, yhteydenotto-, tarjous- ja ajanvaraustietoja siltä osin kuin yritys käyttää näitä toimintoja. Markkinointisivun kävijätilastointia varten käsitellään lisäksi vierailun ajankohtaa, avattua sivupolkua, viittaavaa verkkotunnusta, mahdollisia UTM-kampanjatietoja ja yksisuuntaisesti pseudonymisoitua kävijätunnistetta. Raakaa IP-osoitetta ei tallenneta kävijätilastotauluun.'],
      ['3. Käsittelyn tarkoitukset ja perusteet', 'Tietoja käsitellään palvelun toimittamiseen ja sopimuksen täyttämiseen, käyttäjän tunnistamiseen, asiakaspalveluun, tilausten ja maksujen hallintaan, ajanvarausten toteuttamiseen, palvelun turvallisuuden ylläpitämiseen, väärinkäytösten ehkäisyyn sekä lakisääteisten velvoitteiden hoitamiseen. Pseudonyymia, palvelinpuolista kävijätilastointia käytetään käyttäjän suostumuksella sivuston käytön, markkinointikanavien ja teknisen toimivuuden ymmärtämiseen. Ilman suostumusta valinnaista kävijätilastointia ei käynnistetä. Tarvittaessa muu käsittely voi perustua myös käyttäjän suostumukseen.'],
      ['4. Google-tili ja Google Calendar', 'Kun käyttäjä yhdistää Google Calendarin, Respondo pyytää Google OAuth -oikeuden calendar.events sekä kirjautumiseen tarvittavat openid-, email- ja profile-oikeudet. Calendar-oikeus mahdollistaa kalenteritapahtumien tarkastelun ja muokkaamisen. Respondo käyttää kalenteritietoja vain käyttäjälle näkyvien ajanvaraustoimintojen toteuttamiseen: olemassa olevia tapahtumia tarkastetaan päällekkäisten varausten estämiseksi ja hyväksytyistä varauksista voidaan luoda tapahtumia käyttäjän kalenteriin. Google Calendarin yhdistäminen on vapaaehtoista.'],
      ['5. Google API Services User Data Policy', 'Google Workspace -rajapinnoista saatavia tietoja käytetään Google API Services User Data Policyn ja sen Limited Use -vaatimusten mukaisesti. Google-käyttäjädataa ei myydä, käytetä mainonnan kohdentamiseen eikä käytetä yleisten tekoäly- tai koneoppimismallien kouluttamiseen. Tietoja käytetään vain käyttäjän pyytämien Respondo AI -toimintojen toteuttamiseen, tietoturvaan tai lain edellyttämissä tilanteissa.'],
      ['6. Google-tietojen jakaminen ja ihmisten pääsy', 'Google-käyttäjädataa ei luovuteta ulkopuolisille muuhun tarkoitukseen kuin palvelun välttämättömään tekniseen toteuttamiseen käyttäjän luvalla, tietoturvan varmistamiseen tai lain noudattamiseen. Henkilöstön pääsy käyttäjädataan rajataan tilanteisiin, joissa käyttäjä on antanut siihen nimenomaisen luvan, pääsy on tarpeen tietoturvan tai väärinkäytöksen selvittämiseksi tai laki sitä edellyttää.'],
      ['7. OAuth-tunnisteet ja turvallisuus', 'Google-yhteyden käyttöön tarvittavat OAuth-tunnisteet käsitellään palvelimella ja suojataan tallennettaessa. Palvelu käyttää HTTPS-yhteyksiä. Käyttöoikeuksia pyydetään vain palvelun nykyisten toimintojen toteuttamiseen tarvittavassa laajuudessa.'],
      ['8. Maksut', 'Korttitiedot käsittelee Stripe omien ehtojensa ja tietosuojakäytäntöjensä mukaisesti. Respondo ei tallenna varsinaista korttinumeroa omaan tietokantaansa. Respondo voi säilyttää maksuihin liittyviä asiakas-, tilaus-, lasku- ja tapahtumatunnisteita.'],
      ['9. Palveluntarjoajat ja alikäsittelijät', 'Palvelun toteuttamisessa voidaan käyttää infrastruktuuri-, tietokanta-, maksu- ja Google-palveluja. Kieliversioiden tuottamisessa tekstiä voidaan välittää Googlen käännöspalveluun. Tietoja luovutetaan ulkopuolisille palveluille vain siinä laajuudessa kuin kyseisen toiminnon toteuttaminen edellyttää ja sovellettavien sopimusten sekä tietosuojavaatimusten mukaisesti.'],
      ['10. Kansainväliset siirrot', 'Osa palveluntarjoajista voi käsitellä tietoja Euroopan talousalueen ulkopuolella. Tällöin siirroissa käytetään sovellettavan tietosuojalainsäädännön edellyttämiä suojatoimia, kuten Euroopan komission hyväksymiä vakiosopimuslausekkeita, kun niitä tarvitaan.'],
      ['11. Säilytys', 'Tietoja säilytetään vain niin kauan kuin niitä tarvitaan palvelun toimittamiseen, sopimus- ja kirjanpitovelvoitteiden hoitamiseen, tietoturvaan tai lakisääteisiin velvoitteisiin. Tarpeettomat tiedot poistetaan tai anonymisoidaan kohtuullisessa ajassa. Google-käyttäjädatasta ei tehdä pysyvää kopiota muihin tarkoituksiin.'],
      ['12. Tietojen poistaminen ja Google-yhteyden peruuttaminen', 'Käyttäjä voi pyytää henkilötietojensa poistamista tai muuta tietosuojaoikeuksiensa toteuttamista ottamalla yhteyttä Respondoon. Google-yhteyden voi katkaista Respondon asetuksista tai Google-tilin kolmannen osapuolen yhteyksien asetuksista. Yhteyden katkaisemisen jälkeen uusia Google Calendar -tietoja ei haeta kyseisen yhteyden kautta. Lakisääteisesti säilytettävät tiedot voidaan säilyttää vaaditun ajan.'],
      ['13. Rekisteröidyn oikeudet', 'Sovellettavan lainsäädännön mukaisesti rekisteröidyllä voi olla oikeus saada pääsy tietoihinsa, oikaista tai poistaa tietoja, rajoittaa tai vastustaa käsittelyä, siirtää tietoja järjestelmästä toiseen sekä peruuttaa suostumus. Rekisteröidyllä on myös oikeus tehdä valitus toimivaltaiselle tietosuojaviranomaiselle.'],
      ['14. Yritysasiakkaiden loppuasiakkaiden tiedot', 'Kun yritysasiakas käyttää Respondoa omien asiakkaidensa viestien tai varausten käsittelyyn, yritysasiakas toimii lähtökohtaisesti kyseisten henkilötietojen rekisterinpitäjänä ja Respondo käsittelijänä yrityksen ohjeiden mukaisesti. Yritysasiakkaan tulee antaa omille asiakkailleen tarvittavat tietosuojatiedot.'],
      ['15. Muutokset', 'Tietosuojaselostetta päivitetään, kun palvelun ominaisuudet, tietojen käsittely tai sovellettavat vaatimukset muuttuvat. Ajantasainen versio julkaistaan tällä sivulla.'],
    ],
  },
};

LEGAL['evasteet'] = {
  label: 'LAKIASIAT / 03',
  title: 'Evästeet',
  intro: 'Respondo käyttää palvelun toiminnan kannalta tarpeellisia evästeitä ja vastaavia teknisiä tunnisteita.',
  sections: [
    ['Istuntoeväste', 'Kirjautumisen yhteydessä selaimeen tallennetaan suojattu istuntoeväste, jotta käyttäjä pysyy kirjautuneena hallintapaneeliin.'],
    ['Kirjautuminen ja integraatiot', 'Google-kirjautuminen ja muut ulkopuoliset palvelut voivat käyttää omia välttämättömiä evästeitään omien tietosuojakäytäntöjensä mukaisesti.'],
    ['Kävijätilastointi', 'Respondon markkinointisivun oma kävijätilastointi toteutetaan palvelinpuolella. Se käynnistyy vain käyttäjän hyväksynnän jälkeen. Tilastointiin tallennetaan pseudonyymi kävijätunniste, sivupolku, viittaava verkkotunnus ja mahdolliset UTM-kampanjatiedot. Raakaa IP-osoitetta ei tallenneta kävijätilastotauluun.'],
    ['Evästevalinnan muuttaminen', 'Käyttäjä voi hyväksyä tai hylätä valinnaisen analytiikan evästebannerissa ja muuttaa valintaansa myöhemmin sivuston alatunnisteen Evästeasetukset-linkistä. Valinta tallennetaan selaimeen, jotta samaa kysymystä ei tarvitse esittää jokaisella sivulatauksella.'],
    ['Maksaminen', 'Stripe voi käyttää omia evästeitään maksamisen, petosten torjunnan ja maksutoimintojen toteuttamiseen.'],
  ],
};

LEGAL.dpa = {
  label: 'LAKIASIAT / 04',
  title: 'Tietojenkäsittely',
  intro: 'Kun Respondo käsittelee henkilötietoja yritysasiakkaan puolesta, yritys toimii lähtökohtaisesti rekisterinpitäjänä ja Respondo henkilötietojen käsittelijänä.',
  sections: [
    ['Käsittelyn kohde ja kesto', 'Käsittely liittyy Respondo AI -palvelun tarjoamiseen sopimuksen voimassaolon ajan ja tarvittavan poistumisajan sen jälkeen. Käsittely voi koskea yrityksen palveluun lisäämiä tietoja sekä loppuasiakkaiden chat-, yhteydenotto-, tarjous- ja ajanvaraustietoja.'],
    ['Käsittelyn tarkoitus', 'Tietoja käsitellään yritysasiakkaan puolesta asiakasviestien käsittelyyn, tietopohjaan perustuvien vastausten tuottamiseen, live-asiakaspalvelun toteuttamiseen, keskustelukielen tunnistamiseen ja kielitaitoon perustuvaan reititykseen, yhteydenottojen ja varausten välittämiseen sekä asiakkaan käyttöön ottamien integraatioiden toteuttamiseen.'],
    ['Ohjeet', 'Respondo käsittelee henkilötietoja vain asiakkaan dokumentoitujen ohjeiden ja palvelun käyttötarkoituksen mukaisesti, ellei sovellettava laki edellytä muuta.'],
    ['Luottamuksellisuus ja turvallisuus', 'Henkilötietoja käsitteleviä tahoja sitoo asianmukainen luottamuksellisuus. Pääsy tuotantoympäristöihin ja salaisiin tietoihin rajataan tarpeen mukaan. Salasanoja ei tallenneta selväkielisinä ja ulkoisten palvelujen tunnisteita suojataan teknisin keinoin.'],
    ['Alikäsittelijät', 'Palvelun taustalla voidaan käyttää infrastruktuuri-, tietokanta-, maksu-, Google Workspace- ja Google-käännöspalveluja siltä osin kuin palvelun toteuttaminen niitä edellyttää.'],
    ['Avustaminen', 'Respondo avustaa kohtuullisessa määrin yritysasiakasta rekisteröityjen pyyntöjen, tietoturvaloukkausten ja sovellettavien tietosuojavelvoitteiden hoitamisessa siltä osin kuin asia koskee Respondon käsittelemiä tietoja.'],
    ['Poistaminen ja palauttaminen', 'Sopimuksen päättyessä henkilötiedot poistetaan tai palautetaan asiakkaan pyynnön ja sovellettavien säilytysvelvoitteiden mukaisesti, ellei laki edellytä tietojen säilyttämistä.'],
  ],
};

LEGAL.tietoturva = {
  label: 'TRUST / SECURITY',
  title: 'Tietoturva',
  intro: 'Respondossa pyritään käsittelemään vain tarpeellisia tietoja ja suojaamaan palvelun tunnisteet ja henkilötiedot asianmukaisin teknisin toimin.',
  sections: [
    ['HTTPS', 'Palvelu toimii salatun HTTPS-yhteyden kautta.'],
    ['Salasanat', 'Salasanat tallennetaan yksisuuntaisesti hajautettuina eikä selväkielisinä.'],
    ['Palvelutunnisteet', 'Maksu-, tietokanta- ja Google OAuth -palveluiden salaiset tunnisteet pidetään palvelinpuolella. Arkaluonteiset integraatiotunnisteet suojataan tallennettaessa.'],
    ['Käyttöoikeudet', 'Integraatioilta pyritään pyytämään vain niiden nykyisten toimintojen toteuttamiseen tarvittavat käyttöoikeudet. Google Calendar -yhteyttä käytetään ajanvarausten tarkistamiseen ja kalenteritapahtumien luomiseen.'],
    ['Tietopohjaperiaate', 'Asiakasvastaukset perustuvat yrityksen itse lisäämiin tietoihin. Jos varmaa vastausta ei löydy, palvelu voi ohjata asian yritykselle sen sijaan, että puuttuva yrityskohtainen tieto keksittäisiin.'],
    ['Yhteydenotot', `Tietoturvaan liittyvät ilmoitukset: ${cfg.supportEmail}.`],
  ],
};

function legal(type) {
  // Versioned, fully localized legal copy replaces legacy FI-only content.
  // Never send binding legal text through the automatic translator.
  const revised=LEGAL_20261008[type];
  if(revised){
    const language=currentLang();
    const column=language==='sv'?1:language==='en'?2:0;
    const select=(triple)=>esc(Array.isArray(triple)?triple[column]||triple[0]:'');
    const updated=new Date((revised.updated||LEGAL_UPDATE_DATE)+'T12:00:00Z')
      .toLocaleDateString(language==='sv'?'sv-SE':language==='en'?'en-GB':'fi-FI',{timeZone:'UTC'});
    const email=esc(cfg.supportEmail||'info@respondoai.fi');
    const sections=revised.sections.map(({heading,body})=>
      '<section><h2>'+select(heading)+'</h2><p>'+select(body)+'</p></section>'
    ).join('');
    const index=Object.entries(LEGAL_20261008).map(([key,page])=>'<a href="/'+key+'?lang='+language+'"'+(key===type?' aria-current="page"':'')+'>'+select(page.title)+'</a>').join('');
    const languages=[['fi','Suomi'],['sv','Svenska'],['en','English']].map(([code,label])=>'<a href="/'+type+'?lang='+code+'" lang="'+code+'"'+(language===code?' aria-current="true"':'')+'>'+label+'</a>').join('');
    return `<div class="cinematic-legal-shell"><header class="legal-top"><a href="/?lang=${language}"><img src="/respondo-symbol.svg" alt="" width="26" height="26"><span>Respondo AI</span></a><div class="legal-languages" aria-label="Language">${languages}</div></header><main class="legalpage"><div class="container legal-layout">
      <aside class="legal-aside"><div class="section-kicker">${select(revised.label)}</div>
        <h1>${select(revised.title)}</h1><p>${select(revised.intro)}</p>
        <div class="legal-seller"><span>${uiText('PALVELUNTARJOAJA','TJÄNSTELEVERANTÖR','SERVICE PROVIDER')}</span>
          <b>${esc(cfg.sellerName||'Movexa')}</b><small class="legal-brand-subline">Respondo AI · A Movexa Brand</small><small>${uiText('Y-tunnus','FO-nummer','Business ID')} ${esc(cfg.businessId||'3599437-5')}</small>
          ${cfg.sellerPostalAddress?'<small>'+esc(cfg.sellerPostalAddress)+'</small>':''}
        </div>
        <div class="legal-index" role="navigation" aria-label="${uiText('Lakiasiat','Juridik','Legal')}"><a href="/trust?lang=${language}">Trust Center</a>${index}<button type="button" class="cookie-settings-link" onclick="window.openRespondoCookieSettings?.()">${uiText('Evästeasetukset','Cookieinställningar','Cookie Settings')}</button></div>
      </aside>
      <article class="legalcopy">${sections}
        <section><h2>${uiText('Yhteydenotot','Kontakt','Contact')}</h2>
          <p><a href="mailto:${email}">${email}</a></p>
          ${cfg.sellerPostalAddress?'<p>'+esc(cfg.sellerPostalAddress)+'</p>':''}</section>
        <div class="legal-note">${uiText('Päivitetty','Uppdaterad','Updated')} ${updated}.
          ${uiText('Kuvaus perustuu palvelun nykyisiin toteutettuihin toimintoihin.','Beskrivningen baseras på tjänstens aktuella funktioner.','This text reflects the service’s currently implemented functionality.')}
        </div>
      </article></div></main></div>`;
  }
  const basePage = LEGAL[type] || {
    label: 'RESPONDO AI',
    title: 'Sivua ei löytynyt',
    intro: 'Palaa etusivulle.',
    sections: [],
  };
  const legalHeadings = {
    en: {
      '1. Palveluntarjoaja':'1. Service provider','2. Palvelu':'2. Service','3. Automaattiset vastaukset':'3. Automated responses','4. Google Calendar ja muut integraatiot':'4. Google Calendar and other integrations','5. Kokeilu ja tilaus':'5. Trial and subscription','6. Hinnat ja verot':'6. Pricing and taxes','7. Maksaminen ja uusiminen':'7. Payments and renewals','8. Peruminen':'8. Cancellation','9. Asiakkaan vastuu':'9. Customer responsibilities','10. Palvelun saatavuus ja muutokset':'10. Service availability and changes','11. Immateriaalioikeudet':'11. Intellectual property rights','12. Vastuun rajoitus':'12. Limitation of liability','13. Ehtojen soveltaminen':'13. Application of terms',
      '1. Rekisterinpitäjä':'1. Data controller','2. Käsiteltävät tiedot':'2. Data processed','3. Käsittelyn tarkoitukset ja perusteet':'3. Purposes and legal bases for processing','4. Google-tili ja Google Calendar':'4. Google Account and Google Calendar','5. Google API Services User Data Policy':'5. Google API Services User Data Policy','6. Google-tietojen jakaminen ja ihmisten pääsy':'6. Sharing of Google data and human access','7. OAuth-tunnisteet ja turvallisuus':'7. OAuth credentials and security','8. Maksut':'8. Payments','9. Palveluntarjoajat ja alikäsittelijät':'9. Service providers and subprocessors','10. Kansainväliset siirrot':'10. International transfers','11. Säilytys':'11. Retention','12. Tietojen poistaminen ja Google-yhteyden peruuttaminen':'12. Data deletion and revoking Google access','13. Rekisteröidyn oikeudet':'13. Data subject rights','14. Yritysasiakkaiden loppuasiakkaiden tiedot':'14. Business customers’ end-customer data','15. Muutokset':'15. Changes',
      'Istuntoeväste':'Session cookie','Kirjautuminen ja integraatiot':'Login and integrations','Kävijätilastointi':'Visitor analytics','Evästevalinnan muuttaminen':'Changing cookie preferences','Maksaminen':'Payments','Käsittelyn kohde ja kesto':'Subject matter and duration of processing','Käsittelyn tarkoitus':'Purpose of processing','Ohjeet':'Instructions','Luottamuksellisuus ja turvallisuus':'Confidentiality and security','Alikäsittelijät':'Subprocessors','Avustaminen':'Assistance','Poistaminen ja palauttaminen':'Deletion and return','HTTPS':'HTTPS','Salasanat':'Passwords','Palvelutunnisteet':'Service credentials','Käyttöoikeudet':'Permissions','Tietopohjaperiaate':'Knowledge-base principle','Yhteydenotot':'Contact'
    },
    sv: {
      '1. Palveluntarjoaja':'1. Tjänsteleverantör','2. Palvelu':'2. Tjänsten','3. Automaattiset vastaukset':'3. Automatiska svar','4. Google Calendar ja muut integraatiot':'4. Google Kalender och andra integrationer','5. Kokeilu ja tilaus':'5. Provperiod och abonnemang','6. Hinnat ja verot':'6. Priser och skatter','7. Maksaminen ja uusiminen':'7. Betalning och förnyelse','8. Peruminen':'8. Uppsägning','9. Asiakkaan vastuu':'9. Kundens ansvar','10. Palvelun saatavuus ja muutokset':'10. Tjänstens tillgänglighet och ändringar','11. Immateriaalioikeudet':'11. Immateriella rättigheter','12. Vastuun rajoitus':'12. Ansvarsbegränsning','13. Ehtojen soveltaminen':'13. Tillämpning av villkoren',
      '1. Rekisterinpitäjä':'1. Personuppgiftsansvarig','2. Käsiteltävät tiedot':'2. Uppgifter som behandlas','3. Käsittelyn tarkoitukset ja perusteet':'3. Ändamål och rättsliga grunder för behandlingen','4. Google-tili ja Google Calendar':'4. Google-konto och Google Kalender','5. Google API Services User Data Policy':'5. Google API Services User Data Policy','6. Google-tietojen jakaminen ja ihmisten pääsy':'6. Delning av Google-data och mänsklig åtkomst','7. OAuth-tunnisteet ja turvallisuus':'7. OAuth-uppgifter och säkerhet','8. Maksut':'8. Betalningar','9. Palveluntarjoajat ja alikäsittelijät':'9. Tjänsteleverantörer och underbiträden','10. Kansainväliset siirrot':'10. Internationella överföringar','11. Säilytys':'11. Lagring','12. Tietojen poistaminen ja Google-yhteyden peruuttaminen':'12. Radering av data och återkallande av Google-åtkomst','13. Rekisteröidyn oikeudet':'13. Den registrerades rättigheter','14. Yritysasiakkaiden loppuasiakkaiden tiedot':'14. Företagskunders slutkundsdata','15. Muutokset':'15. Ändringar',
      'Istuntoeväste':'Sessionscookie','Kirjautuminen ja integraatiot':'Inloggning och integrationer','Kävijätilastointi':'Besöksstatistik','Evästevalinnan muuttaminen':'Ändra cookieval','Maksaminen':'Betalning','Käsittelyn kohde ja kesto':'Behandlingens föremål och varaktighet','Käsittelyn tarkoitus':'Behandlingens syfte','Ohjeet':'Instruktioner','Luottamuksellisuus ja turvallisuus':'Konfidentialitet och säkerhet','Alikäsittelijät':'Underbiträden','Avustaminen':'Assistans','Poistaminen ja palauttaminen':'Radering och återlämning','HTTPS':'HTTPS','Salasanat':'Lösenord','Palvelutunnisteet':'Tjänsteuppgifter','Käyttöoikeudet':'Behörigheter','Tietopohjaperiaate':'Kunskapsbasprincip','Yhteydenotot':'Kontakt'
    }
  };
  const legalBodyTranslations = {
    en: {
      'LAKIASIAT / 01':'LEGAL / 01','LAKIASIAT / 02':'LEGAL / 02','LAKIASIAT / 03':'LEGAL / 03','LAKIASIAT / 04':'LEGAL / 04',
      'Käyttöehdot':'Terms','Tietosuojaseloste':'Privacy Policy','Evästeet':'Cookies','Tietojenkäsittely':'Data Processing','Tietoturva':'Security',
      'Näissä ehdoissa kerrotaan, millä ehdoilla yritysasiakkaat voivat käyttää Respondo AI -palvelua.':'These terms describe the conditions under which business customers may use the Respondo AI service.',
      'Tässä kerrotaan, mitä henkilötietoja Respondo AI käsittelee, miksi niitä käsitellään ja miten Google-käyttäjädataa käytetään.':'This policy explains what personal data Respondo AI processes, why it is processed, and how Google user data is used.',
      'Respondo käyttää palvelun toiminnan kannalta tarpeellisia evästeitä ja vastaavia teknisiä tunnisteita.':'Respondo uses cookies and similar technical identifiers that are necessary for the service to function.',
      'Kun Respondo käsittelee henkilötietoja yritysasiakkaan puolesta, yritys toimii lähtökohtaisesti rekisterinpitäjänä ja Respondo henkilötietojen käsittelijänä.':'When Respondo processes personal data on behalf of a business customer, the business generally acts as the controller and Respondo as the processor.',
      'Respondossa pyritään käsittelemään vain tarpeellisia tietoja ja suojaamaan palvelun tunnisteet ja henkilötiedot asianmukaisin teknisin toimin.':'Respondo aims to process only necessary data and protect service credentials and personal data with appropriate technical measures.',
      'Voimme käsitellä käyttäjän nimeä, sähköpostiosoitetta, kirjautumis- ja tilitietoja, yrityksen nimeä, yhteystietoja ja Y-tunnusta, tilaus- ja laskutustunnisteita, yrityksen tietopohjaan lisäämiä tietoja, palvelun asetuksia sekä asiakkaiden chat-, yhteydenotto-, tarjous- ja ajanvaraustietoja siltä osin kuin yritys käyttää näitä toimintoja. Markkinointisivun kävijätilastointia varten käsitellään lisäksi vierailun ajankohtaa, avattua sivupolkua, viittaavaa verkkotunnusta, mahdollisia UTM-kampanjatietoja ja yksisuuntaisesti pseudonymisoitua kävijätunnistetta. Raakaa IP-osoitetta ei tallenneta kävijätilastotauluun.':'We may process the user’s name, email address, login and account information, company name, contact details and Business ID, subscription and billing identifiers, information added to the company knowledge base, service settings, and customer chat, contact, quote and appointment data where the company uses these features. For marketing-site visitor analytics, we also process the time of the visit, page path, referring domain, possible UTM campaign data and a one-way pseudonymised visitor identifier. The raw IP address is not stored in the visitor analytics table.',
      'Tietoja käsitellään palvelun toimittamiseen ja sopimuksen täyttämiseen, käyttäjän tunnistamiseen, asiakaspalveluun, tilausten ja maksujen hallintaan, ajanvarausten toteuttamiseen, palvelun turvallisuuden ylläpitämiseen, väärinkäytösten ehkäisyyn sekä lakisääteisten velvoitteiden hoitamiseen. Pseudonyymia, palvelinpuolista kävijätilastointia käytetään käyttäjän suostumuksella sivuston käytön, markkinointikanavien ja teknisen toimivuuden ymmärtämiseen. Ilman suostumusta valinnaista kävijätilastointia ei käynnistetä. Tarvittaessa muu käsittely voi perustua myös käyttäjän suostumukseen.':'Data is processed to provide the service and perform the contract, identify users, provide customer support, manage subscriptions and payments, handle appointments, maintain service security, prevent abuse and comply with legal obligations. Pseudonymous server-side visitor analytics are used with the user’s consent to understand website use, marketing channels and technical performance. Optional visitor analytics are not started without consent. Where appropriate, other processing may also be based on the user’s consent.',
      'Google-käyttäjädataa ei luovuteta ulkopuolisille muuhun tarkoitukseen kuin palvelun välttämättömään tekniseen toteuttamiseen käyttäjän luvalla, tietoturvan varmistamiseen tai lain noudattamiseen. Henkilöstön pääsy käyttäjädataan rajataan tilanteisiin, joissa käyttäjä on antanut siihen nimenomaisen luvan, pääsy on tarpeen tietoturvan tai väärinkäytöksen selvittämiseksi tai laki sitä edellyttää.':'Google user data is not disclosed to third parties except where necessary for the technical delivery of the service with the user’s permission, to ensure security, or to comply with law. Staff access to user data is limited to situations where the user has expressly authorised it, access is necessary to investigate security or abuse, or access is required by law.',
      'Käyttäjä voi pyytää henkilötietojensa poistamista tai muuta tietosuojaoikeuksiensa toteuttamista ottamalla yhteyttä Respondoon. Google-yhteyden voi katkaista Respondon asetuksista tai Google-tilin kolmannen osapuolen yhteyksien asetuksista. Yhteyden katkaisemisen jälkeen uusia Google Calendar -tietoja ei haeta kyseisen yhteyden kautta. Lakisääteisesti säilytettävät tiedot voidaan säilyttää vaaditun ajan.':'Users may request deletion of their personal data or exercise other data protection rights by contacting Respondo. The Google connection can be disconnected in Respondo settings or in the Google Account settings for third-party connections. After disconnection, no new Google Calendar data is retrieved through that connection. Data that must be retained by law may be kept for the required period.',
      'Sovellettavan lainsäädännön mukaisesti rekisteröidyllä voi olla oikeus saada pääsy tietoihinsa, oikaista tai poistaa tietoja, rajoittaa tai vastustaa käsittelyä, siirtää tietoja järjestelmästä toiseen sekä peruuttaa suostumus. Rekisteröidyllä on myös oikeus tehdä valitus toimivaltaiselle tietosuojaviranomaiselle.':'Under applicable law, a data subject may have the right to access, correct or delete their data, restrict or object to processing, receive or transfer data, and withdraw consent. The data subject also has the right to lodge a complaint with the competent data protection authority.',
      'Kun yritysasiakas käyttää Respondoa omien asiakkaidensa viestien tai varausten käsittelyyn, yritysasiakas toimii lähtökohtaisesti kyseisten henkilötietojen rekisterinpitäjänä ja Respondo käsittelijänä yrityksen ohjeiden mukaisesti. Yritysasiakkaan tulee antaa omille asiakkailleen tarvittavat tietosuojatiedot.':'When a business customer uses Respondo to process its own customers’ messages or appointments, the business customer generally acts as the controller of that personal data and Respondo acts as processor according to the company’s instructions. The business customer must provide its customers with the required privacy information.'
    },
    sv: {
      'LAKIASIAT / 01':'JURIDIK / 01','LAKIASIAT / 02':'JURIDIK / 02','LAKIASIAT / 03':'JURIDIK / 03','LAKIASIAT / 04':'JURIDIK / 04',
      'Käyttöehdot':'Användarvillkor','Tietosuojaseloste':'Integritetspolicy','Evästeet':'Cookies','Tietojenkäsittely':'Databehandling','Tietoturva':'Informationssäkerhet',
      'Näissä ehdoissa kerrotaan, millä ehdoilla yritysasiakkaat voivat käyttää Respondo AI -palvelua.':'Dessa villkor beskriver under vilka villkor företagskunder får använda Respondo AI-tjänsten.',
      'Tässä kerrotaan, mitä henkilötietoja Respondo AI käsittelee, miksi niitä käsitellään ja miten Google-käyttäjädataa käytetään.':'Denna policy beskriver vilka personuppgifter Respondo AI behandlar, varför de behandlas och hur Google-användardata används.',
      'Respondo käyttää palvelun toiminnan kannalta tarpeellisia evästeitä ja vastaavia teknisiä tunnisteita.':'Respondo använder cookies och motsvarande tekniska identifierare som är nödvändiga för tjänstens funktion.',
      'Kun Respondo käsittelee henkilötietoja yritysasiakkaan puolesta, yritys toimii lähtökohtaisesti rekisterinpitäjänä ja Respondo henkilötietojen käsittelijänä.':'När Respondo behandlar personuppgifter för en företagskund är företaget i regel personuppgiftsansvarig och Respondo personuppgiftsbiträde.',
      'Respondossa pyritään käsittelemään vain tarpeellisia tietoja ja suojaamaan palvelun tunnisteet ja henkilötiedot asianmukaisin teknisin toimin.':'Respondo strävar efter att endast behandla nödvändiga uppgifter och skydda tjänstens autentiseringsuppgifter och personuppgifter med lämpliga tekniska åtgärder.',
      'Voimme käsitellä käyttäjän nimeä, sähköpostiosoitetta, kirjautumis- ja tilitietoja, yrityksen nimeä, yhteystietoja ja Y-tunnusta, tilaus- ja laskutustunnisteita, yrityksen tietopohjaan lisäämiä tietoja, palvelun asetuksia sekä asiakkaiden chat-, yhteydenotto-, tarjous- ja ajanvaraustietoja siltä osin kuin yritys käyttää näitä toimintoja. Markkinointisivun kävijätilastointia varten käsitellään lisäksi vierailun ajankohtaa, avattua sivupolkua, viittaavaa verkkotunnusta, mahdollisia UTM-kampanjatietoja ja yksisuuntaisesti pseudonymisoitua kävijätunnistetta. Raakaa IP-osoitetta ei tallenneta kävijätilastotauluun.':'Vi kan behandla användarens namn, e-postadress, inloggnings- och kontouppgifter, företagsnamn, kontaktuppgifter och FO-nummer, abonnemangs- och faktureringsidentifierare, uppgifter som lagts till i företagets kunskapsbas, tjänsteinställningar samt kundernas chatt-, kontakt-, offert- och bokningsuppgifter i den mån företaget använder dessa funktioner. För besöksstatistik på marknadsföringssidan behandlas även tidpunkten för besöket, sidvägen, hänvisande domän, eventuella UTM-kampanjuppgifter och en envägs pseudonymiserad besökaridentifierare. Den råa IP-adressen lagras inte i besöksstatistiktabellen.',
      'Tietoja käsitellään palvelun toimittamiseen ja sopimuksen täyttämiseen, käyttäjän tunnistamiseen, asiakaspalveluun, tilausten ja maksujen hallintaan, ajanvarausten toteuttamiseen, palvelun turvallisuuden ylläpitämiseen, väärinkäytösten ehkäisyyn sekä lakisääteisten velvoitteiden hoitamiseen. Pseudonyymia, palvelinpuolista kävijätilastointia käytetään käyttäjän suostumuksella sivuston käytön, markkinointikanavien ja teknisen toimivuuden ymmärtämiseen. Ilman suostumusta valinnaista kävijätilastointia ei käynnistetä. Tarvittaessa muu käsittely voi perustua myös käyttäjän suostumukseen.':'Uppgifter behandlas för att tillhandahålla tjänsten och fullgöra avtalet, identifiera användaren, ge kundservice, hantera abonnemang och betalningar, genomföra bokningar, upprätthålla tjänstens säkerhet, förebygga missbruk och uppfylla lagstadgade skyldigheter. Pseudonym besöksstatistik på serversidan används med användarens samtycke för att förstå webbplatsens användning, marknadsföringskanaler och tekniska funktion. Valfri besöksstatistik startas inte utan samtycke. Vid behov kan annan behandling också baseras på användarens samtycke.',
      'Google-käyttäjädataa ei luovuteta ulkopuolisille muuhun tarkoitukseen kuin palvelun välttämättömään tekniseen toteuttamiseen käyttäjän luvalla, tietoturvan varmistamiseen tai lain noudattamiseen. Henkilöstön pääsy käyttäjädataan rajataan tilanteisiin, joissa käyttäjä on antanut siihen nimenomaisen luvan, pääsy on tarpeen tietoturvan tai väärinkäytöksen selvittämiseksi tai laki sitä edellyttää.':'Google-användardata lämnas inte ut till utomstående annat än när det är nödvändigt för tjänstens tekniska genomförande med användarens tillstånd, för att säkerställa informationssäkerheten eller för att följa lag. Personalens åtkomst till användardata begränsas till situationer där användaren uttryckligen har gett tillstånd, åtkomst behövs för att utreda säkerhet eller missbruk, eller lagen kräver det.',
      'Käyttäjä voi pyytää henkilötietojensa poistamista tai muuta tietosuojaoikeuksiensa toteuttamista ottamalla yhteyttä Respondoon. Google-yhteyden voi katkaista Respondon asetuksista tai Google-tilin kolmannen osapuolen yhteyksien asetuksista. Yhteyden katkaisemisen jälkeen uusia Google Calendar -tietoja ei haeta kyseisen yhteyden kautta. Lakisääteisesti säilytettävät tiedot voidaan säilyttää vaaditun ajan.':'Användaren kan begära radering av sina personuppgifter eller utöva andra dataskyddsrättigheter genom att kontakta Respondo. Google-anslutningen kan kopplas från i Respondos inställningar eller i Google-kontots inställningar för tredjepartsanslutningar. Efter frånkoppling hämtas inga nya Google Kalender-data via anslutningen. Uppgifter som måste sparas enligt lag kan behållas under den tid som krävs.',
      'Sovellettavan lainsäädännön mukaisesti rekisteröidyllä voi olla oikeus saada pääsy tietoihinsa, oikaista tai poistaa tietoja, rajoittaa tai vastustaa käsittelyä, siirtää tietoja järjestelmästä toiseen sekä peruuttaa suostumus. Rekisteröidyllä on myös oikeus tehdä valitus toimivaltaiselle tietosuojaviranomaiselle.':'Enligt tillämplig lagstiftning kan den registrerade ha rätt att få tillgång till sina uppgifter, rätta eller radera dem, begränsa eller invända mot behandlingen, överföra uppgifter samt återkalla samtycke. Den registrerade har också rätt att lämna in klagomål till behörig dataskyddsmyndighet.',
      'Kun yritysasiakas käyttää Respondoa omien asiakkaidensa viestien tai varausten käsittelyyn, yritysasiakas toimii lähtökohtaisesti kyseisten henkilötietojen rekisterinpitäjänä ja Respondo käsittelijänä yrityksen ohjeiden mukaisesti. Yritysasiakkaan tulee antaa omille asiakkailleen tarvittavat tietosuojatiedot.':'När en företagskund använder Respondo för att behandla sina egna kunders meddelanden eller bokningar fungerar företagskunden i regel som personuppgiftsansvarig och Respondo som personuppgiftsbiträde enligt företagets instruktioner. Företagskunden ska ge sina kunder nödvändig dataskyddsinformation.'
    }
  };
  const translateLegal = (value) => {
    if (currentLang() === 'fi') return value;
    const lang = currentLang();
    if (legalHeadings[lang]?.[value]) return legalHeadings[lang][value];
    if (legalBodyTranslations[lang]?.[value]) return legalBodyTranslations[lang][value];
    const map = lang === 'sv' ? SV_TEXT : EN_TEXT;
    return map.get(value) || value;
  };
  const translateLegalDynamic = (value) => {
    const translated = translateLegal(value);
    if (translated !== value || currentLang() === 'fi') return translated;
    const lang=currentLang(), bid=esc(cfg.businessId || '3599437-5'), mail=esc(cfg.supportEmail);
    if (/^RESPONDO AI, Y-tunnus .* Suomi\. Yhteydenotot:/.test(value)) return lang==='sv'?`Respondo AI, FO-nummer ${bid}, Finland. Kontakt: ${mail}.`:`Respondo AI, Business ID ${bid}, Finland. Contact: ${mail}.`;
    if (/^RESPONDO AI, Y-tunnus .* Tietosuoja-/.test(value)) return lang==='sv'?`Respondo AI, FO-nummer ${bid}. Integritets- och övriga kontakter: ${mail}.`:`Respondo AI, Business ID ${bid}. Privacy and other enquiries: ${mail}.`;
    if (/^Palvelua voi kokeilla /.test(value)) return lang==='sv'?`Tjänsten kan provas gratis i ${cfg.trialDays || 7} dagar. En betalningsmetod kan läggas till i början av provperioden. Om abonnemanget inte sägs upp innan provperioden slutar fortsätter det som ett betalt abonnemang enligt vald faktureringsperiod.`:`The service can be tried free for ${cfg.trialDays || 7} days. A payment method may be added at the start of the trial. Unless cancelled before the trial ends, the subscription continues as a paid subscription according to the selected billing period.`;
    if (/^Respondo tarjoaa Advanced-/.test(value)) return lang==='sv'?'Respondo erbjuder Advanced, Premium och Enterprise för 49 €, 129 € och 149 € per månad. Vid årsbetalning blir det 39 €/mån (468 €/år), 119 €/mån (1 428 €/år) och 139 €/mån (1 668 €/år). Årsbetalning sparar 10 €/månad, och hela året faktureras i förskott. Befintliga årsabonnemang fortsätter enligt avtal. Ingen moms debiteras på grund av verksamhet i liten skala.':'Respondo offers Advanced, Premium and Enterprise for €49, €129 and €149 per month. With annual billing, prices are €39/month (€468/year), €119/month (€1,428/year) and €139/month (€1,668/year). Save €10/month when billed annually, with the full year charged upfront. Existing subscriptions keep their contractual terms. No VAT is charged due to the small-scale business exemption.';
    if (/^Tietoturvaan liittyvät ilmoitukset:/.test(value)) return lang==='sv'?`Säkerhetsrelaterade meddelanden: ${mail}.`:`Security-related notices: ${mail}.`;
    return value;
  };
  const page = {
    ...basePage,
    label: translateLegalDynamic(basePage.label),
    title: translateLegalDynamic(basePage.title),
    intro: translateLegalDynamic(basePage.intro),
    sections: basePage.sections.map(([h,p]) => [translateLegalDynamic(h), translateLegalDynamic(p)])
  };
  const hasOwnContactSection = basePage.sections.some(([h]) => h === 'Yhteydenotot');
  return `<div>
    ${nav()}
    <main class="legalpage">
      <div class="container legal-layout">
        <aside class="legal-aside">
          <div class="section-kicker">${page.label}</div>
          <h1>${page.title}</h1>
          <p>${page.intro}</p>
          <div class="legal-seller"><span>${uiText('PALVELUNTARJOAJA','TJÄNSTELEVERANTÖR','SERVICE PROVIDER')}</span><b>${esc(cfg.sellerName||'Movexa')}</b><small>${uiText('Y-tunnus','FO-nummer','Business ID')} ${esc(cfg.businessId || '3599437-5')}</small></div>
        </aside>
        <article class="legalcopy">
          ${page.sections.map(([h, p]) => `<section><h2>${h}</h2><p>${p}</p></section>`).join('')}
          ${hasOwnContactSection ? '' : `<section><h2>${uiText('Yhteydenotot','Kontakt','Contact')}</h2><p><a href="mailto:${esc(cfg.supportEmail)}">${esc(cfg.supportEmail)}</a></p></section>`}
          <div class="legal-note">${uiText('Päivitetty','Uppdaterad','Updated')} ${new Date().toLocaleDateString(currentLang()==='sv'?'sv-SE':currentLang()==='en'?'en-GB':'fi-FI')}. ${uiText('Teksti kuvaa Respondon nykyistä palvelua ja sitä voidaan päivittää palvelun kehittyessä.','Texten beskriver Respondos nuvarande tjänst och kan uppdateras när tjänsten utvecklas.','This text describes Respondos current service and may be updated as the service develops.')}</div>
        </article>
      </div>
    </main>
    ${footer()}
  </div>`;
}

function handoffBriefMarkup(thread) {
  const needs=Array.isArray(thread?.brief?.customerRequests) ? thread.brief.customerRequests.slice().reverse() : [];
  if(!needs.length)return '';
  return `<div class="handoff-brief" role="note">
    <b>${appText('Asiakkaan viimeisin tarve','Kundens senaste behov','Customer’s latest request')}</b>
    ${needs.map(value=>`<p>${esc(value)}</p>`).join('')}
    ${thread.brief.waitingForReply?`<small>${appText('Odottaa vastausta','Väntar på svar','Waiting for a reply')}</small>`:''}
  </div>`;
}

async function agentDashboard(me) {
  let data;
  try { data=await api('/api/app/agent-dashboard'); }
  catch(e){ return `<div class="container"><div class="notice error">${esc(e.message)}</div></div>`; }
  const threads=data.liveThreads||[], agent=data.agent||me;
  return `<div class="appshell dashboard-simple-shell"><main class="appmain dashboard-simple-main">
    <header class="dashboard-topbar"><div class="dashboard-topbar-brand">${logo()}<div><b>${esc(agent.display_name||'')}</b><small>${appText('Asiakaspalvelu','Kundservice','Customer support')}</small></div></div><button class="btn" id="logoutAgent">${appText('Kirjaudu ulos','Logga ut','Log out')}</button></header>
    <section class="panel"><div class="panel-head"><div><small>${appText('OMA TYÖPÖYTÄ','MIN ARBETSYTA','MY WORKSPACE')}</small><h1>${appText('Omat keskustelut','Mina konversationer','My conversations')}</h1><p>${appText('Näet vain sinulle osoitetut asiakaskeskustelut.','Du ser endast kundkonversationer som tilldelats dig.','You only see customer conversations assigned to you.')}</p></div><span>${Number(data.stats?.open||0)} ${appText('avointa','öppna','open')}</span></div>
    <section class="support-agent-self-card"><div class="support-agent-profile-head"><span class="support-agent-avatar">${agent.avatar?`<img src="${esc(agent.avatar)}" alt="">`:esc(String(agent.display_name||'?')[0].toUpperCase())}</span><span class="support-agent-identity"><b>${esc(agent.display_name||'')}</b><small>@${esc(agent.username||'')}</small></span></div>
      <div class="support-agent-self-controls"><label class="agent-presence-toggle"><input id="agentPresence" type="checkbox" ${agent.status==='online'?'checked':''}><span>${agent.status==='online'?appText('Olen paikalla','Jag är online','I am online'):appText('Olen poissa','Jag är offline','I am offline')}</span></label><label class="btn">${appText('Vaihda profiilikuva','Byt profilbild','Change profile picture')}<input id="agentAvatarFile" type="file" accept="image/png,image/jpeg,image/webp" hidden></label></div><div id="agentProfileMsg"></div>
    </section>
    <div class="support-agent-metrics"><div><small>${appText('Keskustelut','Konversationer','Conversations')}</small><b>${Number(data.stats?.conversations||0)}</b></div><div><small>${appText('Avoinna','Öppna','Open')}</small><b>${Number(data.stats?.open||0)}</b></div><div><small>${appText('Ihmisen hallussa','Mänsklig hantering','Human takeover')}</small><b>${Number(data.stats?.human||0)}</b></div></div>
    <details class="support-agent-dropdown" open><summary>${appText('Analytiikka','Analys','Analytics')}</summary><div class="support-agent-analysis"><p><b>${Number(data.stats?.conversations||0)}</b> ${appText('sinulle osoitettua keskustelua','konversationer tilldelade dig','conversations assigned to you')}</p><p><b>${Number(data.stats?.open||0)}</b> ${appText('avointa juuri nyt','öppna just nu','open right now')}</p></div></details>
    <div class="live-thread-list">${threads.length?threads.map(thread=>`<article class="live-thread ${thread.mode==='human'?'human-mode':''}" data-thread-id="${esc(thread.id)}"><div class="live-thread-head"><div><span class="live-channel">${esc(thread.source_channel||'website')}</span><b>${esc(thread.external_contact_id||thread.visitor_ref||appText('Asiakas','Kund','Customer'))}</b></div><span class="live-mode">${thread.assigned_agent_id===agent.id?appText('● Sinulla','● Hos dig','● Assigned to you'):appText('○ Vapaa keskustelu','○ Ledig konversation','○ Available chat')}</span></div>${handoffBriefMarkup(thread)}<div class="live-messages">${(thread.messages||[]).map(m=>`<div class="live-message ${esc(m.role||'user')}"><small>${m.role==='user'?appText('Asiakas','Kund','Customer'):m.role==='human'?esc(agent.display_name||appText('Sinä','Du','You')):'RESPONDO'}</small><p>${esc(m.message||'')}</p></div>`).join('')}</div><div class="live-thread-actions">${thread.assigned_agent_id===agent.id?`<button type="button" class="btn live-mode-toggle" data-mode="${thread.mode==='human'?'ai':'human'}">${thread.mode==='human'?appText('Palauta automaattiselle','Återgå till automatiskt','Return to automatic'):appText('Ota haltuun','Ta över','Take over')}</button><form class="live-reply-form"><input name="message" placeholder="${appText('Kirjoita vastaus…','Skriv ett svar…','Write a reply…')}" ${thread.mode==='human'?'':'disabled'}><button type="submit" ${thread.mode==='human'?'':'disabled'}>${appText('Lähetä','Skicka','Send')} →</button></form>`:`<button type="button" class="btn agent-claim-chat">${appText('Ota keskustelu haltuun','Ta över konversationen','Take over chat')}</button>`}</div><div class="live-msg"></div></article>`).join(''):`<div class="empty-state"><b>${appText('Sinulle ei ole vielä osoitettu keskusteluja.','Inga konversationer har tilldelats dig ännu.','No conversations have been assigned to you yet.')}</b></div>`}</div></section>
  </main></div>`;
}



function dashboardWithoutCompany(me, workspaces = []) {
  return `<div class="dashboard-empty-workspaces dashboard-simple-shell">
    <main class="dashboard-empty-main">
      <div class="dashboard-empty-head">${logo()} <button type="button" class="btn ghost" id="logoutTop">${appText('Kirjaudu ulos','Logga ut','Log out')}</button></div>
      <section class="panel workspace-manager-panel">
        <small>${appText('YRITYKSET & TILAUKSET','FÖRETAG & ABONNEMANG','COMPANIES & SUBSCRIPTIONS')}</small>
        <h1>${appText('Lisää Respondo-yritys','Lägg till ett Respondo-företag','Add a Respondo company')}</h1>
        <p>${appText('Sinulla ei ole tällä hetkellä aktiivisia yrityksiä. Voit avata uuden yritystilauksen tai poistaa koko käyttäjätilisi.','Du har för närvarande inga aktiva företag. Du kan starta ett nytt abonnemang eller radera ditt konto.','You have no active companies. You can create a new subscription or delete your account.')}</p>
        ${workspaces.length ? `<div class="workspace-manager-list">${workspaces.map(w=>`<article class="workspace-manager-row"><div><b>${esc(w.name)}</b><small>${appText('Ei aktiivista tilausta','Inget aktivt abonnemang','No active subscription')}</small></div><div class="workspace-row-controls"><button type="button" class="workspace-delete-trigger" data-workspace-id="${esc(w.id)}" data-workspace-name="${esc(w.name)}" aria-label="${appText('Poista yritys','Radera företag','Delete company')} ${esc(w.name)}">▤</button></div></article>`).join('')}</div>` : ''}
        <form id="emptyWorkspaceForm" class="workspace-add-form">
          <label><span>${appText('Yrityksen nimi','Företagsnamn','Company name')}</span><input name="companyName" required maxlength="120"></label>
          <label><span>${appText('Y-tunnus (valinnainen)','FO-nummer (valfritt)','Business ID (optional)')}</span><input name="businessId" maxlength="40"></label>
          ${checkoutBillingCountryField()}
          <label><span>${appText('Tilaus','Abonnemang','Subscription')}</span><select name="plan"><option value="respondo_monthly">Respondo AI · 99 €${appText('/kk','/mån','/month')}</option><option value="respondo_yearly">${appText('Vuositilaus · 79 €/kk · 948 €/vuosi','Årsabonnemang · 79 €/mån · 948 €/år','Annual · €79/month · €948/year')}</option></select></label>
          <label><span>${appText('Suosittelukoodi (valinnainen)','Rekommendationskod (valfritt)','Referral code (optional)')}</span><input name="referralCode" maxlength="40" autocomplete="off" placeholder="${appText('Syötä suosittelukoodi','Ange rekommendationskod','Enter referral code')}"></label>
          ${checkoutBusinessTerms('acceptedTerms', 'workspace-terms')}
          <button type="submit" class="btn ink workspace-checkout-button">${appText('Lisää yritys','Lägg till företag','Add company')} →</button>
          <div id="emptyWorkspaceMsg" role="alert"></div>
        </form>
        <div class="workspace-delete-account-area">
          <button type="button" id="deleteAccountTrigger" class="workspace-account-delete-trigger">${appText('Poista käyttäjä','Radera användarkonto','Delete account')}</button>
          <p>${appText('Poistaa käyttäjän ja kaikki yritykset sekä peruuttaa tilaukset pysyvästi.','Raderar kontot och alla företag och avslutar abonnemangen.','Permanently removes your account and all companies, cancelling subscriptions.')}</p>
        </div>
      </section>
      <div id="deleteModal" class="deletion-modal" hidden>
        <button type="button" class="deletion-modal-backdrop" id="deleteModalBackdrop" aria-label="${appText('Sulje','Stäng','Close')}"></button>
        <section role="dialog" aria-modal="true" aria-labelledby="deleteModalTitle" aria-describedby="deleteModalDescription" class="deletion-modal-card">
          <div class="deletion-modal-header"><div><small>${appText('VAHVISTA POISTAMINEN','BEKRÄFTA RADERING','CONFIRM DELETION')}</small><h2 id="deleteModalTitle"></h2></div><button type="button" id="deleteModalClose" class="deletion-modal-close" aria-label="${appText('Sulje','Stäng','Close')}">×</button></div>
          <p id="deleteModalDescription"></p>
          <form id="deleteConfirmForm" class="deletion-confirm-form">
            <label id="deleteEmailField" hidden><span>${appText('Kirjautumissähköposti','Inloggningsadress','Login email')}</span><input name="email" type="email" autocomplete="off" maxlength="254" placeholder="${appText('Kirjoita kirjautumissähköpostisi','Ange din inloggningsadress','Enter your login email')}"></label>
            <label><span>${appText('Nykyinen salasana','Nuvarande lösenord','Current password')}</span><input name="password" type="password" autocomplete="current-password" required maxlength="200"></label>
            <div id="deleteConfirmMsg" aria-live="polite" role="alert"></div>
            <button type="submit" class="deletion-confirm-submit" id="deleteConfirmSubmit">${appText('Poista pysyvästi','Radera permanent','Delete permanently')}</button>
            <button type="button" class="deletion-cancel" id="deleteCancel">${appText('Peruuta','Avbryt','Cancel')}</button>
          </form>
        </section>
      </div>
    </main>
  </div>`;
}

function knowledgeItemsMarkup(knowledge) {
  if (!knowledge.length) {
    return `<div class="empty-state">
      <b>${appText('Et ole lisännyt vielä omia vastauksia.','Du har inte lagt till egna svar ännu.','You have not added any answers yet.')}</b>
      <p>${appText('Lisää ensimmäinen vastaus tästä.','Lägg till ditt första svar här.','Add your first answer here.')}</p>
    </div>`;
  }
  const sourceLabels = new Map([
    ['profile', appText('Yrityksen tiedot','Företagsuppgifter','Company details')],
    ['website', appText('Verkkosivulta tuotu','Importerad från webbplatsen','Imported from website')],
    ['owner_answer', appText('Omistajan hyväksymä','Godkänd av ägaren','Owner approved')],
  ]);
  return knowledge.map((item, index) => {
    const featured = Boolean(item.quick_reply_order);
    const featureLabel = featured
      ? appText('✓ Etusivulla','✓ På startsidan','✓ On home screen') + ' ' + item.quick_reply_order
      : appText('+ Lisää etusivulle','+ Lägg till på startsidan','+ Add to home screen');
    const sourceLabel = sourceLabels.get(item.source_type) || appText('Manuaalinen','Manuell','Manual');
    return `<div class="knowledge-item ${featured ? 'featured' : ''}" data-knowledge-id="${esc(item.id)}">
      <span class="knum">${String(index + 1).padStart(2, '0')}</span>
      <div>
        <div class="knowledge-item-top">
          <b>${esc(item.title)}</b>
          ${item.source_type !== 'profile' ? `<div class="knowledge-item-actions">
            <button type="button" class="knowledge-feature-btn ${featured ? 'active' : ''}" data-featured="${featured}">${featureLabel}</button>
            <button type="button" class="knowledge-edit-btn">${appText('Muokkaa','Redigera','Edit')}</button>
            <button type="button" class="knowledge-delete-btn">${appText('Poista','Ta bort','Delete')}</button>
          </div>` : ''}
        </div>
        <small>${esc(item.category || appText('Yleinen','Allmänt','General'))} · ${sourceLabel} · ${appText('tarkistettu','kontrollerad','verified')} ${item.verified_at ? new Date(item.verified_at).toLocaleDateString(appLocale()) : '—'}</small>
        <p>${esc(item.answer)}</p>
      </div>
      <span class="approved" title="${appText('Hyväksytty botille','Godkänd för boten','Approved for the bot')}">✓</span>
    </div>`;
  }).join('');
}

async function dashboard(options = {}) {
  const isDemo = Boolean(options.demo);
  let me;
  let data;

  if (isDemo) {
    me = {
      role:'owner',
      preferred_language:currentLang(),
      company_name:appText('Kokeiluyritys','Demoföretag','Demo company'),
    };
    data = {
      tenant:{
        id:'public-demo',
        name:appText('Kokeiluyritys','Demoföretag','Demo company'),
        slug:'public-demo',
        bot_name:'RESPONDO AI',
        bot_avatar:'respondo-official',
        accent:'#111113',
        greeting:appText('Hei! Miten voin auttaa?','Hej! Hur kan jag hjälpa?','Hi! How can I help?'),
        average_lead_value:'',
        website:'',
      },
      stats:{ conversations:0,last7:0,answeredRate:0,leads:0,estimatedLeadValue:0,actions30:0,last30:0 },
      planAccess:{ code:'business_monthly',tier:'business',agentSeats:20,websiteImport:true,googleCalendar:true,allCurrentFeatures:true },
      referral:null,
      truth:{ score:0,total:0,approved:0,fresh:0 },
      latestSelfTest:null,
      actionStats:[],
      actionRequests:[],
      liveThreads:[],
      supportAgents:[],
      bookingSlots:[],
      stripeConnect:{ connected:false,chargesEnabled:false,detailsSubmitted:false,payoutsEnabled:false },
      googleCalendar:{ connected:false,email:'',calendarId:'primary' },
      quoteEngine:{ serviceName:'',basePrice:0,unitPrice:0,minPrice:0,vatPercent:0,unitLabel:'kpl' },
      integrations:{ webhookUrl:'',webhookSecret:'',channelsApiKey:'' },
      commerce:{ provider:'',shopifyShopDomain:'',shopifyConnected:false,wooBaseUrl:'',wooConnected:false },
      knowledge:[],
      unanswered:[],
      recentConversations:[],
      leads:[],
      gaps:[],
      daily:[],
    };
  } else {
    try {
      me = await api('/api/auth/me');
      try {
        const stored = localStorage.getItem('respondo_lang');
        if (!stored && ['fi','sv','en'].includes(me?.preferred_language)) {
          localStorage.setItem('respondo_lang', me.preferred_language);
          window.RespondoI18n?.setLanguage?.(me.preferred_language);
        }
      } catch {}
    } catch {
      return login();
    }

    if (me?.role === 'agent') return agentDashboard(me);

    try {
      data = await api('/api/app/dashboard');
    } catch (e) {
      try {
        const listing=await api('/api/app/workspaces');
        const all=Array.isArray(listing.workspaces) ? listing.workspaces : [];
        if(!all.some(w=>w.active && ['active','trialing'].includes(String(w.subscription_status||'')))) {
          return dashboardWithoutCompany(me,all);
        }
      } catch {}
      return `<div class="container"><div class="notice error">${esc(e.message)}</div></div>`;
    }
  }

  const t = data.tenant;
  const s = data.stats;
  const planAccess = data.planAccess || { code:'basic_monthly',tier:'basic',agentSeats:2,websiteImport:false,googleCalendar:false,allCurrentFeatures:false };
  const workspaces = isDemo ? [] : (Array.isArray(data.workspaces) ? data.workspaces : []);
  const activeWorkspaces = workspaces.filter((w) => w.active && ['active','trialing'].includes(String(w.subscription_status || '')));
  const referral = data.referral || null;
  const truth = data.truth || { score:0,total:0,approved:0,fresh:0 };
  const latestSelfTest = data.latestSelfTest || null;
  const actionStats = data.actionStats || [];
  const actionRequests = data.actionRequests || [];
  const liveThreads = data.liveThreads || [];
  const pendingCustomerActions = actionRequests.filter(x=>['new','in_progress'].includes(x.status)).length;
  const pendingHumanReplies = liveThreads.filter(x=>x.status==='open'&&x.mode==='human'&&x.brief?.waitingForReply).length;
  const supportAgents = data.supportAgents || [];
  const bookingSlots = data.bookingSlots || [];
  const stripeConnect = data.stripeConnect || { connected:false,chargesEnabled:false,detailsSubmitted:false,payoutsEnabled:false };
  const googleCalendar = data.googleCalendar || { connected:false,email:'',calendarId:'primary' };
  const quoteEngine = data.quoteEngine || { serviceName:'',basePrice:0,unitPrice:0,minPrice:0,vatPercent:0,unitLabel:'kpl' };
  const integrations = data.integrations || { webhookUrl:'', webhookSecret:'', channelsApiKey:'' };
  const commerce = data.commerce || { provider:'',shopifyShopDomain:'',shopifyConnected:false,wooBaseUrl:'',wooConnected:false };
  const knowledge = data.knowledge || [];
  const businessProfile = Object.fromEntries(
    knowledge
      .filter((x) => x.category === 'Yrityksen perustiedot')
      .slice().reverse()
      .map((x) => [x.title, x.answer])
  );
  const obviouslyCorruptProfileValue = (value) => {
    const v = String(value || '').trim();
    if (!v) return false;
    return /(terms of service|privacy policy|localstorage|sessionstorage|supported\.includes|queryselector|addeventlistener|json\.(?:stringify|parse)|(?:^|[;{}])\s*(?:const|let|var)\s|function\s*\(|=>|respondo(?:'s)? own visitor analytics)/i.test(v);
  };
  const profileValue = (title) => {
    const value = businessProfile[title] || '';
    return esc(obviouslyCorruptProfileValue(value) ? '' : value);
  };
  const bookingValue=String(businessProfile['Ajanvarauslinkki']||'').trim();
  const quoteValue=String(businessProfile['Tarjouspyyntölomake']||'').trim();
  const bookingLinkNeedsReview=Boolean(bookingValue && (
    (quoteValue && bookingValue===quoteValue) ||
    /\/(?:contact(?:[-_]?us)?|get[-_]?in[-_]?touch|yhteystiedot|ota[-_]?yhteytta|ota[-_]?yhteyttä|kontakt(?:[-_]?oss)?)(?:\.html?)?\/?(?:[?#].*)?$/i.test(bookingValue)
  ));
  const unanswered = data.unanswered || [];
  const recentConversations = data.recentConversations || [];
  const leads = data.leads || [];
  const gaps = data.gaps || [];
  const daily = data.daily || [];
  const maxDaily = Math.max(1, ...daily.map((x) => Number(x.total || 0)));
  const nonProfileKnowledge = knowledge.filter((x) => x.category !== 'Yrityksen perustiedot');
  const installedKey = `respondo-installed-${t.id}`;
  const installedDone = localStorage.getItem(installedKey) === '1';
  const profileDone = ['Hinnat','Aukioloajat','Palvelut'].filter((k) => businessProfile[k]).length >= 2;
  const formatMoney = (n) => new Intl.NumberFormat(appLocale(), { style:'currency', currency:'EUR', maximumFractionDigits:0 }).format(Number(n || 0));
  const actionTypeLabel = (type) => ({
    quote:appText('Tarjouspyyntö','Offertförfrågan','Quote request'),
    booking:appText('Ajanvaraus','Bokning','Booking'),
    return_request:appText('Palautuspyyntö','Returförfrågan','Return request'),
    order_status:appText('Tilauksen tila','Orderstatus','Order status'),
    callback:appText('Yhteydenotto','Kontakt','Callback'),
  })[type] || type || appText('Toiminto','Åtgärd','Action');
  const actionStatusLabel = (status) => ({
    new:appText('Uusi','Ny','New'),
    in_progress:appText('Käsittelyssä','Behandlas','In progress'),
    done:appText('Hoidettu','Klar','Done'),
  })[status] || status || appText('Uusi','Ny','New');
  const channelLabel = (channel) => ({
    website:appText('Verkkosivu','Webbplats','Website'),
    whatsapp:'WhatsApp',
    instagram:'Instagram',
    phone:appText('Puhelin','Telefon','Phone'),
    email:appText('Sähköposti','E-post','Email'),
    api:'API',
    messenger:'Messenger',
    sms:'SMS',
  })[channel] || channel || appText('Kanava','Kanal','Channel');
  const mainioFieldLabels={
    name:appText('Nimi','Namn','Name'),contact:appText('Yhteystieto','Kontakt','Contact'),
    serviceType:appText('Muuton tyyppi','Flyttyp','Move type'),desiredDate:appText('Muuttopäivä','Flyttdatum','Moving date'),
    originAddress:appText('Lähtöosoite','Från adress','Origin address'),originCity:appText('Lähtöpaikkakunta','Från ort','Origin city'),
    originHousing:appText('Lähtökohteen tyyppi','Typ av ursprung','Origin property'),originFloor:appText('Lähtökerros','Våning från','Origin floor'),
    originElevator:appText('Lähtökohteen hissi','Hiss från','Origin elevator'),originParking:appText('Auto oven eteen lähtöpaikassa','Bil vid dörr (från)','Van at origin entrance'),
    destinationAddress:appText('Kohdeosoite','Till adress','Destination address'),destinationCity:appText('Kohdepaikkakunta','Till ort','Destination city'),
    destinationHousing:appText('Kohteen tyyppi','Typ av destination','Destination property'),destinationFloor:appText('Kohdekerros','Våning till','Destination floor'),
    destinationElevator:appText('Kohteen hissi','Hiss till','Destination elevator'),destinationParking:appText('Auto oven eteen kohteessa','Bil vid dörr (till)','Van at destination entrance'),
    areaSqm:appText('Pinta-ala (m²)','Yta (m²)','Area (m²)'),peopleCount:appText('Asukkaiden määrä','Antal boende','Residents'),
    ownBoxes:appText('Omat laatikot','Egna lådor','Own boxes'),boxCount:appText('Vuokralaatikot','Hyrlådor','Rental boxes'),
    carryingHelp:appText('Kantoapu','Bärhjälp','Carrying help'),packingHelp:appText('Pakkausapu','Packhjälp','Packing help'),
    storageNeeded:appText('Varastointi','Magasinering','Storage'),specialItems:appText('Erityiset tavarat','Särskilda föremål','Special items'),
    notes:appText('Lisätiedot','Övrig information','Notes')
  };
  const actionFieldEntries = (payload) => payload?.mainioMove
    ? Object.entries(payload.mainioMove).filter(([key,v])=>v!==undefined && v!==null && String(v).trim()!=='')
      .map(([key,value])=>[mainioFieldLabels[key]||key,
        typeof value==='string' ? ({yes:appText('Kyllä','Ja','Yes'),no:appText('Ei','Nej','No'),unknown:appText('Ei tiedossa','Okänt','Unknown'),na:appText('Ei koske','Inte aktuellt','Not applicable')}[value]||value) : String(value)])
    : Object.entries(payload?.fields || {}).filter(([key,v]) => key !== 'slotId' && String(v || '').trim());
  // The review is an internal workflow decision, not a confirmation of the
  // customer's price, moving date, or binding booking.
  const actionReviewControls=(x)=>{
    if(x.payload?.mainioMove && x.status!=='done')return '<button type="button" class="mainio-human-review" data-decision="approved">'+appText('Hyväksy jatkokäsittelyyn','Godkänn för uppföljning','Approve for follow-up')+'</button>'+
      '<button type="button" class="mainio-human-review" data-decision="rejected">'+appText('Hylkää','Avvisa','Reject')+'</button>';
    if(x.status!=='done')return '<button type="button" class="mark-action-done">'+appText('Merkitse hoidetuksi','Markera som klar','Mark as done')+'</button>';
    return '<span class="action-done-label">✓ '+appText('Käsitelty','Behandlad','Reviewed')+'</span>';
  };
  const actionReviewSummary=(x)=>{
    if(!x.payload?.mainioMove)return '';
    const decision=x.result?.humanReview?.decision;
    const status=decision==='approved'
      ? appText('Hyväksytty jatkokäsittelyyn. Ota yhteyttä asiakkaaseen, ennen kuin vahvistat hintaa tai päivää.','Godkänd för uppföljning. Kontakta kunden innan pris och datum bekräftas.','Approved for follow-up. Contact the customer before confirming a price or date.')
      : decision==='rejected'
      ? appText('Hylätty – ilmoita asiakkaalle erikseen.','Avvisad – meddela kunden separat.','Rejected – notify the customer separately.')
      : appText('Odottaa Mainion tarkistusta. Hinta ja muuttopäivä eivät ole vahvistettuja.','Väntar på Mainios granskning. Pris och datum är inte bekräftade.','Awaiting Mainio review. Price and date are not confirmed.');
    return '<div class="action-booking-summary"><span>'+appText('MUUTTOTARJOUSPYYNTÖ · IHMISEN HYVÄKSYNTÄ','FLYTTOFFERT · MANUELL GRANSKNING','MOVING ENQUIRY · HUMAN REVIEW')+'</span><small>'+esc(status)+'</small></div>';
  };
  const localDateInput = (date) => {
    const d = new Date(date);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0,10);
  };
  const tomorrowValue = localDateInput(new Date(Date.now() + 86400000));
  const weekValue = localDateInput(new Date(Date.now() + 8 * 86400000));
  const answersDone = nonProfileKnowledge.length > 0 || profileDone;
  const testedDone = s.conversations > 0; // Activity is a proxy, not proof of a successful installation.
  const onboarding = [
    { label: appText('Lisää verkkosivusi osoite','Lägg till din webbadress','Add your website'), done: Boolean(String(businessProfile.Verkkosivu || t.website || '').trim()), target: 'business-profile' },
    { label: appText('Valitse botin nimi ja kuva','Välj bottens namn och bild','Choose bot name and image'), done: Boolean(t.bot_name && t.bot_avatar), target: 'business-profile' },
    { label: appText('Tarkista yritystiedot','Granska företagsuppgifter','Review business information'), done: answersDone, target: 'knowledge' },
    { label: appText('Määritä yhteystiedot','Ange kontaktuppgifter','Set contact details'), done: Boolean(t.contact_email || t.contact_phone || businessProfile.Sähköposti || businessProfile.Puhelinnumero), target: 'business-profile' },
    { label: appText('Testaa ja asenna botti','Testa och installera botten','Test and install the bot'), done: testedDone && installedDone, target: installedDone ? 'live-preview' : 'install' },
  ];
  const onboardingDone = onboarding.filter((x) => x.done).length;
  const onboardingPct = Math.round((onboardingDone / onboarding.length) * 100);
  const isWelcome = new URLSearchParams(location.search).get('welcome') === '1';
  const hasWebsite = Boolean(String(businessProfile.Verkkosivu || t.website || '').trim());
  const showGuidedSetup = !hasWebsite;
  // The profile endpoint replaces all existing profile facts. Preserve any
  // fields the minimal first-run wizard does not ask the owner to edit.
  const guidedExistingField = (key) => {
    const value = String(businessProfile[key] || '').trim();
    return obviouslyCorruptProfileValue(value) ? '' : value;
  };
  const guidedDefaultName = String(t.bot_name && t.bot_name.toUpperCase()!=='RESPONDO AI' ? t.bot_name : t.name || appText('Asiakaspalvelu','Kundservice','Customer service')).slice(0,40);
  const guidedExistingProfile = {
    pricing:guidedExistingField('Hinnat'),
    hours:guidedExistingField('Aukioloajat'),
    phone:guidedExistingField('Puhelinnumero') || String(t.contact_phone || ''),
    email:guidedExistingField('Sähköposti') || String(t.contact_email || ''),
    services:guidedExistingField('Palvelut'),
    serviceArea:guidedExistingField('Toimialue'),
    address:guidedExistingField('Osoite'),
    quoteRequestUrl:guidedExistingField('Tarjouspyyntölomake'),
    bookingUrl:guidedExistingField('Ajanvarauslinkki'),
    notes:guidedExistingField('Lisätiedot'),
    tone:guidedExistingField('Vastaustyyli') || 'Luonteva ja ystävällinen',
    averageLeadValue:t.average_lead_value || 0,
    botColor:t.accent || '#111113',
  };

  const premiumNav = [
    ['overview',appText('Hallintapaneeli','Kontrollpanel','Dashboard'),'⌂'],
    ['setup',appText('Yritys & botti','Företag & bot','Business & bot'),'◇'],
    ['answers',appText('Tietopankki','Kunskapsbas','Knowledge base'),'▤'],
    ['customers',appText('Keskustelut ja liidit','Konversationer och leads','Conversations & leads'),'♧'],
    ['automation',appText('Edistyneet toiminnot','Avancerade funktioner','Advanced actions'),'▥'],
    ['install',appText('Asennus','Installation','Installation'),'⌘'],
    ...(isDemo ? [['account',appText('Asetukset','Inställningar','Settings'),'⚙']] : []),
  ];
  // Consistent outline icons replace platform-dependent text glyphs.
  const premiumNavIcons={
    overview:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
    setup:'<rect x="4" y="7" width="16" height="13" rx="4"/><path d="M12 3v4M9 13h.01M15 13h.01M8 17h8"/>',
    chat:'<path d="M4 5h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-5 3v-3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"/><path d="M8 10h8M8 13h5"/>',
    answers:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 9h6M9 13h6M9 17h3"/>',
    customers:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M17 5a3 3 0 0 1 0 6M17 15a5 5 0 0 1 4 5"/>',
    automation:'<path d="M4 19v-8M9 19V6M14 19v-9M19 19V3"/>',
    install:'<path d="m8 8-4 4 4 4m8-8 4 4-4 4m-3-12-2 16"/>',
    account:'<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.1l2-1.5-2-3.5-2.3 1A7 7 0 0 0 14.7 6L14.4 3h-4.8l-.3 3a7 7 0 0 0-1.9.9l-2.3-1-2 3.5 2 1.5a7 7 0 0 0 0 2.2l-2 1.5 2 3.5 2.3-1a7 7 0 0 0 1.9.9l.3 3h4.8l.3-3a7 7 0 0 0 1.9-.9l2.3 1 2-3.5-2-1.5A7 7 0 0 0 19 12Z"/>'
  };
  const premiumIcon=(id)=>'<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+(premiumNavIcons[id]||'')+'</svg>';
  const premiumNavHtml = premiumNav.map(([id,label,icon]) =>
    `<button type="button" data-dashboard-nav="${id}" class="${id==='overview'?'active':''}" ${id==='overview'?'aria-current="page"':''}><span class="premium-nav-icon" aria-hidden="true">${premiumIcon(id)}</span><span>${label}</span></button>`
  ).join('');
  return `<div class="appshell dashboard-simple-shell dashboard-premium-shell ${showGuidedSetup ? 'guided-setup-active' : ''} ${isDemo ? 'demo-dashboard-shell' : ''}">
    <aside class="dashboard-premium-sidebar" aria-label="${esc(appText('Hallintapaneelin navigointi','Kontrollpanelens navigering','Dashboard navigation'))}">
      <div class="premium-sidebar-brand">${logo()}</div>
      <div class="premium-sidebar-label">${appText('TYÖTILA','ARBETSYTA','WORKSPACE')}</div>
      <nav class="premium-sidebar-nav">${premiumNavHtml}
        ${!isDemo ? `<div class="dashboard-profile-group">
          <button type="button" class="dashboard-profile-toggle" data-dashboard-nav="account" aria-expanded="true" aria-controls="dashboardProfileSubnav"><span class="premium-nav-icon">${premiumIcon('account')}</span><span>${appText('Profiili','Profil','Profile')}</span><i>⌄</i></button>
          <div class="dashboard-profile-subnav" id="dashboardProfileSubnav">
            <button type="button" data-account-target="workspaces">${appText('Yritykset','Företag','Companies')}</button>
            <button type="button" data-account-target="billing">${appText('Tilaus','Abonnemang','Subscription')}</button>
            <button type="button" data-account-target="account-security">${appText('Asetukset','Inställningar','Settings')}</button>
          </div>
        </div>` : ''}
      </nav>
      <div class="premium-sidebar-bottom"><i aria-hidden="true"></i><div><b>${esc(t.name)}</b><small>${isDemo ? appText('Kokeilutila','Demo','Demo mode') : ({basic:'Advanced',advanced:'Premium',business:'Enterprise'}[String(planAccess.tier)] || 'Advanced')}</small></div></div>
    </aside>
    <main class="appmain dashboard-simple-main ${isDemo ? 'demo-dashboard-main' : ''}">
      <header class="dashboard-topbar ${isDemo ? 'demo-sticky-topbar' : ''}">
        <div class="dashboard-topbar-brand">
          ${logo()}
          <div class="dashboard-workspace ${isDemo ? '' : 'workspace-switcher-block'}">
            <small>${isDemo ? appText('KOKEILE BOTTIA','TESTA BOTTEN','TRY THE BOT') : appText('YRITYS','FÖRETAG','COMPANY')}</small>
            ${isDemo ? `<b>${esc(t.name)}</b>` : `
              <select id="workspaceSwitcher" class="workspace-switcher" aria-label="${esc(appText('Valitse yritys','Välj företag','Choose company'))}">
                ${activeWorkspaces.map((workspace) => `<option value="${esc(workspace.id)}" ${workspace.id===t.id?'selected':''}>${esc(workspace.name)}</option>`).join('')}
              </select>
            `}
          </div>
        </div>
        <div class="dashboard-section-picker">
          <label for="dashboardSectionSelect">${appText('Työtila','Arbetsyta','Workspace')}</label>
          <div class="dashboard-select-wrap">
            <select id="dashboardSectionSelect" aria-label="Valitse hallintapaneelin osio">
              <option value="overview">${appText('Yleiskatsaus','Översikt','Overview')}</option>
              <option value="setup">${appText('Yrityksen tiedot & botti','Företagsuppgifter & bot','Business info & bot')}</option>
              <option value="answers">${appText('Vastaukset','Svar','Answers')}</option>
              <option value="customers">${appText('Asiakkaat','Kunder','Customers')}</option>
              <option value="automation">${appText('Toiminnot','Funktioner','Actions')}</option>
              <option value="calendar">Respondo Calendar</option>
              <option value="install">${appText('Asennus','Installation','Installation')}</option>
              <option value="account">${appText('Asetukset & laskutus','Inställningar & fakturering','Settings & billing')}</option>
            </select>
            <span aria-hidden="true">⌄</span>
          </div>
        </div>
        <div class="premium-language-picker">${languageSwitch()}</div>
        <div class="dashboard-top-actions ${isDemo ? 'demo-public-actions' : ''}">
          ${isDemo ? `
            <a class="btn ghost demo-header-login" href="/kirjaudu?lang=${currentLang()}">${appText('Kirjaudu','Logga in','Log in')}</a>
            <a class="btn ink demo-header-trial" href="/tilaus?lang=${currentLang()}">${appText('Kokeile ilmaiseksi','Prova gratis','Try for free')}</a>
          ` : `
            <button class="workspace-add-button" id="workspaceAddButton" type="button">＋ <span>${appText('Lisää yritys','Lägg till företag','Add company')}</span></button>
            <button class="dashboard-settings-button" id="dashboardSettingsButton" type="button" aria-label="${esc(appText('Asetukset','Inställningar','Settings'))}" title="${esc(appText('Asetukset','Inställningar','Settings'))}">⚙</button>
            <button class="dashboard-logout" id="logoutTop" type="button">${appText('Kirjaudu ulos','Logga ut','Log out')}</button>
          `}
        </div>
        ${isDemo ? `
          <nav class="demo-section-strip" aria-label="${esc(appText('Kokeilusivun osiot','Demons avsnitt','Demo sections'))}">
            <button type="button" class="active" data-dashboard-nav="overview">${appText('Yleiskatsaus','Översikt','Overview')}</button>
            <button type="button" data-dashboard-nav="setup">${appText('Yritys & botti','Företag & bot','Business & bot')}</button>
            <button type="button" data-dashboard-nav="answers">${appText('Vastaukset','Svar','Answers')}</button>
            <button type="button" data-dashboard-nav="customers">${appText('Asiakkaat','Kunder','Customers')}</button>
            <button type="button" data-dashboard-nav="automation">${appText('Toiminnot','Funktioner','Actions')}</button>
            <button type="button" data-dashboard-nav="install">${appText('Asennus','Installation','Installation')}</button>
            <button type="button" data-dashboard-nav="account">${appText('Asetukset','Inställningar','Settings')}</button>
          </nav>
        ` : ''}
      </header>

      ${!isDemo ? `
      <nav class="ios-workspace-tabs" data-premium-tabbar="1" aria-label="${esc(appText('Hallintapaneelin osiot','Arbetsytans avsnitt','Workspace sections'))}">
        <button type="button" class="active" data-dashboard-nav="overview" aria-current="page" aria-label="${esc(appText('Yleiskatsaus','Översikt','Overview'))}"><span class="premium-mobile-nav-icon" aria-hidden="true">${premiumIcon('overview')}</span><span class="premium-mobile-nav-label">${appText('Etusivu','Start','Home')}</span></button>
        <button type="button" data-dashboard-nav="setup" aria-label="${esc(appText('Yritys & botti','Företag & bot','Business & bot'))}"><span class="premium-mobile-nav-icon" aria-hidden="true">${premiumIcon('setup')}</span><span class="premium-mobile-nav-label">${appText('Botti','Bott','Bot')}</span></button>
        <button type="button" data-dashboard-nav="answers" aria-label="${esc(appText('Vastaukset','Svar','Answers'))}"><span class="premium-mobile-nav-icon" aria-hidden="true">${premiumIcon('answers')}</span><span class="premium-mobile-nav-label">${appText('Vastaukset','Svar','Answers')}</span></button>
        <button type="button" data-dashboard-nav="customers" aria-label="${esc(appText('Asiakkaat','Kunder','Customers'))}"><span class="premium-mobile-nav-icon" aria-hidden="true">${premiumIcon('customers')}</span><span class="premium-mobile-nav-label">${appText('Asiakkaat','Kunder','Customers')}</span></button>
        <button type="button" data-dashboard-nav="automation" aria-label="${esc(appText('Toiminnot','Åtgärder','Actions'))}"><span class="premium-mobile-nav-icon" aria-hidden="true">${premiumIcon('automation')}</span><span class="premium-mobile-nav-label">${appText('Toiminnot','Åtgärder','Actions')}</span></button>
        <button type="button" data-dashboard-nav="install" aria-label="${esc(appText('Asennus','Installation','Installation'))}"><span class="premium-mobile-nav-icon" aria-hidden="true">${premiumIcon('install')}</span><span class="premium-mobile-nav-label">${appText('Asennus','Installation','Installation')}</span></button>
        <button type="button" data-dashboard-nav="account" aria-label="${esc(appText('Asetukset','Inställningar','Settings'))}"><span class="premium-mobile-nav-icon" aria-hidden="true">${premiumIcon('account')}</span><span class="premium-mobile-nav-label">${appText('Asetukset','Inställningar','Settings')}</span></button>
        <button type="button" class="premium-mobile-more-button" id="premiumMobileMoreButton" aria-haspopup="dialog" aria-controls="premiumMobileMoreSheet" aria-expanded="false" aria-label="${esc(appText('Lisää osioita','Fler avsnitt','More sections'))}">
          <span class="premium-mobile-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg></span>
          <span class="premium-mobile-nav-label">${appText('Lisää','Mer','More')}</span>
        </button>
      </nav>
      <div id="premiumMobileMoreSheet" class="premium-mobile-more-layer" hidden>
        <button class="premium-mobile-more-backdrop" type="button" data-more-backdrop aria-label="${esc(appText('Sulje valikko','Stäng menyn','Close menu'))}"></button>
        <section class="premium-mobile-more-card" role="dialog" aria-modal="true" aria-labelledby="premiumMobileMoreTitle">
          <header><h2 id="premiumMobileMoreTitle">${appText('Muut osiot','Andra avsnitt','Other sections')}</h2><button type="button" id="premiumMobileMoreClose" aria-label="${esc(appText('Sulje','Stäng','Close'))}">×</button></header>
          <nav aria-label="${esc(appText('Muut hallintapaneelin osiot','Andra vyer','Other workspace sections'))}">
            ${premiumNav.filter(([id]) => ['automation','install','account'].includes(id)).map(([id,label]) =>
              `<button type="button" data-dashboard-nav="${id}"><span aria-hidden="true">${premiumIcon(id)}</span><b>${label}</b><em aria-hidden="true">›</em></button>`).join('')}
          </nav>
        </section>
      </div>
      ` : ''}

      ${!isDemo ? `
      <div class="workspace-modal" id="workspaceModal" hidden>
        <button type="button" class="workspace-modal-backdrop" id="workspaceModalBackdrop" aria-label="${esc(appText('Sulje','Stäng','Close'))}"></button>
        <section class="workspace-modal-card" role="dialog" aria-modal="true" aria-labelledby="workspaceModalTitle">
          <div class="workspace-modal-head">
            <div>
              <small>${appText('UUSI RESPONDO','NY RESPONDO','NEW RESPONDO')}</small>
              <h2 id="workspaceModalTitle">${appText('Lisää toinen yritys','Lägg till ett annat företag','Add another company')}</h2>
              <p>${appText('Jokaiselle yritykselle tulee oma botti, tietopohja, keskustelut ja tilaus. Kaikkia hallitaan tällä samalla käyttäjätilillä.','Varje företag får en egen bot, kunskapsbas, konversationer och abonnemang. Alla hanteras med samma användarkonto.','Each company gets its own bot, knowledge base, conversations and subscription. Manage all of them with this same account.')}</p>
            </div>
            <button type="button" class="workspace-modal-close" id="workspaceModalClose">×</button>
          </div>
          <form id="workspaceAddForm" class="workspace-add-form">
            <label><span>${appText('Yrityksen nimi','Företagsnamn','Company name')}</span><input name="companyName" required maxlength="120" placeholder="${appText('Yrityksen nimi','Företagsnamn','Company name')}"></label>
            <label><span>${appText('Y-tunnus (valinnainen)','FO-nummer (valfritt)','Business ID (optional)')}</span><input name="businessId" maxlength="40" placeholder="1234567-8"></label>
          ${checkoutBillingCountryField()}
            <div class="workspace-plan-grid"><label class="workspace-plan-option"><input type="radio" name="plan" value="respondo_monthly" checked><span><b>Respondo AI · 99 €${appText('/kk','/mån','/month')}</b><small>20 ${appText('asiakaspalvelijaa','kundservicemedarbetare','support agents')}</small></span></label><label class="workspace-plan-option"><input type="radio" name="plan" value="respondo_yearly"><span><b>${appText('Vuositilaus · 79 €/kk','Årsabonnemang · 79 €/mån','Annual · €79/month')}</b><small>${appText('948 €/vuosi · Säästä 20 %','948 €/år · Spara 20 %','€948/year · Save 20%')}</small></span></label></div>
            <label>
              <span>${appText('Suosittelukoodi (valinnainen)','Rekommendationskod (valfritt)','Referral code (optional)')}</span>
              <input name="referralCode" id="workspaceReferralCode" maxlength="40" autocomplete="off" placeholder="${appText('Syötä suosittelukoodi','Ange rekommendationskod','Enter referral code')}">
              <small id="workspaceReferralHint">${appText('Voimassa oleva koodi antaa 20 % pois ensimmäisestä maksullisesta kuukaudesta. Vain kuukausitilaukseen.','En giltig kod ger 20 % rabatt på den första betalda månaden. Endast för månadsabonnemang.','A valid code gives 20% off the first paid month. Monthly plan only.')}</small>
            </label>
            ${checkoutBusinessTerms('acceptedTerms', 'workspace-terms')}
            <button class="btn ink workspace-checkout-button" type="submit">${appText('Jatka turvalliseen maksuun','Fortsätt till säker betalning','Continue to secure checkout')} →</button>
            <div id="workspaceAddMsg"></div>
          </form>
        </section>
      </div>` : ''}

      ${!isDemo ? `
      <div class="dashboard-page-heading" aria-live="polite" aria-atomic="true">
        <small id="dashboardPageEyebrow">RESPONDO OS</small>
        <h1 id="dashboardPageTitle">${appText('Yleiskatsaus','Översikt','Overview')}</h1>
      </div>
      ` : ''}

      ${showGuidedSetup ? `<section class="guided-setup" id="guidedSetup" aria-labelledby="guidedSetupTitle">
        ${isDemo ? `<div class="guided-demo-brand"><div class="guided-demo-brandname">${logo()}</div><div class="guided-demo-languages">${languageSwitch()}</div></div>` : ''}
        <div class="guided-setup-progress" aria-label="${esc(appText('Käyttöönoton edistyminen','Kom igång-förlopp','Setup progress'))}">
          ${[1,2,3,4,5].map((step) => `<span class="${step===1?'active':''}" data-guided-progress="${step}" >${step}</span>`).join('<i></i>')}
        </div>
        <form id="guidedSetupForm" class="guided-setup-form" data-existing-profile="${esc(JSON.stringify(guidedExistingProfile))}">
          <article class="guided-card" data-guided-step="1">
            <small>${appText('VAIHE 1 / 5','STEG 1 / 5','STEP 1 OF 5')}</small>
            <h1 id="guidedSetupTitle">${appText('Mikä on yrityksesi verkkosivu?','Vilken är företagets webbplats?','What is your company website?')}</h1>
            <p>${isDemo ? appText('Syötä yrityksen verkkosivu. Haemme sen julkisia tietoja väliaikaiseen bottikokeiluun.','Ange företagets webbplats. Vi hämtar offentlig information till en tillfällig botdemo.','Enter a company website. We will scan its public information for a temporary bot demo.') : appText('Respondo käyttää osoitetta yrityksesi tietojen löytämiseen ja toimii vain tällä verkkosivulla.','Respondo använder adressen för att hitta företagsinformation och fungerar endast på den här webbplatsen.','Respondo uses the address to find your company information and only works on this website.')}</p>
            <label class="guided-main-field"><span>${appText('Verkkosivun osoite','Webbadress','Website address')}</span><input name="website" type="url" inputmode="url" autocomplete="url" required placeholder="${appText('https://yritys.fi','https://foretag.se','https://company.fi')}"></label>
            <div class="guided-card-actions"><button class="guided-continue" type="button" data-guided-next>${appText('Jatka','Fortsätt','Continue')} <span>→</span></button></div>
            <div class="guided-step-message" aria-live="polite"></div>
          </article>

          <article class="guided-card" data-guided-step="2" hidden>
            <small>${appText('VAIHE 2 / 5','STEG 2 / 5','STEP 2 OF 5')}</small>
            <h1>${appText('Tee botista yrityksesi näköinen.','Gör botten till företagets egen.','Make the bot feel like your company.')}</h1>
            <p>${appText('Valitse kuvake ja anna botille nimi. Näet valinnat heti esikatselussa.','Välj en ikon och ge botten ett namn. Du ser valen direkt i förhandsvisningen.','Choose an icon and give the bot a name. Your choices appear in the preview immediately.')}</p>
            <div class="guided-bot-layout">
              <div>
                <label class="guided-main-field"><span>${appText('Botin nimi','Bottens namn','Bot name')}</span><input name="botName" maxlength="40" required value="${esc(isDemo ? t.bot_name || 'RESPONDO AI' : guidedDefaultName)}" placeholder="${appText('Esim. Aino','T.ex. Anna','E.g. Alex')}"></label>
                <input type="hidden" name="botAvatar" value="${esc(t.bot_avatar || 'robot-1')}">
                <div class="guided-avatar-grid" role="list" aria-label="${esc(appText('Valitse botin kuvake','Välj botikon','Choose bot icon'))}">
                  ${BOT_AVATAR_PRESETS.map((avatar) => `<button type="button" class="guided-avatar-option ${(t.bot_avatar || 'robot-1') === avatar.id ? 'selected' : ''}" data-guided-avatar="${avatar.id}" title="${esc(avatar.label)}">${botAvatarMarkup(avatar.id)}<small>${esc(avatar.label)}</small></button>`).join('')}
                </div>
                <label class="guided-upload"><span>＋</span><b>${appText('Tai lataa oma kuva','Eller ladda upp egen bild','Or upload your own image')}</b><input id="guidedAvatarUpload" type="file" accept="image/png,image/jpeg,image/webp" hidden></label>
              </div>
              <div class="guided-bot-preview"><div id="guidedAvatarPreview">${botAvatarMarkup(t.bot_avatar || 'robot-1')}</div><b id="guidedBotNamePreview">${esc(isDemo ? t.bot_name || 'RESPONDO AI' : guidedDefaultName)}</b><small>${appText('paikalla nyt','online nu','online now')}</small></div>
            </div>
            <div class="guided-card-actions"><button class="guided-back" type="button" data-guided-back>${appText('Takaisin','Tillbaka','Back')}</button><button class="guided-continue" type="button" data-guided-next>${appText('Jatka','Fortsätt','Continue')} <span>→</span></button></div>
            <div class="guided-step-message" aria-live="polite"></div>
          </article>

          <article class="guided-card" data-guided-step="3" hidden>
            <small>${appText('VAIHE 3 / 5 · VAPAAEHTOINEN','STEG 3 / 5 · VALFRITT','STEP 3 OF 5 · OPTIONAL')}</small>
            <h1>${appText('Täydennä yrityksesi tietoja.','Komplettera företagsuppgifterna.','Add missing business information.')}</h1>
            <p>${appText('Lisää tärkeimmät vastaukset, joita verkkosivulta ei välttämättä löydy. Tarkista myös sivustolta löydetyt tiedot.','Lägg till viktiga svar som kanske saknas på webbplatsen. Granska också uppgifterna som hittats.','Add important answers that may be missing from the website. Review the discovered information.')}</p>
            ${isDemo?'':`<div id="guidedScanReview" class="website-import-review" aria-live="polite"></div>`}
            <div class="guided-qa-list">
              ${[1].map((i) => `<div class="guided-qa-row" data-guided-qa-row="${i}"><label><span>${appText('Kysymys','Fråga','Question')} ${i}</span><input name="question${i}" placeholder="${esc(appText('Esim. Mitkä ovat aukioloaikanne?','T.ex. Vilka är era öppettider?','E.g. What are your opening hours?'))}"></label><label><span>${appText('Vastaus','Svar','Answer')} ${i}</span><textarea name="answer${i}" placeholder="${esc(appText('Kirjoita hyväksytty vastaus tähän','Skriv det godkända svaret här','Write the approved answer here'))}"></textarea></label></div>`).join('')}
            </div>
            <button class="guided-add-qa" type="button" data-guided-add-qa><span aria-hidden="true">＋</span><span>${appText('Lisää kysymys ja vastaus','Lägg till en fråga och ett svar','Add a question and answer')}</span></button>
            <div class="guided-card-actions"><button class="guided-back" type="button" data-guided-back>${appText('Takaisin','Tillbaka','Back')}</button><button class="guided-skip" type="button" data-guided-next>${appText('Ohita nyt','Hoppa över','Skip for now')}</button><button class="guided-continue" type="button" data-guided-next>${appText('Jatka','Fortsätt','Continue')} <span>→</span></button></div>
          </article>

          <article class="guided-card" data-guided-step="4" hidden>
            <small>${appText('VAIHE 4 / 5 · VAPAAEHTOINEN','STEG 4 / 5 · VALFRITT','STEP 4 OF 5 · OPTIONAL')}</small>
            <h1>${appText('Miten asiakkaat voivat ottaa yhteyttä?','Hur kan kunder kontakta er?','How can customers contact you?')}</h1>
            <p>${appText('Nämä tiedot auttavat bottia palvelemaan asiakkaita heti, mutta voit täydentää ne myöhemmin.','Dessa uppgifter hjälper botten direkt, men du kan komplettera dem senare.','These details help the bot right away, but you can complete them later.')}</p>
            <div class="guided-fields-grid">
              <label class="guided-main-field guided-wide"><span>${appText('Ensimmäinen viesti asiakkaalle','Första meddelandet till kunden','First message to the customer')}</span><input name="greeting" maxlength="220" value="${esc(t.greeting || appText('Hei! Miten voin auttaa?','Hej! Hur kan jag hjälpa?','Hi! How can I help?'))}"></label>
              <label class="guided-main-field"><span>${appText('Puhelinnumero (valinnainen)','Telefonnummer (valfritt)','Phone number (optional)')}</span><input name="phone" inputmode="tel" value="${esc(guidedExistingProfile.phone)}" placeholder="040 123 4567"></label>
              <label class="guided-main-field"><span>${appText('Sähköposti (valinnainen)','E-post (valfritt)','Email (optional)')}</span><input name="email" type="email" value="${esc(guidedExistingProfile.email)}" placeholder="${appText('info@yritys.fi','info@foretag.se','info@company.fi')}"></label>
              ${isDemo?'':`<label class="guided-main-field guided-wide"><span>${appText('Liidi-ilmoitusten sähköposti (valinnainen)','E-post för leadaviseringar (valfritt)','Lead notification email (optional)')}</span><input name="salesNotificationEmail" type="email" placeholder="info@company.fi" value="${esc(t.sales_notification_email||'')}"></label>`}
              <label class="guided-main-field guided-wide"><span>${appText('Aukioloajat (valinnainen)','Öppettider (valfritt)','Opening hours (optional)')}</span><input name="hours" value="${esc(guidedExistingProfile.hours)}" placeholder="${appText('Ma–Pe 8–17','Mån–Fre 8–17','Mon–Fri 8–17')}"></label>
            </div>
            <div class="guided-card-actions"><button class="guided-back" type="button" data-guided-back>${appText('Takaisin','Tillbaka','Back')}</button><button class="guided-continue" type="button" data-guided-next>${appText('Jatka','Fortsätt','Continue')} <span>→</span></button></div>
            <div class="guided-step-message" aria-live="polite"></div>
          </article>

          <article class="guided-card guided-finish-card" data-guided-step="5" hidden>
            <small>${appText('VAIHE 5 / 5','STEG 5 / 5','STEP 5 OF 5')}</small>
            <div class="guided-ready-mark">✓</div>
            <h1>${isDemo ? appText('Kokeile bottiasi.','Testa din bot.','Try your bot.') : appText('Bottisi on valmis luotavaksi.','Din bot är redo att skapas.','Your bot is ready to be created.')}</h1>
            <p>${isDemo ? appText('Tarkista valintasi. Respondo hakee sivuston julkiset tiedot vain tähän kokeiluun. Mitään ei tallenneta yritystilille.','Kontrollera dina val. Respondo hämtar offentliga webbplatsuppgifter bara till denna demo. Inget sparas på ett företagskonto.','Review your choices. Respondo will scan public website data for this demo only. Nothing is saved to a company account.') : appText('Tarkista valinnat. Valitsemasi yritystiedot tallennetaan ja pääset kokeilemaan bottia. Jos haku jäi kesken, voit jatkaa sitä hallintapaneelissa.','Kontrollera valen. Valda uppgifter sparas och du kan testa botten. Om skanningen inte är klar kan du fortsätta i kontrollpanelen.','Review your choices. Selected information is saved and you can test the bot. If the scan is incomplete, continue in the dashboard.')}</p>
            <div class="guided-summary"><div><span>${appText('Verkkosivu','Webbplats','Website')}</span><b data-guided-summary="website">—</b></div><div><span>${appText('Botin nimi','Bottens namn','Bot name')}</span><b data-guided-summary="botName">—</b></div><div><span>${appText('Omat vastaukset','Egna svar','Custom answers')}</span><b data-guided-summary="answers">0</b></div></div>
            <div class="guided-card-actions"><button class="guided-back" type="button" data-guided-back>${appText('Takaisin','Tillbaka','Back')}</button><button class="guided-continue guided-submit" type="submit">${isDemo ? appText('Hae tiedot ja kokeile','Hämta uppgifter och testa','Scan website & try bot') : appText('Luo botti ja hae tiedot','Skapa botten och hämta data','Create bot & scan website')} <span>→</span></button></div>
            <div class="guided-step-message" aria-live="polite"></div>
            <a class="guided-resume-link" id="guidedFinishDashboard" href="/app?section=setup&guidedImport=1" hidden>${appText('Avaa hallintapaneeli ja jatka tietojen hakua','Öppna kontrollpanelen och fortsätt skanningen','Open dashboard and continue website scan')}</a>
          </article>
        </form>
      </section>` : ''}

      <section class="dashboard-head dashboard-view-section" data-dashboard-view="overview" id="overview">
        <div>
          <div class="section-kicker">${isDemo ? appText('RESPONDO AI · KOKEILU','RESPONDO AI · DEMO','RESPONDO AI · DEMO') : appText('RESPONDO AI · HALLINTAPANEELI','RESPONDO AI · KONTROLLPANEL','RESPONDO AI · DASHBOARD')}</div>
          <h1>${isDemo ? appText('Kokeile Respondoa.','Prova Respondo.','Explore Respondo.') : appText('Asiakaspalvelu hallinnassa.','Kundservice under kontroll.','Customer service, in control.')}</h1>
          <p>${isDemo ? appText('Valitse alta, mitä haluat kokeilla. Voit aloittaa suoraan botin testaamisesta.','Välj vad du vill prova nedan. Du kan börja med att testa botten direkt.','Choose what you want to explore below. Start by testing the bot.') : esc(t.name) + ' · ' + appText('Seuraa keskusteluja ja hallitse asiakaspalveluasi yhdessä paikassa.','Följ konversationer och hantera kundservice på ett ställe.','Track conversations and manage support in one place.')}</p>
          <div class="dashboard-head-mobile-links" role="group" aria-label="${appText('Aloita tästä','Börja här','Start here')}">
            <span class="dashboard-head-mobile-hint">${appText('ALOITA TÄSTÄ – VALITSE TOIMINTO','BÖRJA HÄR – VÄLJ EN FUNKTION','START HERE – CHOOSE AN ACTION')}</span>
            <button type="button" class="dashboard-head-mobile-test" data-dashboard-jump="live-preview">${appText('Testaa bottia','Testa chatbotten','Test chatbot')} <span aria-hidden="true">→</span></button>
            <button type="button" class="dashboard-head-mobile-setup" data-dashboard-open="setup">${appText('Yritys ja botti','Företag och bot','Business & bot')} <span aria-hidden="true">→</span></button>
            <button type="button" class="dashboard-head-mobile-answers" data-dashboard-open="answers">${appText('Vastaukset','Svar','Answers')} <span aria-hidden="true">→</span></button>
            <button type="button" class="dashboard-head-mobile-menu" data-dashboard-open-menu aria-haspopup="dialog" aria-controls="dashboard-drawer">${appText('Kaikki osiot','Alla avsnitt','All sections')} <span aria-hidden="true">≡</span></button>
          </div>
        </div>
      </section>

      <section class="dashboard-entry dashboard-view-section" data-dashboard-view="overview" aria-labelledby="dashboard-entry-title">
        <div class="dashboard-entry-head">
          <div>
            <small>${appText('PIKAVALINNAT','SNABBVAL','QUICK ACCESS')}</small>
            <h2 id="dashboard-entry-title">${isDemo ? appText('Mitä haluat kokeilla?','Vad vill du prova?','What would you like to try?') : appText('Mitä haluat tehdä?','Vad vill du göra?','What would you like to do?')}</h2>
          </div>
          <p>${appText('Valitse toiminto tästä tai avaa yläkulman Valikko nähdäksesi kaikki osiot.','Välj här eller öppna Meny i det övre hörnet för alla avsnitt.','Choose an action here, or open Menu in the top corner for all sections.')}</p>
        </div>
        <div class="dashboard-entry-actions">
          <button type="button" class="dashboard-entry-action dashboard-entry-primary" data-dashboard-jump="live-preview">
            <span class="dashboard-entry-icon" aria-hidden="true">${premiumIcon('chat')}</span>
            <span class="dashboard-entry-action-copy"><strong>${appText('Testaa bottia','Testa botten','Test the chatbot')}</strong><small>${appText('Kysy kysymys ja katso, miten botti vastaa.','Ställ en fråga och se hur botten svarar.','Ask a question and see how the bot responds.')}</small></span>
            <span class="dashboard-entry-arrow" aria-hidden="true">→</span>
          </button>
          <button type="button" class="dashboard-entry-action" data-dashboard-open="setup">
            <span class="dashboard-entry-icon" aria-hidden="true">${premiumIcon('setup')}</span>
            <span class="dashboard-entry-action-copy"><strong>${appText('Yritys ja botti','Företag och bot','Business & bot')}</strong><small>${appText('Verkkosivun tiedot ja botin ulkoasu','Webbplatsuppgifter och bottens utseende','Website information and bot appearance')}</small></span>
            <span class="dashboard-entry-arrow" aria-hidden="true">→</span>
          </button>
          <button type="button" class="dashboard-entry-action" data-dashboard-open="answers">
            <span class="dashboard-entry-icon" aria-hidden="true">${premiumIcon('answers')}</span>
            <span class="dashboard-entry-action-copy"><strong>${appText('Vastaukset','Svar','Answers')}</strong><small>${appText('Tarkista ja muokkaa tietopohjaa','Granska och redigera kunskapsbasen','Review and edit the knowledge base')}</small></span>
            <span class="dashboard-entry-arrow" aria-hidden="true">→</span>
          </button>
          <button type="button" class="dashboard-entry-action" data-dashboard-open="${isDemo?'install':'customers'}">
            <span class="dashboard-entry-icon" aria-hidden="true">${premiumIcon(isDemo?'install':'customers')}</span>
            <span class="dashboard-entry-action-copy"><strong>${isDemo?appText('Asennus','Installation','Installation'):appText('Keskustelut ja liidit','Konversationer och leads','Conversations & leads')}</strong><small>${isDemo?appText('Näe, miten botti lisätään sivuille','Se hur du lägger till botten på din webbplats','See how to add the bot to a website'):appText('Näe asiakkaiden kysymykset ja yhteydenotot','Se kundfrågor och kontaktförfrågningar','See customer questions and enquiries')}</small></span>
            <span class="dashboard-entry-arrow" aria-hidden="true">→</span>
          </button>
        </div>
        <div class="dashboard-entry-footer">
          <span>${appText('Kaikki muut toiminnot löytyvät valikosta.','Alla andra funktioner finns i menyn.','Find every other feature in the menu.')}</span>
          <button type="button" class="dashboard-entry-more" data-dashboard-open-menu aria-haspopup="dialog" aria-controls="dashboard-drawer">${appText('Näytä kaikki osiot','Visa alla avsnitt','View all sections')} <span aria-hidden="true">→</span></button>
        </div>
      </section>

      ${!isDemo?`
      <section class="dashboard-action-queue dashboard-view-section" data-dashboard-view="overview" aria-label="${appText('Huomiota vaativat asiat','Kräver uppmärksamhet','Needs attention')}">
        <div class="dashboard-entry-head"><div><small>RESPONDO BRIEFING</small><h2>${appText('Tilanne juuri nyt','Läget just nu','Your current briefing')}</h2><p>${Number(s.last7||0)} ${appText('kysymystapahtumaa','frågehändelser','question events')} · ${Number(s.leads7||0)} ${appText('liidiä viimeisen 7 päivän aikana','leads under de senaste 7 dagarna','leads over the past 7 days')}</p></div></div>
        <div class="dashboard-action-queue-list">
          ${pendingCustomerActions?`<button type="button" data-dashboard-open="actions"><b>${pendingCustomerActions}</b><span>${appText('asiakaspyyntöä käsittelemättä','kundförfrågningar att behandla','customer requests to review')}</span><span aria-hidden="true">→</span></button>`:''}
          ${pendingHumanReplies?`<button type="button" data-dashboard-open="customers"><b>${pendingHumanReplies}</b><span>${appText('keskustelua odottaa ihmisen vastausta','konversationer väntar på svar','conversations waiting for a human reply')}</span><span aria-hidden="true">→</span></button>`:''}
          ${gaps.length?`<button type="button" data-dashboard-open="answers"><b>${gaps.length}</b><span>${appText('vastauspuutetta tarkistettavana','svarsluckor att granska','knowledge gaps to review')}</span><span aria-hidden="true">→</span></button>`:''}
          ${!(pendingCustomerActions||pendingHumanReplies||gaps.length)?`<p>${appText('Ei avoimia tehtäviä tässä näkymässä. Voit tarkistaa botin vastaukset milloin tahansa.','Inga öppna uppgifter i denna vy. Du kan granska botens svar när som helst.','No pending items in this view. You can review the bot’s answers at any time.')}</p>`:''}
          ${planAccess.websiteImport?`<button type="button" data-dashboard-open="setup"><b aria-hidden="true">${t.auto_refresh_enabled?'✓':'–'}</b><span>${appText('Autopilot: verkkosivutietojen päivitys','Autopilot: uppdatering av webbplatsdata','Autopilot: website knowledge refresh')} · ${t.auto_refresh_enabled?appText('Käytössä','Aktiv','Enabled'):appText('Ei käytössä','Avstängd','Disabled')}${t.last_refreshed_at?' · '+esc(new Date(t.last_refreshed_at).toLocaleDateString(appLocale())):''}</span><span aria-hidden="true">→</span></button>`:''}
          <button type="button" data-dashboard-jump="live-preview"><b>${latestSelfTest&&Number.isFinite(Number(latestSelfTest.score))?Number(latestSelfTest.score)+'%':'–'}</b><span>${latestSelfTest?appText('Viimeisin botin itsetesti','Senaste självtestet för botten','Latest chatbot self-test'):appText('Botin itsetestiä ei ole vielä tehty','Inget självtest har gjorts ännu','No chatbot self-test recorded yet')}</span><span aria-hidden="true">→</span></button>
        </div>
      </section>`:''}

      ${isWelcome && !isDemo && activeWorkspaces.length ? `
      <section class="welcome-card dashboard-view-section" data-dashboard-view="overview" id="welcomeCard">
        <div class="welcome-mark" aria-hidden="true"><img src="/respondo-symbol.svg" alt="" width="44" height="44" loading="lazy"></div><div class="welcome-virtual-key" aria-hidden="true"><svg width="64" height="64" viewBox="0 0 64 64" fill="none" style="animation:respondo-key-reveal .8s ease-out both"><circle cx="22" cy="24" r="13" stroke="currentColor" stroke-width="5"/><path d="M32 34l22 22m-9-9 7-7m-13 1 7-7" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg></div><style>@keyframes respondo-key-reveal{from{opacity:0;transform:translateY(16px) rotate(-20deg)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.welcome-virtual-key svg{animation:none!important}}</style>
        <div class="welcome-copy">
          <img class="rb-welcome-mascot rb-welcome-companion" src="/respondo-mascot.svg" alt="" width="86" height="86" loading="lazy">
          <small>${appText('TILAUS AKTIIVINEN','ABONNEMANGET ÄR AKTIVT','SUBSCRIPTION ACTIVE')}</small>
          <h2>${esc(t.name||me.company_name||"Respondo")}. ${appText("Tervetuloa.","Välkommen.","Welcome.")}</h2>
          <p>${appText('Tilisi on valmis. Lisää ensin yrityksesi tiedot, kokeile bottia itse ja lisää se sitten verkkosivullesi.','Ditt konto är klart. Lägg först till företagsuppgifterna, testa botten och lägg sedan till den på webbplatsen.','Your account is ready. Add your business information, test the bot, then add it to your website.')}</p>
        </div>
        <button type="button" class="btn welcome-start" id="welcomeStart">${appText('Aloita tästä','Börja här','Start here')} <span>→</span></button>
      </section>` : ''}

      <section class="onboarding-card dashboard-view-section" data-dashboard-view="overview" id="onboarding">
        <div class="onboarding-top">
          <div>
            <small>${appText('KÄYTTÖÖNOTTO','KOM IGÅNG','GETTING STARTED')}</small>
            <h2>${onboardingDone === onboarding.length ? appText('Kaikki on valmista.','Allt är klart.','Everything is ready.') : appText('Laita loputkin kuntoon.','Gör klart resten.','Finish the remaining steps.')}</h2>
            <p>${onboardingDone}/${onboarding.length} ${appText('kohtaa valmiina','steg klara','steps complete')}</p>
          </div>
          <div class="onboarding-score">${onboardingPct}%</div>
        </div>
        <div class="onboarding-progress"><i style="width:${onboardingPct}%"></i></div>
        <div class="onboarding-steps">
          ${onboarding.map((step, i) => `
            <button type="button" class="onboarding-step ${step.done ? 'done' : ''}" data-scroll-target="${step.target}">
              <span>${step.done ? '✓' : String(i + 1).padStart(2,'0')}</span>
              <b>${step.label}</b>
              <em>→</em>
            </button>`).join('')}
        </div>
      </section>

      <section class="stats dashboard-view-section" data-dashboard-view="overview">
        <article class="stat"><small>${appText('KESKUSTELUT','KONVERSATIONER','CONVERSATIONS')}</small><b>${s.conversations}</b><span>${appText('yhteensä','totalt','total')}</span></article>
        <article class="stat"><small>${appText('VIIMEISET 7 PV','SENASTE 7 DAGARNA','LAST 7 DAYS')}</small><b>${s.last7 || 0}</b><span>${appText('keskustelua','konversationer','conversations')}</span></article>
        <article class="stat"><small>${appText('VASTATTU SUORAAN','SVARADE DIREKT','ANSWERED DIRECTLY')}</small><b>${s.answeredRate}%</b><span>${appText('ilman että asiakas piti ohjata eteenpäin','utan att kunden behövde skickas vidare','without routing the customer onward')}</span></article>
        <button type="button" class="stat stat-contact-shortcut" id="dashboardContactShortcut" aria-label="${esc(appText('Näytä yhteydenotot','Visa kontaktförfrågningar','View contact requests'))}"><small>${appText('YHTEYDENOTOT','KONTAKTFÖRFRÅGNINGAR','CONTACT REQUESTS')}</small><b>${s.leads || 0}</b><span>${s.estimatedLeadValue > 0 ? appText('arvioitu arvo ','uppskattat värde ','estimated value ') + formatMoney(s.estimatedLeadValue) : appText('asiakasta jätti yhteystietonsa','kunder lämnade kontaktuppgifter','customers left their contact details')}</span></button>
      </section>

      ${!isDemo ? `
      <section class="customer-value-report dashboard-view-section rb-wrapped" data-dashboard-view="overview" id="customerValueReport" data-tenant-id="${esc(t.id)}" data-created="${esc(t.created_at||"")}" data-lifetime-questions="${Number(s.conversations||0)}" data-has-lead="${Number(s.leads||0)>0}" data-questions="${Number(s.last30||0)}" data-answers="${Number(s.answered30||0)}" data-leads="${Number(s.leads30||0)}" data-actions="${Number(s.actions30||0)}" data-previous-month="${esc(JSON.stringify(s.previousMonth||null))}" data-snapshot="${new Date().toISOString()}">
        <article class="panel">
          ${recentConversations.length?'<div hidden data-rcx-xray-data="'+esc(JSON.stringify({question:String(recentConversations[0].question||'').slice(0,2000),answer:String(recentConversations[0].answer||'').slice(0,4000),sources:(Array.isArray(recentConversations[0].source_ids)?recentConversations[0].source_ids:[]).slice(0,12).map(id=>knowledge.find(k=>String(k.id)===String(id))).filter(Boolean).map(k=>String(k.title||k.source_url||k.id).slice(0,250))}))+'"></div>':''}
          <div hidden data-rs-identity="${esc(JSON.stringify({botName:t.bot_name||'Respondo',company:t.name||me.company_name||'Respondo',accent:t.accent||'#111113',approved:Number(truth.approved||0)}))}">${botAvatarMarkup(t.bot_avatar)}</div>
          ${Number(s.leads||0)>0?`<div class="rb-milestone" data-rb-milestone><img src="/respondo-mascot.svg" alt=""><p><b>${appText("Ensimmäinen yhteydenotto saavutettu.","Första kontaktförfrågan nådd.","First contact request achieved.")}</b><br>${appText("Tästä se alkaa.","Nu börjar det.","This is where it starts.")}</p></div>`:""}<div class="rb-wrapped-heading"><img src="/respondo-mascot.svg" alt="" loading="lazy"><div><small>RESPONDO WRAPPED</small><h2>${appText('Kuukautesi lukuina.','Din månad i siffror.','Your month in numbers.')}</h2><p>${appText('Mitattu toiminta ja erikseen lasketut hyötyarviot.','Uppmätt aktivitet och separat beräknade nyttoestimat.','Measured activity and separately calculated value estimates.')}</p></div></div>
          <label class="field"><span>${appText('Raportointijakso','Rapportperiod','Reporting period')}</span><select data-value-period><option value="rolling">${appText('Viimeiset 30 päivää','Senaste 30 dagarna','Last 30 days')}</option>${s.previousMonth?'<option value="month">'+esc(appText('Edellinen kalenterikuukausi (UTC)','Föregående kalendermånad (UTC)','Previous calendar month (UTC)'))+'</option>':''}</select></label>
          <div class="stats">
            <article class="stat"><small>${appText('MITATTU · KYSYMYKSET','UPPMÄTT · FRÅGOR','MEASURED · QUESTIONS')}</small><b data-value-metric="questions">${Number(s.last30 || 0)}</b><span>${appText('kirjattua keskustelutapahtumaa','registrerade konversationshändelser','recorded conversation events')}</span></article>
            <article class="stat"><small>${appText('MITATTU · EI SIIRTOA IHMISELLE','UPPMÄTT · UTAN ÖVERLÄMNING','MEASURED · NO HANDOFF')}</small><b data-value-metric="answers">${Number(s.answered30||0)}</b><span>${appText('vastaustapahtumaa, ei vahvistettu ratkaisu','svarshändelser, inte bekräftade lösningar','answer events, not confirmed resolutions')}</span></article>
            <article class="stat"><small>${appText('MITATTU · LIIDIT','UPPMÄTT · LEADS','MEASURED · LEADS')}</small><b data-value-metric="leads">${Number(s.leads30||0)}</b><span>${appText('kerättyä liidiä','insamlade leads','collected leads')}</span></article>
            <article class="stat"><small>${appText('MITATTU · TOIMINNOT','UPPMÄTT · ÅTGÄRDER','MEASURED · ACTIONS')}</small><b data-value-metric="actions">${Number(s.actions30 || 0)}</b><span>${appText('kirjattua toimintoa','registrerade åtgärder','recorded actions')}</span></article>
          </div>
          <p>${appText('Arvioi hyöty vain itse vahvistamiesi tulosten perusteella. Keskustelujen määrä ei osoita ratkaistujen asioiden tai kauppojen määrää.','Beräkna nyttan endast utifrån resultat du själv bekräftat. Antalet konversationer visar inte antalet lösta ärenden eller affärer.','Estimate value using only outcomes you have confirmed. Conversation volume does not establish resolutions or sales.')}</p>
          <div class="profile-grid">
            ${[['resolved',appText('Vahvistetut itsenäisesti ratkaistut asiat','Bekräftade självständigt lösta ärenden','Confirmed independently resolved cases'),0],['minutes',appText('Arvioitu säästö / asia (min)','Uppskattad besparing / ärende (min)','Estimated minutes saved per case'),5],['hourly',appText('Työajan kustannus (€/h)','Arbetskostnad (€/h)','Labor cost (€/h)'),0],['converted',appText('Vahvistetut uudet asiakkaat','Bekräftade nya kunder','Confirmed new customers'),0],['value',appText('Arvioitu asiakaskohtainen arvo (€)','Uppskattat kundvärde (€)','Estimated value per customer'),Number(t.average_lead_value||0)]].map(([key,label,val])=>`<label class="field"><span>${label}</span><input type="number" min="0" max="10000000" step="any" inputmode="decimal" data-value-field="${key}" value="${val}"></label>`).join('')}
          </div>
          <p class="rb-wrapped-estimates"><strong data-value-hours>0 h</strong> · <strong data-value-labor>0 €</strong> · <strong data-value-sales>0 €</strong></p>
          <p>${appText('Laskennalliset arviot: säästetty työaika, työajan arvo ja uusien asiakkaiden arvo. Ei todennettu liikevaihto eikä nettotuotto.','Beräknade uppskattningar: sparad arbetstid, arbetets värde och nya kunders värde. Inte verifierad omsättning eller nettovinst.','Estimates: time saved, labor value and new customer value. Not verified revenue or net profit.')}</p>
          <small>${appText('Kustannus- ja arvoasetukset tallennetaan vain tähän selaimeen. Vahvistettujen tulosten määrät syötetään raportointijaksolle erikseen.','Kostnads- och värdeinställningar sparas endast i denna webbläsare. Bekräftade resultat anges separat för varje rapportperiod.','Cost and value settings are stored only in this browser. Confirmed outcomes are entered separately for each reporting period.')}</small>
          <div class="guided-card-actions"><button type="button" class="btn ghost" data-value-export>${appText('Lataa raportti','Ladda ner rapport','Download report')}</button><button type="button" class="btn ghost" data-rb-welcome-package data-company="${esc(t.name||me.company_name||"Respondo")}">${appText("Tervetulopaketti","Välkomstpaket","Welcome kit")} ↓</button></div>
          ${brandProgramMarkup({tenant:t,stats:s,lang:currentLang()})}
          <div class="website-import-review">
            <h3>${appText('Suositellut seuraavat toimet','Rekommenderade nästa steg','Recommended next steps')}</h3>
            ${!installedDone?`<p>${appText('Asennusta ei ole merkitty valmiiksi tässä selaimessa. Tarkista, että botti näkyy oikealla verkkosivulla.','Installationen är inte markerad som klar i denna webbläsare. Kontrollera att botten visas på rätt webbplats.','Installation is not marked complete in this browser. Check that the bot appears on your website.')} <button type="button" class="btn ghost" data-workspace-nav="install">${appText('Asennus','Installation','Installation')}</button></p>`:''}
            ${!profileDone?`<p>${appText('Täydennä palvelut, hinnat ja aukioloajat soveltuvin osin.','Komplettera tjänster, priser och öppettider där det är relevant.','Fill in services, prices and opening hours where applicable.')} <button type="button" class="btn ghost" data-workspace-nav="setup">${appText('Yritystiedot','Företagsuppgifter','Business details')}</button></p>`:''}
            ${gaps.length?`<p>${appText('Tarkista kysymykset, joihin botti ei löytänyt vastausta.','Granska frågor som botten inte kunde besvara.','Review questions the bot could not answer.')} <button type="button" class="btn ghost" data-workspace-nav="unanswered">${appText('Vastauspuutteet','Svarsluckor','Knowledge gaps')}</button></p>`:''}
            ${!Number(s.last30||0)?`<p>${appText('Viimeisen 30 päivän aikana ei ole kirjattu keskustelutapahtumia. Testaa botti ja sen näkyvyys sivustolla.','Inga konversationshändelser har registrerats de senaste 30 dagarna. Testa botten och dess synlighet på webbplatsen.','No conversation events were recorded in the past 30 days. Test the bot and its visibility on your website.')} <button type="button" class="btn ghost" data-workspace-nav="bot">${appText('Testaa bottia','Testa botten','Test chatbot')}</button></p>`:''}
            ${installedDone&&profileDone&&!gaps.length&&Number(s.last30||0)>0?`<p>${appText('Näiden tietojen perusteella ei ole kiireellisiä toimenpiteitä. Tarkista raportti kuukausittain.','Inga brådskande åtgärder framgår av dessa uppgifter. Granska rapporten varje månad.','No urgent actions are indicated by these data. Review your report monthly.')}</p>`:''}
          </div>
        </article>
      </section>` : ''}
      <section class="respondo-intelligence dashboard-view-section" data-dashboard-view="overview">
        <article class="panel truth-score-card">
          <div class="intelligence-icon">✓</div>
          <div>
            <small>RESPONDO INTELLIGENCE · ${appText('VASTAUSTEN VARMENNUS','SVARSVERIFIERING','ANSWER VERIFICATION')}</small>
            <h2>${truth.score}% ${appText('varmennettu','verifierat','verified')}</h2>
            <p>${truth.approved}/${truth.total} ${appText('tietoa hyväksytty','uppgifter godkända','items approved')} · ${truth.fresh} ${appText('tarkistettu viimeisen 90 päivän aikana.','kontrollerade under de senaste 90 dagarna.','checked within the last 90 days.')}</p>
          </div>
        </article>
        <article class="panel action-center-card">
          <div class="intelligence-icon">↗</div>
          <div>
            <small>${appText('TOIMINTOKESKUS · 30 PV','ÅTGÄRDSCENTER · 30 DAGAR','ACTION CENTER · 30 DAYS')}</small>
            <h2>${s.actions30 || 0} ${appText('toimintoa','åtgärder','actions')}</h2>
            <p>${actionStats.length ? actionStats.map((x) => esc(x.action_type) + ' ' + Number(x.total || 0) + '×').join(' · ') : appText('Kun asiakkaat varaavat ajan, pyytävät tarjouksen, soittavat tai lähettävät sähköpostia, näet sen tässä.','När kunder bokar tid, begär offert, ringer eller skickar e-post ser du det här.','When customers book a time, request a quote, call or send email, you will see it here.')}</p>
          </div>
        </article>
      </section>

      <section class="dashboard-insights dashboard-view-section" data-dashboard-view="overview">
        <article class="panel trend-panel">
          <div class="panel-head">
            <div><small>${appText('14 PÄIVÄÄ','14 DAGAR','14 DAYS')}</small><h2>${appText('Näin paljon asiakkaat ovat kysyneet','Så här mycket har kunderna frågat','Customer conversation volume')}</h2></div>
            <span>${s.last30 || 0} / 30 ${appText('pv','dagar','days')}</span>
          </div>
          <div class="mini-bars" aria-label="${esc(appText('Keskustelut viimeisen 14 päivän aikana','Konversationer under de senaste 14 dagarna','Conversations during the last 14 days'))}">
            ${daily.length ? daily.map((x) => `<div class="mini-bar" title="${esc(x.day)} · ${Number(x.total || 0)}"><i style="height:${Math.max(8, Math.round((Number(x.total || 0) / maxDaily) * 100))}%"></i><small>${new Date(x.day).toLocaleDateString(appLocale(),{day:'numeric',month:'numeric'})}</small></div>`).join('') : '<div class="empty-state compact"><p>' + appText('Kun keskusteluja kertyy, näet kehityksen tässä.','När fler konversationer samlas ser du utvecklingen här.','As conversations accumulate, you will see the trend here.') + '</p></div>'}
          </div>
        </article>
        <article class="panel gap-summary">
          <div class="panel-head"><div><small>${appText('TÄLLÄ VIIKOLLA','DEN HÄR VECKAN','THIS WEEK')}</small><h2>${appText('Mihin kysymyksiin vastaus vielä puuttuu?','Vilka frågor saknar fortfarande svar?','Which questions still need an answer?')}</h2></div><span>${gaps.length}</span></div>
          <div class="gap-summary-list">
            ${gaps.length ? gaps.slice(0,5).map((x) => `<button type="button" class="gap-jump" data-gap-question="${esc(x.question)}"><span>${esc(x.question)}</span><b>${Number(x.asks || 0)}×</b></button>`).join('') : '<div class="empty-state compact"><b>' + appText('Ei kirjattuja vastauspuutteita tällä viikolla.','Inga registrerade svarsluckor denna vecka.','No recorded knowledge gaps this week.') + '</b><p>' + appText('Hyvältä näyttää.','Det ser bra ut.','Looks good.') + '</p></div>'}
          </div>
        </article>
      </section>

      <section class="profile-live-grid dashboard-view-section dashboard-view-hidden" data-dashboard-view="setup" id="business-profile">
        <div class="panel business-profile-panel">
        <div class="panel-head business-profile-head">
          <div>
            <small>${appText('YRITYKSEN TIEDOT','FÖRETAGSUPPGIFTER','BUSINESS INFORMATION')}</small>
            <h2>${appText('Kerro Respondolle tärkeimmät asiat yrityksestäsi','Berätta det viktigaste om ditt företag för Respondo','Tell Respondo the essentials about your business')}</h2>
            <p>${appText('Täytä nämä kerran. Jos jokin muuttuu, voit päivittää tiedot milloin tahansa.','Fyll i uppgifterna en gång. Du kan uppdatera dem när som helst.','Fill these in once. You can update them at any time.')}</p>
          </div>
          <span class="install-badge">${appText('Perustiedot','Grunduppgifter','Business details')}</span>
        </div>
        <form id="businessProfileForm" class="business-profile-form" data-respondo-owner="${!isDemo && (['respondo','respondoai'].includes(String(t.slug||'').toLowerCase()) || ['respondo','respondo ai'].includes(String(t.name||'').toLowerCase())) ? '1' : '0'}">
          <div class="profile-grid">
            <div class="bot-customizer profile-wide">
              <div class="bot-customizer-head">
                <div>
                  <small>${appText('BOTIN ULKOASU','BOTTENS UTSEENDE','BOT APPEARANCE')}</small>
                  <h3>${appText('Nimeä botti, valitse kuva ja väri','Namnge botten och välj bild och färg','Choose your bot name, avatar and color')}</h3>
                  <p>${appText('Asiakas näkee nämä tiedot verkkosivusi chatissa. Voit käyttää omaa kuvaa tai valita yhden valmiista roboteista.','Kunden ser detta i chatten på din webbplats. Du kan använda en egen bild eller välja en färdig robot.','Customers see this in your website chat. Use your own image or choose a preset robot.')}</p>
                </div>
                <div class="bot-current-avatar" id="botAvatarCurrent">${botAvatarMarkup(t.bot_avatar || 'robot-1')}</div>
              </div>
              <div class="field bot-name-field">
                <label>${appText('Botin nimi','Bottens namn','Bot name')}</label>
                <input name="botName" maxlength="40" value="${esc(t.bot_name || 'RESPONDO AI')}" placeholder="${appText('Esim. Aino tai Yrityksen apuri','T.ex. Anna eller Företagsassistent','E.g. Anna or Company Assistant')}">
              </div>
              <input type="hidden" name="botAvatar" value="${esc(t.bot_avatar || 'robot-1')}">
              <div class="bot-avatar-presets" role="list" aria-label="Valmiit robottikuvat">
                ${BOT_AVATAR_PRESETS.map((avatar) => `<button type="button" class="bot-avatar-option ${(t.bot_avatar || 'robot-1') === avatar.id ? 'selected' : ''}" data-avatar="${avatar.id}" title="${esc(avatar.label)}"><span>${botAvatarMarkup(avatar.id)}</span><small>${esc(avatar.label)}</small></button>`).join('')}
              </div>
              <div class="bot-avatar-upload-row">
                <label class="bot-avatar-upload" for="botAvatarUpload">
                  <span>＋</span>
                  <div><b>${appText('Lataa oma kuva','Ladda upp egen bild','Upload your own image')}</b><small>${appText('PNG, JPG tai WebP · koko kuva sovitetaan kuvakkeeseen','PNG, JPG eller WebP · hela bilden anpassas till ikonen','PNG, JPG or WebP · the entire image fits inside the icon')}</small></div>
                </label>
                <input id="botAvatarUpload" type="file" accept="image/png,image/jpeg,image/webp" hidden>
                <div id="botAvatarMsg"></div>
              </div>
              <div class="bot-color-picker field">
                <label id="botColorLabel" for="botColorInput">${appText('Botin väri','Bottens färg','Bot color')}</label>
                <p class="bot-color-description">${appText('Valitse chat-painikkeen ja viestien korostusväri.','Välj färg på chattknappen och meddelandena.','Choose the accent color for the chat button and messages.')}</p>
                <div class="bot-color-presets" role="group" aria-labelledby="botColorLabel">
                  ${BOT_COLOR_PRESETS.map(([color,fi,sv,en])=>`<button type="button" class="bot-color-swatch ${botColorSafe(t.accent)===color?'selected':''}" data-color="${color}" style="--swatch-color:${color}" aria-label="${esc(appText(fi,sv,en))}" aria-pressed="${botColorSafe(t.accent)===color}"><span></span></button>`).join('')}
                </div>
                <div class="bot-color-custom">
                  <label for="botColorInput">${appText('Oma väri','Egen färg','Custom color')}</label>
                  <input id="botColorInput" name="botColor" type="color" value="${esc(botColorSafe(t.accent))}" aria-label="${esc(appText('Valitse botin väri','Välj bottens färg','Choose bot color'))}">
                  <output id="botColorHex" for="botColorInput">${esc(botColorSafe(t.accent))}</output>
                </div>
              </div>
            </div>
            <div class="field website-import-field profile-wide">
              <label>${appText('Verkkosivusi osoite','Din webbplatsadress','Your website address')}</label>
              <input name="website" value="${esc(t.website||'')||profileValue('Verkkosivu')}" placeholder="${appText('https://yritys.fi','https://foretag.se','https://company.com')}">
              <small class="field-hint">${appText('Botti toimii vain tällä verkkosivulla.','Botten fungerar endast på den här webbplatsen.','The bot works only on this website.')}</small>
              ${planAccess.websiteImport
                ? `<button type="button" class="inline-import-btn" id="importWebsite">${appText('Hae tiedot sivultani','Hämta uppgifter från min webbplats','Import details from my website')}</button>`
                : `<div class="notice compact-plan-notice">${appText('Automaattinen verkkosivuhaku ei ole käytössä tässä tilauksessa.','Automatisk webbplatsimport är inte tillgänglig i detta abonnemang.','Automatic website import is not available on this plan.')}</div>`}
              ${planAccess.websiteImport ? `<label class="website-refresh-control"><input id="websiteAutoRefresh" type="checkbox"><span>${appText('Päivitä verkkosivujen tiedot automaattisesti päivittäin','Uppdatera webbplatsens uppgifter automatiskt varje dag','Automatically refresh website information daily')}</span></label><small class="field-hint" id="websiteAutoRefreshStatus" aria-live="polite">${appText('Muutokset tallennetaan vain sivustolta vahvistettuihin tietoihin.','Endast verifierade webbplatsuppgifter uppdateras.','Only verified website information is refreshed.')}</small>` : '' }
              ${!isDemo&&planAccess.websiteImport?`<details id="websiteRefreshReview" class="website-import-review"><summary>${appText('Autopilot · tarkista muutokset','Autopilot · granska ändringar','Autopilot · review changes')}</summary><p class="field-hint">${appText('Uudet ja muuttuneet tiedot julkaistaan vain hyväksynnälläsi.','Nya och ändrade uppgifter publiceras endast efter ditt godkännande.','New and changed facts are published only after your approval.')}</p><div data-refresh-reviews aria-live="polite"></div><button type="button" class="btn ghost" data-refresh-load>${appText('Päivitä lista','Uppdatera listan','Refresh list')}</button></details>`:''}
              ${!isDemo ? `<label class="website-refresh-control"><input id="tenantLocalAi" type="checkbox" hidden data-tenant-id="${esc(t.id||'')}" data-hybrid-mode="${t.local_ai_consent_version==='owner-mac-disabled-v1'?'off':t.local_ai_consent_version==='owner-mac-public-v1'&&t.local_ai_accepted_at?'context':'public'}" ${t.local_ai_consent_version==='owner-mac-public-v1'&&t.local_ai_accepted_at?'checked':''}><span>${appText('Hybridin tila','Hybridläge','Hybrid mode')}</span><select id="tenantLocalAiMode" aria-label="${appText('Hybridin tila','Hybridläge','Hybrid mode')}"><option value="public" ${!t.local_ai_accepted_at&&t.local_ai_consent_version!=='owner-mac-disabled-v1'?'selected':''}>${appText('Automaattinen – julkiset palvelutiedot','Automatisk – offentliga tjänsteuppgifter','Automatic – public service facts')}</option><option value="context" ${t.local_ai_consent_version==='owner-mac-public-v1'&&t.local_ai_accepted_at?'selected':''}>${appText('Laajennettu – hyväksy kysymysten käsittely','Utökad – godkänn behandling av frågor','Extended – authorize question processing')}</option><option value="off" ${t.local_ai_consent_version==='owner-mac-disabled-v1'?'selected':''}>${appText('Pois käytöstä','Avstängd','Off')}</option></select></label><small class="field-hint">${appText('Automaattinen tila käyttää hyväksyttyjä julkisia palvelutietoja ja valmiita kysymyspohjia ilman kävijän viestiä tai keskusteluhistoriaa. Laajennettu tila käsittelee myös suodatettuja kysymyksiä palveluntarjoajan Macilla. Hyväksy laajennettu tila vasta, kun tietosuojajärjestelyt ja kävijöiden informointi ovat kunnossa.','Automatiskt läge använder godkända offentliga tjänsteuppgifter och fasta frågemallar utan besökarens meddelande eller chatthistorik. Utökat läge behandlar även filtrerade frågor på leverantörens Mac. Godkänn utökat läge först när dataskydd och besökarinformation är ordnade.','Automatic mode uses approved public service facts and fixed prompts without visitor messages or chat history. Extended mode also processes screened questions on the provider-operated Mac. Authorize extended mode only when privacy arrangements and visitor notices are in place.')}</small><small class="field-hint" id="tenantLocalAiStatus" aria-live="polite"></small>` : ''}
              <div id="websiteImportProgressError" class="notice error" role="alert" style="display:none;margin-top:10px"></div>
              <div id="websiteImportProgress" style="display:none;margin-top:10px">
                <div style="display:flex;justify-content:space-between;gap:12px;font-size:12px;margin-bottom:6px"><span id="websiteImportProgressLabel">${appText('Valmistellaan hakua…','Förbereder sökning…','Preparing scan…')}</span><b id="websiteImportProgressPercent">0%</b></div>
                <div style="height:9px;border-radius:999px;background:rgba(127,127,127,.18);overflow:hidden"><div id="websiteImportProgressBar" style="height:100%;width:0%;background:currentColor;border-radius:999px;transition:width .45s ease"></div></div>
              </div>
              ${planAccess.websiteImport ? `<small class="field-hint">${appText('Respondo etsii sivultasi palvelut ja yhteystiedot valmiiksi. Sinä tarkistat ne ennen tallennusta.','Respondo hittar tjänster och kontaktuppgifter på din webbplats. Du granskar dem innan de sparas.','Respondo finds services and contact details on your website. You review them before saving.')}</small>` : ''}
            </div>
            <div id="websiteImportReview" class="website-import-review profile-wide"></div>
            <div class="field profile-wide">
              <label>${appText('Ensimmäinen viesti asiakkaalle','Första meddelandet till kunden','First message to customer')}</label>
              <input name="greeting" maxlength="220" value="${esc(t.greeting || 'Hei! Miten voin auttaa?')}" placeholder="Hei! Miten voin auttaa?">
            </div>
            <div class="field">
              <label>${appText('Vastaustyyli','Svarsstil','Response style')}</label>
              <select name="tone">
                <option value="Luonteva ja ystävällinen" ${profileValue('Vastaustyyli').includes('Luonteva') || !profileValue('Vastaustyyli') ? 'selected' : ''}>Luonteva ja ystävällinen</option>
                <option value="Teitittelevä ja kohtelias" ${profileValue('Vastaustyyli').includes('Teitittelevä') ? 'selected' : ''}>${appText('Teitittelevä ja kohtelias','Formellt och artigt tilltal','Formal and polite address')}</option>
                <option value="Lyhyt ja suora" ${profileValue('Vastaustyyli').includes('Lyhyt') ? 'selected' : ''}>Lyhyt ja suora</option>
                <option value="Asiallinen ja ammattimainen" ${profileValue('Vastaustyyli').includes('Asiallinen') ? 'selected' : ''}>Asiallinen ja ammattimainen</option>
              </select>
            </div>
            <div class="field">
              <label>Hinnat</label>
              <textarea name="pricing" placeholder="Esim. Putkityö 65 € / h + alv. Päivystys 95 € / h + alv.">${profileValue('Hinnat')}</textarea>
            </div>
            <div class="field">
              <label>Aukioloajat</label>
              <input name="hours" value="${profileValue('Aukioloajat')}" placeholder="Ma–Pe 8–17">
            </div>
            <div class="field">
              <label>Puhelinnumero</label>
              <input name="phone" value="${profileValue('Puhelinnumero')}" placeholder="040 123 4567">
            </div>
            <div class="field profile-contact-email-field">
              <label for="profileContactEmail">${appText('Yrityksen sähköposti','Företagets e-post','Company contact email')}</label>
              <input id="profileContactEmail" name="email" type="email" autocomplete="off" spellcheck="false" value="${profileValue('Sähköposti')}" placeholder="info@yritys.fi">
              <small class="field-hint">${appText('Tämä näkyy botin asiakkaille. Kirjautumissähköposti ei muutu.','Denna adress visas för botens kunder. Inloggningsadressen ändras inte.','This is shown to bot customers. Your login email does not change.')}</small>
              <button type="button" class="btn ghost profile-email-save" id="saveProfileEmail">${appText('Tallenna sähköpostiosoite','Spara e-postadress','Save email address')}</button>
              <small id="profileEmailMsg" class="profile-email-status" aria-live="polite"></small>
              <div id="importEmailSuggestions" class="profile-email-suggestions" aria-live="polite"></div>
            </div>
            <div class="field">
              <label>Linkki tarjouspyyntöön</label>
              <input name="quoteRequestUrl" value="${profileValue('Tarjouspyyntölomake')}" placeholder="https://yritys.fi/tarjouspyynto">
              <small class="field-hint">Respondo voi lähettää tämän linkin asiakkaalle, joka haluaa pyytää tarjouksen.</small>
            </div>
            <div class="field">
              <label>Ajanvarauslinkki</label>
              <input name="bookingUrl" value="${profileValue('Ajanvarauslinkki')}" placeholder="https://yritys.fi/ajanvaraus">
              <small class="field-hint">Kun asiakas haluaa varata ajan, Respondo näyttää suoran Varaa aika -toiminnon.</small>
              ${bookingLinkNeedsReview ? `<small class="field-hint" style="color:#a33c22;font-weight:700">${appText('Tämä osoite näyttää yleiseltä yhteydenottosivulta, ei ajanvarauskalenterilta. Lisää oikea ajanvarauslinkki tai jätä kenttä tyhjäksi.','Adressen verkar vara en kontaktsida, inte en bokningskalender. Ange en riktig bokningslänk eller lämna fältet tomt.','This looks like a contact page rather than a booking calendar. Add a booking link or leave this blank.')}</small>` : ''}
            </div>
            <div class="field">
              <label>${appText('Myyntitiimin ilmoitussähköposti','Säljteamets aviseringsadress','Sales team notification email')}</label>
              <input name="salesNotificationEmail" type="email" value="${esc(t.sales_notification_email||'')}" placeholder="myynti@yritys.fi">
              <small class="field-hint">${appText('Uudet liidit ilmoitetaan tähän osoitteeseen. Tyhjä kenttä käyttää tilin omistajan sähköpostia.','Nya leads aviseras till denna adress. Om fältet är tomt används kontoägarens adress.','New leads are announced here. Leave empty to use the account owner’s email.')}</small>
            </div>
            <div class="field">
              <label>Tarjouspyyntöjen hinnat / Quote pricing
                <select name="quotePriceMode"><option value="published">Julkaistut hinnat / Published rates</option><option value="review" ${t.sales_quote_policy?.prices==='review'?'selected':''}>Tiimi vahvistaa hinnan / Team confirms pricing</option></select>
              </label>
              <label>${appText('Lisäkysymyksen palvelu','Tjänst för följdfrågan','Service for a follow-up question')}<input maxlength="80" name="extraService" value="${esc(t.sales_quote_policy?.rule?.service||'')}" placeholder="muutto"></label>
              <label>${appText('Lisäkysymys ennen yhteenvetoa','Följdfråga före sammanfattningen','Question before review')}<input maxlength="200" name="extraQuestion" value="${esc(t.sales_quote_policy?.rule?.question||'')}"></label>
              <label>Ajankohdan vahvistus / Scheduling<select name="quoteDates"><option value="standard">Nykyiset ajanvarausasetukset / Booking settings</option><option value="review" ${t.sales_quote_policy?.dates==='review'?'selected':''}>Tiimi vahvistaa / Team confirmation</option></select></label>
              <label>Vahvistettu minimiveloitus (€) / Confirmed minimum charge<input type="number" step=".01" min="0" max="1000000" name="quoteMinimum" value="${esc(String(t.sales_quote_policy?.minimum??''))}"></label>
              <label>Vastausaika / Response time<input maxlength="100" name="quoteReplyWindow" value="${esc(t.sales_quote_policy?.replyWindow||'')}"></label>
              ${new Set((data.quoteFees||[]).map(f=>f.amount)).size>1?`<p>Conflicting published minimum charges</p>${data.quoteFees.map(f=>`<a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.excerpt)}</a>`).join('<br>')}`:''}
            </div><div class="field">
              <label>Yhden liidin arvioitu arvo (€)</label>
              <input name="averageLeadValue" inputmode="decimal" value="${esc(t.average_lead_value || '')}" placeholder="Esim. 250">
              <small class="field-hint">Hallintapaneeli arvioi yhteydenottojen arvon tämän perusteella.</small>
            </div>
            <div class="field profile-wide">
              <label>Mitä palveluja tarjoatte?</label>
              <textarea name="services" placeholder="Esim. putkityöt, LVI-asennukset, sähkötyöt, huollot, päivystys">${profileValue('Palvelut')}</textarea>
            </div>
            <div class="field">
              <label>Toimialue</label>
              <input name="serviceArea" value="${profileValue('Toimialue')}" placeholder="Esim. Tampere + 50 km">
            </div>
            <div class="field">
              <label>Osoite</label>
              <input name="address" value="${profileValue('Osoite')}" placeholder="Katuosoite, paikkakunta">
            </div>
            <div class="field profile-wide">
              <label>Muut tärkeät tiedot</label>
              <textarea name="notes" placeholder="Esim. päivystysnumero, maksutavat, takuukäytännöt, ajanvarausohjeet, poikkeukset...">${profileValue('Lisätiedot')}</textarea>
            </div>
          </div>
          <div class="profile-save-row">
            <div>
              <b>Respondo käyttää näitä tietoja asiakkaiden kysymyksiin vastaamiseen.</b>
              <small>Voit muuttaa niitä milloin tahansa.</small>
            </div>
            <button class="btn dashboard-action profile-save" type="submit">${appText('Tallenna tiedot','Spara uppgifter','Save information')} <span>→</span></button>
          </div>
          <div id="businessProfileMsg"></div>

        </form>
        </div>

        <aside class="panel live-preview-panel" id="live-preview">
          <div class="panel-head">
            <div><small>${appText('ASIAKASPALVELUBOTTI','KUNDSERVICEBOT','CUSTOMER SERVICE BOT')}</small><h2>${appText('Testaa bottia','Testa botten','Test the bot')}</h2><p>${appText('Kokeile, miten botti vastaa asiakkaidesi kysymyksiin.','Testa hur botten svarar på kundernas frågor.','Test how the bot answers customer questions.')}</p></div>
            <span class="preview-live"><i></i> ${appText('Käytössä','Aktiv','Active')}</span>
          </div>
          ${isDemo ? `<div class="preview-device">
            <div class="preview-device-top">
              <span class="preview-avatar" id="previewAvatarVisual">${botAvatarMarkup(t.bot_avatar || 'robot-1')}</span>
              <div><b id="previewBotName">${esc(t.bot_name || 'RESPONDO AI')}</b><small>${appText('paikalla nyt','online nu','online now')}</small></div>
            </div>
            <div class="preview-chat" id="previewChat">
              <div class="preview-bubble bot">${esc(t.greeting || 'Hei! Miten voin auttaa?')}</div>
            </div>
            <form class="preview-form" id="previewForm" data-slug="${esc(t.slug)}">
              <input name="question" autocomplete="off" placeholder="${appText('Kysy esim. “Paljonko maksaa?”','Fråga t.ex. ”Vad kostar det?”','Ask e.g. “How much does it cost?”')}">
              <button type="submit">→</button>
            </form>
          </div>` : `<div id="productionWidgetPreview" data-company="${esc(t.slug)}" data-experience="${esc(installExperienceMode(t.id))}" style="display:grid;justify-items:center;min-width:0;width:100%"></div>`}
          ${!isDemo ? `<p class="preview-note">${appText('Testitila: sama ulkoasu kuin verkkosivullasi. Liitteet, liidit ja varaukset eivät siirry tuotantoon.','Testläge: samma utseende som på din webbplats. Bilagor, leads och bokningar skickas inte till produktionen.','Test mode: the same appearance as on your website. Attachments, leads and bookings are not sent to production.')}</p>` : ``}
          <p class="preview-note" ${!isDemo ? 'hidden' : ''}>${appText('Tämä kokeilu käyttää yllä olevia tietoja ja jo tallentamiasi vastauksia.','Testet använder uppgifterna ovan och svar som du redan har sparat.','This test uses the information above and answers you have already saved.')}</p>
        </aside>
      </section>

      <section class="dashboard-grid dashboard-view-section dashboard-view-hidden" data-dashboard-view="answers" id="knowledge">
        <div class="panel knowledge-panel">
          <div class="panel-head"><div><small>${appText('TIETOPOHJA','KUNSKAPSBAS','KNOWLEDGE BASE')}</small><h2>${appText('Vastaukset, joita botti saa käyttää','Svar som botten kan använda','Answers your bot can use')}</h2></div><span id="knowledgeCount">${knowledge.length} ${appText('kohdetta','poster','items')}</span></div>
          <div class="knowledge-feature-summary">
            <div>
              <b>${appText('Botin etusivun kysymykset','Frågor på botens startsida','Bot home questions')}</b>
              <small>${appText('Valitse enintään 3 omaa kysymys–vastausta. Ne näkyvät asiakkaalle heti chatin avatessa.','Välj högst 3 egna frågor och svar. De visas direkt när kunden öppnar chatten.','Choose up to 3 custom Q&As. They appear as soon as the customer opens the chat.')}</small>
            </div>
            <span id="knowledgeQuickCount">${knowledge.filter((x) => x.source_type !== 'profile' && x.quick_reply_order).length}/3 ${appText('valittu','valda','selected')}</span>
          </div>
          <div id="knowledgeFeatureMsg"></div>
          <div class="knowledge-toolbar" id="knowledgeToolbar"${knowledge.length ? '' : ' hidden'}>
            <label for="knowledgeSearch">${appText('Hae tallennetuista vastauksista','Sök bland sparade svar','Search saved answers')}</label>
            <input id="knowledgeSearch" type="search" autocomplete="off" placeholder="${appText('Hae kysymyksellä, vastauksella tai kategorialla…','Sök på fråga, svar eller kategori…','Search by question, answer or category…')}">
            <small id="knowledgeVisibleCount" role="status" aria-live="polite"></small>
          </div>
          <div id="knowledgeList" class="knowledge-list" data-tenant-id="${esc(t.id)}" data-has-approved-website="${knowledge.some(item=>item.source_type==='website' && item.approved!==false)?'1':'0'}">
            ${knowledgeItemsMarkup(knowledge)}
          </div>
          <button type="button" id="knowledgeLoadMore" class="knowledge-load-more" hidden>${appText('Näytä lisää vastauksia','Visa fler svar','Show more answers')}</button>
        </div>

        <form class="panel add-knowledge" id="knowledgeForm">
          <div class="panel-head"><div><small>${appText('LISÄÄ VASTAUS','LÄGG TILL SVAR','ADD ANSWER')}</small><h2>${appText('Tallenna vastaus','Spara svar','Save answer')}</h2></div><span>＋</span></div>
          <div class="field"><label for="knowledgeCategory">${appText('Kategoria','Kategori','Category')}</label><input id="knowledgeCategory" name="category" placeholder="${appText('Esim. Hinnoittelu','T.ex. Priser','e.g. Pricing')}"></div>
          <div class="field"><label for="knowledgeTitle">${appText('Kysymys','Fråga','Question')}</label><input id="knowledgeTitle" name="title" required placeholder="${appText('Mitä asiakas kysyy?','Vad frågar kunden?','What does the customer ask?')}"></div>
          <div class="field"><label for="knowledgeAnswer">${appText('Hyväksytty vastaus','Godkänt svar','Approved answer')}</label><textarea id="knowledgeAnswer" name="answer" required placeholder="${appText('Kirjoita tähän vastaus, jonka haluat asiakkaan saavan.','Skriv det svar du vill att kunden ska få.','Write the answer you want the customer to receive.')}"></textarea></div>
          <div class="field"><label for="knowledgeKeywords">${appText('Avainsanat (valinnainen)','Nyckelord (valfritt)','Keywords (optional)')}</label><input id="knowledgeKeywords" name="keywords" placeholder="${appText('hinta, maksaa, tarjous','pris, kostar, offert','price, cost, quote')}"></div>
          <button class="btn dashboard-action" type="submit">${appText('Tallenna vastaus','Spara svar','Save answer')} <span>→</span></button>
          <div id="knowledgeMsg"></div>
        </form>
      </section>

      <section class="panel dashboard-view-section dashboard-view-hidden" data-dashboard-view="customers" id="support-team">
        <div class="panel-head">
          <div><small>${appText('ASIAKASPALVELUTIIMI','KUNDSERVICETEAM','SUPPORT TEAM')}</small><h2>${appText('Ihmiset chatissa','Personer i chatten','People in live chat')}</h2><p>${appText('Luo yrityksellesi asiakaspalvelijaprofiileja. Profiili voidaan laittaa paikalle ja osoittaa keskusteluun.','Skapa kundserviceprofiler för företaget. En profil kan sättas online och tilldelas en konversation.','Create support-agent profiles for your company. A profile can be set online and assigned to a conversation.')}</p></div>
          <span>${supportAgents.filter((x)=>x.status==='online').length} ${appText('paikalla','online','online')}</span>
        </div>
        <form id="supportAgentForm" class="formgrid">
          <div class="field"><label>${appText('Nimi','Namn','Name')}</label><input name="displayName" required maxlength="60" placeholder="${appText('Asiakaspalvelijan nimi','Medarbetarens namn','Support agent name')}"></div>
          <div class="field"><label>${appText('Käyttäjänimi','Användarnamn','Username')}</label><input name="username" required minlength="3" maxlength="50" autocomplete="off" placeholder="${appText('Valitse käyttäjänimi','Välj användarnamn','Choose a username')}"></div>
          <div class="field"><label>${appText('Salasana','Lösenord','Password')}</label><input name="password" type="password" required minlength="10" autocomplete="new-password" placeholder="${appText('Vähintään 10 merkkiä','Minst 10 tecken','At least 10 characters')}"></div>
          <fieldset class="field support-agent-languages">
            <legend>${appText('Palvelukielet','Servicespråk','Service languages')}</legend>
            <div class="support-agent-language-options">
              ${[['fi','🇫🇮','Suomi'],['sv','🇸🇪','Svenska'],['en','🇬🇧','English']].map(([value,flag,label])=>`
                <label class="support-agent-language-choice">
                  <input type="checkbox" name="languages" value="${value}" ${value==='fi'?'checked':''}>
                  <span class="support-agent-language-pill"><span aria-hidden="true" class="support-language-flag">${flag}</span><span class="support-language-text">${label}</span><span class="support-language-check" aria-hidden="true">✓</span></span>
                </label>`).join('')}
            </div>
          </fieldset>
          <div class="field"><label>${appText('Profiilikuva','Profilbild','Profile picture')}</label><input name="avatarFile" type="file" accept="image/png,image/jpeg,image/webp"></div>
          <button class="btn dashboard-action" type="submit">${appText('Luo profiili','Skapa profil','Create profile')} →</button>
          <div id="supportAgentMsg"></div>
        </form>
        <div class="support-agent-list support-agent-professional-list">
          ${supportAgents.length ? supportAgents.map((agent)=>{
            const agentThreads=liveThreads.filter((thread)=>thread.assigned_agent_id===agent.id);
            const initials=String(agent.display_name||'?').trim().split(/\s+/).slice(0,2).map((x)=>x[0]||'').join('').toUpperCase();
            return `
            <article class="support-agent support-agent-profile" data-agent-id="${esc(agent.id)}">
              <div class="support-agent-profile-head">
                <span class="support-agent-avatar">${agent.avatar ? `<img src="${esc(agent.avatar)}" alt="">` : esc(initials)}</span>
                <span class="support-agent-identity"><b>${esc(agent.display_name)}</b><small class="support-agent-username">@${esc(agent.username || '')}</small><small>${(agent.languages||['fi']).map(x=>x==='fi'?'🇫🇮 FI':x==='sv'?'🇸🇪 SV':'🇬🇧 EN').join(' · ')}</small><small>${agent.status==='online' ? appText('● Paikalla nyt','● Online nu','● Online now') : appText('○ Poissa','○ Offline','○ Offline')}</small></span>
              </div>
              <div class="support-agent-profile-actions support-agent-owner-actions">
                <button type="button" class="support-agent-force-logout">${appText('Kirjaa asiakaspalvelija ulos','Logga ut kundservicemedarbetaren','Log out support agent')}</button>
                <button type="button" class="support-agent-reset-password">${appText('Vaihda salasana','Byt lösenord','Change password')}</button>
                <button type="button" class="support-agent-delete">${appText('Poista tili','Ta bort konto','Delete account')}</button>
              </div>
            </article>`}).join('') : `<div class="empty-state"><b>${appText('Ei vielä asiakaspalvelijoita.','Inga kundservicemedarbetare ännu.','No support agents yet.')}</b></div>`}
        </div>
      </section>

      <section class="panel live-inbox-panel dashboard-view-section dashboard-view-hidden" data-dashboard-view="customers" id="live-inbox">
        <div class="panel-head">
          <div>
            <small>${appText('ASIAKASPALVELIJAN HALTUUNOTTO','KUNDSERVICE TAR ÖVER','HUMAN TAKEOVER')}</small>
            <h2>${appText('Hyppää mukaan asiakkaan keskusteluun','Ta över kundens konversation','Join the customer conversation')}</h2>
            <p>${appText('Kun otat keskustelun haltuun, Respondo lopettaa vastaamisen siihen keskusteluun ja verkkosivuasiakas saa viestisi suoraan chattiin.','När du tar över en konversation slutar Respondo svara i just den konversationen och webbplatskunden får ditt svar direkt i chatten.','When you take over a conversation, Respondo stops replying in that conversation and the website customer receives your reply directly in chat.')}</p>
          </div>
          <span>${liveThreads.filter((x) => x.status === 'open').length} ${appText('aktiivista','aktiva','active')}</span>
        </div>
        <div class="live-thread-list">
          ${liveThreads.length ? liveThreads.map((thread) => `
            <article class="live-thread ${thread.mode === 'human' ? 'human-mode' : ''}" data-thread-id="${esc(thread.id)}">
              <div class="live-thread-head">
                <div>
                  <span class="live-channel">${esc(channelLabel(thread.source_channel))}</span>
                  <b>${esc(thread.external_contact_id || thread.visitor_ref || 'Asiakas')}</b>
                  <small>${new Date(thread.last_activity_at || thread.created_at).toLocaleString(appLocale(),{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</small>
                </div>
                <span class="live-mode">${thread.mode === 'human' ? appText('● Ihminen vastaa','● En person svarar','● Human replying') : appText('● Automaattinen vastaus','● Automatiskt svar','● Automatic reply')}</span>
              </div>
              ${handoffBriefMarkup(thread)}
              <div class="live-messages">
                ${(Array.isArray(thread.messages) ? thread.messages : []).map((m) => `
                  <div class="live-message ${esc(m.role || 'user')}">
                    <small>${m.role === 'user' ? appText('Asiakas','Kund','Customer') : m.role === 'human' ? appText('Sinä','Du','You') : 'RESPONDO'}</small>
                    <p>${esc(m.message || '')}</p>
                  </div>
                `).join('')}
              </div>
              <div class="live-thread-actions">
                <select class="live-agent-select" aria-label="${appText('Asiakaspalvelija','Kundservicemedarbetare','Support agent')}">
                  <option value="">${appText('Ei osoitettu','Inte tilldelad','Unassigned')}</option>
                  ${supportAgents.map((agent)=>`<option value="${esc(agent.id)}" ${thread.assigned_agent_id===agent.id?'selected':''}>${esc(agent.display_name)}${agent.status==='online'?' · '+appText('paikalla','online','online'):''}</option>`).join('')}
                </select>
                <button type="button" class="btn live-mode-toggle" data-mode="${thread.mode === 'human' ? 'ai' : 'human'}">
                  ${thread.mode === 'human' ? appText('Palauta automaattiselle vastaukselle','Återgå till automatiskt svar','Return to automatic reply') : appText('Ota haltuun','Ta över','Take over')}
                </button>
                <form class="live-reply-form">
                  <input name="message" placeholder="${appText('Kirjoita vastaus asiakkaalle…','Skriv ett svar till kunden…','Write a reply to the customer…')}" autocomplete="off" ${thread.mode === 'human' ? '' : 'disabled'}>
                  <button type="submit" ${thread.mode === 'human' ? '' : 'disabled'}>${appText('Lähetä','Skicka','Send')} →</button>
                </form>
              </div>
              <div class="live-msg"></div>
            </article>
          `).join('') : `
            <div class="empty-state">
              <b>${appText('Ei vielä aktiivisia keskusteluja.','Inga aktiva konversationer ännu.','No active conversations yet.')}</b>
              <p>${appText('Kun tuetussa kanavassa alkaa keskustelu, se ilmestyy tähän.','När en konversation börjar i en stödd kanal visas den här.','When a conversation starts in a supported channel, it appears here.')}</p>
            </div>
          `}
        </div>
      </section>

      <section class="panel conversation-panel dashboard-view-section dashboard-view-hidden" data-dashboard-view="customers" id="conversations">
        <div class="panel-head">
          <div><small>${appText('VIIMEISIMMÄT KESKUSTELUT','SENASTE KONVERSATIONER','RECENT CONVERSATIONS')}</small><h2>${appText('Mitä asiakkaasi ovat kysyneet?','Vad har dina kunder frågat?','What have your customers asked?')}</h2><p>${appText('Näet kysymyksen, Respondon vastauksen ja sen, pitikö asiakas ohjata sinulle.','Du ser frågan, Respondos svar och om kunden behövde hänvisas till dig.','See the question, Respondos answer, and whether the customer needed human help.')}</p></div>
          <span>${recentConversations.length}</span>
        </div>
        ${data.savedReplays?.length?`<details><summary>${appText('Tallennetut testit','Sparade test','Saved tests')}</summary>${data.savedReplays.map(r=>`<div><button type="button" class="btn" data-replay="${esc(r.id)}">${esc(r.question)}</button> <button type="button" data-remove-replay="${esc(r.id)}">${appText('Poista testi','Ta bort test','Remove test')}</button></div>`).join('')}</details>`:''}
        <div class="conversation-log">
          ${recentConversations.length ? recentConversations.map((x) => `
            <article class="conversation-log-item ${x.handoff ? 'needs-human' : ''}">
              <div class="conversation-log-meta"><span>${x.handoff ? appText('Vastaus puuttui','Svar saknades','Answer missing') : appText('Vastattu','Besvarad','Answered')}</span><small>${new Date(x.created_at).toLocaleString(appLocale(),{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</small></div>
              ${x.page_title ? `<div class="conversation-page">${appText('Sivulla','På sidan','Page')}: ${esc(x.page_title)}</div>` : ''}
              <h3>${esc(x.question)}</h3>
              <p>${esc(x.answer)}</p>
              <details><summary>${appText('Määritä vastaustesti','Definiera svarstest','Define answer test')}</summary><label>${appText('Odotettu sana tai ilmaus','Förväntad fras','Expected phrase')}<input maxlength="200" data-expected></label><label>${appText('Puhekielinen kysymys','Vardaglig formulering','Conversational variant')}<input maxlength="1000" data-variant></label></details>
              <button type="button" class="btn" data-replay="${esc(x.id)}">${appText('Testaa tämä korjauksen jälkeen','Testa igen efter ändringen','Replay after a correction')}</button>
            </article>`).join('') : '<div class="empty-state"><b>' + appText('Keskusteluja ei ole vielä.','Inga konversationer ännu.','No conversations yet.') + '</b><p>' + appText('Kun asiakkaat alkavat kysyä, keskustelut näkyvät tässä.','När kunder börjar fråga visas konversationerna här.','When customers start asking questions, conversations appear here.') + '</p></div>'}
        </div>
      </section>

      <section class="panel leads-panel dashboard-view-section dashboard-view-hidden" data-dashboard-view="customers" id="leads">
        <div class="panel-head">
          <div><small>${appText('YHTEYDENOTOT','KONTAKTFÖRFRÅGNINGAR','CONTACT REQUESTS')}</small><h2>${appText('Asiakkaat, jotka haluavat yhteydenoton','Kunder som vill bli kontaktade','Customers requesting contact')}</h2><p>${appText('Jos vastaus puuttuu, asiakas voi jättää numeronsa tai sähköpostinsa, jotta voit ottaa yhteyttä.','Om ett svar saknas kan kunden lämna sitt nummer eller sin e-postadress så att du kan kontakta dem.','If an answer is missing, the customer can leave a phone number or email so you can follow up.')}</p></div>
          <span>${leads.length}</span>
        </div>
        ${data.quoteFunnel?`<p>${data.quoteFunnel.requests} ${appText('pyyntöä','förfrågningar','requests')} → ${data.quoteFunnel.quoted} ${appText('tarjousta','offerter','quotes')} → ${data.quoteFunnel.won} ${appText('kauppaa','affärer','sales')}</p>`:''}
        <div class="lead-list">
          ${leads.length ? leads.map((x) => `
            <article class="lead-item">
              <div class="lead-main">
                <div><small>${new Date(x.created_at).toLocaleString(appLocale(),{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</small><h3>${esc(x.name || appText('Asiakas','Kund','Customer'))}</h3></div>
                <span class="lead-status">${esc(x.quote_stage||appText('Uusi','Ny','New'))}</span>
                ${x.quote_stage&&x.quote_stage!=='won'?`<button type="button" class="btn" data-lead-stage="${x.quote_stage==='quoted'?'won':'quoted'}" data-lead="${esc(x.id)}">${x.quote_stage==='quoted'?appText('Merkitse kaupaksi','Markera som vunnen','Mark as won'):appText('Tarjous lähetetty','Offert skickad','Mark as quoted')}</button>`:''}
              </div>
              ${x.message ? `<p style="white-space:pre-wrap">${esc(x.message)}</p>` : ''}
              ${x.notification_status&&x.notification_status!=='not_applicable'? `<small>${appText('Liidi-ilmoitus','Leadavisering','Lead notification')}: ${x.notification_status==='sent'?appText('Lähetetty','Skickad','Sent'):['failed','not_configured'].includes(x.notification_status)?appText('Lähetys ei onnistunut','Kunde inte skickas','Delivery failed'):appText('Odottaa lähetystä','Väntar på utskick','Pending')}</small>`:''}
              ${Array.isArray(x.photos)&&x.photos.length?`<div class="lead-contact">${x.photos.map((id,i)=>`<a href="/api/app/leads/${encodeURIComponent(x.id)}/photos/${encodeURIComponent(id)}" download="respondo-photo-${i+1}.jpg">${appText('Lataa kuva','Ladda ner bild','Download photo')} ${i+1}</a>`).join('')}</div>`:''}
              <div class="lead-contact">
                ${x.phone ? `<a href="tel:${esc(x.phone.replace(/\s+/g,''))}">${esc(x.phone)}</a>` : ''}
                ${x.email ? `<a href="mailto:${esc(x.email)}">${esc(x.email)}</a>` : ''}
              </div>
            </article>`).join('') : '<div class="empty-state"><b>' + appText('Kukaan ei ole vielä jättänyt yhteystietoja.','Ingen har lämnat kontaktuppgifter ännu.','No one has left contact details yet.') + '</b><p>' + appText('Uudet yhteydenottopyynnöt näkyvät tässä.','Nya kontaktförfrågningar visas här.','New contact requests appear here.') + '</p></div>'}
        </div>
      </section>

      ${t.last_refresh_coverage?.formChanges?.length?`<section class="panel dashboard-view-section dashboard-view-hidden" data-dashboard-view="answers"><h2>${appText('Lomakkeiden muutokset','Formulärändringar','Form changes')}</h2>${t.last_refresh_coverage.formChanges.map(c=>`<p>${esc(c.status)} · ${esc(c.field)} · ${esc(c.url)}</p>`).join('')}<p>${esc(t.last_refresh_coverage.formTest?.detail||'')}</p></section>`:''}
      ${data.repeatedSupport?.length?`<section class="panel dashboard-view-section dashboard-view-hidden" data-dashboard-view="answers"><h2>${appText('Uudelleen kysytyt asiat','Upprepade frågor','Repeated questions')}</h2>${data.repeatedSupport.map(r=>`<p>${esc(r.question)} · ${Number(r.count)}</p>`).join('')}</section>`:''}
      ${data.priceConflicts?.length?`<section class="panel dashboard-view-section dashboard-view-hidden" data-dashboard-view="answers"><h2>${appText('Ristiriitaiset hinnat','Motstridiga priser','Conflicting prices')}</h2>${data.priceConflicts.map(group=>group.map(r=>`<p>${esc(r.title)} · ${Number(r.amount)} € ${esc(r.unit)} · ${esc(r.url)} <button type="button" class="btn" data-price-choice="${esc(JSON.stringify(r))}">${appText('Vahvista hinta','Bekräfta priset','Confirm price')}</button></p>`).join('')).join('')}</section>`:''}
      <form class="panel dashboard-view-section dashboard-view-hidden" data-dashboard-view="answers" id="supportNotice"><h2>${appText('Määräaikainen ohje','Tillfällig anvisning','Temporary instruction')}</h2><label>${appText('Aihe','Ämne','Topic')}<input name="topic" required minlength="4" maxlength="90"></label><label>${appText('Ohje','Anvisning','Instruction')}<textarea required name="answer" maxlength="1200"></textarea></label><label>${appText('Voimassa asti','Giltig till','Expires at')}<input type="datetime-local" required name="until"></label><button>${appText('Julkaise','Publicera','Publish')}</button><output></output></form>
      ${data.reportedResolutions?`<section class="panel dashboard-view-section dashboard-view-hidden" data-dashboard-view="answers"><h2>${appText('Ratkesiko asiakkaan asia?','Blev ärendet löst?','Was the issue resolved?')}</h2><p>${appText('Asiakkaiden omat vastaukset viimeiseltä 30 päivältä','Kundernas egna svar under de senaste 30 dagarna','Customer-reported outcomes in the last 30 days')}</p><p>${appText('Kyllä','Ja','Yes')} · ${Number(data.reportedResolutions.yes)||0} &nbsp; ${appText('Ei','Nej','No')} · ${Number(data.reportedResolutions.no)||0}</p></section>`:''}
      <section class="panel unanswered-panel dashboard-view-section dashboard-view-hidden" data-dashboard-view="answers" id="unanswered">
        <div class="panel-head unanswered-head">
          <div>
            <small>${appText('VASTAUS PUUTTUU','SVAR SAKNAS','ANSWER MISSING')}</small>
            <h2>${appText('Kysymykset, joihin Respondolla ei vielä ollut vastausta','Frågor som Respondo ännu inte hade svar på','Questions Respondo could not answer yet')}</h2>
            <p>${appText('Kirjoita vastaus tähän kerran. Sen jälkeen Respondo osaa vastata samaan asiaan myös seuraaville asiakkaille.','Skriv svaret här en gång. Därefter kan Respondo svara på samma fråga för kommande kunder.','Write the answer here once. Respondo can then answer the same question for future customers.')}</p>
          </div>
          <span>${unanswered.length}</span>
        </div>
        <div class="unanswered-list">
          ${unanswered.length ? unanswered.map((x, i) => `
            <article class="unanswered-item" data-id="${esc(x.id)}" data-question="${esc(x.question)}">
              <div class="unanswered-meta">
                <span>${String(i + 1).padStart(2,'0')}</span>
                <small>${new Date(x.created_at).toLocaleString(appLocale(), {day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</small>
              </div>
              <h3>${esc(x.question)}</h3>
              <textarea class="unanswered-answer" placeholder="${appText('Kirjoita tähän oikea vastaus…','Skriv rätt svar här…','Write the correct answer here…')}"></textarea>
              <div class="unanswered-actions">
                <span>${appText('Kirjoita oikea vastaus ja tallenna se tietopohjaan.','Skriv rätt svar och spara det i kunskapsbasen.','Write the correct answer and save it to the knowledge base.')}</span>
                <div class="gap-action-buttons">
                  <button type="button" class="btn dashboard-action add-unanswered-answer">${appText('Hyväksy ja tallenna','Godkänn och spara','Approve and save')} <span>→</span></button>
                </div>
              </div>
              <div class="unanswered-msg"></div>
            </article>`).join('') : `
            <div class="unanswered-empty">
              <span>✓</span>
              <b>${appText('Kaikkiin kysymyksiin löytyi vastaus.','Alla frågor fick ett svar.','All questions were answered.')}</b>
              <p>${appText('Jos vastaan tulee kysymys, johon tietoa ei vielä ole, se ilmestyy tähän.','Om en fråga saknar information visas den här.','If a question has no known answer, it will appear here.')}</p>
            </div>`}
        </div>
      </section>

      <section class="panel dashboard-view-section dashboard-view-hidden" data-dashboard-view="automation" id="native-operations">
        <div class="panel-head">
          <div>
            <small>${appText('RESPONDON OMA JÄRJESTELMÄ','RESPONDOS EGET SYSTEM','RESPONDO BUILT-IN TOOLS')}</small>
            <h2>${appText('Oma CRM ja automaatiot','Eget CRM och automatiseringar','Built-in CRM and automations')}</h2>
            <p>${appText('Asiakkaat, tukipyynnöt, tarjousluonnokset, työnkulut ja hyväksytyt dokumentit samassa tietokannassa.','Kunder, supportärenden, offertutkast, arbetsflöden och godkända dokument i en databas.','Contacts, tickets, quote drafts, workflows and approved documents in one database.')}</p>
          </div>
        </div>
        <div id="respondoNativeOperationsMount"></div>
      </section>

      <section class="dashboard-view-section dashboard-view-hidden" data-dashboard-view="calendar" id="calendar-view">
        <article class="panel booking-calendar-panel" id="booking-calendar">
          <div id="respondoCalendar" data-google-enabled="${planAccess.googleCalendar ? 'true' : 'false'}"></div>
        </article>


      </section>

      <section class="actions2-layout dashboard-view-section dashboard-view-hidden" data-dashboard-view="automation" id="actions2">
        <article class="panel action-inbox-panel">
          <details class="rc-settings" id="calendar-settings"><summary>${appText('Ajanvarausten asetukset','Bokningsinställningar','Booking settings')}</summary>
          ${!planAccess.googleCalendar ? `<div class="calendar-sync-card"><div><small>GOOGLE CALENDAR</small><b>Premium / Enterprise</b><p>${appText('Respondon oma ajanvaraus toimii tässä paketissa. Google Calendar -synkronointi sisältyy Premium- ja Enterprise-tilauksiin.','Respondos egen bokning fungerar i detta abonnemang. Google Calendar-synkronisering ingår i Premium och Enterprise.','Respondo booking works on this plan. Google Calendar sync is included in Premium and Enterprise.')}</p></div></div>` : ''}
          <div class="calendar-sync-card ${googleCalendar.connected ? 'connected' : ''}" ${planAccess.googleCalendar ? '' : 'hidden'}>
            <div>
              <small>GOOGLE CALENDAR</small>
              <b>${googleCalendar.connected ? 'Yhdistetty ✓' : 'Ei yhdistetty'}</b>
              <p>${googleCalendar.connected ? ('Varaukset synkronoidaan kalenteriin ' + esc(googleCalendar.email || '')) : 'Yhdistä Google Calendar, niin Respondo tarkistaa myös siellä olevat varaukset ja luo uudet varaukset automaattisesti.'}</p>
            </div>
            <div class="calendar-sync-actions">
              ${googleCalendar.connected
                ? '<button type="button" class="btn integration-test-btn" id="disconnectGoogleCalendar">Katkaise yhteys</button>'
                : '<a class="btn dashboard-action" id="connectGoogleCalendar" href="/api/app/google-calendar/start">Yhdistä Google Calendar <span>↗</span></a>'}
            </div>
          </div>
          <div id="calendarConnectMsg"></div>

          ${planAccess.allCurrentFeatures ? '<div id="respondoServiceCapacityMount"></div>' : ''}


          <details class="rc-settings" id="rcAvailability"><summary>${appText('Luo vapaita aikoja','Skapa lediga tider','Create available times')}</summary>
          <form id="bookingSlotsForm" class="booking-slots-form">
            <div class="booking-generator-grid">
              <div class="field"><label>Alkaen</label><input name="startDate" type="date" value="${tomorrowValue}" required></div>
              <div class="field"><label>Päättyen</label><input name="endDate" type="date" value="${weekValue}" required></div>
              <div class="field"><label>Päivä alkaa</label><input name="startTime" type="time" value="09:00" required></div>
              <div class="field"><label>Päivä päättyy</label><input name="endTime" type="time" value="16:00" required></div>
              <div class="field booking-duration-field"><label for="bookingDurationSelect">${appText('Ajan pituus','Tidslängd','Duration')}</label><select name="duration" id="bookingDurationSelect"><option value="30">30 min</option><option value="45">45 min</option><option value="60" selected>60 min</option><option value="90">90 min</option><option value="120">120 min</option><option value="custom">Custom</option></select></div>
            </div>
            <div class="booking-duration-custom" id="bookingDurationCustom" hidden>
              <div class="booking-duration-custom-heading"><span class="booking-duration-custom-indicator" aria-hidden="true">✓</span><strong>Custom</strong></div>
              <div class="booking-duration-custom-grid">
                <div class="field"><label for="bookingDurationHours">${appText('Tunnit','Timmar','Hours')}</label><input id="bookingDurationHours" name="durationHours" type="number" inputmode="numeric" min="0" max="23" step="1" value="1" disabled></div>
                <div class="field"><label for="bookingDurationMinutes">${appText('Minuutit','Minuter','Minutes')}</label><input id="bookingDurationMinutes" name="durationMinutes" type="number" inputmode="numeric" min="0" max="59" step="1" value="0" disabled></div>
              </div>
              <small>${appText('Valitse kesto tunneissa ja minuuteissa.','Välj tid i timmar och minuter.','Set a duration in hours and minutes.')}</small>
            </div>
            <div class="weekday-picker">
              ${[['1',appText('Ma','Mån','Mon')],['2',appText('Ti','Tis','Tue')],['3',appText('Ke','Ons','Wed')],['4',appText('To','Tor','Thu')],['5',appText('Pe','Fre','Fri')],['6',appText('La','Lör','Sat')],['0',appText('Su','Sön','Sun')]].map(([v,l]) => `<label><input type="checkbox" name="weekday" value="${v}" ${['1','2','3','4','5'].includes(v) ? 'checked' : ''}><span>${l}</span></label>`).join('')}
            </div>
            <button class="btn dashboard-action" type="submit">${appText('Luo vapaat ajat','Skapa lediga tider','Create available times')} <span>→</span></button>
            <div id="bookingSlotsMsg"></div>
          </form>

          </details>
          <details class="rc-settings"><summary>${appText('Vapaat ja varatut ajat – lista','Lediga och bokade tider – lista','Available and booked times – list')}</summary>
          <div class="booking-slot-list">
            ${bookingSlots.length ? bookingSlots.slice(0,18).map((slot) => `
              <div class="booking-slot-item ${slot.status}">
                <div><b>${new Date(slot.starts_at).toLocaleString(appLocale(),{weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</b><small>${slot.status === 'booked' ? appText('Varattu','Bokad','Booked') : appText('Vapaa','Ledig','Available')}</small></div>
                ${slot.status === 'open' ? `<button type="button" class="delete-booking-slot" data-id="${esc(slot.id)}">${appText('Poista','Ta bort','Delete')}</button>` : '<span>✓</span>'}
              </div>
            `).join('') : `<div class="empty-state compact"><p>${appText('Et ole vielä luonut vapaita aikoja.','Du har ännu inte skapat lediga tider.','You have not created any available times yet.')}</p></div>`}
          </div>
          </details>
          </details>

          <div class="panel-head">
            <div>
              <small>${appText('ASIAKKAIDEN PYYNNÖT','KUNDFÖRFRÅGNINGAR','CUSTOMER REQUESTS')}</small>
              <h2>${appText('Asiakkaiden pyynnöt','Kundförfrågningar','Customer requests')}</h2>
              <p>${appText('Tarjouspyynnöt, ajanvaraukset, tilauskyselyt ja yhteydenotot näkyvät tässä.','Offertförfrågningar, bokningar, orderfrågor och kontaktförfrågningar visas här.','Quote requests, bookings, order questions, and contact requests appear here.')}</p>
            </div>
            <span>${actionRequests.filter((x) => x.status !== 'done').length} ${appText('avoinna','öppna','open')}</span>
          </div>

          ${!isDemo ? `<div class="portal-preview-shortcut" style="margin:0 0 18px;display:flex;flex-wrap:wrap;gap:12px;align-items:center">
            <a class="btn ghost" href="/api/app/customer-portal-preview?lang=${esc(currentLang())}" target="_blank" rel="noopener noreferrer">${appText('Näytä Customer Portal -esikatselu','Visa förhandsvisning av kundportalen','Preview Customer Portal')} ↗</a>
            <small>${appText('Esimerkki asiakkaan seurantasivusta. Ei lähetä oikeaa pyyntöä.','Exempel på kundens statussida. Ingen riktig förfrågan skickas.','Example of the customer status page. No real request is sent.')}</small>
          </div>` : ''}
          <div class="action-request-list">
            ${actionRequests.length ? actionRequests.map((x) => `
              <article class="action-request-item ${x.status === 'done' ? 'done' : ''}" data-action-id="${esc(x.id)}">
                <div class="action-request-top">
                  <div>
                    <span class="action-kind">${esc(actionTypeLabel(x.request_type))}</span>
                    ${x.payload?.qualification?.tier === 'urgent' ? `<span class="action-state">${appText('Kiireellinen','Brådskande','Urgent')}</span>` : ''}
                    <small>${new Date(x.created_at).toLocaleString(appLocale(),{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})} · ${esc(x.source_channel || 'website')}</small>
                  </div>
                  <span class="action-state">${esc(actionStatusLabel(x.status))}</span>
                </div>
                ${x.request_type==='return_request'?`<p>${x.payload?.orderVerified?appText('Tilaus tarkistettu kaupasta','Ordern verifierad i butiken','Order verified with store'):appText('Tarkista tilaus ennen palautuksen hyväksymistä','Kontrollera beställningen före godkännande','Verify the order before approving the return')}</p>`:''}
                <div class="action-request-fields">
                  ${actionFieldEntries(x.payload).map(([key,value]) => `<div><small>${esc(key)}</small><b>${esc(value)}</b></div>`).join('')}
                </div>
                ${x.payload?.question ? `<p class="action-origin">“${esc(x.payload.question)}”</p>` : ''}
                ${x.payload?.customerSupplement?.message ? `<p class="action-origin"><strong>${appText('Asiakkaan lisätiedot','Kundens tilläggsuppgifter','Additional customer information')}:</strong> ${esc(x.payload.customerSupplement.message)}</p>` : ''}
                ${x.result?.quote ? `
                  <div class="action-quote-summary">
                    <span>${appText('RESPONDO-TARJOUS','RESPONDO-OFFERT','RESPONDO QUOTE')}</span>
                    <b>${formatMoney(x.result.quote.total || 0)}</b>
                    ${x.result.quote.ruleVersion ? `<small>${appText('Hintasääntö','Prisregel','Pricing rule')} · ${appText('versio','version','version')} ${esc(x.result.quote.ruleVersion)}</small>` : ''}
                    <small>${x.result?.paid ? appText('Maksettu ✓','Betald ✓','Paid ✓') : appText('Odottaa hyväksyntää / maksua','Väntar på godkännande / betalning','Awaiting approval / payment')}</small>
                  </div>
                ` : ''}
                ${x.payload?.booking?.startsAt ? `
                  <div class="action-booking-summary">
                    <span>${appText('VARATTU AIKA','BOKAD TID','BOOKED TIME')}</span>
                    <b>${new Date(x.payload.booking.startsAt).toLocaleString(appLocale(),{weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}</b>
                    <small>${x.result?.calendarSync?.status === 'synced' ? 'Google Calendar ✓' : x.result?.calendarSync?.status === 'failed' ? appText('Google-sync epäonnistui','Google-synkronisering misslyckades','Google sync failed') : 'RESPONDO Calendar'}</small>
                  </div>
                ` : ''}
                ${actionReviewSummary(x)}
                <div class="action-request-bottom">
                  <small>${appText('Integraatio','Integration','Integration')}: ${esc(x.delivery_status === 'delivered' ? appText('lähetetty ✓','skickad ✓','sent ✓') : x.delivery_status === 'failed' ? appText('lähetys epäonnistui','sändningen misslyckades','sending failed') : appText('vain RESPONDOssa','endast i RESPONDO','RESPONDO only'))}</small>
                  ${actionReviewControls(x)}
                </div>
              </article>
            `).join('') : `
              <div class="empty-state">
                <b>${appText('Ei uusia pyyntöjä.','Inga nya förfrågningar.','No new requests.')}</b>
                <p>${appText('Kun asiakas pyytää tarjouksen, ajan, tilauksen tarkistuksen tai yhteydenoton, se ilmestyy tähän.','När en kund begär en offert, bokning, orderkontroll eller kontakt visas den här.','When a customer requests a quote, booking, order check, or callback, it appears here.')}</p>
              </div>
            `}
          </div>
        </article>

        ${!planAccess.allCurrentFeatures ? `<article class="panel quote-engine-panel plan-locked-panel"><div class="panel-head"><div><small>ENTERPRISE</small><h2>${appText('Automaattinen hintalaskuri','Automatisk prisberäkning','Automatic quote calculator')}</h2><p>${appText('Tarjouspyynnöt toimivat kaikissa paketeissa. Automaattinen hinnan laskenta kuuluu Enterprise-tilaukseen.','Offertförfrågningar fungerar i alla abonnemang. Automatisk prisberäkning ingår i Enterprise.','Quote requests work on every plan. Automatic quote calculation is included in Enterprise.')}</p></div><span class="install-badge">Enterprise</span></div></article>` : ''}
        <article class="panel quote-engine-panel" id="quote-engine" ${planAccess.allCurrentFeatures ? '' : 'hidden data-respondo-plan-locked="yes"'}>
          <div class="panel-head">
            <div>
              <small>${appText('HINTALASKURI','PRISKALKYLATOR','QUOTE CALCULATOR')}</small>
              <h2>${appText('Anna Respondon laskea hinta','Låt Respondo beräkna priset','Let Respondo calculate the price')}</h2>
              <p>${appText('Määritä palvelun hinta-arvion säännöt.','Ange reglerna för tjänstens prisuppskattning.','Set the rules for estimating this service’s price.')}</p>
            </div>
            <span class="install-badge">${quoteEngine.basePrice || quoteEngine.unitPrice || quoteEngine.minPrice ? appText('Käytössä','Aktiv','Active') : appText('Ei asetettu','Ej konfigurerad','Not configured')}</span>
          </div>
          <form id="quoteEngineForm" class="quote-engine-form">
            <input type="hidden" name="expectedVersion" value="${esc(quoteEngine.ruleVersion ?? 0)}">
            <div class="field"><label for="quoteServiceName">${appText('Palvelun nimi','Tjänstens namn','Service name')}</label><input id="quoteServiceName" name="serviceName" value="${esc(quoteEngine.serviceName)}"></div>
            <div class="quote-engine-grid quote-primary-fields">
              <div class="field"><label for="quoteBasePrice">${appText('Perusmaksu €','Grundavgift €','Base fee €')}</label><input id="quoteBasePrice" name="basePrice" type="number" min="0" step="0.01" value="${esc(quoteEngine.basePrice)}"></div>
              <div class="field"><label for="quoteUnitPrice">${appText('Hinta / yksikkö €','Pris / enhet €','Price / unit €')}</label><input id="quoteUnitPrice" name="unitPrice" type="number" min="0" step="0.01" value="${esc(quoteEngine.unitPrice)}"></div>
              <div class="field"><label for="quoteUnitLabel">${appText('Yksikön nimi','Enhetens namn','Unit name')}</label><input id="quoteUnitLabel" name="unitLabel" value="${esc(quoteEngine.unitLabel || appText('kpl','st','pcs'))}" placeholder="h, km, m²"></div>
              <div class="field"><label for="quoteVatPercent">${appText('ALV %','Moms %','VAT %')}</label><input id="quoteVatPercent" name="vatPercent" type="number" min="0" max="30" step="0.1" value="${esc(quoteEngine.vatPercent)}"></div>
            </div>
            <details>
              <summary>${appText('Luonnostele hinnat lauseella','Skriv ett prisutkast i text','Draft prices in plain language')}</summary>
              <div class="field">
                <label for="quoteRuleDraft">${appText('Hinnasto','Prislista','Price list')}</label>
                <textarea id="quoteRuleDraft" maxlength="420" rows="3" aria-describedby="quoteRuleExample"></textarea>
              </div>
              <p id="quoteRuleExample">${appText('Esimerkki: 15 €/ikkuna; matkaveloitus 0,60 €/km; yli 20 ikkunasta 10 % alennus. Tarkista kentät ennen tallennusta.','Exempel: 15 € per fönster; reseavgift 0,60 €/km; över 20 fönster 10 % rabatt. Kontrollera fälten före sparning.','Example: €15 per window; travel fee €0.60/km; over 20 windows 10% discount. Review the fields before saving.')}</p>
              <button class="btn" type="button" id="fillQuoteRuleDraft">${appText('Täytä kenttiin','Fyll i fälten','Fill in fields')}</button>
              <p id="quoteRuleDraftStatus" role="status"></p>
            </details>
            <details>
              <summary>${appText('Matkaveloitus, minimihinta ja alennus','Reseavgift, minimipris och rabatt','Travel fee, minimum and discount')}</summary>
              <div class="quote-engine-grid">
                <div class="field"><label for="quoteDistancePrice">${appText('Matkaveloitus €/km','Reseavgift €/km','Travel fee €/km')}</label><input id="quoteDistancePrice" name="distancePrice" type="number" min="0" step="0.01" value="${esc(quoteEngine.distancePrice ?? 0)}"></div>
                <div class="field"><label for="quoteMinPrice">${appText('Minimihinta €','Minimipris €','Minimum price €')}</label><input id="quoteMinPrice" name="minPrice" type="number" min="0" step="0.01" value="${esc(quoteEngine.minPrice)}"></div>
                <div class="field"><label for="quoteDiscountThreshold">${appText('Alennus tämän määrän ylittäessä','Rabatt över denna mängd','Discount above this quantity')}</label><input id="quoteDiscountThreshold" name="discountOverQuantity" type="number" min="0" max="100000" step="0.001" value="${esc(quoteEngine.discountOverQuantity ?? '')}"></div>
                <div class="field"><label for="quoteDiscountPercent">${appText('Määräalennus %','Mängdrabatt %','Quantity discount %')}</label><input id="quoteDiscountPercent" name="discountPercent" type="number" min="0" max="100" step="0.01" value="${esc(quoteEngine.discountPercent ?? 0)}"></div>
              </div>
            </details>
            <details>
              <summary>${appText('Testaa hinta','Testa priset','Test a price')}</summary>
              <div class="field">
                <label for="quoteExampleQuantity">${appText('Esimerkin määrä','Exempelmängd','Example quantity')}</label>
                <input id="quoteExampleQuantity" type="number" min="0.001" max="100000" step="0.001" value="25">
                <label for="quoteExampleDistance">${appText('Esimerkin kilometrit','Exempelkilometer','Example distance (km)')}</label><input id="quoteExampleDistance" type="number" min="0" max="100000" step="0.001">
                <button class="btn" type="button" id="previewQuoteDraft">${appText('Laske esimerkki','Beräkna exempel','Calculate example')}</button>
                <output id="quoteDraftEstimate" for="quoteExampleQuantity" aria-live="polite"></output>
              </div>
            </details>
            <div class="quote-form-bottom">
              <button class="btn dashboard-action" type="submit">${appText('Tallenna hintalaskuri','Spara priskalkylatorn','Save quote calculator')} <span>→</span></button>
            </div>
            <div id="quoteEngineMsg" role="status"></div>
          </form>
          <details id="quoteRuleVersions">
            <summary>${appText('Hintasääntöjen versiohistoria','Versionshistorik för prisregler','Pricing rule history')}</summary>
            <p role="status"></p>
            <ul></ul>
            <button class="btn" type="button" hidden>${appText('Näytä vanhemmat versiot','Visa äldre versioner','Show older versions')}</button>
          </details>
        </article>

        <article class="panel" id="crm-integration" ${planAccess.allCurrentFeatures ? '' : 'hidden'}>
          <div class="panel-head">
            <div>
              <small>${appText('CRM-INTEGRAATIOT','CRM-INTEGRATIONER','CRM CONNECTORS')}</small>
              <h2>${appText('Yhdistä HubSpot tai Pipedrive','Anslut HubSpot eller Pipedrive','Connect HubSpot or Pipedrive')}</h2>
              <p>${appText('Siirrä asiakkaan hyväksymät liidit turvallisesti omaan CRM-järjestelmääsi.','Skicka kundens godkända leads säkert till ditt CRM-system.','Send consented customer leads securely to your CRM.')}</p>
            </div>
            <span class="install-badge">Enterprise</span>
          </div>
          <div id="respondoCrmConnectorMount" class="respondo-crm-connector-mount"></div>
        </article>

        <article class="panel" id="meta-native-connections" data-respondo-provider-gated="yes" data-respondo-plan-allowed="${planAccess.allCurrentFeatures ? 'yes' : 'no'}" hidden>
          <div class="panel-head">
            <div>
              <small>META BUSINESS</small>
              <h2>${appText('WhatsApp- ja Instagram-viestit','WhatsApp- och Instagram-meddelanden','WhatsApp and Instagram messages')}</h2>
              <p>${appText('Yhdistä yrityksesi kanava. Saapuvat viestit näkyvät Respondon omassa Inboxissa tarkistettavina. Tämä ei lähetä vastauksia automaattisesti.','Anslut företagets kanal. Inkommande meddelanden visas i Respondos egna inkorg för granskning. Inga svar skickas automatiskt.','Connect a business channel. Incoming messages appear in the Respondo inbox for review. Automatic outbound replies are disabled.')}</p>
            </div>
          </div>
          <form id="nativeMetaConnectForm" class="formgrid" autocomplete="off">
            <div class="field">
              <label>${appText('Kanava','Kanal','Channel')}</label>
              <select name="provider"><option value="whatsapp">WhatsApp</option><option value="instagram">Instagram</option><option value="facebook">Facebook</option></select>
            </div>
            <div class="field"><label>${appText('Kanavatunnus','Kanal-ID','Channel resource ID')}</label><input name="resourceId" required pattern="[0-9]{5,30}" maxlength="30" autocomplete="off"></div>
            <div class="field"><label>${appText('Meta-pääsytunnus','Meta-åtkomsttoken','Meta access token')}</label><input name="accessToken" type="password" minlength="10" required autocomplete="new-password"></div>
            <div class="field full"><button class="btn dashboard-action" type="submit">${appText('Vahvista kanava','Verifiera kanalen','Verify channel')}</button></div>
            <div class="field full" id="nativeMetaConnectMsg" aria-live="polite"></div>
          </form>
          <div id="nativeMetaStatus" aria-live="polite"></div>
        </article>
        <article class="panel" id="business-integrations" ${planAccess.allCurrentFeatures ? '' : 'hidden'}>
          <div class="panel-head">
            <div>
              <small>${appText('BUSINESS-INTEGRAATIOT','BUSINESS-INTEGRATIONER','BUSINESS INTEGRATIONS')}</small>
              <h2>${appText('Yhdistä muut järjestelmät','Anslut andra system','Connect other systems')}</h2>
              <p>${appText('Webhookit, API-avaimet ja verkkokauppayhteydet ovat Enterprise-tilauksen integraatioita.','Webhooks, API-nycklar och e-handelsanslutningar är Enterprise-integrationer.','Webhooks, API keys and commerce connections are Enterprise integrations.')}</p>
            </div>
            <span class="install-badge">Enterprise</span>
          </div>
          <form id="integrationsForm" class="formgrid">
            <div class="field full">
              <label>${appText('Webhook-osoite','Webhook-adress','Webhook URL')}</label>
              <input name="webhookUrl" type="url" value="${esc(integrations.webhookUrl || '')}" placeholder="https://yritys.fi/api/respondo">
              <small>${appText('HTTPS-osoite, johon Respondo lähettää asiakaspyyntöjen tapahtumat.','HTTPS-adress dit Respondo skickar händelser för kundförfrågningar.','HTTPS endpoint where Respondo sends customer-request events.')}</small>
            </div>
            <div class="field">
              <label>${appText('Webhook-salaisuus','Webhook-hemlighet','Webhook secret')}</label>
              <div class="code-row"><code id="webhookSecretValue" data-value="${esc(integrations.webhookSecret || '')}">${integrations.webhookSecret ? '••••••••••••' : appText('Ei luotu','Inte skapad','Not created')}</code><button class="copy-integration-value" type="button" data-target="webhookSecretValue">${appText('Kopioi','Kopiera','Copy')}</button></div>
            </div>
            <div class="field">
              <label>${appText('Channels API -avain','Channels API-nyckel','Channels API key')}</label>
              <div class="code-row"><code id="channelsApiKeyValue" data-value="${esc(integrations.channelsApiKey || '')}">${integrations.channelsApiKey ? '••••••••••••' : appText('Ei luotu','Inte skapad','Not created')}</code><button class="copy-integration-value" type="button" data-target="channelsApiKeyValue">${appText('Kopioi','Kopiera','Copy')}</button></div>
            </div>
            <div class="field full">
              <div style="display:flex;gap:10px;flex-wrap:wrap">
                <button class="btn dashboard-action" type="submit">${appText('Tallenna integraatio','Spara integration','Save integration')} <span>→</span></button>
                <button class="btn integration-test-btn" id="testIntegration" type="button">${appText('Testaa webhook','Testa webhook','Test webhook')}</button>
              </div>
              <div id="integrationMsg"></div>
            </div>
          </form>
        </article>

        <article class="panel" id="commerce-integration" hidden data-respondo-plan-locked="yes">
          <div class="panel-head">
            <div>
              <small>${appText('VERKKOKAUPPA','E-HANDEL','ECOMMERCE')}</small>
              <h2>${appText('Yhdistä Shopify tai WooCommerce','Anslut Shopify eller WooCommerce','Connect Shopify or WooCommerce')}</h2>
              <p>${appText('Respondo voi tarkistaa tilauksen tilan tilausnumeron ja sähköpostin perusteella.','Respondo kan kontrollera orderstatus med ordernummer och e-postadress.','Respondo can check order status using the order number and email address.')}</p>
            </div>
            <span class="install-badge">${commerce.shopifyConnected || commerce.wooConnected ? appText('Yhdistetty','Ansluten','Connected') : appText('Ei yhdistetty','Inte ansluten','Not connected')}</span>
          </div>
          <form id="commerceForm" class="formgrid">
            <div class="field">
              <label>${appText('Verkkokauppa','E-handelsplattform','Commerce platform')}</label>
              <select name="provider">
                <option value="" ${!commerce.provider ? 'selected' : ''}>${appText('Ei käytössä','Inte i bruk','Disabled')}</option>
                <option value="shopify" ${commerce.provider==='shopify' ? 'selected' : ''}>Shopify</option>
                <option value="woocommerce" ${commerce.provider==='woocommerce' ? 'selected' : ''}>WooCommerce</option>
              </select>
            </div>
            <div class="field">
              <label>Shopify .myshopify.com</label>
              <input name="shopifyShopDomain" value="${esc(commerce.shopifyShopDomain || '')}" placeholder="kauppa.myshopify.com">
            </div>
            <div class="field">
              <label>${appText('Shopify Admin API -token','Shopify Admin API-token','Shopify Admin API token')}</label>
              <input name="shopifyAccessToken" type="password" autocomplete="off" placeholder="${commerce.shopifyConnected ? appText('Jätä tyhjäksi säilyttääksesi nykyisen','Lämna tomt för att behålla nuvarande','Leave blank to keep current') : 'shpat_…'}">
            </div>
            <div class="field">
              <label>WooCommerce URL</label>
              <input name="wooBaseUrl" type="url" value="${esc(commerce.wooBaseUrl || '')}" placeholder="https://kauppa.fi">
            </div>
            <div class="field">
              <label>WooCommerce Consumer Key</label>
              <input name="wooConsumerKey" type="password" autocomplete="off" placeholder="${commerce.wooConnected ? appText('Jätä tyhjäksi säilyttääksesi nykyisen','Lämna tomt för att behålla nuvarande','Leave blank to keep current') : 'ck_…'}">
            </div>
            <div class="field">
              <label>WooCommerce Consumer Secret</label>
              <input name="wooConsumerSecret" type="password" autocomplete="off" placeholder="${commerce.wooConnected ? appText('Jätä tyhjäksi säilyttääksesi nykyisen','Lämna tomt för att behålla nuvarande','Leave blank to keep current') : 'cs_…'}">
            </div>
            <div class="field full">
              <small>${appText('Salaiset tunnisteet lähetetään vain palvelimelle ja tallennetaan suojattuina.','Hemliga uppgifter skickas endast till servern och lagras skyddat.','Secrets are sent only to the server and stored protected.')}</small>
              <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px">
                <button class="btn dashboard-action" type="submit">${appText('Tallenna verkkokauppayhteys','Spara e-handelsanslutning','Save commerce connection')} <span>→</span></button>
                <button class="btn integration-test-btn" id="testCommerce" type="button">${appText('Testaa yhteys','Testa anslutning','Test connection')}</button>
              </div>
              <div id="commerceMsg"></div>
            </div>
          </form>
        </article>

        <article class="panel stripe-connect-panel" id="stripe-connect" ${planAccess.allCurrentFeatures ? '' : 'hidden'}>
          <div class="panel-head">
            <div>
              <small>MAKSUT</small>
              <h2>Ota maksu suoraan tarjouksesta</h2>
              <p>Yhdistä yrityksen oma Stripe. Tämän jälkeen chatissa laskettu tarjous voi avata maksun suoraan yrityksen Stripe-tilille.</p>
            </div>
            <span class="stripe-connect-status ${stripeConnect.chargesEnabled ? 'ready' : ''}">${stripeConnect.chargesEnabled ? '● Maksut käytössä' : stripeConnect.connected ? '○ Viimeistele Stripe' : '○ Ei yhdistetty'}</span>
          </div>
          <div class="stripe-connect-body">
            ${stripeConnect.chargesEnabled ? `
              <div class="stripe-connected-ok"><b>Stripe on valmis vastaanottamaan maksuja ✓</b><p>Kun Quote Engine laskee tarjouksen, asiakkaalle voidaan näyttää Maksa / hyväksy tarjous -painike.</p></div>
            ` : `
              <div class="field stripe-country-field"><label>Yrityksen maa</label><select id="stripeConnectCountry" ${stripeConnect.connected ? 'disabled' : ''}><option value="FI">Suomi</option><option value="SE">Ruotsi</option><option value="DE">Saksa</option><option value="GB">Iso-Britannia</option><option value="US">Yhdysvallat</option></select></div>
              <button class="btn dashboard-action" id="connectStripeBusiness" type="button">${stripeConnect.connected ? 'Jatka Stripe-asetuksia' : 'Yhdistä yrityksen Stripe'} <span>↗</span></button>
            `}
            <div id="stripeConnectMsg"></div>
          </div>
        </article>

      </section>

      ${isDemo ? `
      <section class="panel install-panel dashboard-view-section dashboard-view-hidden" data-dashboard-view="install" id="install">
        <div class="panel-head"><div><small>${appText('ASENNUS','INSTALLATION','INSTALLATION')}</small><h2>${appText('Lisää Respondo verkkosivullesi','Lägg till Respondo på din webbplats','Add Respondo to your website')}</h2></div><span class="install-badge">1 ${appText('sivusto','webbplats','website')}</span></div>
        <p>${appText('Kopioi tämä koodi sivustosi HTML:ään juuri ennen sulkevaa','Kopiera koden till webbplatsens HTML precis före den avslutande','Copy this code into your website HTML just before the closing')} <code>&lt;/body&gt;</code>${appText('-tagia.','-taggen.',' tag.')}</p>
        <div class="license-lock" data-saved-website="${esc(t.website||'')}">
          <span>🔒 SIDOTTU VERKKOSIVUUN</span>
          <b>${t.website ? esc(t.website) : 'Et ole vielä lisännyt verkkosivua'}</b>
          <small>${t.website ? 'Tämä asennuskoodi toimii vain yllä olevalla verkkosivulla.' : 'Lisää ensin verkkosivusi osoite yllä. Sen jälkeen botti toimii vain sillä sivulla.'}</small>
        </div>
        <div class="code-row"><code>${appText('Asennuskoodi saatavilla tilauksen jälkeen','Installationskoden är tillgänglig efter beställning','Installation code available after subscribing')}</code><button type="button" disabled aria-disabled="true">${appText('Kopioi','Kopiera','Copy')}</button></div>
        <button type="button" class="install-done" disabled aria-disabled="true">${appText('Olen asentanut botin','Jag har installerat botten','I have installed the bot')}</button>
      </section>` : `
      <section class="panel install-panel dashboard-view-section dashboard-view-hidden" data-dashboard-view="install" id="install">
        <div class="panel-head"><div><small>${appText('ASENNUS','INSTALLATION','INSTALLATION')}</small><h2>${appText('Lisää Respondo verkkosivullesi','Lägg till Respondo på din webbplats','Add Respondo to your website')}</h2></div><span class="install-badge">1 ${appText('sivusto','webbplats','website')}</span></div>
        <p>${appText('Kopioi tämä koodi sivustosi HTML:ään juuri ennen sulkevaa','Kopiera koden till webbplatsens HTML precis före den avslutande','Copy this code into your website HTML just before the closing')} <code>&lt;/body&gt;</code>${appText('-tagia.','-taggen.',' tag.')}</p>
        <div class="license-lock" data-saved-website="${esc(t.website||'')}">
          <span>🔒 SIDOTTU VERKKOSIVUUN</span>
          <b>${t.website ? esc(t.website) : 'Et ole vielä lisännyt verkkosivua'}</b>
          <small>${t.website ? 'Tämä asennuskoodi toimii vain yllä olevalla verkkosivulla.' : 'Lisää ensin verkkosivusi osoite yllä. Sen jälkeen botti toimii vain sillä sivulla.'}</small>
        </div>
        <div class="install-mode-field" style="display:grid;gap:10px;margin:20px 0 14px;max-width:480px">
          <label for="installExperienceMode" style="display:block;font-size:14px;font-weight:750">${appText('Asiakaskokemuksen tyyli','Kundupplevelsens stil','Customer experience style')}</label>
          <select id="installExperienceMode" data-tenant-id="${esc(t.id)}" style="display:block;width:100%;min-height:46px;border:1px solid #c9ccd2;border-radius:13px;padding:11px 13px;background:#fff;color:#15171c;font:inherit;font-size:14px">
            <option value="smart"${installExperienceMode(t.id)==='smart'?' selected':''}>Smart Assist — ${appText('suositeltu','rekommenderad','recommended')}</option>
            <option value="immersive"${installExperienceMode(t.id)==='immersive'?' selected':''}>Immersive — ${appText('laaja AI-näkymä','utökad AI-vy','expanded AI view')}</option>
            <option value="classic"${installExperienceMode(t.id)==='classic'?' selected':''}>Classic — ${appText('perinteinen chat','klassisk chatt','traditional chat')}</option>
          </select>
          <small style="line-height:1.5;opacity:.76">${appText('Valinta päivittää alla olevan asennuskoodin. Smart Assist toimii myös jo asennetuissa boteissa automaattisesti.','Valet uppdaterar installationskoden nedan. Smart Assist fungerar också automatiskt i befintliga installationer.','Your choice updates the embed code below. Existing installations also receive Smart Assist automatically.')}</small>
        </div>
        <div class="code-row"><code id="installCode">&lt;script src="${location.origin}/embed.js" data-company="${esc(t.slug)}" data-lang="${currentLang()}" data-experience="${esc(installExperienceMode(t.id))}"${isPublishedGoogleSitesUrl(t.website) && t.google_sites_install_key ? ' data-sites-key="'+esc(t.google_sites_install_key)+'"' : ''}&gt;&lt;/script&gt;</code><button type="button" id="copyCode">${appText('Kopioi','Kopiera','Copy')}</button></div>
        <button type="button" class="install-done ${installedDone ? 'done' : ''}" id="installDone" data-tenant-id="${esc(t.id)}">${installedDone ? appText('✓ Merkitty asennetuksi','✓ Markerad som installerad','✓ Marked installed') : appText('Olen lisännyt koodin','Jag har lagt till koden','I added the code')}</button>
        <button type="button" class="btn" id="verifyInstallation" ${t.website?'':'disabled'}>${appText('Tarkista asennus oikealta sivulta','Kontrollera installationen på webbplatsen','Verify installation on the live website')}</button>
        <p id="installationProofResult" class="field-hint" role="status" aria-live="polite">${appText('Koodin lisääminen ei vielä todista, että se näkyy julkaistulla sivulla.','Att lägga till koden bevisar inte att den finns på den publicerade sidan.','Adding the code does not prove it appears on the published website.')}</p>
        <div class="license-lock google-sites-install-card" style="margin-top:20px">
          <b>${appText('Google Sites -asennus','Google Sites-installation','Google Sites installation')}</b>
          <p>${appText('Käytä julkaistun Google Sites -sivuston osoitetta, ei muokkauslinkkiä. Luo avain ja kopioi yllä oleva asennuskoodi HTML-upotukseen.','Använd den publicerade Google Sites-adressen, inte redigeringslänken. Skapa nyckeln och kopiera koden ovan till HTML-inbäddningen.','Use the published Google Sites address, not the editor link. Generate the key and copy the code above into the HTML embed.')}</p>
          <label for="googleSitesWebsite">${appText('Julkaistu Google Sites -osoite','Publicerad Google Sites-adress','Published Google Sites URL')}</label>
          <input id="googleSitesWebsite" type="url" inputmode="url" autocomplete="url" placeholder="https://sites.google.com/view/..." value="${isPublishedGoogleSitesUrl(t.website)?esc(t.website):''}">
          <button type="button" id="createGoogleSitesKey" class="btn">${isPublishedGoogleSitesUrl(t.website)&&t.google_sites_install_key?appText('Päivitä asennuskoodi','Uppdatera installationskoden','Update installation code'):appText('Tallenna osoite ja luo koodi','Spara adress och skapa kod','Save address and generate code')}</button>
          <div id="googleSitesEmbedMsg" role="status" aria-live="polite"></div>
        </div>
      </section>
      `}

      ${referral ? `
      <section class="panel referral-panel dashboard-view-section dashboard-view-hidden" data-dashboard-view="account" id="referral">
        <div class="referral-copy">
          <small>${appText('SUOSITTELE RESPONDOA','REKOMMENDERA RESPONDO','REFER RESPONDO')}</small>
          <h2>${appText('Kaverille −20 % ensimmäisestä kuukaudesta.','Ge en vän −20 % på första månaden.','Give a friend 20% off their first month.')}</h2>
          <p>${appText('Anna tämä henkilökohtainen koodi yhdelle toiselle yritykselle. Koodi toimii kerran, vain kuukausitilauksessa, ja alennus koskee ensimmäistä maksullista kuukautta 7 päivän kokeilun jälkeen.','Ge den här personliga koden till ett annat företag. Koden kan användas en gång, endast med månadsabonnemang, och rabatten gäller den första betalda månaden efter den 7 dagar långa provperioden.','Give this personal code to another company. It can be used once with a monthly subscription, and the discount applies to the first paid month after the 7-day trial.')}</p>
        </div>
        <div class="referral-box">
          <span>${appText('OMA KERTAKÄYTTÖINEN SUOSITTELUKOODISI','DIN PERSONLIGA REKOMMENDATIONSKOD FÖR ENGÅNGSBRUK','YOUR ONE-TIME REFERRAL CODE')}</span>
          <div class="referral-code-row">
            <code id="referralCode">${esc(referral.code)}</code>
            <button type="button" id="copyReferralCode" ${referral.available ? '' : 'disabled'}>${referral.available ? appText('Kopioi koodi','Kopiera kod','Copy code') : appText('Koodi käytetty','Koden är använd','Code used')}</button>
          </div>
          <div class="referral-actions">
            <button type="button" id="copyReferralLink" data-url="${esc(referral.shareUrl)}" ${referral.available ? '' : 'disabled'}>${referral.available ? appText('Kopioi suosittelulinkki','Kopiera rekommendationslänk','Copy referral link') : appText('Linkki käytetty','Länken är använd','Link used')}</button>
            <small>${referral.available ? appText('1 käyttökerta jäljellä','1 användning kvar','1 use remaining') : appText('Käytetty','Använd','Used')}</small>
          </div>
          <details><summary>${appText('Suositteluhistoria','Rekommendationshistorik','Referral history')}</summary>
          ${referral.history?.length?'<ul>'+referral.history.map(entry=>'<li>'+esc(String(entry.created_at||'').slice(0,10))+' · '+(entry.stripe_discount_applied?appText('Alennus lisätty','Rabatt tillagd','Discount applied'):appText('Koodi kirjattu','Kod registrerad','Code recorded'))+'</li>').join('')+'</ul>':'<p>'+appText('Ei kirjattuja suositteluja.','Inga registrerade rekommendationer.','No recorded referrals yet.')+'</p>'}</details>
        </div>
      </section>` : ''}

      <section class="panel workspace-manager-panel dashboard-view-section dashboard-view-hidden" data-dashboard-view="account" id="workspaces">
        <div class="workspace-manager-head">
          <div>
            <small>${appText('YRITYKSET & TILAUKSET','FÖRETAG & ABONNEMANG','COMPANIES & SUBSCRIPTIONS')}</small>
            <h2>${appText('Hallitse kaikkia yrityksiä yhdellä profiililla','Hantera alla företag med en profil','Manage all companies with one profile')}</h2>
            <p>${appText('Jokaisella yrityksellä on oma Respondo-tilaus, botti ja tiedot. Vaihda yritystä tästä tai yläpalkista.','Varje företag har ett eget Respondo-abonnemang, en egen bot och egna uppgifter. Byt företag här eller i toppfältet.','Each company has its own Respondo subscription, bot and data. Switch company here or from the top bar.')}</p>
          </div>
          <button type="button" class="btn ink" id="workspaceAddButtonAccount">＋ ${appText('Lisää yritys','Lägg till företag','Add company')}</button>
        </div>
        <div class="workspace-manager-list">
          ${workspaces.filter((workspace)=>workspace.active).map((workspace)=>`
            <article class="workspace-manager-row ${workspace.id===t.id?'active':''}">
              <div>
                <b>${esc(workspace.name)}</b>
                <small>${(() => {
                  const planCode=String(workspace.subscription_plan || '');
                  const tier=planCode.startsWith('basic_')
                    ? 'Advanced'
                    : planCode.startsWith('advanced_')
                      ? 'Premium'
                      : planCode.startsWith('business_') || ['monthly','yearly','owner_test'].includes(planCode)
                        ? 'Enterprise'
                        : 'Respondo AI';
                  const billing=planCode==='yearly' || planCode.endsWith('_yearly')
                    ? appText('Vuositilaus','Årsabonnemang','Annual plan')
                    : appText('Kuukausitilaus','Månadsabonnemang','Monthly plan');
                  return tier+' · '+billing;
                })()} · ${workspace.subscription_status==='trialing'
                    ? appText('Kokeilu','Provperiod','Trial')
                    : appText('Aktiivinen','Aktiv','Active')}</small>
              </div>
              <div class="workspace-row-controls">
                ${workspace.id===t.id
                  ? `<span class="workspace-current-badge">${appText('Nykyinen','Nuvarande','Current')}</span>`
                  : `<button type="button" class="workspace-row-switch" data-workspace-id="${esc(workspace.id)}">${appText('Avaa','Öppna','Open')} →</button>`}
                <button type="button" class="workspace-delete-trigger" data-workspace-id="${esc(workspace.id)}" data-workspace-name="${esc(workspace.name)}" aria-label="${esc(appText('Poista yritys','Radera företag','Delete company')+' '+workspace.name)}" title="${esc(appText('Peru tilaus ja poista yritys','Avsluta abonnemang och radera företag','Cancel subscription and delete company'))}">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 6.5h17M9 6.5v-2h6v2m-9 0 1 13h10l1-13M10 10.5v6M14 10.5v6"/></svg>
                </button>
              </div>
            </article>`).join('')}
        </div>
        ${!isDemo ? `
        <div class="workspace-delete-account-area">
          <button class="workspace-account-delete-trigger" id="deleteAccountTrigger" type="button">${appText('Poista käyttäjä','Radera användarkonto','Delete account')}</button>
          <p>${appText('Poistaa kaikki tämän käyttäjän yritykset, peruuttaa niiden tilaukset ja poistaa Respondo-tilin pysyvästi.','Raderar alla företag, avslutar deras abonnemang och raderar ditt Respondo-konto permanent.','Permanently deletes all companies, cancels their subscriptions and removes your Respondo account.')}</p>
        </div>` : ''}
      </section>
      ${!isDemo ? `
      <div class="deletion-modal" id="deleteModal" hidden>
        <button type="button" class="deletion-modal-backdrop" id="deleteModalBackdrop" aria-label="${esc(appText('Sulje','Stäng','Close'))}"></button>
        <section class="deletion-modal-card" role="dialog" aria-modal="true" aria-labelledby="deleteModalTitle" aria-describedby="deleteModalDescription">
          <div class="deletion-modal-header">
            <div><small>${appText('VAHVISTA POISTAMINEN','BEKRÄFTA RADERING','CONFIRM DELETION')}</small><h2 id="deleteModalTitle"></h2></div>
            <button type="button" class="deletion-modal-close" id="deleteModalClose" aria-label="${esc(appText('Sulje','Stäng','Close'))}">×</button>
          </div>
          <p id="deleteModalDescription"></p>
          <form id="deleteConfirmForm" class="deletion-confirm-form">
            <label id="deleteEmailField" hidden><span>${appText('Kirjautumissähköposti','Inloggningsadress','Login email')}</span><input name="email" type="email" autocomplete="off" maxlength="254" placeholder="${appText('Kirjoita kirjautumissähköpostisi','Ange din inloggningsadress','Enter your login email')}"></label>
            <label><span>${appText('Nykyinen salasana','Nuvarande lösenord','Current password')}</span><input name="password" type="password" autocomplete="current-password" maxlength="200" required></label>
            <div id="deleteConfirmMsg" role="alert" aria-live="polite"></div>
            <button type="submit" id="deleteConfirmSubmit" class="deletion-confirm-submit">${appText('Poista pysyvästi','Radera permanent','Delete permanently')}</button>
            <button type="button" class="deletion-cancel" id="deleteCancel">${appText('Peruuta','Avbryt','Cancel')}</button>
          </form>
        </section>
      </div>` : ''}

      <section class="panel billing-panel dashboard-view-section dashboard-view-hidden" data-dashboard-view="account" id="billing">
        <div><small>${appText('LASKUTUS','FAKTURERING','BILLING')}</small><h2>${appText('Hallitse tilaustasi','Hantera ditt abonnemang','Manage your subscription')}</h2><p>${appText('Voit hallita maksutapaa, tarkastella laskuja tai perua tilauksen Stripen asiakasportaalissa. Jos haluat vaihtaa pakettia, ota yhteyttä tukeen.','Du kan ändra betalningsmetod, se fakturor eller säga upp abonnemanget i Stripes kundportal. Kontakta support om du vill byta paket.','You can change your payment method, view invoices, or cancel in the Stripe customer portal. Contact support to change plans.')}</p></div>
        <button class="btn dashboard-action" id="billingPortal" type="button">${appText('Hallitse tilausta ja pakettia','Hantera abonnemang och paket','Manage subscription and plan')} <span>↗</span></button>
      </section>

      <section class="panel dashboard-view-section dashboard-view-hidden" data-dashboard-view="account" id="account-security">
        <div class="panel-head">
          <div>
            <small>${appText('TILIN TURVALLISUUS','KONTOSÄKERHET','ACCOUNT SECURITY')}</small>
            <h2>${appText('Vaihda salasana','Byt lösenord','Change password')}</h2>
            <p>${appText('Salasanan vaihto mitätöi vanhat istunnot ja pitää nykyisen selaimesi kirjautuneena uudella istunnolla.','Ett lösenordsbyte ogiltigförklarar gamla sessioner och håller den här webbläsaren inloggad med en ny session.','Changing your password invalidates old sessions and keeps this browser signed in with a new session.')}</p>
          </div>
        </div>
        <form id="accountEmailForm" class="formgrid" style="margin-bottom:24px">
          <div class="field"><label>${appText('Nykyinen kirjautumissähköposti','Nuvarande inloggningsadress','Current login email')}</label><input type="email" value="${esc(me.email || '')}" readonly></div>
          <div class="field"><label>${appText('Uusi kirjautumissähköposti','Ny inloggningsadress','New login email')}</label><input name="newEmail" type="email" autocomplete="email" required maxlength="254" placeholder="${appText('uusi@yritys.fi','ny@foretag.se','new@company.com')}"></div>
          <div class="field"><label>${appText('Nykyinen salasana','Nuvarande lösenord','Current password')}</label><input name="currentPassword" type="password" autocomplete="current-password" required maxlength="200"></div>
          <button class="btn dashboard-action" type="submit">${appText('Vaihda kirjautumissähköposti','Byt inloggningsadress','Change login email')} →</button>
          <div id="accountEmailMsg"></div>
        </form>
        <form id="accountPasswordForm" class="formgrid">
          <div class="field"><label>${appText('Nykyinen salasana','Nuvarande lösenord','Current password')}</label><input name="currentPassword" type="password" autocomplete="current-password" required maxlength="200"></div>
          <div class="field"><label>${appText('Uusi salasana','Nytt lösenord','New password')}</label><input name="newPassword" type="password" autocomplete="new-password" data-customer-password required minlength="8" maxlength="200" placeholder="${appText('Vähintään 8 merkkiä','Minst 8 tecken','At least 8 characters')}">${passwordStrengthMarkup()}</div>
          <div class="field"><label>${appText('Uusi salasana uudelleen','Upprepa nytt lösenord','Repeat new password')}</label><input name="confirmPassword" type="password" autocomplete="new-password" required minlength="8" maxlength="200"></div>
          <button class="btn dashboard-action" type="submit">${appText('Vaihda salasana','Byt lösenord','Change password')} →</button>
          <div id="accountPasswordMsg"></div>
        </form>
      </section>
      ${!isDemo && me.respondo_setup_admin ? `
      <section class="panel dashboard-view-section dashboard-view-hidden setup-service-admin-panel" data-dashboard-view="account" id="setup-service-admin">
        <div class="panel-head">
          <div><small>${appText('RESPONDON KÄYTTÖÖNOTTOTYÖT','RESPONDOS INSTALLATIONER','RESPONDO SETUP REQUESTS')}</small>
          <h2>${appText('Tilatut käyttöönottopalvelut','Beställda installationer','Purchased setup services')}</h2>
          <p>${appText('Tarkista verkkosivu ja viimeistele botti ennen kuin merkitset työn valmiiksi. Valmiiksi merkitseminen lähettää asiakkaalle sähköpostin kirjautumisohjeineen.','Granska webbplatsen och färdigställ botten innan du markerar jobbet som klart. Ett bekräftelsemejl skickas då till kunden.','Review the website and finish the bot before marking the job ready. The customer then receives an email with login instructions.')}</p></div>
          <button class="btn ghost" type="button" id="refreshSetupServiceJobs">${appText('Päivitä','Uppdatera','Refresh')}</button>
        </div>
        <div id="setupServiceAdminList" aria-live="polite"></div>
      </section>` : ''}
    </main>
  </div>`;
}

async function paymentSuccess() {
  const params = new URLSearchParams(location.search);
  const action = params.get('action') || '';
  const sessionId = params.get('session_id') || '';
  let result = null;
  let error = '';

  try {
    result = await api('/api/public/payment/verify?action=' + encodeURIComponent(action) + '&session_id=' + encodeURIComponent(sessionId));
  } catch (e) {
    error = e.message || 'Maksua ei voitu vahvistaa.';
  }

  if (result?.paid) {
    const amount = new Intl.NumberFormat(appLocale(), {
      style:'currency',
      currency:result.currency || 'EUR',
    }).format(Number(result.amountTotal || 0) / 100);

    return `<div class="payment-success-page">
      <div class="payment-success-card">
        ${logo()}
        <div class="payment-success-icon">✓</div>
        <small>MAKSU VAHVISTETTU</small>
        <h1>Valmis.</h1>
        <p>Maksu <b>${esc(amount)}</b> yritykselle <b>${esc(result.companyName || '')}</b> onnistui.</p>
        <p class="payment-success-note">Voit sulkea tämän sivun ja palata takaisin yrityksen verkkosivulle.</p>
      </div>
    </div>`;
  }

  return `<div class="payment-success-page">
    <div class="payment-success-card error">
      ${logo()}
      <div class="payment-success-icon">!</div>
      <small>MAKSUN TARKISTUS</small>
      <h1>Maksua ei vahvistettu.</h1>
      <p>${esc(error || 'Maksu ei näytä olevan vielä valmis.')}</p>
    </div>
  </div>`;
}

function initImmersiveHomeMotion() {
  const root = document.querySelector('.immersive-home');
  if (!root) return;
  if (root.classList.contains('apple-home')) return;
  if (root.classList.contains('premium-home')) { initPremiumHomeMotion(root); return; }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const compact = window.matchMedia('(max-width: 760px)').matches;

  document.documentElement.classList.add('respondo-motion-ready');

  const revealItems = root.querySelectorAll(
    '.hero-copy > *, .cinema-kicker, .cinema-phone, .cinema-float, ' +
    '.story-panel-copy > *, .story-visual, .world-label, .world-title, .world-window, .world-caption, ' +
    '.depth-copy > *, .depth-card, .depth-core, .portal-center > *, .portal-node, ' +
    '.impact-top > *, .impact-number, .calculator-shell, .pricing-section .split-head > *, ' +
    '.price-card, .final-cta .cta-shell > *, .contact-shell > *'
  );

  revealItems.forEach((el, index) => {
    el.classList.add('motion-reveal');
    el.style.setProperty('--reveal-delay', Math.min(index % 7, 6) * 45 + 'ms');
  });

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('motion-visible');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold:0.12, rootMargin:'0px 0px -8% 0px' });

  revealItems.forEach((el) => observer.observe(el));

  if (reduceMotion || compact) {
    root.classList.add('motion-lite');
    revealItems.forEach((el) => {
      el.classList.add('motion-visible');
      el.classList.remove('motion-reveal');
      el.style.removeProperty('--reveal-delay');
      el.style.removeProperty('will-change');
    });
    observer.disconnect();
    return;
  }

  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const progress = (el, start = 0, end = 1) => {
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || 1;
    const total = Math.max(1, rect.height - vh);
    const passed = -rect.top;
    return clamp((passed / total - start) / Math.max(.0001, end - start));
  };

  const hero = root.querySelector('.hero-immersive');
  const cinema = root.querySelector('.cinema-conversation');
  const story = root.querySelector('.story-horizontal');
  const storyTrack = root.querySelector('.story-track');
  const storyProgress = root.querySelector('.story-progress i');
  const storyCurrent = document.getElementById('storyCurrent');
  const world = root.querySelector('.product-world');
  const depth = root.querySelector('.motion-depth');
  const depthProgress = root.querySelector('.depth-progress i');
  const portal = root.querySelector('.trust-portal');
  const impact = root.querySelector('.impact-scene');
  const calculator = root.querySelector('.value-calculator');
  const pricing = root.querySelector('.pricing-section');

  let ticking = false;

  const paint = () => {
    ticking = false;

    const scrollY = window.scrollY || 0;
    root.style.setProperty('--page-scroll', scrollY.toFixed(1));

    if (hero) {
      const r = hero.getBoundingClientRect();
      const hp = clamp((-r.top) / Math.max(1, r.height));
      hero.style.setProperty('--hero-p', hp.toFixed(4));
    }

    if (cinema) {
      const p = progress(cinema);
      cinema.style.setProperty('--scene-p', p.toFixed(4));
    }

    if (story && storyTrack) {
      // The new responsive card grid occupies normal document flow.
      // Never apply the old sideways, scroll-driven transform to grid cards.
      const pinnedFilm = window.getComputedStyle(storyTrack).display === 'flex'
        && story.offsetHeight > window.innerHeight * 1.5;
      if (pinnedFilm) {
        const p = progress(story);
        story.style.setProperty('--story-p', p.toFixed(4));
        storyTrack.style.transform = 'translate3d(' + (-p * 66.6667) + '%,0,0)';
        if (storyProgress) storyProgress.style.transform = 'scaleX(' + p.toFixed(4) + ')';
        if (storyCurrent) {
          const step = p < .333 ? 1 : p < .666 ? 2 : 3;
          storyCurrent.textContent = String(step).padStart(2,'0');
        }
      } else if (storyTrack.style.transform) {
        storyTrack.style.removeProperty('transform');
      }
    }

    if (world) {
      const p = progress(world);
      world.style.setProperty('--world-p', p.toFixed(4));
    }

    if (depth) {
      const p = progress(depth);
      depth.style.setProperty('--depth-p', p.toFixed(4));
      if (depthProgress) depthProgress.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    }

    if (portal) {
      const rect = portal.getBoundingClientRect();
      const p = clamp(1 - Math.abs((rect.top + rect.height / 2) - window.innerHeight / 2) / (window.innerHeight + rect.height / 2));
      portal.style.setProperty('--portal-p', p.toFixed(4));
    }

    if (impact) {
      const p = progress(impact);
      impact.style.setProperty('--impact-p', p.toFixed(4));
    }

    if (calculator) {
      const rect = calculator.getBoundingClientRect();
      const p = clamp((window.innerHeight - rect.top) / (window.innerHeight + Math.min(rect.height, window.innerHeight)));
      calculator.style.setProperty('--section-p', p.toFixed(4));
    }

    if (pricing) {
      const rect = pricing.getBoundingClientRect();
      const p = clamp((window.innerHeight - rect.top) / (window.innerHeight + Math.min(rect.height, window.innerHeight)));
      pricing.style.setProperty('--section-p', p.toFixed(4));
    }
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(paint);
    }
  };

  window.addEventListener('scroll', onScroll, { passive:true });
  window.addEventListener('resize', onScroll, { passive:true });
  paint();

  root.querySelectorAll('.price-card, .calculator-shell, .cta-shell').forEach((card) => {
    card.classList.add('motion-tilt');
    card.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const rect = card.getBoundingClientRect();
      const x = clamp((event.clientX - rect.left) / Math.max(1,rect.width), 0, 1);
      const y = clamp((event.clientY - rect.top) / Math.max(1,rect.height), 0, 1);
      card.style.setProperty('--tilt-x', ((.5 - y) * 5).toFixed(2) + 'deg');
      card.style.setProperty('--tilt-y', ((x - .5) * 7).toFixed(2) + 'deg');
      card.style.setProperty('--shine-x', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--shine-y', (y * 100).toFixed(1) + '%');
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-x','0deg');
      card.style.setProperty('--tilt-y','0deg');
    });
  });
}

let unbindProductStory;

async function route() {
  const path = location.pathname.replace(/\/+$/, '') || '/';
  if(path==='/assistant'){location.replace('/demo?lang='+encodeURIComponent(currentLang()));return;}
  if(['/ominaisuudet','/features','/funktioner','/kenelle-sopii','/asiakaspalvelubotti','/asiakaspalvelijabotti','/verkkokauppa-chatbot','/ajanvaraus-chatbot','/autokorjaamo-chatbot','/lvi-chatbot','/hinnat','/yhteystiedot'].includes(path)||path==='/guides'||path.startsWith('/guides/')||AI_TOPIC_PATHS.includes(path)||SEO_INTENT_PATHS.includes(path)||VERTICAL_LANDING_PATHS.includes(path)){location.replace('/?lang='+encodeURIComponent(currentLang())+(new URLSearchParams(location.search).get('intent')==='demo'?'&demo=1':''));return;}
  const workspacePage = path==='/app';
  document.body.classList.toggle('dashboard-page', workspacePage);
  document.body.classList.toggle('cinematic-checkout-page', path==='/tilaus');
  document.body.classList.toggle('cinematic-auth-page', path==='/kirjaudu');
  document.body.classList.toggle('cinematic-legal-page', ['/kayttoehdot','/yritystiedot','/tietosuoja','/evasteet','/dpa','/tietoturva'].includes(path));
  document.documentElement.classList.toggle('static-workspace', workspacePage);
  await config();
  let html;

  if (path === '/') html = await home();
  else if (path === '/hinnat') html = `<div class="pricing-page">${nav()}<main>${pricingSection()}</main>${footer()}</div>`;
  else if (['/ominaisuudet','/features','/funktioner'].includes(path)) html = featuresPage();
  else if (path === '/verkkokauppa-chatbot') html = `<div class="seo-landing-page">${nav()}${ecommerceCustomerServiceMarkup(currentLang())}${footer()}</div>`;
  else if (['/ajanvaraus-chatbot','/autokorjaamo-chatbot','/lvi-chatbot'].includes(path)) html = seoLandingPage(path);
  else if (path === '/asiakaspalvelubotti') html = `<div class="seo-landing-page">${nav()}${customerServiceLandingMarkup(currentLang())}${footer()}</div>`;
  else if (AI_TOPIC_PATHS.includes(path)) html = `<div class="seo-landing-page">${nav()}${aiTopicMarkup(path,currentLang())}${footer()}</div>`;
  else if (SEO_INTENT_PATHS.includes(path)) html = `<div class="seo-landing-page">${nav()}${seoIntentMarkup(path,currentLang())}${footer()}</div>`;
  else if (VERTICAL_LANDING_PATHS.includes(path)) html = `<div class="seo-landing-page">${nav()}${verticalLandingMarkup(path,currentLang())}${footer()}</div>`;
  else if (path === '/kenelle-sopii') html = audienceHubPage();
  else if (GLOBAL_GUIDE_PATHS.includes(path)) html = `<div class="global-guide-page">${nav()}${globalResourcesMarkup(path,currentLang())}${footer()}</div>`;
  else if (path === '/yhteystiedot') html = contactPage();
  else if (path === '/tilaus') html = signup();
  else if (path === '/kirjaudu') html = login();
  else if (path === '/kayttoonotto-vahvistettu') html = setupOrderConfirmation();
  else if (path === '/maksu-valmis') html = await paymentSuccess();
  else if (path === '/app') html = await dashboard();
  else if (['/kayttoehdot', '/yritystiedot', '/tietosuoja', '/evasteet', '/dpa', '/tietoturva'].includes(path)) html = legal(path.slice(1));
  else html = `<main class="rb-404"><section><img class="rb-mascot" src="/respondo-mascot.svg" alt=""><span class="rb-kicker">404 · RESPONDO AI</span><h1>${appText('Tämä sivu karkasi.','Den här sidan kom bort.','That page got away.')}</h1><p>${appText('Löydetään oikea.','Vi hittar rätt.','Let’s find the right one.')}</p><a class="rb-btn" href="/?lang=${currentLang()}">${appText('Etusivulle','Till startsidan','Back home')} →</a><a class="rb-btn secondary" href="/kirjaudu?lang=${currentLang()}">${appText('Kirjaudu','Logga in','Log in')}</a></section></main>`;

  unbindProductStory?.();
  unbindProductStory = undefined;
  $('#app').innerHTML = html;
  if (path === '/app') {
    const receipt=new URLSearchParams(location.search).get('setup_service');
    if(receipt==='email_sent'||receipt==='received') {
      const sent=receipt==='email_sent';
      const notice=document.createElement('section');
      notice.className='setup-service-confirmation';
      notice.setAttribute('role','status');
      notice.setAttribute('aria-live','polite');
      notice.innerHTML=
        '<button type="button" class="setup-service-notice-close" aria-label="'+esc(appText('Sulje','Stäng','Close'))+'">×</button>'+
        '<small>'+esc(appText('KÄYTTÖÖNOTTOPALVELU','INSTALLATIONSTJÄNST','SETUP SERVICE'))+'</small>'+
        '<h2>'+esc(sent
          ? appText('Lähetimme sinulle vahvistuksen sähköpostitse.','Vi har mejlat en bekräftelse till dig.','We have emailed you a confirmation.')
          : appText('Käyttöönottopalvelun tilaus vastaanotettu.','Vi har tagit emot din beställning.','Your setup service order has been received.'))+'</h2>'+
        '<p>'+esc(appText(
          'Seuraavaksi perehdymme verkkosivuusi ja viimeistelemme bottisi yrityksesi tarpeisiin. Ilmoitamme sähköpostitse, kun botti on valmis tarkistettavaksi.',
          'Nästa steg är att granska din webbplats och anpassa botten för ditt företag. Vi mejlar när den är klar att granskas.',
          'Next, we review your website and tailor the bot to your business. We will email you when it is ready for review.'
        ))+'</p>'+
        (sent?'':'<p>'+esc(appText('Sähköpostivahvistus on käsittelyssä. Jos sitä ei tule, ota yhteyttä info@respondoai.fi.','E-postbekräftelsen behandlas. Kontakta info@respondoai.fi om den inte kommer fram.','Your email confirmation is being processed. Contact info@respondoai.fi if it does not arrive.'))+'</p>')+
        '<p class="setup-service-login-note">'+esc(appText(
          'Saat uuden sähköpostin, kun botti on valmis. Se sisältää kirjautumissähköpostisi ja turvallisen linkin oman salasanan luomiseen. Salasanan voi vaihtaa myöhemmin asetuksista. Jos sinulla on jo Respondo-tunnus, voit käyttää sitä tavalliseen tapaan.',
          'Du får ett nytt mejl när botten är klar. Där finns din inloggningsadress och en säker länk för att skapa lösenord. Du kan ändra lösenordet senare i inställningarna. Har du redan ett Respondo-konto kan du fortsätta använda det.',
          'We will email you when your bot is ready, with your login email and a secure link to create a password. You can change it later in Settings. If you already have a Respondo account, you can continue using it.'
        ))+'</p>';
      document.body.appendChild(notice);
      notice.querySelector('.setup-service-notice-close')?.addEventListener('click',()=>notice.remove());
    }
  }
  // The real interface has replaced the SEO pre-render. Reveal it in the same frame.
  document.documentElement.classList.remove('respondo-awaiting-client');
  document.body.classList.toggle('public-nav-active', Boolean(document.querySelector('#app .nav')));
  applyLanguage();
  bindLanguageSwitch();
  bindSetupServiceOptions();
  bindCustomerPasswordStrength();
  // Fullscreen public menu removed; footer provides complete navigation.
  if (path === '/' || path === '/hinnat') bindPricingPeriodSwitch();
  if (path === '/') {
    bindHomeHeroActions();
    unbindProductStory = bindProductStory(document.querySelector('.apple-home'));
    // No sticky free-trial CTA; hero only links to the working demo.
  }

  if (path === '/') {
    let resetReturnedHomepage=false;
    try {
      const navType=performance.getEntriesByType?.('navigation')?.[0]?.type || '';
      resetReturnedHomepage=sessionStorage.getItem(HOME_HISTORY_RESET_KEY)==='reloading' || navType==='back_forward';
      sessionStorage.removeItem(HOME_HISTORY_RESET_KEY);
    } catch {}
    if(resetReturnedHomepage){
      const resetHomeScroll=()=>window.scrollTo({top:0,left:0,behavior:'auto'});
      resetHomeScroll();
      requestAnimationFrame(resetHomeScroll);
      setTimeout(resetHomeScroll,80);
    }

    const jobSlider = $('#jobValueSlider');
    const missedSlider = $('#missedSlider');
    const euro = (n) => new Intl.NumberFormat(appLocale(), { maximumFractionDigits: 0 }).format(n) + ' €';

    const updateCalculator = () => {
      const bounded = (input) => {
        const value = Number(input?.value || 0);
        const min = Number(input?.min || 0);
        const max = Number(input?.max || 100000);
        return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : 0;
      };
      const job = bounded(jobSlider);
      const missed = Math.floor(bounded(missedSlider));
      const daily = job * missed;
      const monthly = daily * 30;
      const yearly = daily * 365;

      if ($('#jobValueOutput')) $('#jobValueOutput').textContent = euro(job);
      if ($('#missedOutput')) $('#missedOutput').textContent = String(missed);
      if ($('#dailyValue')) $('#dailyValue').textContent = euro(daily);
      if ($('#monthlyValue')) $('#monthlyValue').textContent = euro(monthly);
      if ($('#yearlyValue')) $('#yearlyValue').textContent = euro(yearly);

      const setRangeFill = (input) => {
        if (!input) return;
        const min = Number(input.min || 0);
        const max = Number(input.max || 100);
        const value = Number(input.value || 0);
        const pct = ((value - min) / Math.max(1, max - min)) * 100;
        input.style.setProperty('--range-progress', pct + '%');
      };
      setRangeFill(jobSlider);
      setRangeFill(missedSlider);
    };

    jobSlider?.addEventListener('input', updateCalculator);
    missedSlider?.addEventListener('input', updateCalculator);
    for (const input of [jobSlider, missedSlider]) {
      input?.addEventListener('change', () => {
        const n = Number(input.value || 0);
        const min = Number(input.min || 0);
        const max = Number(input.max || 100000);
        input.value = String(Number.isFinite(n) ? Math.min(max, Math.max(min, Math.floor(n))) : 0);
        updateCalculator();
      });
    }
    updateCalculator();

    initImmersiveHomeMotion();
  }

  if (path === '/yhteystiedot') {
    const contactToggle = $('#contactFormToggle');
    const contactForm = $('#homeContactForm');
    const contactStatus = $('#homeContactStatus');

    contactToggle?.addEventListener('click', () => {
      const willOpen = contactForm?.hasAttribute('hidden');
      if (!contactForm) return;
      if (willOpen) contactForm.removeAttribute('hidden');
      else contactForm.setAttribute('hidden','');
      contactToggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      const icon = contactToggle.querySelector('span');
      if (icon) icon.textContent = willOpen ? '−' : '＋';
      if (willOpen) requestAnimationFrame(() => contactForm.elements?.name?.focus());
    });

    contactForm?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const submit = contactForm.querySelector('button[type="submit"]');
      const formData = new FormData(contactForm);
      const demo = new URLSearchParams(location.search).get('intent') === 'demo';
      const site = demo ? normalizeDemoWebsite(formData.get('website')) : '';
      if (demo && !site) {
        if (contactStatus) {
          contactStatus.className='home-contact-status error';
          contactStatus.textContent=appText('Tarkista verkkosivun osoite, esimerkiksi yritys.fi.','Kontrollera webbadressen, till exempel foretag.fi.','Check the website address, for example company.fi.');
        }
        contactForm.elements.namedItem('website')?.focus();
        return;
      }
      const payload = {
        name:String(formData.get('name')||'').trim(),
        email:String(formData.get('email')||'').trim(),
        message:demo
          ? buildDemoRequestMessage(currentLang(),site,formData.get('message'))
          : String(formData.get('message')||'').trim(),
        lang:currentLang(),
        visitorRef:marketingLeadVisitorRef(location.search,demo)
      };
      if (demo) {
        payload.demoPreferences={website:site,botName:String(formData.get('demoBotName')||'').trim(),greeting:String(formData.get('demoGreeting')||'').trim(),tone:String(formData.get('demoTone')||''),goal:String(formData.get('demoGoal')||'')};
        const logo=formData.get('demoLogo');
        if(logo?.size){
          if(logo.size>500000||!['image/png','image/jpeg','image/webp'].includes(logo.type)){if(contactStatus){contactStatus.className='home-contact-status error';contactStatus.textContent=appText('Valitse PNG-, JPG- tai WebP-kuva, enintään 500 kt.','Välj PNG, JPG eller WebP, högst 500 kB.','Choose PNG, JPG or WebP, up to 500 KB.');}return;}
          try{const bytes=new Uint8Array(await logo.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));payload.demoLogo={mime:logo.type,base64:btoa(binary)};}catch{if(contactStatus)contactStatus.textContent=appText('Kuvan lukeminen epäonnistui.','Bilden kunde inte läsas.','Unable to read image.');return;}
        }
      }
      if (contactStatus) {
        contactStatus.className='home-contact-status';
        contactStatus.textContent=appText('Lähetetään…','Skickar…','Sending…');
      }
      if (submit) submit.disabled=true;
      try {
        const response=await fetch('/api/public/respondo-contact',{
          method:'POST',
          headers:{'Content-Type':'application/json'},
          body:JSON.stringify(payload)
        });
        const data=await response.json().catch(()=>({}));
        if(!response.ok) throw new Error(data.error||appText('Viestin lähetys epäonnistui.','Det gick inte att skicka meddelandet.','Message failed to send.'));
        contactForm.reset();
        if (contactStatus) {
          contactStatus.className='home-contact-status success';
          contactStatus.textContent=data.message||appText('Kiitos yhteydenotosta. Tiimimme käsittelee viestinne ja palaamme asiaan 24 tunnin kuluessa.','Tack för att ni kontaktade oss. Vårt team behandlar ert meddelande och återkommer inom 24 timmar.','Thank you for contacting us. Our team will review your message and get back to you within 24 hours.');
        }
      } catch(err) {
        if (contactStatus) {
          contactStatus.className='home-contact-status error';
          contactStatus.textContent=err.message||appText('Viestin lähetys epäonnistui.','Det gick inte att skicka meddelandet.','Message failed to send.');
        }
      } finally {
        if (submit) submit.disabled=false;
      }
    });

  }

  if (path === '/assistant') {
    const dashboardSelect = $('#dashboardSectionSelect');
    const demoStickyHeader = $('.demo-sticky-topbar');
    const demoDashboardMain = $('.demo-dashboard-main');
    const syncDemoStickyHeaderSpace = () => {
      if (!demoStickyHeader || !demoDashboardMain) return;
      const pinnedViewport = window.matchMedia('(max-width:1024px)').matches;
      if (!pinnedViewport) {
        demoDashboardMain.style.removeProperty('--demo-sticky-header-space');
        return;
      }
      const height = Math.ceil(demoStickyHeader.getBoundingClientRect().height || 0);
      if (height > 0) demoDashboardMain.style.setProperty('--demo-sticky-header-space', (height + 16) + 'px');
    };
    syncDemoStickyHeaderSpace();
    requestAnimationFrame(syncDemoStickyHeaderSpace);
    window.addEventListener('resize', syncDemoStickyHeaderSpace, { passive:true });
    if (demoStickyHeader && 'ResizeObserver' in window) {
      const demoHeaderObserver = new ResizeObserver(syncDemoStickyHeaderSpace);
      demoHeaderObserver.observe(demoStickyHeader);
    }
    // Keep the navigation accessible but reduce its footprint while a visitor
    // scrolls through the Try Bot's conversation on a narrow phone.
    // One stable header at every scroll position. The former scroll threshold
    // switched to a second grid layout that broke the hamburger in iOS Safari.
    // Dashboard section navigation is provided by the independent drawer.
    demoStickyHeader?.classList.remove('is-condensed');
    const validDashboardViews = new Set(['overview','setup','answers','customers','calendar','automation','install','account']);
    const targetViewMap = {
      'overview':'overview',
      'business-profile':'setup',
      'live-preview':'setup',
      'knowledge':'answers',
      'unanswered':'answers',
      'conversations':'customers',
      'leads':'customers',
      'calendar-view':'calendar',
      'booking-calendar':'calendar',
      'actions2':'automation',
      'integrations':'automation',
      'install':'install',
      'referral':'account',
      'billing':'account',
    };
    const dashboardViewMeta = {
      overview:{ eyebrow:'RESPONDO OS', title:appText('Yleiskatsaus','Översikt','Overview') },
      setup:{ eyebrow:appText('HALLINTA','KONTROLL','CONTROL'), title:appText('Yritys & botti','Företag & bot','Business & bot') },
      answers:{ eyebrow:appText('TIETO','KUNSKAP','KNOWLEDGE'), title:appText('Vastaukset','Svar','Answers') },
      customers:{ eyebrow:appText('ASIAKKAAT','KUNDER','CUSTOMERS'), title:appText('Keskustelut & liidit','Konversationer & leads','Conversations & leads') },
      calendar:{ eyebrow:'RESPONDO CALENDAR', title:'Respondo Calendar' },
      automation:{ eyebrow:appText('TOIMINNOT','FUNKTIONER','ACTIONS'), title:appText('Toiminnot & integraatiot','Funktioner & integrationer','Actions & integrations') },
      install:{ eyebrow:appText('KÄYTTÖÖNOTTO','KOM IGÅNG','SETUP'), title:appText('Asennus','Installation','Installation') },
      account:{ eyebrow:appText('OMA TILI','MITT KONTO','MY ACCOUNT'), title:appText('Asetukset','Inställningar','Settings') },
    };
    const showDemoDashboardView = (view, options = {}) => {
      const next = validDashboardViews.has(view) ? view : 'overview';
      document.querySelectorAll('.dashboard-view-section').forEach((section) => {
        section.classList.toggle('dashboard-view-hidden', section.dataset.dashboardView !== next);
      });
      if (dashboardSelect) dashboardSelect.value = next;
      document.querySelectorAll('[data-dashboard-nav]').forEach((button) => {
        const active = button.dataset.dashboardNav === next;
        button.classList.toggle('active', active);
        if (active) button.setAttribute('aria-current','page');
        else button.removeAttribute('aria-current');
      });
      const meta = dashboardViewMeta[next] || dashboardViewMeta.overview;
      const eyebrow = $('#dashboardPageEyebrow');
      const title = $('#dashboardPageTitle');
      if (eyebrow) eyebrow.textContent = meta.eyebrow;
      if (title) title.textContent = meta.title;
      document.body.dataset.dashboardView = next;
      if (options.updateUrl !== false) {
        const params=new URLSearchParams(location.search);
        params.set('section',next);
        const qs=params.toString();
        history.replaceState({},'', '/assistant' + (qs?'?'+qs:''));
      }
      if (options.scrollTop !== false) {
        window.scrollTo({top:0,behavior:options.instant?'auto':'smooth'});
      }
    };

    const requestedView = new URLSearchParams(location.search).get('section');
    showDemoDashboardView(validDashboardViews.has(requestedView) ? requestedView : 'overview', {updateUrl:false,scrollTop:false});
    dashboardSelect?.addEventListener('change',()=>showDemoDashboardView(dashboardSelect.value));
    document.querySelectorAll('[data-dashboard-nav]').forEach((button)=>{
      button.addEventListener('click',()=>showDemoDashboardView(button.dataset.dashboardNav));
    });
    document.querySelectorAll('[data-dashboard-open]').forEach((button)=>{
      button.addEventListener('click',()=>showDemoDashboardView(button.dataset.dashboardOpen));
    });
    document.querySelectorAll('[data-dashboard-jump]').forEach((button)=>{
      button.addEventListener('click',()=>{
        const target=button.dataset.dashboardJump;
        const view=targetViewMap[target]||'setup';
        showDemoDashboardView(view,{scrollTop:false});
        requestAnimationFrame(()=>document.getElementById(target)?.scrollIntoView({
          behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',
          block:'start'
        }));
      });
    });
    $('#dashboardSettingsButton')?.addEventListener('click',()=>showDemoDashboardView('account'));
    $('#dashboardContactShortcut')?.addEventListener('click', () => {
      showDemoDashboardView('customers', {scrollTop:false});
      requestAnimationFrame(() => document.getElementById('leads')?.scrollIntoView({behavior:'smooth',block:'start'}));
    });

    document.querySelectorAll('.onboarding-step').forEach((button)=>{
      button.addEventListener('click',()=>{
        const target=button.dataset.scrollTarget;
        const view=targetViewMap[target]||'setup';
        showDemoDashboardView(view,{scrollTop:false});
        requestAnimationFrame(()=>document.getElementById(target)?.scrollIntoView({behavior:'smooth',block:'start'}));
      });
    });

    const demoProfile=$('#businessProfileForm');
    bindBotColorPicker(demoProfile);
    // A link from the Respondo owner workspace can carry an external URL
    // into the isolated public demo; it never writes to the owner knowledge.
    const demoWebsiteFromLink=new URLSearchParams(location.search).get('website')||'';
    if(demoProfile?.elements?.website && demoWebsiteFromLink.length<=2048){
      try{
        const parsed=new URL(/^https?:\/\//i.test(demoWebsiteFromLink)?demoWebsiteFromLink:'https://'+demoWebsiteFromLink);
        if(['http:','https:'].includes(parsed.protocol) && parsed.hostname){
          demoProfile.elements.website.value=parsed.href;
        }
      }catch{}
    }
    const demoFacts=[];
    const demoHistory=[];
    let demoImportId='';
    try { demoImportId=String(sessionStorage.getItem('respondo-public-demo-import-id')||'').trim(); } catch {}
    let uploadedAvatarData='';

    // The public demo follows the same five-card flow as the real workspace,
    // but stays isolated: no authenticated profile or knowledge writes.
    const demoGuidedForm = $('#guidedSetupForm');
    if (demoGuidedForm) {
      // Native URL validation would swallow Enter before our protocol-normalizer runs.
      demoGuidedForm.noValidate = true;
      const demoQaController=initGuidedQaRows(demoGuidedForm);
      let step = 1;
      const cards = [...demoGuidedForm.querySelectorAll('[data-guided-step]')];
      const progress = [...document.querySelectorAll('[data-guided-progress]')];
      const websiteFromUrl = new URLSearchParams(location.search).get('website') || '';
      if (websiteFromUrl.length <= 2048 && demoGuidedForm.elements.website) {
        demoGuidedForm.elements.website.value = websiteFromUrl;
      }
      const showStep = (next) => {
        step = Math.min(5, Math.max(1, next));
        cards.forEach((card) => { card.hidden = Number(card.dataset.guidedStep) !== step; });
        progress.forEach((item) => {
          const index = Number(item.dataset.guidedProgress);
          item.classList.toggle('active', index === step);
          item.classList.toggle('done', index < step);
        });
        if (step === 5) {
          const values = new FormData(demoGuidedForm);
          const answers = guidedQaPairs(demoGuidedForm).length;
          for (const [key, value] of [
            ['website',String(values.get('website')||'').trim()],
            ['botName',String(values.get('botName')||'').trim()],
            ['answers',String(answers)]
          ]) {
            const slot = demoGuidedForm.querySelector('[data-guided-summary="'+key+'"]');
            if (slot) slot.textContent = value;
          }
        }
        const card = cards[step-1];
        card?.querySelector('input,textarea,button')?.focus({preventScroll:true});
        $('#guidedSetup')?.scrollIntoView({behavior:'smooth',block:'start'});
      };
      const validate = () => {
        const card = cards[step-1];
        const message = card?.querySelector('.guided-step-message');
        if (message) message.textContent = '';
        if (step === 1) {
          const input = demoGuidedForm.elements.website;
          const raw = String(input?.value || '').trim();
          if (raw && !/^https?:\/\//i.test(raw)) input.value = 'https://' + raw;
          if (!input?.checkValidity() || !/^https?:\/\//i.test(input.value)) {
            input?.reportValidity();
            if (message) message.textContent = appText('Anna kelvollinen verkkosivun osoite.','Ange en giltig webbadress.','Enter a valid website address.');
            return false;
          }
        }
        if (step === 2 && !String(demoGuidedForm.elements.botName?.value||'').trim()) {
          demoGuidedForm.elements.botName?.focus();
          if (message) message.textContent=appText('Anna botille nimi.','Ge botten ett namn.','Give your bot a name.');
          return false;
        }
        if (step === 4 && !demoGuidedForm.elements.email.checkValidity()) {
          demoGuidedForm.elements.email.reportValidity();
          return false;
        }
        return true;
      };
      demoGuidedForm.querySelectorAll('[data-guided-next]').forEach((button) => button.addEventListener('click', () => {
        if (step === 3 && button.classList.contains('guided-skip')) demoQaController.reset();
        if (validate()) showStep(step+1);
      }));
      demoGuidedForm.querySelectorAll('[data-guided-back]').forEach((button) =>
        button.addEventListener('click',()=>showStep(step-1)));
      demoGuidedForm.querySelectorAll('[data-guided-avatar]').forEach((button) =>
        button.addEventListener('click', () => {
          demoGuidedForm.elements.botAvatar.value = button.dataset.guidedAvatar || 'robot-1';
          demoGuidedForm.querySelectorAll('[data-guided-avatar]').forEach((item) =>
            item.classList.toggle('selected',item===button));
          const preview = $('#guidedAvatarPreview');
          if (preview) preview.innerHTML=botAvatarMarkup(demoGuidedForm.elements.botAvatar.value);
        }));
      demoGuidedForm.elements.botName?.addEventListener('input', () => {
        const preview = $('#guidedBotNamePreview');
        if (preview) preview.textContent=demoGuidedForm.elements.botName.value.trim() || 'RESPONDO AI';
      });
      $('#guidedAvatarUpload')?.addEventListener('change', async (event) => {
        const file=event.currentTarget.files?.[0];
        if(!file)return;
        try {
          const value=await imageFileToAvatarData(file);
          demoGuidedForm.elements.botAvatar.value=value;
          demoGuidedForm.querySelectorAll('[data-guided-avatar]').forEach((item)=>item.classList.remove('selected'));
          const preview=$('#guidedAvatarPreview');
          if(preview)preview.innerHTML=botAvatarMarkup(value);
        } catch(error) {
          const message=cards[1]?.querySelector('.guided-step-message');
          if(message)message.textContent=error.message;
        } finally { event.currentTarget.value=''; }
      });
      demoGuidedForm.addEventListener('submit',(event)=>{
        event.preventDefault();
        if(step!==5){if(validate())showStep(step+1);return;}
        if(!validate())return;
        const values=new FormData(demoGuidedForm);
        for(const name of ['website','botName','greeting','phone','email','hours']){
          const field=demoProfile?.elements?.[name];
          if(field)field.value=String(values.get(name)||'').trim();
        }
        const avatar=String(values.get('botAvatar')||'robot-1');
        if(demoProfile?.elements?.botAvatar)demoProfile.elements.botAvatar.value=avatar;
        uploadedAvatarData=avatar.startsWith('data:image/')?avatar:'';
        demoProfile?.querySelectorAll('.bot-avatar-option').forEach((button)=>
          button.classList.toggle('selected',button.dataset.avatar===avatar));
        for(const {title,answer} of guidedQaPairs(demoGuidedForm)){
          demoFacts.push({title,answer,category:'Usein kysytyt',keywords:[],sourceType:'demo_manual'});
        }
        renderDemoKnowledge();
        refreshDemoIdentity();
        activateRespondoWorkspace({demo:true,view:'bot'});
        const importButton=$('#importWebsite');
        requestAnimationFrame(()=>{
          if(importButton&&!importButton.disabled) importButton.click();
        });
      });
    }

    const demoAvatarMarkup=(value)=>{
      if(uploadedAvatarData) return '<img src="'+esc(uploadedAvatarData)+'" alt="">';
      return botAvatarMarkup(value||'robot-1');
    };
    const refreshDemoIdentity=()=>{
      if(!demoProfile) return;
      const values=Object.fromEntries(new FormData(demoProfile).entries());
      const name=String(values.botName||'RESPONDO AI').trim()||'RESPONDO AI';
      const greeting=String(values.greeting||appText('Hei! Miten voin auttaa?','Hej! Hur kan jag hjälpa?','Hi! How can I help?')).trim();
      const avatar=String(values.botAvatar||'robot-1');
      if($('#previewBotName')) $('#previewBotName').textContent=name;
      const greetingBubble=$('#previewChat')?.querySelector('.preview-bubble.bot');
      if(greetingBubble && $('#previewChat')?.children.length===1) greetingBubble.textContent=greeting;
      if($('#previewAvatarVisual')) $('#previewAvatarVisual').innerHTML=demoAvatarMarkup(avatar);
      if($('#botAvatarCurrent')) $('#botAvatarCurrent').innerHTML=demoAvatarMarkup(avatar);
    };

    demoProfile?.elements?.botName?.addEventListener('input',refreshDemoIdentity);
    demoProfile?.elements?.greeting?.addEventListener('input',refreshDemoIdentity);
    document.querySelectorAll('.bot-avatar-option').forEach((button)=>{
      button.addEventListener('click',()=>{
        uploadedAvatarData='';
        const value=button.dataset.avatar||'robot-1';
        if(demoProfile?.elements?.botAvatar) demoProfile.elements.botAvatar.value=value;
        document.querySelectorAll('.bot-avatar-option').forEach(x=>x.classList.toggle('selected',x===button));
        refreshDemoIdentity();
      });
    });
    $('#botAvatarUpload')?.addEventListener('change',(event)=>{
      const file=event.currentTarget.files?.[0];
      const msg=$('#botAvatarMsg');
      if(!file) return;
      if(!/^image\/(?:png|jpeg|webp)$/i.test(file.type) || file.size>3*1024*1024){
        if(msg) msg.innerHTML='<div class="notice error">'+appText('Valitse PNG-, JPG- tai WebP-kuva, enintään 3 Mt.','Välj PNG, JPG eller WebP, högst 3 MB.','Choose PNG, JPG or WebP, max 3 MB.')+'</div>';
        return;
      }
      const reader=new FileReader();
      reader.onload=()=>{uploadedAvatarData=String(reader.result||'');refreshDemoIdentity();if(msg) msg.textContent='';};
      reader.readAsDataURL(file);
    });

    demoProfile?.addEventListener('submit',(event)=>{
      event.preventDefault();
      refreshDemoIdentity();
      const msg=$('#businessProfileMsg');
      if(msg) msg.innerHTML='<div class="notice success">'+appText('Kokeilun tiedot päivitetty. Voit testata bottia heti.','Demouppgifterna uppdaterades. Du kan testa botten direkt.','Demo information updated. You can test the bot now.')+'</div>';
    });
    $('#saveProfileEmail')?.addEventListener('click',()=>{
      const msg=$('#profileEmailMsg');
      if(msg){msg.dataset.status='saved';msg.textContent=appText('Sähköposti käytössä tässä kokeilussa.','E-postadressen används i den här demon.','Email is active in this demo.');}
    });
    $('#importWebsite')?.addEventListener('click',async(event)=>{
      const button=event.currentTarget;
      const review=$('#websiteImportReview');
      const website=String(demoProfile?.elements?.website?.value||'').trim();
      if(!website){
        if(review) review.innerHTML='<div class="notice error">'+appText('Anna ensin verkkosivun osoite.','Ange först webbplatsens adress.','Enter the website address first.')+'</div>';
        demoProfile?.elements?.website?.focus();
        return;
      }
      const original=button.textContent;
      const progress=$('#websiteImportProgress');
      const progressBar=$('#websiteImportProgressBar');
      const progressPercent=$('#websiteImportProgressPercent');
      const progressLabel=$('#websiteImportProgressLabel');
      const setProgress=(value,label)=>{
        const v=Math.max(0,Math.min(100,Math.round(value||0)));
        if(progress) progress.style.display='block';
        if(progressBar) progressBar.style.width=v+'%';
        if(progressPercent) progressPercent.textContent=v+'%';
        if(progressLabel&&label) progressLabel.textContent=label;
      };
      button.disabled=true;
      button.textContent=appText('Haetaan sivustoa…','Hämtar webbplatsen…','Importing website…');
      setProgress(8,appText('Avataan verkkosivua…','Öppnar webbplatsen…','Opening website…'));
      if(review) review.innerHTML='';
      try{
        setProgress(28,appText('Etsitään tuotteet ja asiakastiedot…','Söker produkter och kundinformation…','Finding products and customer information…'));
        const result=await api('/api/public/demo-import-website',{
          method:'POST',
          body:JSON.stringify({website,lang:currentLang()})
        });
        const candidates=Array.isArray(result.candidates)?result.candidates:[];
        demoImportId=String(result.demoImportId||'').trim();
        try {
          if(demoImportId) sessionStorage.setItem('respondo-public-demo-import-id',demoImportId);
          else sessionStorage.removeItem('respondo-public-demo-import-id');
        } catch {}
        setProgress(92,appText('Rakennetaan kokeilun tietopohjaa…','Bygger demots kunskapsbas…','Building demo knowledge base…'));

        // Replace only an earlier website scan. Manually entered demo answers remain.
        for(let i=demoFacts.length-1;i>=0;i--){
          if(demoFacts[i]?.sourceType==='demo_import') demoFacts.splice(i,1);
        }
        for(const item of candidates){
          demoFacts.push({
            title:String(item?.title||item?.category||'').slice(0,180),
            answer:String(item?.answer||'').slice(0,1600),
            category:String(item?.category||appText('Verkkosivulta','Från webbplatsen','Website')).slice(0,80),
            keywords:Array.isArray(item?.keywords)?item.keywords.slice(0,32):[],
            sourceUrl:String(item?.sourceUrl||'').slice(0,1200),
            sourceType:'demo_import'
          });
        }

        const profile=result.profile||{};
        const setIfEmpty=(name,value)=>{
          const field=demoProfile?.elements?.[name];
          const text=String(value||'').trim();
          if(field && text && !String(field.value||'').trim()) field.value=text;
        };
        setIfEmpty('pricing',profile.pricing);
        setIfEmpty('hours',profile.hours);
        setIfEmpty('phone',profile.phone);
        setIfEmpty('email',profile.email);
        setIfEmpty('services',profile.services);
        setIfEmpty('address',profile.address);
        setIfEmpty('quoteRequestUrl',profile.quoteRequestUrl);

        renderDemoKnowledge();
        refreshDemoIdentity();
        setProgress(100,appText('Valmis','Klart','Complete'));
        if(review){
          review.innerHTML=candidates.length
            ? '<div class="notice success"><b>'+esc(appText(
                'Valmis – '+candidates.length+' tietoa ladattiin kokeiluun.',
                'Klart – '+candidates.length+' uppgifter laddades in i demon.',
                'Done – '+candidates.length+' items were loaded into the demo.'
              ))+'</b><br>'+esc(appText(
                'Voit nyt kysyä botilta tuotteista, hinnoista, väreistä, toimituksista, palautuksista, yhteystiedoista ja muista löydetyistä tiedoista. Mitään ei tallennettu pysyvästi.',
                'Du kan nu fråga botten om produkter, priser, färger, leveranser, returer, kontaktuppgifter och annan hittad information. Inget sparades permanent.',
                'You can now ask the bot about products, prices, colors, shipping, returns, contact details, and other imported information. Nothing was saved permanently.'
              ))+'</div>'
            : '<div class="notice">'+esc(appText(
                'Sivustolta ei löytynyt luotettavasti poimittavia tietoja.',
                'Ingen tillförlitlig information kunde hämtas från webbplatsen.',
                'No reliable information could be extracted from the website.'
              ))+'</div>';
        }
        button.textContent=appText('Tiedot haettu ✓','Uppgifter hämtade ✓','Details imported ✓');
        setTimeout(()=>{button.textContent=original;button.disabled=false;},1600);
      }catch(error){
        // A failed first page is not 0% of an active scan; hide stale progress.
        if(progress) progress.style.display='none';
        button.disabled=false;
        button.textContent=original;
        if(review) review.innerHTML='<div class="notice error">'+esc(error.message||appText('Tietojen haku epäonnistui.','Hämtningen misslyckades.','Import failed.'))+'</div>';
      }
    });

    const renderDemoKnowledge=()=>{
      const list=$('#knowledgeList');
      const count=$('.knowledge-panel .panel-head > span');
      if(count) count.textContent=demoFacts.length+' '+appText('kohdetta','poster','items');
      if(!list) return;
      if(!demoFacts.length){
        list.innerHTML='<div class="empty-state"><b>'+appText('Et ole lisännyt vielä omia vastauksia.','Du har inte lagt till egna svar ännu.','You have not added any custom answers yet.')+'</b><p>'+appText('Lisää ensimmäinen vastaus tästä.','Lägg till det första svaret här.','Add your first answer here.')+'</p></div>';
        return;
      }
      const visibleFacts=demoFacts.slice(0,300);
      list.innerHTML=visibleFacts.map((fact,index)=>'<div class="knowledge-item"><span class="knum">'+String(index+1).padStart(2,'0')+'</span><div><div class="knowledge-item-top"><b>'+esc(fact.title)+'</b><div class="knowledge-item-actions"><button type="button" class="knowledge-delete-btn" data-demo-delete="'+index+'">'+appText('Poista','Ta bort','Delete')+'</button></div></div><small>'+esc(fact.category||appText('Yleinen','Allmänt','General'))+' · '+appText('vain kokeilussa','endast i demo','demo only')+'</small><p>'+esc(fact.answer)+'</p></div><span class="approved">✓</span></div>').join('')+(demoFacts.length>visibleFacts.length?'<div class="notice">'+esc(appText('Lisäksi '+(demoFacts.length-visibleFacts.length)+' muuta tietoa on botin käytössä tässä kokeilussa.','Dessutom används '+(demoFacts.length-visibleFacts.length)+' andra uppgifter av botten i demon.','The bot is also using '+(demoFacts.length-visibleFacts.length)+' additional imported items in this demo.'))+'</div>':'');
      list.querySelectorAll('[data-demo-delete]').forEach(button=>button.addEventListener('click',()=>{demoFacts.splice(Number(button.dataset.demoDelete),1);renderDemoKnowledge();}));
    };
    $('#knowledgeForm')?.addEventListener('submit',(event)=>{
      event.preventDefault();
      const form=new FormData(event.currentTarget);
      const title=String(form.get('title')||'').trim();
      const answer=String(form.get('answer')||'').trim();
      if(!title||!answer) return;
      demoFacts.push({title,answer,category:String(form.get('category')||'').trim()});
      event.currentTarget.reset();
      renderDemoKnowledge();
      const msg=$('#knowledgeMsg');
      if(msg) msg.innerHTML='<div class="notice success">'+appText('Vastaus lisättiin kokeilun tietopohjaan.','Svaret lades till i demodatabasen.','Answer added to the demo knowledge base.')+'</div>';
    });

    const previewFallbackFacts=(question)=>{
      // The full imported catalog is loaded server-side via demoImportId.
      // A browser-side fallback is intentionally small: sending 350 complete
      // product rows caused a 413 Payload Too Large error on iOS.
      const terms=[...new Set((String(question||'').toLowerCase().match(/[\\p{L}\\p{N}]{3,}/gu)||[]))].slice(0,14);
      const manual=demoFacts.filter(f=>f.sourceType!=='demo_import').slice(-24);
      const imported=demoFacts.filter(f=>f.sourceType==='demo_import')
        .map((fact,index)=>{
          const haystack=(String(fact.title||'')+' '+String(fact.category||'')+' '+String((fact.keywords||[]).join(' '))).toLowerCase();
          return {fact,index,score:terms.reduce((score,term)=>score+(haystack.includes(term)?1:0),0)};
        })
        .sort((a,b)=>b.score-a.score||a.index-b.index)
        .slice(0,32)
        .map(item=>item.fact);
      return [...manual,...imported].map(fact=>({
        key:String(fact.title||'').slice(0,120),
        answer:String(fact.answer||'').slice(0,650),
        category:String(fact.category||'').slice(0,64),
        keywords:(Array.isArray(fact.keywords)?fact.keywords:[]).slice(0,8).map(v=>String(v).slice(0,48)),
        sourceUrl:String(fact.sourceUrl||'').slice(0,350),
        sourceType:fact.sourceType
      }));
    };

    $('#previewForm')?.addEventListener('submit',async(event)=>{
      event.preventDefault();
      if(!demoProfile) return;
      const input=event.currentTarget.elements.question;
      const question=String(input?.value||'').trim();
      if(!question) return;
      const speechMessageLang = ['fi','sv','en'].includes(input.dataset.respondoVoiceLang)
        ? input.dataset.respondoVoiceLang : currentLang();
      delete input.dataset.respondoVoiceLang;
      const chat=$('#previewChat');
      chat?.insertAdjacentHTML('beforeend','<div class="preview-bubble user"></div>');
      if(chat?.lastElementChild) chat.lastElementChild.textContent=question;
      input.value='';
      chat?.insertAdjacentHTML('beforeend','<div class="preview-bubble bot preview-thinking">'+appText('Haetaan hyväksytyistä tiedoista…','Söker i godkänd information…','Searching approved information…')+'</div>');
      const bubble=chat?.lastElementChild;
      try{
        const values=Object.fromEntries(new FormData(demoProfile).entries());
        const result=await api('/api/public/demo-chat',{
          method:'POST',
          body:JSON.stringify({
            message:question,
            lang:speechMessageLang,
            publicDemo:true,
            demoImportId,
            profile:{
              companyName:appText('Kokeiluyritys','Demoföretag','Demo company'),
              greeting:values.greeting,
              tone:values.tone,
              pricing:values.pricing,
              hours:values.hours,
              phone:values.phone,
              email:values.email,
              services:values.services,
              serviceArea:values.serviceArea,
              address:values.address,
              website:values.website,
              quoteRequestUrl:values.quoteRequestUrl,
              bookingUrl:values.bookingUrl,
              notes:values.notes,
              // Inline fallback never sends more than 56 short rows. The
              // server restores the complete catalog using demoImportId.
              customFacts:previewFallbackFacts(question)
            },
            history:demoHistory.slice(-90)
          })
        });
        const replyLabel=(fi,sv,en)=>result.language==='fi'?fi:result.language==='sv'?sv:result.language==='en'?en:appText(fi,sv,en);
        if(bubble){
          bubble.classList.remove('preview-thinking');
          bubble.textContent=result.answer||appText('En löydä tähän vielä varmaa vastausta.','Jag hittar inget säkert svar på detta ännu.','I cannot find a reliable answer yet.');
          if(Array.isArray(result.branchChoices) && result.branchChoices.length){
            const names=result.branchChoices.filter(name=>typeof name==='string' && name.length>=2 && name.length<=65).slice(0,1000);
            const wrap=document.createElement('div');
            wrap.className='preview-branch-choices';
            wrap.setAttribute('role','group');
            wrap.setAttribute('aria-label',replyLabel('Valitse toimipiste','Välj butik','Choose a location'));
            const list=document.createElement('div');
            list.className='preview-branch-list';
            const draw=(value='')=>{
              list.replaceChildren();
              const needle=String(value).toLocaleLowerCase();
              const filtered=names.filter(name=>name.toLocaleLowerCase().includes(needle));
              for(const name of filtered.slice(0,18)){
                const button=document.createElement('button');
                button.type='button';button.textContent=name;
                button.addEventListener('click',()=>{
                  wrap.querySelectorAll('button').forEach(b=>{b.disabled=true;});
                  const form=document.querySelector('#previewForm');
                  const questionInput=form?.elements?.question;
                  if(questionInput && form){
                    questionInput.value=name;
                    form.requestSubmit();
                  }
                });
                list.appendChild(button);
              }
              if(!filtered.length){
                const empty=document.createElement('small');
                empty.textContent=replyLabel('Toimipistettä ei löytynyt','Ingen butik hittades','No matching location');
                list.appendChild(empty);
              }
            };
            if(names.length>12){
              const search=document.createElement('input');
              search.type='search';search.autocomplete='off';
              search.placeholder=replyLabel('Hae toimipistettä','Sök butik','Search locations');
              search.setAttribute('aria-label',search.placeholder);
              search.addEventListener('input',()=>draw(search.value));
              wrap.appendChild(search);
            }
            wrap.appendChild(list);
            draw();
            bubble.appendChild(wrap);
          }
          const hasProducts=appendPreviewProductCards(bubble,result.products,result.language||currentLang());
          const actions=(result.firstPartyRespondo===true?previewWithOwnerSubscribe(result.actions,question,currentLang()):(result.actions||[])).filter(action=>action?.url&&/^(?:https?:\/\/|tel:|mailto:)/i.test(action.url)&&(!hasProducts||action.type!=='product'));
          if(actions.length){
            const wrap=document.createElement('div');wrap.className='preview-actions';
            actions.forEach(action=>{const link=document.createElement('a');link.className='preview-action-link';link.href=action.url;if(/^https?:\/\//i.test(action.url)){link.target='_blank';link.rel='noopener noreferrer';}link.textContent=action.label||replyLabel('Avaa linkki','Öppna länken','Open link');wrap.appendChild(link);});
            bubble.appendChild(wrap);
          }
        }
        if(result.canLeaveContact||result.handoff) showPreviewLeadForm(chat,question,result.language||currentLang());
        demoHistory.push({question,answer:result.answer||''});
        if(demoHistory.length>90) demoHistory.splice(0,demoHistory.length-90);
      }catch(error){
        if(bubble){bubble.classList.remove('preview-thinking');bubble.textContent=error.message||appText('Vastaaminen epäonnistui.','Det gick inte att svara.','Reply failed.');}
      }
      if(chat) chat.scrollTop=chat.scrollHeight;
    });

    // Keep every account-only action visible exactly where a paid user sees it,
    // but prevent the public demo from calling authenticated mutation endpoints.
    document.querySelectorAll('#app .dashboard-simple-shell form').forEach((form)=>{
      if(['businessProfileForm','knowledgeForm','previewForm'].includes(form.id)) return;
      form.addEventListener('submit',(event)=>event.preventDefault());
    });
    ['billingPortal','connectStripeBusiness','connectGoogleCalendar','disconnectGoogleCalendar','supportAgentForm'].forEach((id)=>{
      const el=document.getElementById(id);
      if(!el) return;
      el.addEventListener('click',(event)=>{event.preventDefault();});
      if(el.tagName==='A') el.removeAttribute('href');
      el.setAttribute('title',appText('Käytettävissä tilauksen jälkeen','Tillgängligt efter beställning','Available after subscribing'));
    });

    refreshDemoIdentity();
    renderDemoKnowledge();
  }

  if (path === '/kirjaudu') {
    const resetToken=new URLSearchParams(location.search).get('reset') || '';
    const resetToggle=$('#showPasswordReset');
    const resetRequestPanel=$('#passwordResetRequestPanel');
    const resetConfirmPanel=$('#passwordResetConfirmPanel');
    const resetEmail=$('#resetEmail');
    const requestReset=$('#requestPasswordReset');
    const confirmReset=$('#confirmPasswordReset');

    if(resetToken && resetConfirmPanel){
      resetConfirmPanel.hidden=false;
      resetToggle?.setAttribute('aria-expanded','true');
      $('#resetNewPassword')?.focus();
    }

    resetToggle?.addEventListener('click',()=>{
      if(resetToken && resetConfirmPanel){
        resetConfirmPanel.hidden=!resetConfirmPanel.hidden;
        resetToggle.setAttribute('aria-expanded',String(!resetConfirmPanel.hidden));
        return;
      }
      if(!resetRequestPanel) return;
      const opening=resetRequestPanel.hidden;
      resetRequestPanel.hidden=!opening;
      resetToggle.setAttribute('aria-expanded',String(opening));
      if(opening){
        const loginEmail=$('#login')?.elements?.email?.value || '';
        if(resetEmail && !resetEmail.value && loginEmail.includes('@')) resetEmail.value=loginEmail;
        resetEmail?.focus();
      }
    });

    requestReset?.addEventListener('click',async()=>{
      const msg=$('#passwordResetRequestMsg');
      const email=String(resetEmail?.value || '').trim();
      if(!email){
        if(msg) msg.innerHTML='<div class="notice error">'+appText('Anna sähköpostiosoitteesi.','Ange din e-postadress.','Enter your email address.')+'</div>';
        return;
      }
      const original=requestReset.innerHTML;
      requestReset.disabled=true;
      requestReset.innerHTML=appText('Lähetetään…','Skickar…','Sending…');
      try{
        const result=await api('/api/auth/password-reset/request',{method:'POST',body:JSON.stringify({email})});
        if(msg) msg.innerHTML='<div class="notice success">'+esc(result.message || appText('Jos sähköpostilla löytyy tili, palautuslinkki lähetetään.','Om ett konto finns för e-postadressen skickas en återställningslänk.','If an account exists for that email, a reset link will be sent.'))+'</div>';
      }catch(err){
        if(msg) msg.innerHTML='<div class="notice error">'+esc(err.message)+'</div>';
      }finally{
        requestReset.disabled=false;
        requestReset.innerHTML=original;
      }
    });

    confirmReset?.addEventListener('click',async()=>{
      const msg=$('#passwordResetConfirmMsg');
      const newPassword=String($('#resetNewPassword')?.value || '');
      const confirmPassword=String($('#resetConfirmPassword')?.value || '');
      if(!customerPasswordValid(newPassword)){
        if(msg) msg.innerHTML='<div class="notice error">'+customerPasswordPolicyMessage()+'</div>';
        return;
      }
      if(newPassword !== confirmPassword){
        if(msg) msg.innerHTML='<div class="notice error">'+appText('Salasanat eivät täsmää.','Lösenorden matchar inte.','Passwords do not match.')+'</div>';
        return;
      }
      const original=confirmReset.innerHTML;
      confirmReset.disabled=true;
      confirmReset.innerHTML=appText('Tallennetaan…','Sparar…','Saving…');
      try{
        await api('/api/auth/password-reset/confirm',{method:'POST',body:JSON.stringify({token:resetToken,newPassword})});
        location.href='/kirjaudu?password_reset=1';
      }catch(err){
        if(msg) msg.innerHTML='<div class="notice error">'+esc(err.message)+'</div>';
        confirmReset.disabled=false;
        confirmReset.innerHTML=original;
      }
    });

    const toggle=$('#showAgentLogin'),panel=$('#agentLoginPanel'),submit=$('#submitAgentLogin');
    toggle?.addEventListener('click',()=>{
      const opening=panel.hidden;
      panel.hidden=!opening;
      toggle.setAttribute('aria-expanded',String(opening));
      if(opening) $('#agentUsername')?.focus();
    });
    const doAgentLogin=async()=>{
      const username=$('#agentUsername')?.value.trim()||'';
      const password=$('#agentPassword')?.value||'';
      const msg=$('#agentLoginMsg');
      if(!username||!password){msg.textContent=appText('Anna käyttäjänimi ja salasana.','Ange användarnamn och lösenord.','Enter username and password.');return;}
      submit.disabled=true;msg.textContent='';
      try{
        await api('/api/auth/agent-login',{method:'POST',body:JSON.stringify({username,password})});
        location.href='/app';
      }catch(e){msg.textContent=e.message;submit.disabled=false;}
    };
    submit?.addEventListener('click',doAgentLogin);
    $('#agentPassword')?.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();doAgentLogin();}});
  }

  if (path === '/tilaus') {
    const oauthProvider = new URLSearchParams(location.search).get('oauth');
    if (oauthProvider) {
      api('/api/auth/oauth-profile')
        .then((profile) => {
          const form = $('#signup');
          if (!form) return;
          if (profile.name && !form.elements.fullName.value) form.elements.fullName.value = profile.name;
          form.elements.email.value = profile.email || '';
          form.elements.email.readOnly = true;
          form.elements.email.classList.add('oauth-locked');
          form.dataset.oauthVerified = 'true';
          // The server restores the code from an HTTP-only OAuth handoff cookie.
          // This also survives www -> apex redirects, unlike sessionStorage.
          if (profile.referralCode && !form.elements.referralCode?.value) {
            form.elements.referralCode.value = profile.referralCode;
            form.elements.referralCode.dispatchEvent(new Event('input', {bubbles:true}));
          }
          const passwordField = $('#signupPasswordField');
          if (passwordField) passwordField.hidden = true;
          if (form.elements.password) form.elements.password.required = false;
          const badge = document.createElement('div');
          badge.className = 'oauth-connected';
          const providerName = profile.provider === 'apple' ? 'Apple' : 'Google';
          badge.textContent = providerName + ' · ' + appText('tili yhdistetty','konto anslutet','account connected') + ' · ' + profile.email;
          form.querySelector('.formgrid')?.before(badge);
        })
        .catch(() => {});
    }

    const signupForm = $('#signup');
    let trialDraft=null;
    try{trialDraft=readTrialDraft(sessionStorage)}catch{}
    if(trialDraft&&signupForm){
      const summary=document.createElement('div');summary.className='notice';summary.style.cssText='display:flex;align-items:center;gap:12px;flex-wrap:wrap';
      const image=document.createElement('img');if(trialDraft.avatar.startsWith('data:image/')){image.src=trialDraft.avatar;image.alt='';image.width=image.height=44;image.style.cssText='border-radius:50%;object-fit:contain';summary.append(image)}
      const label=document.createElement('span');label.textContent=appText('Oma avustajasi siirtyy tilille: ','Din assistent följer med till kontot: ','Your assistant carries over: ')+trialDraft.name+' · '+new URL(trialDraft.website).hostname;summary.append(label);
      const note=document.createElement('small');note.textContent=appText('Haetut tiedot odottavat hyväksyntääsi.','Importerade uppgifter väntar på ditt godkännande.','Imported facts await your approval.');summary.append(note);
      const remove=document.createElement('button');remove.type='button';remove.className='btn secondary';remove.textContent=appText('Poista','Ta bort','Remove');remove.addEventListener('click',()=>{trialDraft=null;try{clearTrialDraft(sessionStorage)}catch{}summary.remove()});summary.append(remove);signupForm.querySelector('.formgrid')?.before(summary);
      if(!signupForm.elements.companyName.value)signupForm.elements.companyName.value=trialDraft.companyName||new URL(trialDraft.website).hostname;
    }
    const signupPlan = signupForm?.elements?.plan;
    const signupReferral = signupForm?.elements?.referralCode;
    const referralHint = $('#referralHint');
    const syncReferralField = () => {
      if (!signupReferral || !signupPlan) return;
      const monthly = String(signupPlan.value || '').endsWith('_monthly');
      // Keep annual plans available for the private founder code.
      signupReferral.disabled = false;
      if (referralHint) {
        const entered = String(signupReferral.value || '').trim();
        referralHint.textContent = xmasCheckoutNotice(signupPlan.value, entered) || (entered
          ? appText('Koodi tarkistetaan tilauksen yhteydessä. Tavalliset suosittelukoodit käyvät kuukausitilaukseen; kampanjakoodien ehdot voivat poiketa.','Koden kontrolleras vid beställning. Vanliga rekommendationskoder gäller månadsabonnemang; kampanjer kan ha andra villkor.','The code is verified during checkout. Standard referral codes apply to monthly billing; other promotions may have different terms.')
          : monthly
            ? appText('Tavallisella suosittelukoodilla saat 20 % pois ensimmäisestä maksullisesta kuukaudesta.','En vanlig rekommendationskod ger 20 % rabatt på den första betalda månaden.','A standard referral code gives 20% off your first paid month.')
            : appText('Tavalliset suosittelukoodit käyvät vain kuukausitilaukseen.','Vanliga rekommendationskoder gäller bara månadsabonnemang.','Standard referral codes are valid for monthly subscriptions only.'));
      }
      const switchLink=signupForm.querySelector('.signup-change-plan');
      if(switchLink){
        const target=new URL(switchLink.getAttribute('href'),location.origin);
        if(String(signupReferral.value||'').trim().toUpperCase()==='XMAS26')target.searchParams.set('ref','XMAS26');
        else target.searchParams.delete('ref');
        switchLink.setAttribute('href',target.pathname+target.search);
      }
    };
    signupReferral?.addEventListener('input', syncReferralField);
    signupPlan?.addEventListener('change', syncReferralField);
    syncReferralField();
    // Preserve the selected plan (including annual billing) across the Google OAuth redirect.
    const syncGoogleSignupPlan = () => {
      const googleLink = signupForm?.querySelector('.social-auth-btn[href*="/api/auth/oauth/google/start"]');
      if (!googleLink || !signupPlan) return;
      const url = new URL(googleLink.getAttribute('href'), location.origin);
      url.searchParams.set('plan',signupPlan.value);
      url.searchParams.set('lang',currentLang());
      const selectedReferral = String(signupReferral?.value || '').trim().toUpperCase();
      // Preserve any customer-entered referral through Google sign-up, not just campaign codes.
      if (selectedReferral) url.searchParams.set('ref', selectedReferral);
      else url.searchParams.delete('ref');
      googleLink.setAttribute('href',url.pathname + url.search);
    };
    signupReferral?.addEventListener('input',syncGoogleSignupPlan);
    signupPlan?.addEventListener('change',syncGoogleSignupPlan);
    syncGoogleSignupPlan();

    const signupSubmitButton = signupForm?.querySelector('button[type="submit"]');
    const signupSubmitOriginal = signupSubmitButton?.innerHTML || '';
    const verifyPanel = $('#signupVerifyPanel');
    const verifyCodeInput = $('#signupVerifyCode');
    const verifyMessage = $('#signupVerifyMsg');
    // Dedicated verification step: preserve the signup form behind a full-screen view.
    const verifyScreen = document.createElement('section');
    verifyScreen.id = 'signupVerifyScreen';
    verifyScreen.setAttribute('role', 'dialog');
    verifyScreen.setAttribute('aria-modal', 'true');
    verifyScreen.setAttribute('aria-labelledby', 'signupVerifyTitle');
    verifyScreen.hidden = true;
    verifyScreen.innerHTML = '<div class="signup-verify-card"><div class="signup-verify-mark" aria-hidden="true">✉</div></div>';
    const verifyCard = verifyScreen.firstElementChild;
    verifyPanel?.querySelector('h3')?.setAttribute('id','signupVerifyTitle');
    if (verifyPanel) { verifyCard.appendChild(verifyPanel); document.body.appendChild(verifyScreen); }
    const verificationStep = (open) => {
      verifyScreen.hidden = !open;
      if (verifyPanel) { verifyPanel.hidden = !open; verifyPanel.style.display = open ? 'block' : 'none'; }
      document.body.classList.toggle('signup-verifying', open);
      if (open) { window.scrollTo(0,0); verifyCodeInput?.focus(); }
    };
    let requestedSignupEmail = '';
    let verifiedSignupEmail = '';
    // Freeze the selected signup language for both verification and the welcome email.
    // The server persists this value as users.preferred_language.
    let signupLanguage = currentLang();
    const signupEmail = () => String(signupForm?.elements?.email?.value || '').trim().toLowerCase();
    const validateSignupPromotion = () => {
      const code=String(signupReferral?.value||'').trim().toUpperCase();
      if(code!=='XMAS26' || ['respondo_monthly','respondo_yearly'].includes(signupPlan?.value))return true;
      $('#msg').innerHTML='<div class="notice error">'+esc(xmasCheckoutNotice(signupPlan?.value,code))+'</div>';
      signupReferral?.focus();
      return false;
    };
    const startSignupCheckout = async () => {
      if(!validateSignupPromotion()) return;
      const form = new FormData(signupForm);
      if (signupSubmitButton) {
        signupSubmitButton.disabled = true;
        signupSubmitButton.innerHTML = appText('Avataan maksusivua…','Öppnar betalningssidan…','Opening payment page…');
      }
      try {
        const setupImageToken=await uploadSetupImage(form);
        const result = await api('/api/auth/start-checkout', {
          method:'POST',
          body:JSON.stringify({
            fullName:form.get('fullName'),
            email:form.get('email'),
            companyName:form.get('companyName'),
            businessId:form.get('businessId'),
            billingCountry:form.get('billingCountry'),
            billingState:form.get('billingState'),
            password:form.get('password'),
            plan:form.get('plan'),
            setupService:form.get('setupService')==='1',
            setupWebsite:String(form.get('setupWebsite') || '').trim(),
            setupImageToken,
            setupGreeting:String(form.get('setupGreeting')||'').trim(),
            referralCode:form.get('referralCode'),
            acceptedTerms:!!form.get('terms'),
            dpaVersion:form.get('terms') ? DPA_VERSION : null,
            businessPurchase:!!form.get('terms'),
            ownerTestAccessToken:String(form.get('ownerTestAccessToken') || ''),
            language:signupLanguage,
            ...(trialDraft?{cinematicTrial:trialDraft}:{}),
          }),
        });
        try{clearTrialDraft(sessionStorage)}catch{}
        location.href = result.url;
      } catch (err) {
        if (signupSubmitButton) {
          signupSubmitButton.disabled = false;
          signupSubmitButton.innerHTML = signupSubmitOriginal;
        }
        $('#msg').innerHTML = `<div class="notice error">${esc(checkoutSignupErrorMessage(err))}</div>`;
      }
    };
    const requestSignupVerification = async () => {
      const email = signupEmail();
      const sent = await api('/api/auth/email-verification/request',{
        method:'POST',body:JSON.stringify({email,language:signupLanguage})
      });
      requestedSignupEmail = email;
      verifiedSignupEmail = '';
      verificationStep(true);
      $('#signupVerifyInfo').textContent = appText(
        'Lähetimme kuusinumeroisen vahvistuskoodin osoitteeseen ' + sent.email + '. Tarkista myös roskaposti.',
        'Vi har skickat en sexsiffrig kod till ' + sent.email + '. Kontrollera även skräpposten.',
        'We sent a six-digit code to ' + sent.email + '. Check your spam folder too.'
      );
      verifyMessage.textContent = '';
      verifyCodeInput.value = '';
      signupForm.elements.email.readOnly = true;
      if (signupSubmitButton) signupSubmitButton.hidden = true;
      verifyCodeInput.focus();
    };
    signupForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      signupLanguage = currentLang();
      $('#msg').innerHTML = '';
      if(!validateSignupPromotion()) return;
      if (!['FI','US'].includes(String(signupForm.elements.billingCountry?.value || ''))) {
        $('#msg').innerHTML='<div class="notice error">'+esc(billingCountryNotice())+'</div>';
        return;
      }
      if (!cfg.emailVerificationAvailable || signupForm.dataset.oauthVerified === 'true' || verifiedSignupEmail === signupEmail()) {
        await startSignupCheckout();
        return;
      }
      if (signupSubmitButton) signupSubmitButton.disabled = true;
      try {
        await requestSignupVerification();
      } catch (err) {
        $('#msg').innerHTML = `<div class="notice error">${esc(checkoutSignupErrorMessage(err))}</div>`;
      } finally {
        if (signupSubmitButton) signupSubmitButton.disabled = false;
      }
    });
    $('#signupVerifyConfirm')?.addEventListener('click',async () => {
      const code = String(verifyCodeInput.value || '').trim();
      if (!/^\d{6}$/.test(code)) {
        verifyMessage.textContent = appText('Syötä kuusinumeroinen koodi.','Ange en sexsiffrig kod.','Enter the six-digit code.');
        return;
      }
      const button=$('#signupVerifyConfirm');
      button.disabled = true;
      verifyMessage.textContent = '';
      try {
        await api('/api/auth/email-verification/confirm',{
          method:'POST',body:JSON.stringify({email:requestedSignupEmail,code})
        });
        verifiedSignupEmail = requestedSignupEmail;
        verificationStep(false);
        if (signupSubmitButton) signupSubmitButton.hidden = false;
        await startSignupCheckout();
      } catch (err) {
        verifyMessage.textContent = err.message;
      } finally {
        button.disabled = false;
      }
    });
    verifyCodeInput?.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        $('#signupVerifyConfirm')?.click();
      }
    });
    $('#signupVerifyResend')?.addEventListener('click',async () => {
      const button=$('#signupVerifyResend');
      button.disabled = true;
      try {
        await requestSignupVerification();
        verifyMessage.textContent = appText('Uusi koodi lähetetty.','En ny kod har skickats.','A new code has been sent.');
      } catch(err) {
        verifyMessage.textContent=err.message;
      } finally {
        button.disabled=false;
      }
    });
    $('#signupVerifyChange')?.addEventListener('click',() => {
      requestedSignupEmail = '';
      verifiedSignupEmail = '';
      verificationStep(false);
      signupForm.elements.email.readOnly = false;
      if (signupSubmitButton) signupSubmitButton.hidden = false;
      signupForm.elements.email.focus();
    });
  }

  if (path === '/kirjaudu') {
    document.querySelectorAll('a[href^="/api/auth/oauth/google/start?flow=login"]').forEach(a=>a.addEventListener('click',()=>{try{sessionStorage.setItem('respondo-portal',String(Date.now()))}catch{}}));
    $('#login')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      const button = e.currentTarget.querySelector('button[type="submit"]');
      const original = button.innerHTML;
      button.disabled = true;
      button.innerHTML = appText('Kirjaudutaan sisään…','Loggar in…','Signing in…');
      $('#msg').innerHTML = '';
      try {
        await api('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email: form.get('email'), password: form.get('password'), language: currentLang() }),
        });
        try{sessionStorage.setItem('respondo-portal',String(Date.now()))}catch{}
        location.href = '/app';
      } catch (err) {
        button.disabled = false;
        button.innerHTML = original;
        $('#msg').innerHTML = `<div class="notice error">${esc(err.message)}</div>`;
      }
    });
  }

  if (path === '/app') {
    const setupJobs=$('#setupServiceAdminList');
    const refreshSetupJobs=async()=>{
      if(!setupJobs)return;
      setupJobs.textContent=appText('Haetaan käyttöönottotöitä…','Hämtar installationer…','Loading setup jobs…');
      try{
        const result=await api('/api/app/internal/setup-service-requests');
        const requests=Array.isArray(result.requests)?result.requests:[];
        setupJobs.innerHTML=requests.length?requests.map((job)=>{
          const done=job.status==='ready';
          const state=done
            ? appText('Luovutus vahvistettu','Överlämning bekräftad','Handover confirmed')
            : job.status==='credentials_created'
              ? appText('Tunnukset tallennettu · lähetä henkilökohtaisesti','Uppgifter sparade · skicka personligen','Credentials saved · send personally')
              : appText('Odottaa käyttöönottotyötä','Väntar på installation','Awaiting setup');
          return '<article class="setup-service-admin-job">'+
            '<div><strong>'+esc(job.company_name||'')+'</strong>'+
            '<a href="'+esc(job.website_url||'')+'" rel="noopener noreferrer" target="_blank">'+esc(job.website_url||'')+'</a>'+
            '<small>'+esc(job.email||'')+'</small><small>'+esc(state)+'</small></div>'+
            (done?'':'<a class="btn dashboard-action" href="/trafic#setup-orders">'+appText('Avaa käyttöönottotyö','Öppna installationsarbete','Open setup job')+'</a>')+
          '</article>';
        }).join(''):'<p>'+appText('Ei käyttöönottotilauksia.','Inga installationsbeställningar.','No setup requests yet.')+'</p>';
      }catch(error){
        setupJobs.textContent=error.message||appText('Töiden lataus epäonnistui.','Det gick inte att läsa in jobben.','Could not load setup jobs.');
      }
    };
    $('#refreshSetupServiceJobs')?.addEventListener('click',refreshSetupJobs);
    if(setupJobs) refreshSetupJobs();
    const premiumMoreButton = $('#premiumMobileMoreButton');
    const premiumMoreSheet = $('#premiumMobileMoreSheet');
    const closePremiumMore = (restoreFocus=false) => {
      if (!premiumMoreSheet) return;
      const wasVisible = !premiumMoreSheet.hidden;
      premiumMoreSheet.hidden=true;
      premiumMoreButton?.setAttribute('aria-expanded','false');
      document.body.classList.remove('premium-more-open');
      if (wasVisible && restoreFocus) premiumMoreButton?.focus();
    };
    premiumMoreButton?.addEventListener('click', () => {
      const opening=Boolean(premiumMoreSheet?.hidden);
      if (!premiumMoreSheet) return;
      premiumMoreSheet.hidden=!opening;
      premiumMoreButton.setAttribute('aria-expanded', String(opening));
      document.body.classList.toggle('premium-more-open',opening);
      if(opening) premiumMoreSheet.querySelector('[data-dashboard-nav]')?.focus();
    });
    $('#premiumMobileMoreClose')?.addEventListener('click',()=>closePremiumMore(true));
    premiumMoreSheet?.querySelector('[data-more-backdrop]')?.addEventListener('click',()=>closePremiumMore(true));
    premiumMoreSheet?.querySelectorAll('[data-dashboard-nav]').forEach(button=>button.addEventListener('click',()=>closePremiumMore()));
    document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!premiumMoreSheet?.hidden)closePremiumMore(true);});
    const syncPremiumMoreActive=(view)=>premiumMoreButton?.classList.toggle('active',['automation','install','account'].includes(view));
    const dashboardSelect = $('#dashboardSectionSelect');
    const workspaceSwitcher = $('#workspaceSwitcher');
    const workspaceModal = $('#workspaceModal');
    const openWorkspaceModal = () => {
      if (!workspaceModal) return;
      workspaceModal.removeAttribute('hidden');
      document.body.classList.add('workspace-modal-open');
      requestAnimationFrame(() => workspaceModal.querySelector('input[name="companyName"]')?.focus());
    };
    const closeWorkspaceModal = () => {
      if (!workspaceModal) return;
      workspaceModal.setAttribute('hidden','');
      document.body.classList.remove('workspace-modal-open');
    };

    workspaceSwitcher?.addEventListener('change', async () => {
      const tenantId=workspaceSwitcher.value;
      if(!tenantId) return;
      workspaceSwitcher.disabled=true;
      try {
        await api('/api/app/workspaces/switch',{
          method:'POST',
          body:JSON.stringify({tenantId})
        });
        location.href='/app';
      } catch(err) {
        workspaceSwitcher.disabled=false;
        alert(err.message || appText('Yrityksen vaihtaminen epäonnistui.','Det gick inte att byta företag.','Failed to switch company.'));
      }
    });

    $('#workspaceAddButton')?.addEventListener('click',openWorkspaceModal);
    $('#workspaceAddButtonAccount')?.addEventListener('click',openWorkspaceModal);
    document.querySelectorAll('.workspace-row-switch').forEach((button)=>{
      button.addEventListener('click',async()=>{
        const tenantId=button.dataset.workspaceId;
        if(!tenantId) return;
        button.disabled=true;
        try{
          await api('/api/app/workspaces/switch',{method:'POST',body:JSON.stringify({tenantId})});
          location.href='/app';
        }catch(err){
          button.disabled=false;
          alert(err.message || appText('Yrityksen vaihtaminen epäonnistui.','Det gick inte att byta företag.','Failed to switch company.'));
        }
      });
    });
    // Destructive actions always require an explicit password confirmation.
    const deletionModal=$('#deleteModal');
    const deletionForm=$('#deleteConfirmForm');
    let deletionTarget=null;
    let deletionBusy=false;
    const closeDeletionModal=()=>{
      if(deletionBusy || !deletionModal) return;
      deletionModal.setAttribute('hidden','');
      document.body.classList.remove('deletion-modal-open');
      deletionTarget=null;
      deletionForm?.reset();
    };
    const openDeletionModal=(target)=>{
      if(!deletionModal || !deletionForm) return;
      deletionTarget=target;
      deletionForm.reset();
      const account=target.kind==='account';
      const lastCompany=!account && document.querySelectorAll('.workspace-delete-trigger').length===1;
      const emailField=$('#deleteEmailField');
      emailField?.toggleAttribute('hidden',!account);
      const emailInput=deletionForm.elements.email;
      if(emailInput) {emailInput.disabled=!account;emailInput.required=account;}
      $('#deleteModalTitle').textContent=account
        ? appText('Poista Respondo-käyttäjä','Radera Respondo-kontot','Delete Respondo account')
        : appText('Poista yritys: ','Radera företag: ','Delete company: ')+target.name;
      $('#deleteModalDescription').textContent=account
        ? appText('Tämä peruuttaa heti KAIKKI yritystesi tilaukset ja poistaa kaikki yritysten tiedot, botit, keskustelut sekä koko käyttäjätilin pysyvästi. Vahvista kirjoittamalla kirjautumissähköpostisi ja nykyinen salasanasi.','Detta avslutar ALLA abonnemang omedelbart och tar bort alla företagsuppgifter, bottar, konversationer och kontot permanent. Bekräfta med din inloggningsadress och ditt lösenord.','This immediately cancels ALL subscriptions and permanently deletes all company data, bots, conversations and the entire user account. Enter your login email and current password.')
        : lastCompany
          ? appText('Tämä on viimeinen yrityksesi. Poisto peruuttaa kaikki jäljellä olevat tilaukset, poistaa botin, yrityksen tiedot ja keskustelut sekä koko Respondo-käyttäjätilisi. Kirjautumissähköposti vapautuu uudelle rekisteröitymiselle. Toimintoa ei voi perua. Vahvista nykyisellä salasanallasi.','Detta är ditt sista företag. Raderingen avslutar alla återstående abonnemang och tar bort botten, företagets data, konversationer och hela ditt Respondo-konto. E-postadressen kan sedan användas för en ny registrering. Åtgärden kan inte ångras. Bekräfta med ditt lösenord.','This is your last company. Deletion cancels all remaining subscriptions and permanently removes the bot, company data, conversations and your entire Respondo login. Your email address will be available for a new registration. This cannot be undone. Confirm with your current password.')
          : appText('Tämä peruuttaa tämän yrityksen tilauksen heti ja poistaa sen botin, tiedot, keskustelut ja asiakaspalvelijat pysyvästi. Muut yrityksesi ja käyttäjätilisi säilyvät. Vahvista nykyisellä salasanallasi.','Företagets abonnemang avslutas omedelbart och dess bot, uppgifter, konversationer och medarbetare raderas permanent. Dina andra företag och ditt konto påverkas inte. Bekräfta med ditt lösenord.','This immediately cancels this company subscription and permanently deletes its bot, data, conversations and agents. Your other companies and login remain. Confirm with your current password.');
      const msg=$('#deleteConfirmMsg');
      if(msg) msg.textContent='';
      deletionModal.removeAttribute('hidden');
      document.body.classList.add('deletion-modal-open');
      requestAnimationFrame(()=>deletionForm.elements[account?'email':'password']?.focus());
    };
    document.querySelectorAll('.workspace-delete-trigger').forEach(button=>{
      button.addEventListener('click',()=>openDeletionModal({
        kind:'workspace',
        tenantId:button.dataset.workspaceId,
        name:button.dataset.workspaceName||''
      }));
    });
    $('#deleteAccountTrigger')?.addEventListener('click',()=>openDeletionModal({kind:'account'}));
    $('#deleteModalBackdrop')?.addEventListener('click',closeDeletionModal);
    $('#deleteModalClose')?.addEventListener('click',closeDeletionModal);
    $('#deleteCancel')?.addEventListener('click',closeDeletionModal);
    document.addEventListener('keydown',(e)=>{if(e.key==='Escape' && deletionModal && !deletionModal.hasAttribute('hidden')) closeDeletionModal();});
    deletionForm?.addEventListener('submit',async(e)=>{
      e.preventDefault();
      if(deletionBusy || !deletionTarget) return;
      const target=deletionTarget;
      const button=$('#deleteConfirmSubmit');
      const msg=$('#deleteConfirmMsg');
      deletionBusy=true;
      button.disabled=true;
      const original=button.textContent;
      button.textContent=appText('Poistetaan…','Raderar…','Deleting…');
      if(msg) msg.textContent='';
      try{
        const result=await api(target.kind==='account'
          ? '/api/app/account'
          : '/api/app/workspaces/'+encodeURIComponent(target.tenantId),{
          method:'DELETE',
          body:JSON.stringify({
            email:String(deletionForm.elements.email?.value||'').trim(),
            password:String(deletionForm.elements.password?.value||''),
          }),
        });
        if(target.kind==='workspace'){
          try{localStorage.removeItem('respondo-installed-'+target.tenantId);}catch{}
        }
        if(target.kind==='account' || result.accountDeleted===true){
          location.replace('/?account_deleted=1');
        }else{
          location.replace('/app?section=account&company_deleted=1');
        }
      }catch(err){
        if(msg) msg.textContent=err.message||appText('Poisto epäonnistui.','Raderingen misslyckades.','Deletion failed.');
        button.disabled=false;
        button.textContent=original;
        deletionBusy=false;
      }
    });
    $('#workspaceModalClose')?.addEventListener('click',closeWorkspaceModal);
    $('#workspaceModalBackdrop')?.addEventListener('click',closeWorkspaceModal);

    const workspaceAddForm=$('#workspaceAddForm');
    const workspaceReferralCode=$('#workspaceReferralCode');
    const workspaceReferralHint=$('#workspaceReferralHint');
    const syncWorkspaceReferral=()=>{
      if(!workspaceAddForm || !workspaceReferralCode) return;
      const plan=String(new FormData(workspaceAddForm).get('plan')||'basic_monthly');
      const monthly=plan.endsWith('_monthly');
      // Standard referrals remain monthly-only; owner promo supports annual too.
      workspaceReferralCode.disabled=false;
      if(workspaceReferralHint){
        workspaceReferralHint.textContent=monthly
          ? appText('Voimassa oleva koodi antaa 20 % pois ensimmäisestä maksullisesta kuukaudesta. Vain kuukausitilaukseen.','En giltig kod ger 20 % rabatt på den första betalda månaden. Endast för månadsabonnemang.','A valid code gives 20% off the first paid month. Monthly plan only.')
          : appText('Suosittelualennus toimii vain kuukausitilauksessa.','Rekommendationsrabatten gäller endast månadsabonnemang.','The referral discount only applies to the monthly plan.');
      }
    };
    workspaceAddForm?.querySelectorAll('input[name="plan"]').forEach((radio)=>radio.addEventListener('change',syncWorkspaceReferral));
    syncWorkspaceReferral();

    $('#emptyWorkspaceForm')?.addEventListener('submit',async(event)=>{
      event.preventDefault();
      const form=event.currentTarget;
      const button=form.querySelector('button[type="submit"]');
      const msg=$('#emptyWorkspaceMsg');
      const fd=new FormData(form);
      if(!['FI','US'].includes(String(fd.get('billingCountry')||'').toUpperCase())){
        if(msg) msg.innerHTML='<div class="notice error">'+esc(billingCountryNotice())+'</div>';
        return;
      }
      const original=button.textContent;
      button.disabled=true;
      button.textContent=appText('Avataan maksua…','Öppnar betalning…','Opening checkout…');
      if(msg) msg.textContent='';
      try{
        const setupImageToken=await uploadSetupImage(fd);
        const result=await api('/api/app/workspaces/checkout',{
          method:'POST',
          body:JSON.stringify({
            companyName:String(fd.get('companyName')||'').trim(),
            businessId:String(fd.get('businessId')||'').trim(),
            billingCountry:String(fd.get('billingCountry')||'').trim(),
            billingState:String(fd.get('billingState')||'').trim(),
            plan:String(fd.get('plan')||'basic_monthly'),
            setupService:fd.get('setupService')==='1',
            setupWebsite:String(fd.get('setupWebsite') || '').trim(),
            setupImageToken,
            setupGreeting:String(fd.get('setupGreeting')||'').trim(),
            referralCode:String(fd.get('referralCode')||'').trim(),
            acceptedTerms:fd.get('acceptedTerms')==='on',
            dpaVersion:fd.get('acceptedTerms')==='on' ? DPA_VERSION : null,
            businessPurchase:fd.get('acceptedTerms')==='on',
          }),
        });
        if(!result?.url) throw new Error(appText('Maksusivua ei voitu avata.','Betalningssidan kunde inte öppnas.','Could not open checkout.'));
        location.href=result.url;
      }catch(err){
        button.disabled=false;
        button.textContent=original;
        if(msg) msg.textContent=err.message||appText('Yritä uudelleen.','Försök igen.','Try again.');
      }
    });
    $('#workspaceAddForm')?.addEventListener('submit',async(event)=>{
      event.preventDefault();
      const form=event.currentTarget;
      const button=form.querySelector('button[type="submit"]');
      const msg=$('#workspaceAddMsg');
      const fd=new FormData(form);
      if(!['FI','US'].includes(String(fd.get('billingCountry')||'').toUpperCase())){
        if(msg) msg.innerHTML='<div class="notice error">'+esc(billingCountryNotice())+'</div>';
        return;
      }
      const original=button.innerHTML;
      button.disabled=true;
      button.innerHTML=appText('Avataan maksua…','Öppnar betalning…','Opening checkout…');
      if(msg) msg.innerHTML='';
      try {
        const setupImageToken=await uploadSetupImage(fd);
        const result=await api('/api/app/workspaces/checkout',{
          method:'POST',
          body:JSON.stringify({
            companyName:String(fd.get('companyName')||'').trim(),
            businessId:String(fd.get('businessId')||'').trim(),
            billingCountry:String(fd.get('billingCountry')||'').trim(),
            billingState:String(fd.get('billingState')||'').trim(),
            plan:String(fd.get('plan')||'basic_monthly'),
            setupService:fd.get('setupService')==='1',
            setupWebsite:String(fd.get('setupWebsite') || '').trim(),
            setupImageToken,
            setupGreeting:String(fd.get('setupGreeting')||'').trim(),
            referralCode:String(fd.get('referralCode')||'').trim(),
            acceptedTerms:fd.get('acceptedTerms')==='on',
            dpaVersion:fd.get('acceptedTerms')==='on' ? DPA_VERSION : null,
            businessPurchase:fd.get('acceptedTerms')==='on'
          })
        });
        if(!result?.url) throw new Error(appText('Maksusivua ei saatu avattua.','Betalningssidan kunde inte öppnas.','Could not open checkout.'));
        location.href=result.url;
      } catch(err) {
        button.disabled=false;
        button.innerHTML=original;
        if(msg) msg.innerHTML='<div class="notice error">'+esc(err.message)+'</div>';
      }
    });
    const validDashboardViews = new Set(['overview','setup','answers','customers','calendar','automation','install','account']);
    const targetViewMap = {
      'overview':'overview',
      'business-profile':'setup',
      'live-preview':'setup',
      'knowledge':'answers',
      'unanswered':'answers',
      'conversations':'customers',
      'leads':'customers',
      'calendar-view':'calendar',
      'booking-calendar':'calendar',
      'actions2':'automation',
      'integrations':'automation',
      'install':'install',
      'referral':'account',
      'billing':'account',
    };
    const dashboardViewMeta = {
      overview:{ eyebrow:'RESPONDO OS', title:appText('Yleiskatsaus','Översikt','Overview') },
      setup:{ eyebrow:appText('HALLINTA','KONTROLL','CONTROL'), title:appText('Yritys & botti','Företag & bot','Business & bot') },
      answers:{ eyebrow:appText('TIETO','KUNSKAP','KNOWLEDGE'), title:appText('Vastaukset','Svar','Answers') },
      customers:{ eyebrow:appText('ASIAKKAAT','KUNDER','CUSTOMERS'), title:appText('Keskustelut & liidit','Konversationer & leads','Conversations & leads') },
      calendar:{ eyebrow:'RESPONDO CALENDAR', title:'Respondo Calendar' },
      automation:{ eyebrow:appText('TOIMINNOT','FUNKTIONER','ACTIONS'), title:appText('Toiminnot & integraatiot','Funktioner & integrationer','Actions & integrations') },
      install:{ eyebrow:appText('KÄYTTÖÖNOTTO','KOM IGÅNG','SETUP'), title:appText('Asennus','Installation','Installation') },
      account:{ eyebrow:appText('OMA TILI','MITT KONTO','MY ACCOUNT'), title:appText('Asetukset','Inställningar','Settings') },
    };

    const showDashboardView = (view, options = {}) => {
      const next = validDashboardViews.has(view) ? view : 'overview';
      document.querySelectorAll('.dashboard-view-section').forEach((section) => {
        section.classList.toggle('dashboard-view-hidden', section.dataset.dashboardView !== next);
      });
      syncPremiumMoreActive(next);
      if (dashboardSelect) dashboardSelect.value = next;
      document.querySelectorAll('[data-dashboard-nav]').forEach((button) => {
        const active = button.dataset.dashboardNav === next;
        button.classList.toggle('active', active);
        if (active) button.setAttribute('aria-current','page');
        else button.removeAttribute('aria-current');
      });
      const meta = dashboardViewMeta[next] || dashboardViewMeta.overview;
      const eyebrow = $('#dashboardPageEyebrow');
      const title = $('#dashboardPageTitle');
      if (eyebrow) eyebrow.textContent = meta.eyebrow;
      if (title) title.textContent = meta.title;
      document.body.dataset.dashboardView = next;

      if (options.updateUrl !== false) {
        const url = next === 'overview' ? '/app' : '/app?section=' + encodeURIComponent(next);
        history.replaceState({}, '', url);
      }
      if (options.scrollTop !== false) {
        document.querySelector('.dashboard-topbar')?.scrollIntoView({ behavior: options.instant ? 'auto' : 'smooth', block: 'start' });
      }
    };

    const requestedView = new URLSearchParams(location.search).get('section');
    showDashboardView(validDashboardViews.has(requestedView) ? requestedView : 'overview', {
      updateUrl:false,
      scrollTop:false,
    });

    dashboardSelect?.addEventListener('change', () => {
      showDashboardView(dashboardSelect.value);
    });

    document.querySelectorAll('[data-dashboard-nav]').forEach((button) => {
      button.addEventListener('click', () => showDashboardView(button.dataset.dashboardNav));
    });
    document.querySelectorAll('[data-dashboard-open]').forEach((button) => {
      button.addEventListener('click', () => showDashboardView(button.dataset.dashboardOpen));
    });

    $('#dashboardSettingsButton')?.addEventListener('click', () => {
      showDashboardView('account');
    });

    document.querySelectorAll('[data-account-target]').forEach((button) => {
      button.addEventListener('click', () => {
        const target = button.dataset.accountTarget;
        showDashboardView('account', { scrollTop:false });
        requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView({ behavior:'smooth', block:'start' }));
      });
    });

    const profileToggle = $('.dashboard-profile-toggle');
    profileToggle?.addEventListener('click', () => {
      const group = profileToggle.closest('.dashboard-profile-group');
      const open = !group?.classList.contains('collapsed');
      group?.classList.toggle('collapsed', open);
      profileToggle.setAttribute('aria-expanded', String(!open));
    });

    const valueReport=$('#customerValueReport');
    if(valueReport){
      const key='respondo-value-settings-'+valueReport.dataset.tenantId;
      const snapshot=new Date(valueReport.dataset.snapshot);
      const rolling={starts:new Date(snapshot.getTime()-30*86400000).toISOString(),ends:snapshot.toISOString(),questions:Number(valueReport.dataset.questions),answered:Number(valueReport.dataset.answers),leads:Number(valueReport.dataset.leads),actions:Number(valueReport.dataset.actions)};
      let month=null;try{month=JSON.parse(valueReport.dataset.previousMonth);}catch{}
      let period=rolling;
      const periodSelect=valueReport.querySelector('[data-value-period]');
      const field=name=>valueReport.querySelector('[data-value-field="'+name+'"]');
      const num=name=>Math.max(0,Math.min(10000000,Number(field(name)?.value)||0));
      try{
        const saved=JSON.parse(localStorage.getItem(key)||'{}');
        for(const name of ['minutes','hourly','value'])if(Number.isFinite(saved[name])&&saved[name]>=0)field(name).value=String(saved[name]);
      }catch{}
      const calc=()=>{
        const hours=num('resolved')*num('minutes')/60;
        const money=n=>new Intl.NumberFormat(appLocale(),{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);
        valueReport.querySelector('[data-value-hours]').textContent=new Intl.NumberFormat(appLocale(),{maximumFractionDigits:1}).format(hours)+' h';
        valueReport.querySelector('[data-value-labor]').textContent=money(hours*num('hourly'));
        valueReport.querySelector('[data-value-sales]').textContent=money(num('converted')*num('value'));
      };
      periodSelect?.addEventListener('change',()=>{
        period=periodSelect.value==='month'&&month?month:rolling;
        for(const [key,value] of Object.entries({questions:period.questions,answers:period.answered,leads:period.leads,actions:period.actions}))valueReport.querySelector('[data-value-metric="'+key+'"]').textContent=String(Number(value)||0);
        field('resolved').value='0';field('converted').value='0';calc();
      });
      valueReport.addEventListener('input',()=>{
        calc();
        try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(['minutes','hourly','value'].map(name=>[name,num(name)]))));}catch{}
      });
      valueReport.querySelector('[data-value-export]')?.addEventListener('click',()=>{
        const hours=num('resolved')*num('minutes')/60;
        const rows=[
          ['period_start_utc',new Date(period.starts).toISOString()],['period_end_utc',new Date(period.ends).toISOString()],
          ['measured_question_events',Number(period.questions)],['measured_no_handoff_answer_events',Number(period.answered)],
          ['measured_leads',Number(period.leads)],['measured_actions',Number(period.actions)],
          ['customer_confirmed_resolved_cases',num('resolved')],['customer_confirmed_new_customers',num('converted')],
          ['estimated_minutes_per_case',num('minutes')],['assumed_hourly_cost_eur',num('hourly')],['assumed_customer_value_eur',num('value')],
          ['estimated_hours_saved',hours],['estimated_labor_value_eur',hours*num('hourly')],['estimated_customer_value_eur',num('converted')*num('value')]
        ];
        const url=URL.createObjectURL(new Blob([rows.map(row=>row.join(',')).join('\n')],{type:'text/csv;charset=utf-8'}));
        const link=document.createElement('a');link.href=url;link.download='respondo-wrapped-'+new Date(period.ends).toISOString().slice(0,10)+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      });
      calc();
    }
    // A brand milestone is shown only when actual tenant lead data exists.
    const brandMilestone=valueReport?.querySelector('[data-rb-milestone]');
    if(brandMilestone){
      const key='respondo-first-lead-seen-'+valueReport.dataset.tenantId;
      try{if(!localStorage.getItem(key)){localStorage.setItem(key,'1');brandMilestone.classList.add('rb-milestone-new')}}catch{}
    }
    document.querySelectorAll('[data-rb-welcome-package]').forEach(button=>button.addEventListener('click',()=>{
      const company=String(button.dataset.company||'Respondo');
      const heading=appText('Tervetuloa Respondoon.','Välkommen till Respondo.','Welcome to Respondo.');
      const tasks=[
        appText('Täydennä yrityksesi tiedot ja verkkosivun osoite.','Fyll i företagets uppgifter och webbplats.','Complete your business profile and website.'),
        appText('Tarkista tuodut tiedot ja testaa bottia itse.','Granska importerade uppgifter och testa botten.','Review imported facts and test your bot.'),
        appText('Asenna botti verkkosivustolle ja varmista sen näkyvyys.','Installera botten på webbplatsen och kontrollera synligheten.','Install the bot on your website and verify it is visible.'),
        appText('Seuraa liidejä ja hyötyarvioita Respondo Wrappedissa.','Följ leads och nyttoestimat i Respondo Wrapped.','Track leads and value estimates in Respondo Wrapped.')
      ];
      const url='https://respondoai.fi';
      const markup='<!doctype html><html lang="'+esc(currentLang())+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(heading)+'</title><style>body{margin:0;padding:40px 20px;font:16px/1.6 system-ui;background:#000;color:#f5f5f7}main{max-width:660px;margin:auto;padding:32px;border:1px solid #303033;border-radius:22px;background:#101012}h1{font-size:38px;line-height:1.1;letter-spacing:-.05em}h2{font-size:22px}li{margin:14px 0}a{color:inherit}@media print{body,main{background:white;color:black;border:0;padding:0}} </style></head><body><main><small>RESPONDO AI / WELCOME KIT</small><h1>'+esc(heading)+'</h1><h2>'+esc(company)+'</h2><ol>'+tasks.map(task=>'<li>'+esc(task)+'</li>').join('')+'</ol><p><a href="'+url+'/app">'+esc(appText('Työtila','Arbetsyta','Workspace'))+'</a> · <a href="'+url+'/trust">Trust Center</a> · <a href="'+url+'/status">Status</a></p><p><a href="mailto:info@respondoai.fi">info@respondoai.fi</a></p><small>Respondo AI · A Movexa Brand</small></main></body></html>';
      const object=URL.createObjectURL(new Blob([markup],{type:'text/html;charset=utf-8'}));const download=document.createElement('a');download.href=object;download.download='respondo-welcome-kit.html';download.click();setTimeout(()=>URL.revokeObjectURL(object),1000);
    }));
    bindBrandProgram({root:$('#rbCustomerProgram'),api,lang:currentLang()});
    const guidedForm = $('#guidedSetupForm');
    if (guidedForm) {
      guidedForm.noValidate = true;
      const guidedQaController=initGuidedQaRows(guidedForm);
      let guidedStep = 1;
      let guidedScan={website:'',state:'idle',result:null,promise:null};
      const scanHost=guidedForm.querySelector('#guidedScanReview');
      const scanText=(message)=>{
        if(scanHost){scanHost.replaceChildren();const p=document.createElement('p');p.textContent=message;scanHost.append(p);if(guidedScan.state==='running')studioWorkshop(scanHost,'RENO’S WORKSHOP');}
      };
      const startGuidedScan=()=>{
        if(!scanHost)return;
        const website=String(guidedForm.elements.website.value||'').trim();
        if(guidedScan.website===website && ['running','done'].includes(guidedScan.state))return;
        if(guidedScan.state==='running')return;
        const job={website,state:'running',result:null,promise:null};
        guidedScan=job;
        guidedForm.elements.website.readOnly=true;
        scanText(appText('Tiedonhaku käynnistyy…','Skanningen startar…','Starting website scan…'));
        job.promise=(async()=>{
          try{
            const start=await api('/api/app/import-website/start',{method:'POST',body:JSON.stringify({website})});
            if(!start?.jobId)throw new Error('Scan could not start');
            const deadline=Date.now()+6*60*1000;
            while(Date.now()<deadline && guidedForm.isConnected){
              await new Promise(resolve=>setTimeout(resolve,1000));
              const status=await api('/api/app/import-website/status/'+encodeURIComponent(start.jobId));
              scanText(appText('Tarkistettuja sivuja: ','Kontrollerade sidor: ','Pages inspected: ')+Number(status.scanned||0)+' / '+Number(status.total||0)+' · '+Number(status.percent||0)+'%');
              if(status.status==='error')throw new Error(status.error||'Scan failed');
              if(status.status!=='done')continue;
              job.result=status.result;
              job.state='done';
              const items=Array.isArray(job.result?.candidates)?job.result.candidates:[];
              scanText(appText('Tarkista löydetyt tiedot ja valitse vain oikeat: ','Granska uppgifterna och välj endast korrekta: ','Review the information and select only correct items: ')+items.length);
              for(const [index,item] of items.entries()){
                const label=document.createElement('label');label.className='website-import-candidate';
                const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.dataset.guidedImportIndex=String(index);
                const body=document.createElement('span');const title=document.createElement('b');title.textContent=String(item.title||'');
                const answer=document.createElement('p');answer.textContent=String(item.answer||'');
                const source=document.createElement('small');source.textContent=String(item.sourceUrl||'');
                body.append(title,answer,source);label.append(checkbox,body);scanHost.append(label);
              }
              return;
            }
            throw new Error('Scan timeout');
          }catch{
            job.state='error';
            scanText(appText('Tietojen haku jäi kesken. Voit jatkaa ja yrittää uudelleen hallintapaneelissa.','Skanningen slutfördes inte. Fortsätt och försök igen i kontrollpanelen.','The scan did not finish. Continue and retry in the dashboard.'));
          }finally{guidedForm.elements.website.readOnly=false;}
        })();
      };
      let existingProfile = {};
      try { existingProfile = JSON.parse(guidedForm.dataset.existingProfile || '{}'); } catch {}
      let savedProfilePayload = '';
      const savedGuidedAnswers = new Map();
      const guidedCards = [...guidedForm.querySelectorAll('[data-guided-step]')];
      const guidedProgress = [...document.querySelectorAll('[data-guided-progress]')];
      const showGuidedStep = (next) => {
        guidedStep = Math.max(1, Math.min(5, next));
        guidedCards.forEach((card) => { card.hidden = Number(card.dataset.guidedStep) !== guidedStep; });
        guidedProgress.forEach((item) => {
          const itemStep = Number(item.dataset.guidedProgress);
          item.classList.toggle('active', itemStep === guidedStep);
          item.classList.toggle('done', itemStep < guidedStep);
        });
        if (guidedStep === 5) {
          const values = new FormData(guidedForm);
          const answerCount = guidedQaPairs(guidedForm).length;
          const websiteSummary = guidedForm.querySelector('[data-guided-summary="website"]');
          const botNameSummary = guidedForm.querySelector('[data-guided-summary="botName"]');
          const answersSummary = guidedForm.querySelector('[data-guided-summary="answers"]');
          if (websiteSummary) websiteSummary.textContent = String(values.get('website')||'').trim();
          if (botNameSummary) botNameSummary.textContent = String(values.get('botName')||'').trim();
          if (answersSummary) answersSummary.textContent = String(answerCount);
        }
        guidedCards.find((card) => !card.hidden)?.querySelector('input,textarea,button')?.focus({ preventScroll:true });
        document.getElementById('guidedSetup')?.scrollIntoView({ behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth', block:'start' });
      };
      const validateGuidedStep = () => {
        const card = guidedCards.find((item) => Number(item.dataset.guidedStep) === guidedStep);
        const message = card?.querySelector('.guided-step-message');
        if (message) message.textContent = '';
        if (guidedStep === 1) {
          const input = guidedForm.elements.website;
          const raw = String(input?.value || '').trim();
          if (raw && !/^https?:\/\//i.test(raw)) input.value = 'https://' + raw;
          if (!input?.checkValidity()) {
            input?.reportValidity();
            if (message) message.textContent = appText('Anna toimiva verkkosivun osoite.','Ange en giltig webbadress.','Enter a valid website address.');
            return false;
          }
        }
        if (guidedStep === 2) {
          const input = guidedForm.elements.botName;
          if (!String(input?.value || '').trim()) {
            input?.focus();
            if (message) message.textContent = appText('Anna botille nimi.','Ge botten ett namn.','Give your bot a name.');
            return false;
          }
        }
        if (guidedStep === 4) {
          const email = guidedForm.elements.email;
          const notification=guidedForm.elements.salesNotificationEmail;
          if(notification?.value&&!notification.checkValidity()){notification.reportValidity();return false;}
          if (email?.value && !email.checkValidity()) {
            email.reportValidity();
            return false;
          }
        }
        return true;
      };
      guidedForm.querySelectorAll('[data-guided-next]').forEach((button) => button.addEventListener('click', () => {
        if (guidedStep === 3 && button.classList.contains('guided-skip')) guidedQaController.reset();
        if (validateGuidedStep()) {if(guidedStep===1)startGuidedScan();showGuidedStep(guidedStep + 1);}
      }));
      guidedForm.querySelectorAll('[data-guided-back]').forEach((button) => button.addEventListener('click', () => showGuidedStep(guidedStep - 1)));
      guidedForm.querySelectorAll('[data-guided-avatar]').forEach((button) => button.addEventListener('click', () => {
        const value = button.dataset.guidedAvatar || 'robot-1';
        guidedForm.elements.botAvatar.value = value;
        guidedForm.querySelectorAll('[data-guided-avatar]').forEach((item) => item.classList.toggle('selected', item === button));
        const preview = $('#guidedAvatarPreview');
        if (preview) preview.innerHTML = botAvatarMarkup(value);
      }));
      guidedForm.elements.botName?.addEventListener('input', (event) => {
        const preview = $('#guidedBotNamePreview');
        if (preview) preview.textContent = String(event.currentTarget.value || '').trim() || 'RESPONDO AI';
      });
      $('#guidedAvatarUpload')?.addEventListener('change', async (event) => {
        const file = event.currentTarget.files?.[0];
        if (!file) return;
        try {
          const data = await imageFileToAvatarData(file);
          guidedForm.elements.botAvatar.value = data;
          guidedForm.querySelectorAll('[data-guided-avatar]').forEach((item) => item.classList.remove('selected'));
          const preview = $('#guidedAvatarPreview');
          if (preview) preview.innerHTML = botAvatarMarkup(data);
        } catch (error) {
          const message = guidedCards[1]?.querySelector('.guided-step-message');
          if (message) message.textContent = error.message;
        } finally {
          event.currentTarget.value = '';
        }
      });
      guidedForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        // Enter on the website field must advance the wizard, never save a
        // partially completed bot before step five.
        if (guidedStep !== 5) {
          if (validateGuidedStep()) {if(guidedStep===1)startGuidedScan();showGuidedStep(guidedStep + 1);}
          return;
        }
        if (!validateGuidedStep() || guidedForm.querySelector('.guided-submit').disabled) return;
        const values = new FormData(guidedForm);
        const submit = guidedForm.querySelector('.guided-submit');
        const message = guidedCards[4]?.querySelector('.guided-step-message');
        const original = submit.innerHTML;
        submit.disabled = true;
        submit.innerHTML = appText('Luodaan bottia…','Skapar botten…','Creating bot…');
        if (message) message.textContent = '';
        try {
          // Preserve the approved company facts the short wizard does not
          // collect, since business-profile POST replaces the complete profile.
          const profilePayload = JSON.stringify({
            ...existingProfile,
            website:values.get('website'),
            botName:values.get('botName'),
            botAvatar:values.get('botAvatar'),
            greeting:values.get('greeting'),
            phone:values.get('phone') || existingProfile.phone || '',
            email:values.get('email') || existingProfile.email || '',
            hours:values.get('hours') || existingProfile.hours || '',
            ...(values.has('salesNotificationEmail')?{salesNotificationEmail:String(values.get('salesNotificationEmail')||'')}:{}),
          });
          if (savedProfilePayload !== profilePayload) {
            await api('/api/app/business-profile', { method:'POST', body:profilePayload });
            savedProfilePayload = profilePayload;
          }
          for (const {index:i,title,answer} of guidedQaPairs(guidedForm)) {
            const answerFingerprint = JSON.stringify([title,answer]);
            if (savedGuidedAnswers.get(i) === answerFingerprint) continue;
            await api('/api/app/knowledge', { method:'POST', body:JSON.stringify({ category:'Usein kysytyt', title, answer }) });
            savedGuidedAnswers.set(i,answerFingerprint);
          }
          // The finished wizard opens the existing working chat in place,
          // without routing through the old white dashboard.
          const profileForm=$('#businessProfileForm');
          if(profileForm){
            for(const key of ['website','botName','botAvatar','greeting','phone','email','hours']){
              if(profileForm.elements[key] && values.has(key)) profileForm.elements[key].value=String(values.get(key)||'');
            }
          }
          const displayName=$('#previewBotName');
          if(displayName)displayName.textContent=String(values.get('botName')||'RESPONDO AI');
          const displayAvatar=$('#previewAvatarVisual');
          if(displayAvatar)displayAvatar.innerHTML=botAvatarMarkup(String(values.get('botAvatar')||'robot-1'));
          const greetingBubble=$('#previewChat .preview-bubble.bot');
          if(greetingBubble && $('#previewChat')?.children.length===1)greetingBubble.textContent=String(values.get('greeting')||'');
          let earlyApproved=false;
          if(guidedScan.state==='done' && guidedScan.website===String(values.get('website')||'').trim()){
            const indexes=[...guidedForm.querySelectorAll('[data-guided-import-index]:checked')].map(el=>Number(el.dataset.guidedImportIndex));
            if(indexes.length && guidedScan.result?.jobId){
              try{
                const approved=await api('/api/app/import-website/approve',{method:'POST',body:JSON.stringify({jobId:guidedScan.result.jobId,indexes})});
                earlyApproved=Number(approved.added||0)>0;
              }catch{ /* Existing review flow remains available when the scan expired. */ }
            }
          }
          mountProductionWidgetPreview();
          activateRespondoWorkspace({view:'bot', autoReview:!earlyApproved});
          studioSignature(appText('Avustajasi on luotu.','Din assistent är skapad.','Your assistant is created.'));
          if(earlyApproved){void refreshApprovedKnowledge(submit,scanHost);return;}
          if(message) message.textContent = appText('Botti valmis. Haetaan verkkosivun tiedot…','Botten är klar. Hämtar webbplatsuppgifter…','Bot ready. Scanning your website…');
          requestAnimationFrame(()=>{
            const importButton=$('#importWebsite');
            if(importButton && !importButton.disabled) importButton.click();
          });
        } catch (error) {
          submit.disabled = false;
          submit.innerHTML = original;
          const recover = guidedForm.querySelector('#guidedFinishDashboard');
          if (recover && savedProfilePayload) recover.hidden = false;
          if (message) message.textContent = savedProfilePayload
            ? appText('Yrityksen tiedot tallentuivat, mutta jokin lisävastaus epäonnistui. Voit yrittää uudelleen tai avata hallintapaneelin.','Företagsuppgifterna sparades, men ett extra svar misslyckades. Försök igen eller öppna kontrollpanelen.','Company details were saved, but an optional answer failed. Retry or open your dashboard.')
            : (error.message || appText('Botin luonti epäonnistui. Yritä uudelleen.','Det gick inte att skapa botten. Försök igen.','Could not create the bot. Try again.'));
        }
      });
    }

    // First-run setup: begin the existing authenticated website scan and
    // display its source-linked candidate review instead of silently leaving an empty bot.
    if (new URLSearchParams(location.search).get('guidedImport') === '1') {
      setTimeout(() => {
        const params = new URLSearchParams(location.search);
        params.delete('guidedImport');
        history.replaceState({}, '', '/app' + (params.toString() ? '?' + params.toString() : ''));
        const button = document.getElementById('importWebsite');
        if (button && !button.disabled) {
          showDashboardView('setup', { scrollTop:false });
          button.click();
        }
      }, 450);
    }

    const openDashboardTarget = (targetId) => {
      const view = targetViewMap[targetId] || 'overview';
      showDashboardView(view, { scrollTop:false });
      requestAnimationFrame(() => {
        document.getElementById(targetId)?.scrollIntoView({
          behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',
          block:'start'
        });
      });
    };
    document.querySelectorAll('[data-dashboard-jump]').forEach((button)=>{
      button.addEventListener('click',()=>openDashboardTarget(button.dataset.dashboardJump));
    });
    $('#dashboardContactShortcut')?.addEventListener('click', () => openDashboardTarget('leads'));


    $('#welcomeStart')?.addEventListener('click', () => {
      openDashboardTarget('business-profile');
      $('#welcomeCard')?.classList.add('welcome-dismissed');
      setTimeout(() => $('#welcomeCard')?.remove(), 320);
    });

    document.querySelectorAll('.gap-jump').forEach((button) => {
      button.addEventListener('click', () => {
        openDashboardTarget('unanswered');
        const question = button.dataset.gapQuestion;
        const match = $('.unanswered-item').find((item) => item.dataset.question === question);
        if (match) {
          match.classList.add('highlight-gap');
          setTimeout(() => match.classList.remove('highlight-gap'), 1800);
          match.querySelector('textarea')?.focus();
        }
      });
    });

    document.querySelectorAll('.onboarding-step').forEach((button) => {
      button.addEventListener('click', () => {
        const id = button.dataset.scrollTarget;
        openDashboardTarget(id);
      });
    });

    // Mount the production widget rather than maintaining a second chat UI.
    const previewHost = $('#productionWidgetPreview');
    const mountProductionWidgetPreview = () => {
      if(!previewHost?.dataset.company)return;
      const previousHistory=[];
      previewHost.replaceChildren();
      previewHost.respondoPreviewChat=async ({message,lang,signal})=>{
        const profileForm=$('#businessProfileForm');
        const values=profileForm ? Object.fromEntries(new FormData(profileForm).entries()) : {};
        const result=await api('/api/public/demo-chat',{
          method:'POST',signal,body:JSON.stringify({
            message,lang,dashboardPreview:true,
            profile:{companyName:$('.dashboard-workspace b')?.textContent||'Yritys',
              greeting:values.greeting,tone:values.tone,pricing:values.pricing,hours:values.hours,
              phone:values.phone,email:values.email,services:values.services,serviceArea:values.serviceArea,
              address:values.address,website:values.website,quoteRequestUrl:values.quoteRequestUrl,
              bookingUrl:values.bookingUrl,notes:values.notes},
            history:previousHistory.slice(-90)
          })
        });
        if(result.hybridStatus)document.dispatchEvent(new CustomEvent('respondo:hybrid-runtime',{detail:result.hybridStatus}));
        previousHistory.push({question:message,answer:result.answer||''});
        if(previousHistory.length>90)previousHistory.shift();
        return result.firstPartyRespondo===true?{...result,actions:previewWithOwnerSubscribe(result.actions,message,result.language||lang)}:result;
      };
      const script=document.createElement('script');
      script.src='/widget.js?v=20261208-live-dashboard-imessage-v1';
      script.dataset.company=previewHost.dataset.company;
      script.dataset.experience=$('#installExperienceMode')?.value||previewHost.dataset.experience||'smart';
      script.dataset.lang=currentLang();
      script.dataset.previewTarget=previewHost.id;
      script.onerror=()=>{previewHost.textContent=appText('Chatin lataaminen epäonnistui. Päivitä sivu.','Chatten kunde inte laddas. Uppdatera sidan.','Chat could not load. Refresh the page.');};
      previewHost.appendChild(script);
    };
    mountProductionWidgetPreview();

    $('#installDone')?.addEventListener('click', (e) => {
      const tenantId = e.currentTarget.dataset.tenantId;
      localStorage.setItem('respondo-installed-' + tenantId, '1');
      e.currentTarget.classList.add('done');
      e.currentTarget.textContent = appText('✓ Koodi lisätty','✓ Koden tillagd','✓ Code added');
    });
    $('#verifyInstallation')?.addEventListener('click',async event=>{
      const button=event.currentTarget,result=$('#installationProofResult');
      button.disabled=true;
      if(result)result.textContent=appText('Tarkistetaan julkaistua sivua…','Kontrollerar webbplatsen…','Checking the published website…');
      try{
        const proof=await api('/api/app/installation/verify',{method:'POST',body:'{}'});
        if(!result)return;
        result.textContent=proof.status==='snippet_detected'
          ?appText('✓ Oikean yrityksen Respondo-koodi löytyi sivun HTML:stä. Tarkista vielä, että botti avautuu ja vastaa selaimessa.','✓ Rätt Respondo-kod hittades i sidans HTML. Testa ännu att chatten öppnas och svarar.','✓ Correct Respondo code found in page HTML. Also test that the chat opens and replies in a browser.')
          :proof.status==='wrong_company'
            ?appText('Sivulla on Respondo-koodi, mutta siinä on väärä yritystunnus. Kopioi yllä oleva koodi.','Respondo-koden har fel företags-ID. Kopiera koden ovan.','The site has a Respondo script with the wrong company ID. Copy the code above.')
            :proof.status==='website_missing'
              ?appText('Lisää ensin yrityksesi verkkosivun osoite asetuksiin.','Lägg först till företagets webbadress.','Save your business website address first.')
              :proof.status==='not_detected'
                ?appText('Koodia ei löytynyt sivun HTML:stä. Lisää se tai tarkista dynaaminen upotus selaimessa.','Koden hittades inte i sidans HTML. Kontrollera även dynamiska inbäddningar i webbläsaren.','Code not found in published HTML. Also check dynamic embeds in your browser.')
                :appText('Sivustoa ei voitu tarkistaa varmasti. Kokeile myöhemmin ja tarkista botti selaimessa.','Webbplatsen kunde inte kontrolleras säkert. Försök igen senare.','Could not verify the website reliably. Try again later and check the bot in a browser.');
      }catch(error){if(result)result.textContent=error.message;}
      finally{button.disabled=false;}
    });

    document.querySelectorAll('.add-unanswered-answer').forEach((button) => {
      button.addEventListener('click', async () => {
        const item = button.closest('.unanswered-item');
        const answer = item?.querySelector('.unanswered-answer')?.value?.trim();
        const msg = item?.querySelector('.unanswered-msg');
        if (!answer) {
          if (msg) msg.innerHTML = '<div class="notice error">Kirjoita vastaus ensin.</div>';
          return;
        }
        const original = button.innerHTML;
        button.disabled = true;
        button.innerHTML = appText('Tallennetaan…','Sparar…','Saving…');
        try {
          await api('/api/app/unanswered/' + encodeURIComponent(item.dataset.id) + '/answer', {
            method: 'POST',
            body: JSON.stringify({ answer }),
          });
          item.classList.add('resolved');
          if (msg) msg.innerHTML = '<div class="notice success">' + appText('Lisätty tietopohjaan ✓','Tillagt i kunskapsbasen ✓','Added to knowledge base ✓') + '</div>';
          button.innerHTML = appText('Tallennettu ✓','Sparat ✓','Saved ✓');
          setTimeout(() => item.remove(), 900);
        } catch (err) {
          button.disabled = false;
          button.innerHTML = original;
          if (msg) msg.innerHTML = `<div class="notice error">${esc(err.message)}</div>`;
        }
      });
    });

    // Real runtime information in the owner preview, never in the customer widget.
    const updateHybridRuntime=(status)=>{
      const el=$('#rsHybridRuntime');
      if(!el||!status)return;
      const engine=status.engine==='ollama'?appText('Ollama-vastaus','Ollama-svar','Ollama response'):
        status.engine==='other_model'?appText('Muu kielimalli','Annan språkmodell','Other language model'):
        status.engine==='rules'?appText('Tietopohjavastaus','Kunskapsbassvar','Knowledge-base response'):'';
      const link=!status.pilotEnabled?appText('Paikallinen AI pois palvelimelta','Lokal AI avstängd på servern','Local AI disabled on server'):
        status.online?appText('Mac yhdistetty','Mac ansluten','Mac connected'):appText('Mac ei yhteydessä','Mac ej ansluten','Mac disconnected');
      const reasons={
        not_eligible:appText('Ei sovellu hybridikäsittelyyn','Ej behörig för hybridbehandling','Not eligible for hybrid processing'),
        protected_topic:appText('Suojattu kysymys','Skyddad fråga','Protected question'),
        rules_first:appText('Varmennettu suora vastaus','Verifierat direktsvar','Verified direct answer'),
        verified_direct_route:appText('Varmennettu erityisreitti','Verifierad specialrutt','Verified direct route'),
        fact_guard:appText('Faktatarkistus','Faktakontroll','Fact check'),
        no_public_evidence:appText('Ei hyväksyttyä julkista palvelutietoa','Inga godkända offentliga tjänstefakta','No eligible public service facts'),
        tenant_rate_limit:appText('Työtilan kutsuraja','Arbetsytans anropsgräns','Workspace request limit'),
        model_fact_guard:appText('AI-vastaus ei läpäissyt faktatarkistusta','AI-svaret klarade inte faktakontrollen','Model answer failed fact check'),
        model_unavailable_or_rejected:appText('Kielimalli ei palauttanut hyväksyttyä vastausta','Språkmodellen gav inget godkänt svar','Model returned no accepted answer'),
        worker_offline:appText('Mac-worker ei ole yhteydessä','Mac-worker är inte ansluten','Mac worker offline'),
        worker_busy:appText('Mac käsittelee toista kysymystä','Mac behandlar en annan fråga','Mac worker busy'),
        worker_timeout:appText('Kielimallin aikakatkaisu','Språkmodellens tidsgräns överskreds','Model timed out'),
        worker_not_claimed:appText('Mac ei vastaanottanut tehtävää','Mac tog inte emot uppgiften','Mac did not receive the job'),
        worker_empty_reply:appText('Ollama ei palauttanut vastausta','Ollama gav inget svar','Ollama returned no answer'),
        worker_reply:appText('Mallin vastausta ei hyväksytty','Modellens svar godkändes inte','Model response not accepted'),
        no_model_facts:appText('Ei mallille kelpaavia lähdetietoja','Inga källfakta för modellen','No model-eligible source facts'),
        invalid_model_request:appText('Virheellinen mallipyyntö','Ogiltig modellförfrågan','Invalid model request'),
        invalid_model_answer:appText('Mallin vastausmuoto virheellinen','Ogiltigt svarsformat','Invalid model response format'),
        model_evidence_rejected:appText('Mallin lähdetarkistus epäonnistui','Modellens källkontroll misslyckades','Model evidence check failed')
      };
      el.textContent=[engine,link,status.engine==='rules'?reasons[status.reason]:''].filter(Boolean).join(' · ');
    };
    document.addEventListener('respondo:hybrid-runtime',event=>updateHybridRuntime(event.detail));
    // route() does not share dashboard()'s local isDemo variable. The native
    // owner-only consent control is present only in an authenticated workspace.
    if($('#tenantLocalAi'))api('/api/app/local-ai/status').then(updateHybridRuntime).catch(()=>{});
    // Each workspace owner can authorize or withdraw Mac-hosted processing.
    const localAiControl=$('#tenantLocalAi');
    const localAiStatus=$('#tenantLocalAiStatus');
    if(localAiControl){
      const modeControl=$('#tenantLocalAiMode');
      const saveHybridMode=async()=>{
        const previous=localAiControl.dataset.hybridMode||'public';
        const mode=modeControl?.value||(localAiControl.checked?'context':'off');
        const enabled=mode==='context';localAiControl.disabled=true;if(modeControl)modeControl.disabled=true;
        try{
          const saved=await api('/api/app/local-ai/settings',{method:'POST',body:JSON.stringify({tenantId:localAiControl.dataset.tenantId,enabled,mode,version:'owner-mac-public-v1'})});
          localAiControl.checked=Boolean(saved.enabled);
          localAiControl.dataset.hybridMode=saved.enabled?'context':saved.publicEnabled?'public':'off';
          if(modeControl)modeControl.value=localAiControl.dataset.hybridMode;
          if(localAiStatus)localAiStatus.textContent=saved.enabled
            ? (saved.online?appText('Hybriditekoäly käytössä.','Hybrid-AI aktiverad.','Hybrid AI enabled.'):appText('Hybriditekoäly hyväksytty. Varajärjestelmä käytössä, kun Mac ei ole yhteydessä.','Hybrid-AI godkänd. Reservsystem används när Mac inte är ansluten.','Hybrid AI approved. Fallback is used while the Mac is offline.'))
            : saved.publicEnabled?appText('Automaattinen julkisten palvelutietojen tila.','Automatiskt läge för offentliga tjänsteuppgifter.','Automatic public service facts mode.'):appText('Hybriditekoäly pois käytöstä.','Hybrid-AI avstängd.','Hybrid AI disabled.');
        }catch(error){localAiControl.checked=previous==='context';if(modeControl)modeControl.value=previous;if(localAiStatus)localAiStatus.textContent=error.message;}
        finally{localAiControl.disabled=false;if(modeControl)modeControl.disabled=false;}
      };
      localAiControl.addEventListener('change',saveHybridMode);
      modeControl?.addEventListener('change',saveHybridMode);
    }
    // Owner-controlled auto-update, never enabled silently.
    const refreshReview=$('#websiteRefreshReview');
    if(refreshReview){
      const host=refreshReview.querySelector('[data-refresh-reviews]'),reload=refreshReview.querySelector('[data-refresh-load]');
      let generation=0,working=false;
      const label=(fi,sv,en)=>appText(fi,sv,en);
      const node=(tag,value)=>{const n=document.createElement(tag);if(value!==undefined)n.textContent=String(value);return n};
      async function loadReviews(){
        if(working||!refreshReview.isConnected)return;
        const id=++generation;working=true;reload.disabled=true;
        host.replaceChildren(node('p',label('Ladataan…','Laddar…','Loading…')));
        try{
          const data=await api('/api/app/import-website/refresh-reviews');
          if(id!==generation||!refreshReview.isConnected)return;
          if(!Array.isArray(data.reviews)||data.requiresOwnerApproval!==true)throw Error('invalid review response');
          const pending=data.reviews.filter(r=>r.status==='pending');
          host.replaceChildren(node('p',pending.length?label('Tarkistettavat ehdotukset: ','Förslag att granska: ','Proposals to review: ')+pending.length:label('Ei odottavia muutoksia.','Inga väntande ändringar.','No pending changes.')));
          for(const row of pending){
            const card=node('article');card.className='panel';card.append(node('h4',row.title),node('small',row.source_url),node('p',label('Nykyinen tieto','Nuvarande uppgift','Current fact')),node('p',row.current_answer||label('Ei aiempaa hyväksyttyä tietoa','Ingen tidigare godkänd uppgift','No previous approved fact')),node('p',label('Uusi ehdotus','Nytt förslag','Proposed fact')),node('p',row.answer));
            const status=node('p');status.setAttribute('role','status');
            const actions=node('div');actions.className='row';
            for(const [decision,caption] of [['approve',label('Hyväksy ja julkaise','Godkänn och publicera','Approve and publish')],['dismiss',label('Hylkää','Avvisa','Dismiss')]]){
              const b=node('button',caption);b.type='button';b.className='btn ghost';actions.append(b);
              b.addEventListener('click',async()=>{
                if(working||!refreshReview.isConnected)return;
                if(decision==='approve'&&!confirm(label('Julkaistaanko tämä tieto botin käyttöön?','Publicera uppgiften för botten?','Publish this fact for the chatbot?')))return;
                working=true;reload.disabled=true;actions.querySelectorAll('button').forEach(x=>x.disabled=true);
                try{const result=await api('/api/app/import-website/refresh-reviews/'+encodeURIComponent(row.id)+'/decision',{method:'POST',body:JSON.stringify({decision})});
                  if(result.decision!==decision)throw Error('decision not verified');
                  if(refreshReview.isConnected){card.replaceChildren(node('p',decision==='approve'?label('Hyväksytty ja julkaistu.','Godkänd och publicerad.','Approved and published.'):label('Hylätty.','Avvisad.','Dismissed.')));}
                }catch{status.textContent=label('Tallennus epäonnistui. Päivitä lista ja yritä uudelleen.','Kunde inte spara. Uppdatera listan och försök igen.','Could not save. Refresh the list and retry.');}
                finally{working=false;reload.disabled=false;actions.querySelectorAll('button').forEach(x=>x.disabled=false);}
              });
            }
            card.append(actions,status);host.append(card);
          }
        }catch{if(refreshReview.isConnected)host.replaceChildren(node('p',label('Ehdotuksia ei voitu ladata.','Förslagen kunde inte laddas.','Could not load proposals.')));}
        finally{working=false;reload.disabled=false;}
      }
      refreshReview.addEventListener('toggle',()=>{if(refreshReview.open)void loadReviews();});reload.addEventListener('click',()=>void loadReviews());
    }
    const refreshControl=$('#websiteAutoRefresh');
    const refreshStatus=$('#websiteAutoRefreshStatus');
    if(refreshControl){
      api('/api/app/import-website/auto-refresh').then(data=>{
        refreshControl.checked=Boolean(data.auto_refresh_enabled);
        if(refreshStatus && data.last_refreshed_at){
          refreshStatus.textContent=appText('Viimeksi päivitetty: ','Senast uppdaterad: ','Last updated: ')+
            new Date(data.last_refreshed_at).toLocaleString(currentLang()==='sv'?'sv-SE':currentLang()==='en'?'en-US':'fi-FI');
        }
      }).catch(()=>{if(refreshStatus)refreshStatus.textContent=appText('Päivityksen tila ei ole saatavilla.','Uppdateringsstatus är inte tillgänglig.','Refresh status unavailable.');});
      refreshControl.addEventListener('change',async()=>{
        refreshControl.disabled=true;
        const enabled=refreshControl.checked;
        try{
          await api('/api/app/import-website/auto-refresh',{method:'POST',body:JSON.stringify({enabled})});
          if(refreshStatus)refreshStatus.textContent=enabled
            ? appText('Automaattinen päivitys käytössä. Tietoja tarkistetaan noin kerran vuorokaudessa.','Automatisk uppdatering aktiv. Kontroller sker ungefär dagligen.','Auto-refresh is on. Data is checked approximately daily.')
            : appText('Automaattinen päivitys poistettu käytöstä.','Automatisk uppdatering avstängd.','Auto-refresh disabled.');
        }catch(error){
          refreshControl.checked=!enabled;
          if(refreshStatus)refreshStatus.textContent=error.message;
        }finally{refreshControl.disabled=false;}
      });
    }

    $('#importWebsite')?.addEventListener('click', async (e) => {
      const button = e.currentTarget;
      const formEl = $('#businessProfileForm');
      const website = formEl?.elements.website?.value?.trim();
      if (!website) {
        $('#businessProfileMsg').innerHTML = '<div class="notice error">' + appText('Anna ensin verkkosivun osoite.','Ange först webbplatsens adress.','Enter the website address first.') + '</div>';
        formEl?.elements.website?.focus();
        return;
      }
      // The first-party Respondo tenant must never ingest another company.
      // Detect this before POST /start to avoid a fake 4% scan and route the
      // example website to the isolated Try Bot instead.
      if(formEl?.dataset?.respondoOwner==='1'){
        let externalHost='';
        try{
          const parsed=new URL(/^https?:\/\//i.test(website)?website:'https://'+website);
          externalHost=parsed.hostname.toLowerCase().replace(/^www\./,'');
        }catch{}
        if(externalHost && externalHost!=='respondoai.fi'){
          const feedback=$('#websiteImportProgressError');
          const message=appText(
            'Tämä on Respondon oma yritystyötila. Toisen yrityksen tiedot eivät saa sekoittua Respondon tietoihin. Voit testata antamaasi osoitetta erillisessä demossa tai luoda yritykselle oman työtilan.',
            'Detta är Respondos egen arbetsyta. Andra företags uppgifter får inte blandas med Respondos. Testa webbplatsen i en separat demo eller skapa en egen arbetsyta.',
            'This is the Respondo company workspace. Another company’s knowledge cannot be mixed with it. Test this website in the separate demo or create its own workspace.'
          );
          if(feedback){
            feedback.replaceChildren();
            const paragraph=document.createElement('p');
            paragraph.textContent=message;
            feedback.appendChild(paragraph);
            const demo=document.createElement('a');
            demo.className='btn ghost';
            demo.href='/demo?lang='+encodeURIComponent(currentLang());
            demo.textContent=appText('Pyydä demo','Boka demo','Book a demo');
            feedback.appendChild(demo);
            const workspaceButton=$('#workspaceAddButton');
            if(workspaceButton){
              const add=document.createElement('button');
              add.type='button';
              add.className='btn ghost';
              add.textContent=appText('Lisää uusi yritys','Lägg till nytt företag','Add a new company');
              add.addEventListener('click',()=>workspaceButton.click());
              feedback.appendChild(add);
            }
            feedback.style.display='block';
          }
          $('#websiteImportProgress').style.display='none';
          return;
        }
      }
      const original = button.textContent;
      button.disabled = true;
      button.textContent = appText('Luetaan sivua…','Läser webbplatsen…','Reading website…');
      $('#businessProfileMsg').innerHTML = '';
      const progress=document.getElementById('websiteImportProgress');
      const progressBar=document.getElementById('websiteImportProgressBar');
      const progressPercent=document.getElementById('websiteImportProgressPercent');
      const progressLabel=document.getElementById('websiteImportProgressLabel');
      const progressError=document.getElementById('websiteImportProgressError');
      if(progressError){progressError.style.display='none';progressError.replaceChildren();}
      if(progress) progress.style.display='block';
      const setProgress=(value,label)=>{
        const v=Math.max(0,Math.min(100,Math.round(value||0)));
        if(progressBar) progressBar.style.width=v+'%';
        if(progressPercent) progressPercent.textContent=v+'%';
        if(progressLabel&&label) progressLabel.textContent=label;
      };
      setProgress(0,appText('Valmistellaan hakua…','Förbereder sökning…','Preparing scan…'));
      try {
        let result=null;
        let started=null;
        try {
          started=await api('/api/app/import-website/start',{method:'POST',body:JSON.stringify({website})});
        } catch (startError) {
          // 4xx responses are actionable validation, billing or tenant-isolation
          // failures. Retrying through the direct endpoint is not a scan and
          // previously left customers looking at a fictitious "4% progress".
          const retryable = [404,405,500,502,503,504].includes(Number(startError?.status));
          if(!retryable) throw startError;
          setProgress(0,appText('Yritetään toista hakutapaa…','Försöker en annan sökmetod…','Trying another scan method…'));
          result=await api('/api/app/import-website',{method:'POST',body:JSON.stringify({website})});
        }
        if(!result){
          if(!started?.jobId) throw new Error(appText('Hakua ei voitu käynnistää. Yritä uudelleen.','Sökningen kunde inte startas. Försök igen.','The scan could not be started. Please try again.'));
          const scanDeadline=Date.now()+6*60*1000;
          while(!result){
            if(Date.now()>scanDeadline) throw new Error(appText('Haku kesti liian kauan. Yritä uudelleen.','Sökningen tog för lång tid. Försök igen.','The scan took too long. Please try again.'));
            await new Promise(resolve=>setTimeout(resolve,1000));
            const state=await api('/api/app/import-website/status/'+encodeURIComponent(started.jobId));
            const detail=Number(state.scanned||0)+' / '+Number(state.total||0);
            setProgress(Number(state.percent||0),appText('Käyty läpi '+detail+' sivua','Skannat '+detail+' sidor','Scanned '+detail+' pages'));
            if(state.status==='error') throw new Error(state.error||appText('Haku epäonnistui.','Sökningen misslyckades.','Scan failed.'));
            if(state.status==='done') result=state.result;
          }
        }
        setProgress(100,appText('Valmis','Klart','Complete'));
        // Imported content must be reviewed before it enters bot knowledge.
        // However, a single exact email can safely PRE-FILL an empty input;
        // the customer still explicitly saves the public-facing contact email.
        if (formEl?.elements.website) formEl.elements.website.value = website;
        const candidates = Array.isArray(result.candidates) ? result.candidates : [];
        const emailInput=formEl?.elements.email;
        const suggestionArea=document.getElementById('importEmailSuggestions');
        const emailStatus=document.getElementById('profileEmailMsg');
        const emailChoice=chooseImportedContactEmail(candidates,emailInput?.value||'');
        let emailPrefilled=false;
        const stageImportedEmail=(email)=>{
          if(!emailInput) return;
          emailInput.value=email;
          emailInput.dispatchEvent(new Event('input',{bubbles:true}));
          if(emailStatus) {
            emailStatus.dataset.status='pending';
            emailStatus.textContent=appText(
              'Sähköposti löytyi sivustolta ja lisättiin kenttään. Tarkista osoite ja paina Tallenna sähköpostiosoite.',
              'E-postadressen hittades på webbplatsen. Kontrollera adressen och klicka på Spara e-postadress.',
              'Email found on the website and added to the field. Verify it and click Save email address.'
            );
          }
        };
        if(emailChoice.autoFill && emailInput && !emailInput.value.trim()) {
          stageImportedEmail(emailChoice.autoFill);
          emailPrefilled=true;
        }
        if(suggestionArea) {
          suggestionArea.replaceChildren();
          if(emailChoice.suggestions.length) {
            const intro=document.createElement('small');
            intro.className='field-hint';
            intro.textContent=appText(
              emailChoice.foundCount>1?'Sivustolta löytyi useita sähköpostiosoitteita. Valitse oikea:':'Sivustolta löytyi myös tämä sähköpostiosoite:',
              emailChoice.foundCount>1?'Flera e-postadresser hittades. Välj rätt adress:':'Den här e-postadressen hittades också:',
              emailChoice.foundCount>1?'Multiple email addresses were found. Choose the correct one:':'Another email address was found:'
            );
            suggestionArea.appendChild(intro);
            for(const item of emailChoice.suggestions) {
              const pick=document.createElement('button');
              pick.type='button';
              pick.className='btn ghost import-email-choice';
              pick.textContent=item.email;
              pick.title=appText('Käytä tätä sähköpostiosoitetta','Använd den här e-postadressen','Use this email address');
              pick.addEventListener('click',()=>{
                stageImportedEmail(item.email);
                suggestionArea.replaceChildren();
              });
              suggestionArea.appendChild(pick);
            }
          }
        }
        const summary=result.coverage;
        // A missing topic means that the scan did not verify it, not that the
        // company has no such service. Keep these labels localized in FI/SV/EN.
        const coverageLabels={
          services:appText('palvelut','tjänster','services'),
          prices:appText('hinnat','priser','prices'),
          contacts:appText('yhteystiedot','kontaktuppgifter','contact details'),
          hours:appText('aukioloajat','öppettider','opening hours'),
          locations:appText('toimipisteet','verksamhetsställen','locations'),
          products:appText('tuotteet','produkter','products'),
          bookings:appText('ajanvaraus','tidsbokning','bookings'),
          serviceAreas:appText('toimialueet','serviceområden','service areas')
        };
        const coverageTopics=summary?.found && typeof summary.found==='object'
          ? Object.entries(summary.found).filter(([key,value])=>value && coverageLabels[key])
            .map(([key])=>coverageLabels[key]):[];
        const missingTopics=Array.isArray(summary?.notVerified)
          ? summary.notVerified.filter(key=>coverageLabels[key]).map(key=>coverageLabels[key]):[];
        const coverageInfo=summary ? '<div class="notice" role="status">'+
          appText('Tarkistettuja sivuja: ','Kontrollerade sidor: ','Pages inspected: ')+Number(summary.pagesScanned||0)+
          ' · PDF: '+Number(summary.documentFilesRead||0)+
          ' · OCR: '+Number(summary.imagesRead||0)+
          (summary.partial?' · '+appText('Haku jäi osittaiseksi','Sökningen var delvis ofullständig','Some sources could not be read'):'')+
          (coverageTopics.length?'<p>'+appText('Löydetty: ','Hittat: ','Found: ')+
            coverageTopics.map(x=>esc(x)).join(', ')+'</p>':'')+
          (missingTopics.length?'<p>'+appText('Ei varmistettu tässä haussa: ','Inte bekräftat i denna skanning: ','Not verified in this scan: ')+
            missingTopics.map(x=>esc(x)).join(', ')+'</p>':'')+
          '</div>':'';
        const review = document.getElementById('websiteImportReview');
        if (review) {
          review.innerHTML = coverageInfo + (candidates.length ? `
            <div class="website-import-review-head">
              <div><b>${appText('Respondo löysi ' + candidates.length + ' tietoa ' + Number(result.pagesScanned || 0) + ' sivulta.','Respondo hittade ' + candidates.length + ' uppgifter på ' + Number(result.pagesScanned || 0) + ' sidor.','Respondo found ' + candidates.length + ' items across ' + Number(result.pagesScanned || 0) + ' pages.')}</b>
              <small>${appText('Valitse vain tiedot, jotka olet tarkistanut oikeiksi. Mitään ei lisätä bottiin ilman hyväksyntääsi.','Välj endast uppgifter som du har kontrollerat är korrekta. Inget läggs till i botten utan ditt godkännande.','Select only information you have verified as correct. Nothing is added to the bot without your approval.')}</small></div>
              <div class="website-import-review-actions">
                <button type="button" class="btn ghost" id="selectAllWebsiteImport">${appText('Valitse kaikki','Välj alla','Select all')}</button>
                <button type="button" class="btn dashboard-action" id="approveWebsiteImport">${appText('Hyväksy valitut bottiin','Godkänn valda till botten','Approve selected for bot')} →</button>
              </div>
            </div>
            <div class="website-import-candidates">
              ${candidates.map((item,i)=>`<label class="website-import-candidate">
                <input type="checkbox" data-import-index="${i}">
                <span><b>${esc(item.title || item.category || '')}</b><p>${esc(item.answer)}</p><small>${esc(item.sourceUrl || '')}</small></span>
              </label>`).join('')}
            </div>` : '<div class="notice">' + appText('Sivustolta ei löytynyt luotettavasti poimittavia tuotteita, palveluita, hintoja, yhteystietoja, aukioloaikoja tai tarjouspyyntölinkkiä. Voit lisätä tiedot käsin.','Inga tillförlitliga produkter, tjänster, priser, kontaktuppgifter, öppettider eller offertlänkar kunde hämtas. Du kan lägga till uppgifterna manuellt.','No reliable products, services, prices, contact details, opening hours or quote link could be extracted. You can add the details manually.') + '</div>');
          // Validate imported knowledge automatically after crawling, without blocking
          // approval or presenting source citations as proof of factual correctness.
          if (candidates.length) {
            const audit=document.createElement('section');
            audit.id='websiteImportQualityReport';
            audit.className='website-import-review-head';
            audit.setAttribute('aria-live','polite');
            const readiness=result.readiness;
            const missing=Array.isArray(readiness?.missing)?readiness.missing:[];
            const topicNames={
              services:appText('Palvelut','Tjänster','Services'),
              pricing:appText('Hinnat','Priser','Pricing'),
              hours:appText('Aukioloajat','Öppettider','Opening hours'),
              contact:appText('Yhteystiedot','Kontaktuppgifter','Contact'),
              location:appText('Sijainti','Plats','Location'),
              quote:appText('Tarjouspyyntö','Offertförfrågan','Quote requests'),
              delivery:appText('Toimitus','Leverans','Delivery'),
              returns:appText('Palautukset','Returer','Returns'),
              warranty:appText('Takuu','Garanti','Warranty'),
              payment:appText('Maksutavat','Betalningsmetoder','Payment methods')
            };
            const coverage=Number(readiness?.coveragePercent||0);
            audit.innerHTML='<div><b>'+esc(appText('Tietopohjan kattavuus','Kunskapsbasens täckning','Knowledge coverage'))+': '+coverage+'%</b>'+
              '<small>'+esc(missing.length
                ? appText('Tarkista puuttuvat tiedot: ','Kontrollera saknade uppgifter: ','Review missing information: ')+missing.map(id=>topicNames[id]||id).join(', ')
                : appText('Kaikki tarkistettavat tietoryhmät löytyivät.','Alla kontrollerade informationskategorier hittades.','All audited information categories were found.'))+'</small>'+
              '<small id="websiteImportValidationStatus">'+esc(appText('Bottia testataan automaattisesti…','Boten testas automatiskt…','Testing bot automatically…'))+'</small></div>';
            review.prepend(audit);
            const status=audit.querySelector('#websiteImportValidationStatus');
            if(result.jobId) {
              api('/api/app/import-website/validate/'+encodeURIComponent(result.jobId),{method:'POST'})
                .then(payload=>{
                  if(!audit.isConnected || !status) return;
                  const counts=payload?.validation?.counts||{};
                  const grounded=Number(counts.grounded_candidate||0), safe=Number(counts.safe||0), flagged=Number(counts.review||0);
                  const executed=Number(payload?.validation?.executed||0);
                  status.textContent=appText(
                    'Bottitestit: '+executed+' kysymystä. '+grounded+' lähteellistä vastausta, '+safe+' turvallista siirtoa, '+flagged+' tarkistettavaa. Lähdeviite ei yksin takaa vastauksen oikeellisuutta.',
                    'Bottest: '+executed+' frågor. '+grounded+' källhänvisningar, '+safe+' säkra överlämningar, '+flagged+' att granska. Källhänvisning garanterar inte att svaret är korrekt.',
                    'Bot tests: '+executed+' questions. '+grounded+' source-backed candidates, '+safe+' safe handoffs, '+flagged+' to review. A citation does not prove factual correctness.'
                  );
                  const remediations=payload?.validation?.remediations?.recommendations||[];
                  if(remediations.length){
                    const panel=document.createElement('details');
                    const heading=document.createElement('summary');
                    heading.textContent=appText('Suositellut korjaukset','Rekommenderade åtgärder','Recommended fixes')+' ('+remediations.length+')';
                    panel.appendChild(heading);
                    const actionLabels={
                      verify_and_add_missing_company_fact:appText('Tarkista puuttuva yritystieto ja lisää se tietopohjaan.','Kontrollera och lägg till den saknade företagsuppgiften.','Verify and add the missing company fact.'),
                      review_value_and_source_matching:appText('Tarkista luvut ja lähteiden kohdistus. Korjaa yhteistä logiikkaa tarvittaessa.','Kontrollera siffrorna och källmatchningen. Förbättra vid behov den gemensamma logiken.','Review numbers and source matching. Fix shared logic if needed.'),
                      block_unsourced_company_claims:appText('Älä hyväksy vastausta ilman saman yrityksen vahvistettua lähdettä.','Godkänn inte svar utan bekräftad källa från samma företag.','Reject answers lacking verified sources from this company.'),
                      improve_retrieval_for_verified_fact:appText('Paranna tiedonhaun osuvuutta jo löytyneelle tiedolle.','Förbättra sökningen för redan tillgänglig information.','Improve retrieval for facts already available.'),
                      investigate_answer_pipeline_error:appText('Tarkista vastausketjun virhe ja lokit.','Granska felet i svarskedjan och loggarna.','Inspect the answering pipeline error and logs.'),
                      inspect_evidence_and_answer:appText('Vertaa vastausta alkuperäisiin yritystietoihin.','Jämför svaret med företagets ursprungliga uppgifter.','Compare the answer with original company information.'),
                      resolve_conflicting_source_facts:appText('Varmista oikea tieto ristiriitaisista lähteistä.','Bekräfta rätt uppgift från motstridiga källor.','Confirm the correct fact from conflicting sources.'),
                      remove_navigation_or_cookie_content:appText('Poista virheellisesti tuotu sivuston käyttöliittymäteksti.','Ta bort felaktigt importerad navigerings- eller cookietext.','Remove incorrectly imported navigation or cookie text.')
                    };
                    const ul=document.createElement('ul');
                    for(const item of remediations.slice(0,20)){
                      const li=document.createElement('li');
                      const prefix=item.scope==='shared_logic'
                        ? appText('Yhteinen bottilogiikka','Gemensam botlogik','Shared bot logic')
                        : appText('Yrityskohtainen tieto','Företagsuppgifter','Company-specific information');
                      li.textContent=prefix+' · '+(topicNames[item.topic]||item.topic||'')+' · '+(actionLabels[item.nextStep]||appText('Tarkista ongelma.','Granska problemet.','Review issue.'))+' ('+Number(item.count||0)+')';
                      ul.appendChild(li);
                    }
                    panel.appendChild(ul);
                    const note=document.createElement('small');
                    note.textContent=appText('Nämä ovat korjausehdotuksia. Yrityksen tietoja ei muuteta automaattisesti.',
                      'Det här är förslag. Företagets uppgifter ändras inte automatiskt.',
                      'These are recommendations. Company facts are not changed automatically.');
                    panel.appendChild(note);
                    audit.appendChild(panel);
                  }
                  const failed=(payload?.validation?.results||[]).filter(item=>item.status==='review').slice(0,18);
                  if(failed.length){
                    const details=document.createElement('details');
                    const summary=document.createElement('summary');
                    summary.textContent=appText('Näytä tarkistettavat kysymykset','Visa frågor att granska','Show questions to review')+' ('+failed.length+')';
                    details.appendChild(summary);
                    const items=document.createElement('ul');
                    for(const item of failed){
                      const li=document.createElement('li');
                      li.textContent='['+String(item.language||'').toUpperCase()+'] '+String(item.question||'')+' — '+String(item.reason||'');
                      items.appendChild(li);
                    }
                    details.appendChild(items);
                    audit.appendChild(details);
                  }
                })
                .catch(()=>{
                  if(status && audit.isConnected) status.textContent=appText(
                    'Bottitestiä ei voitu suorittaa. Yritystiedot voi silti tarkistaa ja hyväksyä.',
                    'Bottestet kunde inte slutföras. Företagsuppgifterna kan fortfarande granskas och godkännas.',
                    'Bot validation could not complete. You can still review and approve company facts.'
                  );
                });
            } else if(status) status.textContent=appText(
              'Automaattinen bottitesti ei ole käytettävissä suorassa varahaussa.',
              'Automatiskt bottest är inte tillgängligt vid reservsökning.',
              'Automated bot validation is unavailable for the fallback scan.'
            );
          }
          document.getElementById('selectAllWebsiteImport')?.addEventListener('click', (event) => {
            const boxes=[...review.querySelectorAll('[data-import-index]')];
            const shouldSelect=boxes.some((box)=>!box.checked);
            boxes.forEach((box)=>{box.checked=shouldSelect;});
            event.currentTarget.textContent=shouldSelect
              ? appText('Poista kaikki valinnat','Avmarkera alla','Deselect all')
              : appText('Valitse kaikki','Välj alla','Select all');
          });
          document.getElementById('approveWebsiteImport')?.addEventListener('click', async (event) => {
            const approveButton = event.currentTarget;
            const checked=[...review.querySelectorAll('[data-import-index]:checked')];
            const selectedIndexes=checked.map((input)=>Number(input.dataset.importIndex)).filter(Number.isInteger);
            const selected=selectedIndexes.map((index)=>candidates[index]).filter(Boolean);
            if (!selected.length) return;
            const previous = approveButton.textContent;
            approveButton.disabled = true;
            approveButton.textContent = appText('Tallennetaan…','Sparar…','Saving…');
            try {
              const approvalPayload=result?.jobId
                ? {jobId:result.jobId,indexes:selectedIndexes}
                : {items:selected};
              const saved = await api('/api/app/import-website/approve',{method:'POST',body:JSON.stringify(approvalPayload)});
              if (!approveButton.isConnected) return;
              approveButton.textContent = appText('Lisätty bottiin ✓','Tillagt i botten ✓','Added to bot ✓');
              $('#businessProfileMsg').innerHTML = '<div class="notice success">' + appText(String(saved.added || 0) + ' verkkosivulta löydettyä tietoa lisättiin botin tietopohjaan.','Valda webbplatsuppgifter lades till i bottens kunskapsbas.','Selected website information was added to the bot knowledge base.') + '</div>';
              void refreshApprovedKnowledge(approveButton, review);
              if(Number(saved.added||0)>0)document.dispatchEvent(new CustomEvent('respondo:website-knowledge-approved'));
              // Retest automatically after approval, comparing the same FI/SV/EN
              // questions to the earlier import snapshot. Never block approval.
              if(result?.jobId){
                const audit=document.getElementById('websiteImportQualityReport');
                if(audit){
                  const old=audit.querySelector('#websiteImportRetestSummary');
                  old?.remove();
                  const section=document.createElement('section');
                  section.id='websiteImportRetestSummary';
                  section.setAttribute('aria-live','polite');
                  section.className='notice';
                  section.textContent=appText('Testataan hyväksytyt tiedot uudelleen…','Testar de godkända uppgifterna igen…','Retesting approved company facts…');
                  audit.appendChild(section);
                  api('/api/app/import-website/retest/'+encodeURIComponent(result.jobId),{method:'POST'})
                    .then(payload=>{
                      if(!section.isConnected)return;
                      const comparison=payload?.retest?.comparison||{};
                      const counts=payload?.retest?.validation?.counts||{};
                      const improved=Number(comparison.improvedCandidates||0);
                      const regressions=Number(comparison.regressions||0);
                      const review=Number(counts.review||0);
                      const compared=Number(comparison.compared||0);
                      section.textContent=appText(
                        'Uudelleentestaus: '+compared+' kysymystä vertailtu. '+improved+' mahdollisesti parantunut, '+regressions+' heikentynyt ja '+review+' tarkistettavaa. Tulokset eivät yksin vahvista vastausten oikeellisuutta.',
                        'Nytt test: '+compared+' frågor jämförda. '+improved+' möjliga förbättringar, '+regressions+' försämringar och '+review+' att granska. Resultatet bevisar inte att svaren är korrekta.',
                        'Retest: '+compared+' questions compared. '+improved+' potential improvements, '+regressions+' regressions and '+review+' requiring review. Results do not prove factual correctness.'
                      );
                      const changes=Array.isArray(comparison.changes)?comparison.changes:[];
                      if(changes.length){
                        const details=document.createElement('details');
                        const summary=document.createElement('summary');
                        summary.textContent=appText('Näytä muuttuneet vastaukset','Visa ändrade resultat','Show changed results')+' ('+changes.length+')';
                        details.appendChild(summary);
                        const list=document.createElement('ul');
                        for(const change of changes){
                          const item=document.createElement('li');
                          item.textContent='['+String(change.language||'').toUpperCase()+'] '+String(change.question||'')+' — '+String(change.before||'')+' → '+String(change.after||'');
                          list.appendChild(item);
                        }
                        details.appendChild(list);
                        section.appendChild(details);
                      }
                    })
                    .catch(()=>{
                      if(section.isConnected)section.textContent=appText(
                        'Uudelleentestaus epäonnistui. Hyväksytyt tiedot pysyvät tallessa.',
                        'Det nya testet misslyckades. Godkända uppgifter har sparats.',
                        'Retest failed. Approved company facts remain saved.'
                      );
                    });
                }
              }


            } catch(err) {
              if (!approveButton.isConnected) return;
              approveButton.disabled = false;
              approveButton.textContent = previous;
              $('#businessProfileMsg').innerHTML = '<div class="notice error">' + esc(err.message) + '</div>';
            }
          });
        }
        $('#businessProfileMsg').innerHTML = '<div class="notice success">' + (
          emailPrefilled
            ? appText('Tiedot haettu. Löydetty sähköposti täytettiin kenttään, mutta sitä ei ole vielä tallennettu. Tarkista osoite ja tallenna. Hyväksy muut tiedot erikseen alla.',
                'Uppgifter hämtade. E-postadressen fylldes i men har inte sparats. Kontrollera och spara adressen. Godkänn övriga uppgifter separat nedan.',
                'Information found. The email was filled in but is not saved yet. Verify and save it. Approve other details separately below.')
            : appText('Tiedot haettu. Tarkista alla olevat löydöt ennen hyväksymistä. Tallennettuja perustietoja ei korvattu automaattisesti.',
                'Uppgifter hämtade. Granska fynden nedan. Sparade företagsuppgifter har inte skrivits över.',
                'Information found. Review the results below. Existing saved business details were not overwritten.')
        ) + '</div>';
        button.textContent = appText('Tiedot haettu ✓','Uppgifter hämtade ✓','Details imported ✓');
        setTimeout(() => { button.textContent = original; button.disabled = false; }, 1800);
      } catch (err) {
        if(progress) progress.style.display='none';
        if(progressBar) progressBar.style.width='0%';
        if(progressPercent) progressPercent.textContent='0%';
        if(progressError){
          progressError.replaceChildren();
          progressError.style.display='block';
          const reason=document.createElement('div');
          reason.textContent=err?.message || appText('Haku ei onnistunut.','Importen misslyckades.','Import failed.');
          progressError.appendChild(reason);
          if(/Respondo AI:n omaan työtilaan/i.test(String(err?.message||''))){
            const details=document.createElement('p');
            details.textContent=appText(
              'Respondo AI:n omat tiedot ja muiden yritysten tiedot pidetään erillään. Kokeile ulkopuolista sivua demossa tai lisää sille oma yritystyötila.',
              'Respondos egna uppgifter och andra företags uppgifter hålls åtskilda. Testa en extern webbplats i demon eller skapa en separat företagsarbetsyta.',
              'Respondo company data is kept separate from other companies. Test another website in the demo or create a separate business workspace.'
            );
            progressError.appendChild(details);
            const demoLink=document.createElement('a');
            demoLink.href='/demo?lang='+encodeURIComponent(currentLang());
            demoLink.textContent=appText('Pyydä demo','Boka demo','Book a demo');
            demoLink.className='btn ghost';
            progressError.appendChild(demoLink);
            const addWorkspace=document.getElementById('workspaceAddButton');
            if(addWorkspace){
              const addButton=document.createElement('button');
              addButton.type='button';
              addButton.className='btn ghost';
              addButton.textContent=appText('Lisää yritys','Lägg till företag','Add company');
              addButton.addEventListener('click',()=>addWorkspace.click());
              progressError.appendChild(addButton);
            }
          }
        }
        button.disabled = false;
        button.textContent = original;
        $('#businessProfileMsg').innerHTML = '';
      }
    });

    for(const button of document.querySelectorAll('[data-price-choice]'))button.addEventListener('click',async()=>{
      button.disabled=true;try{await api('/api/app/confirm-service-price',{method:'POST',body:button.dataset.priceChoice});button.textContent=appText('Vahvistettu','Bekräftat','Confirmed');}
      catch(e){button.disabled=false;button.textContent=e.message;}
    });
    document.querySelector('#supportNotice')?.addEventListener('submit',async e=>{
      e.preventDefault();const form=e.currentTarget,fields=Object.fromEntries(new FormData(form));form.querySelector('button').disabled=true;
      try{await api('/api/app/support-notices',{method:'POST',body:JSON.stringify({...fields,until:new Date(fields.until).toISOString()})});form.reset();form.querySelector('output').textContent=appText('Julkaistu','Publicerat','Published');}
      catch(err){form.querySelector('output').textContent=err.message;}finally{form.querySelector('button').disabled=false;}
    });
    for(const button of document.querySelectorAll('[data-replay],[data-remove-replay]'))button.addEventListener('click',async()=>{
      button.disabled=true;
      const remove=Boolean(button.dataset.removeReplay);
      const output=button.nextElementSibling?.classList.contains('replay-result')?button.nextElementSibling:document.createElement('div');
      output.className='replay-result';output.setAttribute('role','status');
      try{
        const result=await api('/api/app/conversations/'+encodeURIComponent(button.dataset.replay||button.dataset.removeReplay)+'/replay',{method:'POST',body:JSON.stringify({remove,expected:button.closest('.conversation-log-item')?.querySelector('[data-expected]')?.value||undefined,variant:button.closest('.conversation-log-item')?.querySelector('[data-variant]')?.value||undefined})});
        if(remove){button.parentElement.remove();return;}
        output.replaceChildren();
        if(result.check)for(const check of result.check.outputs){const line=document.createElement('p');line.textContent=(check.passed?'✓ ':'✗ ')+check.message+' · '+check.answer;output.append(line);}
        for(const turn of result.turns){
          const title=document.createElement('strong');title.textContent=turn.message;
          const before=document.createElement('p'),after=document.createElement('p');
          before.textContent=appText('Aiemmin · ','Tidigare · ','Before · ')+turn.previous;after.textContent=appText('Nyt · ','Nu · ','Now · ')+turn.current;
          output.append(title,before,after);
        }
      }catch(error){output.textContent=error.message;}finally{button.disabled=false;if(button.isConnected)button.after(output);}
    });
    for(const button of document.querySelectorAll('[data-lead-stage]'))button.addEventListener('click',async()=>{
      button.disabled=true;
      try{await api('/api/app/leads/'+encodeURIComponent(button.dataset.lead)+'/stage',{method:'PATCH',body:JSON.stringify({stage:button.dataset.leadStage})});await dashboard();}
      catch(error){button.disabled=false;button.title=error.message;}
    });
    bindBotColorPicker($('#businessProfileForm'));
    document.querySelectorAll('.bot-avatar-option').forEach((button) => {
      button.addEventListener('click', () => {
        const formEl = $('#businessProfileForm');
        const value = button.dataset.avatar || 'robot-1';
        if (formEl?.elements?.botAvatar) formEl.elements.botAvatar.value = value;
        document.querySelectorAll('.bot-avatar-option').forEach((x) => x.classList.toggle('selected',x === button));
        const current = $('#botAvatarCurrent');
        const preview = $('#previewAvatarVisual');
        if (current) current.innerHTML = botAvatarMarkup(value);
        if (preview) preview.innerHTML = botAvatarMarkup(value);
        $('#botAvatarMsg').innerHTML = '';
      });
    });

    $('#businessProfileForm')?.elements?.botName?.addEventListener('input', (e) => {
      const preview = $('#previewBotName');
      if (preview) preview.textContent = String(e.currentTarget.value || '').trim() || 'RESPONDO AI';
    });

    $('#botAvatarUpload')?.addEventListener('change', async (e) => {
      const file = e.currentTarget.files?.[0];
      if (!file) return;
      $('#botAvatarMsg').innerHTML = '<div class="bot-avatar-processing">' + appText('Käsitellään kuvaa…','Bearbetar bilden…','Processing image…') + '</div>';
      try {
        const data = await imageFileToAvatarData(file);
        const formEl = $('#businessProfileForm');
        if (formEl?.elements?.botAvatar) formEl.elements.botAvatar.value = data;
        document.querySelectorAll('.bot-avatar-option').forEach((x) => x.classList.remove('selected'));
        const current = $('#botAvatarCurrent');
        const preview = $('#previewAvatarVisual');
        if (current) current.innerHTML = botAvatarMarkup(data);
        if (preview) preview.innerHTML = botAvatarMarkup(data);
        $('#botAvatarMsg').innerHTML = '<div class="bot-avatar-processing success">' + appText('Oma kuva valittu ✓','Egen bild vald ✓','Custom image selected ✓') + '</div>';
      } catch (err) {
        $('#botAvatarMsg').innerHTML = '<div class="bot-avatar-processing error">' + esc(err.message) + '</div>';
      } finally {
        e.currentTarget.value = '';
      }
    });

    const profileEmailInput=$('#profileContactEmail');
    const profileEmailMsg=$('#profileEmailMsg');
    profileEmailInput?.addEventListener('input',()=>{
      if(profileEmailMsg) {
        profileEmailMsg.textContent=appText('Tallentamattomia muutoksia','Osparade ändringar','Unsaved changes');
        profileEmailMsg.dataset.status='pending';
      }
    });
    $('#saveProfileEmail')?.addEventListener('click',async(event)=>{
      const button=event.currentTarget;
      const next=String(profileEmailInput?.value||'').trim();
      if (next && !profileEmailInput.checkValidity()) {
        profileEmailInput.reportValidity();
        return;
      }
      const original=button.textContent;
      button.disabled=true;
      button.textContent=appText('Tallennetaan…','Sparar…','Saving…');
      try {
        const saved=await api('/api/app/business-email',{
          method:'POST',body:JSON.stringify({email:next})
        });
        if(profileEmailInput) profileEmailInput.value=saved.email||'';
        if(profileEmailMsg){
          profileEmailMsg.dataset.status='saved';
          profileEmailMsg.textContent=appText('Sähköposti tallennettu. Botti käyttää nyt tätä osoitetta.','E-postadressen sparades. Botten använder nu denna adress.','Email saved. The bot now uses this address.');
        }
      } catch(error) {
        if(profileEmailMsg) {
          profileEmailMsg.dataset.status='error';
          profileEmailMsg.textContent=error.message;
        }
      } finally {
        button.disabled=false;
        button.textContent=original;
      }
    });

    $('#businessProfileForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      const button = e.currentTarget.querySelector('button[type="submit"]');
      const original = button.innerHTML;
      button.disabled = true;
      button.innerHTML = appText('Tallennetaan…','Sparar…','Saving…');
      $('#businessProfileMsg').innerHTML = '';
      try {
        const savedProfile=await api('/api/app/business-profile', {
          method: 'POST',
          body: JSON.stringify({
            botName: form.get('botName'),
            botAvatar: form.get('botAvatar'),
            botColor: form.get('botColor'),
            greeting: form.get('greeting'),
            tone: form.get('tone'),
            pricing: form.get('pricing'),
            hours: form.get('hours'),
            phone: form.get('phone'),
            email: form.get('email'),
            services: form.get('services'),
            serviceArea: form.get('serviceArea'),
            address: form.get('address'),
            website: form.get('website'),
            quoteRequestUrl: form.get('quoteRequestUrl'),
            bookingUrl: form.get('bookingUrl'),
            quotePolicy:{rule:form.get('extraService')||form.get('extraQuestion')?{service:form.get('extraService'),question:form.get('extraQuestion')}:null,prices:form.get('quotePriceMode'),dates:form.get('quoteDates'),replyWindow:form.get('quoteReplyWindow')||'',minimum:form.get('quoteMinimum')?Number(form.get('quoteMinimum')):null},
            averageLeadValue: form.get('averageLeadValue'),
            salesNotificationEmail: form.get('salesNotificationEmail'),
            notes: form.get('notes'),
          }),
        });
        $('#businessProfileMsg').innerHTML = '<div class="notice success">' + appText('Yrityksen tiedot tallennettu. Botti käyttää nyt tallennettuja tietoja.','Företagsuppgifterna har sparats. Botten använder nu de sparade uppgifterna.','Company details saved. The bot now uses the saved information.') + '</div>';
        // Refresh the installation view after the website changes; it was rendered from an older dashboard snapshot.
        const savedWebsite=String(savedProfile.website||'').trim();
        const installWebsite=$('#googleSitesWebsite');
        if(installWebsite)installWebsite.value=isPublishedGoogleSitesUrl(savedWebsite)?savedWebsite:'';
        const linked=$('#install .license-lock:not(.google-sites-install-card)');
        if(linked){
          const name=linked.querySelector('b'), hint=linked.querySelector('small');
          if(name)name.textContent=savedWebsite||appText('Et ole vielä lisännyt verkkosivua','Du har inte lagt till en webbplats ännu','You have not added a website yet');
          if(hint)hint.textContent=savedWebsite?appText('Tämä asennuskoodi toimii vain yllä olevalla verkkosivulla.','Installationskoden fungerar endast på webbplatsen ovan.','This installation code works only on the website above.'):appText('Lisää ensin verkkosivusi osoite.','Lägg först till din webbadress.','Save your website address first.');
          const verify=$('#verifyInstallation');if(verify)verify.disabled=!savedWebsite;
          const code=$('#installCode');
          if(code && String(savedWebsite)!==String(linked.dataset.savedWebsite||''))code.textContent=String(code.textContent||'').replace(/\sdata-sites-key="[^"]*"/g,'');
          linked.dataset.savedWebsite=savedWebsite;
        }
        if(profileEmailMsg){
          profileEmailMsg.dataset.status='saved';
          profileEmailMsg.textContent=appText('Sähköposti tallennettu.','E-postadressen sparades.','Email saved.');
        }
        button.disabled = false;
        button.innerHTML = appText('Tallennettu ✓','Sparat ✓','Saved ✓');
        setTimeout(() => (button.innerHTML = original), 1800);
      } catch (err) {
        button.disabled = false;
        button.innerHTML = original;
        $('#businessProfileMsg').innerHTML = `<div class="notice error">${esc(err.message)}</div>`;
      }
    });

    // Keep large imported knowledge bases usable on mobile without a
    // multi-thousand-row initial scroll. Items stay mounted so existing
    // edit, delete and quick-reply listeners continue working.
    const knowledgeList = $('#knowledgeList');
    const knowledgeSearch = $('#knowledgeSearch');
    const knowledgeLoadMore = $('#knowledgeLoadMore');
    const knowledgeVisibleCount = $('#knowledgeVisibleCount');
    const knowledgePageSize = 24;
    let knowledgeLimit = knowledgePageSize;
    const updateKnowledgeVisibility = () => {
      const term = String(knowledgeSearch?.value || '').trim().toLocaleLowerCase();
      let matches = 0;
      let showing = 0;
      for (const item of knowledgeList?.querySelectorAll(':scope > .knowledge-item') || []) {
        const text = term ? String(item.textContent || '').toLocaleLowerCase() : '';
        const match = !term || text.includes(term);
        if (match) matches++;
        const visible = match && matches <= knowledgeLimit;
        item.hidden = !visible;
        if (visible) showing++;
      }
      if (knowledgeLoadMore) {
        knowledgeLoadMore.hidden = matches <= knowledgeLimit;
        knowledgeLoadMore.textContent = appText('Näytä lisää vastauksia','Visa fler svar','Show more answers') + ' (' + (matches - showing) + ')';
      }
      if (knowledgeVisibleCount) knowledgeVisibleCount.textContent = appText('Näytetään','Visar','Showing') + ' ' + showing + '/' + matches;
    };
    knowledgeSearch?.addEventListener('input', () => {
      knowledgeLimit = knowledgePageSize;
      updateKnowledgeVisibility();
    });
    knowledgeLoadMore?.addEventListener('click', () => {
      knowledgeLimit += knowledgePageSize;
      updateKnowledgeVisibility();
    });
    updateKnowledgeVisibility();

    async function refreshApprovedKnowledge(approveButton, review) {
      const stillCurrent = () => approveButton.isConnected && knowledgeList?.isConnected;
      try {
        const data = await api('/api/app/dashboard?section=knowledge');
        if (!stillCurrent()) return;
        if (data.tenant?.id !== knowledgeList.dataset.tenantId || !Array.isArray(data.knowledge)) throw new Error('Unexpected knowledge response');
        const panel = knowledgeList.closest('.knowledge-panel');
        const items = data.knowledge;
        const selected = items.filter(item => item.source_type !== 'profile' && item.quick_reply_order).length;
        panel.querySelector('#knowledgeCount').textContent = items.length + ' ' + appText('kohdetta','poster','items');
        panel.querySelector('#knowledgeQuickCount').textContent = selected + '/3 ' + appText('valittu','valda','selected');
        panel.querySelector('#knowledgeToolbar').hidden = !items.length;
        knowledgeList.innerHTML = knowledgeItemsMarkup(items);
        updateKnowledgeVisibility();
      } catch {
        if (!stillCurrent()) return;
        const notice = document.createElement('p');
        notice.className = 'notice';
        notice.setAttribute('role','status');
        notice.textContent = appText(
          'Tiedot tallennettiin. Päivitä sivu nähdäksesi päivitetyn tietopohjan.',
          'Uppgifterna sparades. Ladda om sidan för att se den uppdaterade kunskapsbasen.',
          'The information was saved. Reload the page to see your updated knowledge base.'
        );
        review.querySelector('.website-import-review-head')?.after(notice);
      }
    }

    knowledgeList?.addEventListener('click', (event) => {
      const button = event.target.closest?.('.knowledge-edit-btn');
      if (!button) return;
      const item = button.closest('.knowledge-item');
      const id = item?.dataset.knowledgeId;
      const title = item?.querySelector('.knowledge-item-top > b')?.textContent?.trim() || '';
      const answer = item?.querySelector('p')?.textContent?.trim() || '';
      if (!id) return;
      const old = item.querySelector('.knowledge-inline-editor');
      if (old) { old.remove(); return; }
      const editor = document.createElement('form');
      editor.className = 'knowledge-inline-editor';
      editor.innerHTML = '<label>' + appText('Otsikko','Rubrik','Title') + '<input name="title" required></label>' +
        '<label>' + appText('Vastaus','Svar','Answer') + '<textarea name="answer" required></textarea></label>' +
        '<div class="knowledge-editor-actions"><button class="btn knowledge-save-edit" type="submit">' + appText('Tallenna muutokset','Spara ändringar','Save changes') + '</button>' +
        '<button class="btn ghost knowledge-cancel-edit" type="button">' + appText('Peruuta','Avbryt','Cancel') + '</button></div><div class="knowledge-edit-msg"></div>';
      editor.elements.title.value = title;
      editor.elements.answer.value = answer;
      item.querySelector('div:nth-child(2)')?.appendChild(editor);
      editor.querySelector('.knowledge-cancel-edit')?.addEventListener('click', () => editor.remove());
      editor.addEventListener('submit', async (e) => {
        e.preventDefault();
        const save = editor.querySelector('.knowledge-save-edit');
        save.disabled = true;
        save.textContent = appText('Tallennetaan…','Sparar…','Saving…');
        try {
          await api('/api/app/knowledge/' + encodeURIComponent(id), {
            method:'PUT',
            body:JSON.stringify({ title:editor.elements.title.value, answer:editor.elements.answer.value }),
          });
          location.reload();
        } catch (err) {
          save.disabled = false;
          save.textContent = appText('Tallenna muutokset','Spara ändringar','Save changes');
          editor.querySelector('.knowledge-edit-msg').innerHTML = '<div class="notice error">' + esc(err.message) + '</div>';
        }
      });
    });

    knowledgeList?.addEventListener('click', async (event) => {
      const button = event.target.closest?.('.knowledge-delete-btn');
      if (!button) return;
      const item = button.closest('.knowledge-item');
      const id = item?.dataset.knowledgeId;
      if (!id) return;
      if (!confirm(appText('Poistetaanko tämä vastaus?','Ta bort det här svaret?','Delete this answer?'))) return;
      button.disabled = true;
      try {
        await api('/api/app/knowledge/' + encodeURIComponent(id), { method:'DELETE' });
        location.reload();
      } catch (err) {
        button.disabled = false;
        $('#knowledgeFeatureMsg').innerHTML = '<div class="notice error">' + esc(err.message) + '</div>';
      }
    });

    knowledgeList?.addEventListener('click', async (event) => {
      const button = event.target.closest?.('.knowledge-feature-btn');
      if (!button) return;
      const item = button.closest('.knowledge-item');
      const knowledgeId = item?.dataset.knowledgeId;
      if (!knowledgeId) return;

      const nextFeatured = button.dataset.featured !== 'true';
      const original = button.textContent;
      button.disabled = true;
      button.textContent = nextFeatured ? appText('Lisätään…','Lägger till…','Adding…') : appText('Poistetaan…','Tar bort…','Removing…');
      $('#knowledgeFeatureMsg').innerHTML = '';

      try {
        const result = await api('/api/app/knowledge/' + encodeURIComponent(knowledgeId) + '/quick-reply', {
          method:'POST',
          body:JSON.stringify({ featured:nextFeatured }),
        });
        button.dataset.featured = result.featured ? 'true' : 'false';
        button.classList.toggle('active', Boolean(result.featured));
        item?.classList.toggle('featured', Boolean(result.featured));
        button.textContent = result.featured
          ? appText('✓ Etusivulla','✓ På startsidan','✓ On home screen') + ' ' + result.quickReplyOrder
          : appText('+ Lisää etusivulle','+ Lägg till på startsidan','+ Add to home screen');
        const counter = $('#knowledgeQuickCount');
        if (counter) counter.textContent = Number(result.selected || 0) + '/3 ' + appText('valittu','valda','selected');
        $('#knowledgeFeatureMsg').innerHTML = '<div class="notice success">' +
          (result.featured ? appText('Kysymys näkyy nyt botin etusivulla.','Frågan visas nu på botens startsida.','The question now appears on the bot home screen.') : appText('Kysymys poistettiin botin etusivulta.','Frågan togs bort från botens startsida.','The question was removed from the bot home screen.')) +
          '</div>';
        setTimeout(() => {
          const msg = $('#knowledgeFeatureMsg');
          if (msg) msg.innerHTML = '';
        }, 1800);
      } catch (err) {
        button.textContent = original;
        $('#knowledgeFeatureMsg').innerHTML = '<div class="notice error">' + esc(err.message) + '</div>';
      } finally {
        button.disabled = false;
      }
    });

    $('#knowledgeForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      const button = e.currentTarget.querySelector('button[type="submit"]');
      const original = button.innerHTML;
      button.disabled = true;
      button.innerHTML = appText('Tallennetaan…','Sparar…','Saving…');
      try {
        await api('/api/app/knowledge', {
          method: 'POST',
          body: JSON.stringify({
            category: form.get('category') || 'Yleinen',
            title: form.get('title'),
            answer: form.get('answer'),
            keywords: form.get('keywords'),
          }),
        });
        $('#knowledgeMsg').innerHTML = '<div class="notice success">' + appText('Tallennettu tietopohjaan.','Sparat i kunskapsbasen.','Saved to the knowledge base.') + '</div>';
        setTimeout(() => location.reload(), 450);
      } catch (err) {
        button.disabled = false;
        button.innerHTML = original;
        $('#knowledgeMsg').innerHTML = `<div class="notice error">${esc(err.message)}</div>`;
      }
    });

    $('#copyReferralCode')?.addEventListener('click', async (e) => {
      const code = $('#referralCode')?.textContent?.trim() || '';
      try {
        await navigator.clipboard.writeText(code);
        e.currentTarget.textContent = appText('Kopioitu ✓','Kopierat ✓','Copied ✓');
        setTimeout(() => (e.currentTarget.textContent = appText('Kopioi koodi','Kopiera kod','Copy code')), 1400);
      } catch {
        e.currentTarget.textContent = appText('Valitse ja kopioi','Markera och kopiera','Select and copy');
      }
    });

    $('#copyReferralLink')?.addEventListener('click', async (e) => {
      const url = e.currentTarget.dataset.url || '';
      try {
        await navigator.clipboard.writeText(url);
        e.currentTarget.textContent = appText('Linkki kopioitu ✓','Länken kopierad ✓','Link copied ✓');
        setTimeout(() => (e.currentTarget.textContent = appText('Kopioi suosittelulinkki','Kopiera rekommendationslänk','Copy referral link')), 1400);
      } catch {
        e.currentTarget.textContent = appText('Kopiointi ei onnistunut','Kopieringen misslyckades','Copy failed');
      }
    });

    const quoteEngineForm = $('#quoteEngineForm');
    quoteEngineForm?.addEventListener('invalid',event=>{
      const details=event.target.closest('details');
      if(details)details.open=true;
    },true);
    const quoteDraftEstimate = $('#quoteDraftEstimate');
    const refreshQuoteRuleHistory = bindQuoteRuleHistory({
      details:$('#quoteRuleVersions'),form:quoteEngineForm,t:appText,api,locale:appLocale(),
      onUse:version => {
        quoteDraftEstimate.textContent = '';
        $('#quoteEngineMsg').textContent = appText(
          version+' lisättiin kenttiin. Tarkista hinnat ja tallenna.',
          version+' fylldes i fälten. Kontrollera priserna och spara.',
          version+' filled the fields. Review the prices and save.'
        );
      }
    });
    quoteEngineForm?.addEventListener('input', () => { quoteDraftEstimate.textContent = ''; });
    $('#previewQuoteDraft')?.addEventListener('click', async (event) => {
      const form = quoteEngineForm;
      const quantity = $('#quoteExampleQuantity');
      if (!quantity.value || !quantity.reportValidity()) {
        quoteDraftEstimate.textContent = appText('Anna esimerkin määrä.','Ange exempelmängden.','Enter the example quantity.');
        return;
      }
      const payload = () => JSON.stringify({...Object.fromEntries(new FormData(form)),quantity:quantity.value,distanceKm:$('#quoteExampleDistance').value});
      const submitted = payload();
      const button = event.currentTarget;
      button.disabled = true;
      quoteDraftEstimate.textContent = appText('Lasketaan…','Beräknar…','Calculating…');
      try {
        const {quote} = await api('/api/app/quote-engine/preview',{method:'POST',body:submitted});
        if (submitted !== payload()) return;
        const currency = new Intl.NumberFormat(currentLang(),{style:'currency',currency:quote.currency});
        quoteDraftEstimate.textContent = appText(
          `Arvio ${currency.format(quote.total)} · ALV ${currency.format(quote.vat)}`,
          `Uppskattning ${currency.format(quote.total)} · Moms ${currency.format(quote.vat)}`,
          `Estimate ${currency.format(quote.total)} · VAT ${currency.format(quote.vat)}`
        );
      } catch {
        if (submitted === payload()) quoteDraftEstimate.textContent = appText(
          'Esimerkkilaskelma ei onnistunut. Tarkista määrä ja hinnat.',
          'Exemplet kunde inte beräknas. Kontrollera mängd och priser.',
          'Could not calculate the example. Check quantity and prices.'
        );
      } finally {
        button.disabled = false;
      }
    });

    $('#fillQuoteRuleDraft')?.addEventListener('click', () => {
      const form = $('#quoteEngineForm');
      const status = $('#quoteRuleDraftStatus');
      const draft = parseQuoteRuleDraft($('#quoteRuleDraft').value);
      if (!draft) {
        status.textContent = appText('Luonnos ei kelpaa kokonaisena. Käytä esimerkin muotoa tai täytä kentät käsin.','Utkastet kunde inte läsas i sin helhet. Följ exemplet eller fyll i fälten manuellt.','The full draft could not be read. Follow the example or fill in the fields manually.');
        return;
      }
      for (const [field, value] of Object.entries(draft)) form.elements[field].value = value;
      quoteDraftEstimate.textContent = '';
      status.textContent = appText('Luonnos lisätty kenttiin. Tarkista hinnat ja tallenna, kun ne ovat oikein.','Utkastet fyller i fälten. Kontrollera priserna och spara när de stämmer.','Draft entered. Review the prices and save when they are correct.');
    });

    quoteEngineForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const engineForm = e.currentTarget;
      const form = new FormData(engineForm);
      const button = engineForm.querySelector('button[type="submit"]');
      const status = engineForm.querySelector('#quoteEngineMsg');
      const original = button.innerHTML;
      button.disabled = true;
      button.innerHTML = appText('Tallennetaan…','Sparar…','Saving…');
      try {
        const {ruleVersion,changed} = await api('/api/app/quote-engine', {
          method:'POST',
          body:JSON.stringify({
            serviceName:form.get('serviceName'),
            basePrice:form.get('basePrice'),
            unitPrice:form.get('unitPrice'),
            minPrice:form.get('minPrice'),
            vatPercent:form.get('vatPercent'),
            unitLabel:form.get('unitLabel'),
            discountOverQuantity:form.get('discountOverQuantity'),
            discountPercent:form.get('discountPercent'),
            distancePrice:form.get('distancePrice'),
            expectedVersion:Number(form.get('expectedVersion')),
          }),
        });
        engineForm.elements.expectedVersion.value = ruleVersion;
        if (changed) refreshQuoteRuleHistory?.();
        const message = changed
          ? appText('Versio '+ruleVersion+' tallennettu.','Version '+ruleVersion+' sparades.','Version '+ruleVersion+' saved.')
          : appText('Hintasäännöt ovat ajan tasalla.','Prisreglerna är aktuella.','Pricing rules are up to date.');
        status.innerHTML = '<div class="notice success">' + esc(message) + '</div>';
        button.innerHTML = appText('Tallennettu ✓','Sparat ✓','Saved ✓');
        setTimeout(() => (button.innerHTML = original), 1400);
      } catch (err) {
        const message = err.status === 409 ? appText(
          'Hintasäännöt muuttuivat toisessa istunnossa. Lataa hallintapaneeli uudelleen ennen tallentamista.',
          'Prisreglerna ändrades i en annan session. Ladda om kontrollpanelen innan du sparar.',
          'Pricing rules changed in another session. Reload the dashboard before saving.'
        ) : err.message;
        status.innerHTML = '<div class="notice error">' + esc(message) + '</div>';
        button.innerHTML = original;
      } finally {
        button.disabled = false;
      }
    });

    function mountRespondoCalendar(){
  const root=document.getElementById('respondoCalendar'); if(!root || root.dataset.mounted) return;
  root.dataset.mounted='true';
  const t=(fi,sv,en)=>appText(fi,sv,en);
  const local=(d)=>new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);
  const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12);
  const key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  const monday=d=>add(d,-((d.getDay()+6)%7));
  const fmt=(d,o)=>d.toLocaleDateString(appLocale(),o);
  const time=d=>new Date(d).toLocaleTimeString(appLocale(),{hour:'2-digit',minute:'2-digit'});
  const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
  const btn=(txt,fn,cls='')=>{const b=el('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b};
  let selected=local(new Date()), mode='month', slots=[], query='', filter='all', seq=0, loading=false, error='', activeId=null, creating=false, googleStatus='loading';
  const toolbar=el('div','rc-toolbar'), modes=el('div','rc-modes'), nav=el('div','rc-nav'), title=el('h3','rc-title'), body=el('div','rc-body'), grid=el('div','rc-grid'), side=el('aside','rc-side'), status=el('p','rc-status');
  const labels={day:t('Päivä','Dag','Day'),week:t('Viikko','Vecka','Week'),month:t('Kuukausi','Månad','Month'),year:t('Vuosi','År','Year'),list:t('Lista','Lista','List')};
  const modeButtons={};Object.keys(labels).forEach(m=>{modeButtons[m]=btn(labels[m],()=>{mode=m;activeId=null;refresh()});modes.append(modeButtons[m])});
  function move(delta){if(mode==='month'||mode==='list'){const n=new Date(selected.getFullYear(),selected.getMonth()+delta,1,12);selected=n}else if(mode==='year'){selected=new Date(selected.getFullYear()+delta,selected.getMonth(),1,12)}else selected=add(selected,delta*(mode==='week'?7:1));activeId=null;refresh()}
  const prev=btn('‹',()=>move(-1)), next=btn('›',()=>move(1));prev.setAttribute('aria-label',t('Edellinen','Föregående','Previous'));next.setAttribute('aria-label',t('Seuraava','Nästa','Next'));
  nav.append(prev,btn(t('Tänään','Idag','Today'),()=>{selected=local(new Date());activeId=null;refresh()}),next);
  const search=el('input','rc-search');search.type='search';search.placeholder=t('Etsi aikoja','Sök tider','Search times');search.setAttribute('aria-label',search.placeholder);search.addEventListener('input',()=>{query=search.value.toLowerCase();render()});
  const plus=btn('+',()=>createFor(selected),'rc-add');plus.setAttribute('aria-label',t('Lisää tapahtuma','Lägg till händelse','Add event'));
  const hoursForm=el('form','rc-hours'), hoursTitle=el('strong','',t('Yrityksen aukioloajat','Företagets öppettider','Business opening hours')), days=el('div','rc-hours-days'), hourMessage=el('span','rc-hours-message');
  const weekdays=[1,2,3,4,5,6,0].map((day,i)=>{const label=el('label','rc-hours-day'),input=el('input');input.type='checkbox';input.value=String(day);input.checked=day>=1&&day<=5;label.append(input,el('span','',fmt(new Date(2026,0,5+i,12),{weekday:'short'})));days.append(label);return input});
  const from=el('input'),to=el('input');from.type=to.type='time';from.value='08:00';to.value='18:00';from.required=to.required=true;from.setAttribute('aria-label',t('Avaa','Öppnar','Opens'));to.setAttribute('aria-label',t('Sulkee','Stänger','Closes'));
  const saveHours=el('button','rc-save',t('Tallenna','Spara','Save'));saveHours.type='submit';saveHours.disabled=true;
  const hourControls=el('div','rc-hours-controls');hourControls.append(days,from,el('span','','–'),to,saveHours);hoursForm.append(hoursTitle,hourControls,hourMessage);
  hoursForm.addEventListener('submit',async e=>{e.preventDefault();if(from.value>=to.value){hourMessage.textContent=t('Tarkista kellonajat','Kontrollera tiderna','Check opening hours');return}const hours=Array.from({length:7},(_,i)=>weekdays.find(x=>Number(x.value)===i)?.checked?{start:from.value,end:to.value}:null);saveHours.disabled=true;try{await api('/api/app/calendar-hours',{method:'PUT',body:JSON.stringify({hours})});hourMessage.textContent=t('Tallennettu','Sparat','Saved')}catch(e){hourMessage.textContent=e.message}finally{saveHours.disabled=false}});
  async function loadHours(){try{const result=await api('/api/app/calendar-hours');if(Array.isArray(result.hours)){weekdays.forEach(x=>x.checked=Boolean(result.hours[Number(x.value)]));const first=result.hours.find(Boolean);if(first){from.value=first.start;to.value=first.end}}saveHours.disabled=false}catch(e){hourMessage.textContent=e.message}}
  const google=el('div','rc-google');const googleText=el('span','rc-google-status','Google Calendar');const googleConnect=el('a','rc-google-connect',t('Yhdistä','Anslut','Connect'));googleConnect.href='/api/app/google-calendar/start';const googleRefresh=btn(t('Päivitä','Uppdatera','Refresh'),()=>{if(!creating)refresh()},'rc-google-refresh');
  google.append(googleText,googleConnect,googleRefresh);google.hidden=root.dataset.googleEnabled!=='true';
  toolbar.append(nav,modes,search,plus);body.append(grid,side);root.append(hoursForm,toolbar,google,title,status,body);loadHours();
  const legend=el('div','rc-legend');[['all',t('Kaikki','Alla','All')],['open',t('Vapaat','Lediga','Available')],['booked',t('Varatut','Bokade','Booked')]].forEach(([v,l])=>{const b=btn(l,()=>{filter=v;render()},'rc-filter '+v);b.dataset.filter=v;legend.append(b)});root.insertBefore(legend,body);
  function range(){if(mode==='year')return [new Date(selected.getFullYear(),0,1,12),new Date(selected.getFullYear()+1,0,1,12)];if(mode==='day')return [selected,add(selected,1)];if(mode==='week'){const d=monday(selected);return[d,add(d,7)]}const d=monday(new Date(selected.getFullYear(),selected.getMonth(),1,12));return[d,add(d,42)]}
  async function refresh(){const id=++seq;const [start,end]=range();loading=true;googleStatus='loading';error='';slots=[];render();try{const a=new Date(start);a.setHours(0,0,0,0);const b=new Date(end);b.setHours(0,0,0,0);const result=await api('/api/app/calendar-slots?start='+encodeURIComponent(a.toISOString())+'&end='+encodeURIComponent(b.toISOString()));if(id!==seq)return;slots=Array.isArray(result.slots)?result.slots:[];googleStatus=result.googleStatus||'not_connected';}catch(e){if(id!==seq)return;googleStatus='unavailable';error=e.message||t('Kalenterin lataus epäonnistui','Kalendern kunde inte laddas','Calendar failed to load')}finally{if(id===seq){loading=false;render()}}}
  const label=s=>s.status==='manual'?s.title:s.status==='google'?t('Google · Varattu','Google · Bokad','Google · Busy'):s.status==='blocked'||s.status==='booked'?t('Varattu','Bokad','Booked'):s.status==='unverified'?t('Ei vahvistettu','Ej bekräftad','Unverified'):t('Vapaa','Ledig','Available');
  function matches(s){return(filter==='all'||s.status===filter||(filter==='booked'&&['manual','google','blocked','unverified'].includes(s.status)))&&(!query||[key(new Date(s.starts_at)),fmt(new Date(s.starts_at),{dateStyle:'long'}),time(s.starts_at),time(s.ends_at),label(s)].join(' ').toLowerCase().includes(query))}
  function daySlots(d){const a=new Date(d),b=add(d,1);a.setHours(0,0,0,0);b.setHours(0,0,0,0);return slots.filter(s=>new Date(s.starts_at)<b&&new Date(s.ends_at)>a&&matches(s))}
  function createFor(d){selected=local(d);activeId=null;creating=true;render();side.querySelector('input')?.focus({preventScroll:true});if(window.innerWidth<=850)side.scrollIntoView({block:'nearest',behavior:'smooth'})}
  function eventForm(){const form=el('form','rc-event-form');const name=el('input'),start=el('input'),end=el('input'),message=el('p','rc-form-message');name.type='text';name.placeholder=t('Esim. ikkunanpesu','T.ex. fönsterputsning','E.g. window cleaning');name.required=true;name.maxLength=160;name.setAttribute('aria-label',t('Tapahtuma','Händelse','Event'));start.type=end.type='time';start.value='14:30';end.value='16:00';start.required=end.required=true;const field=(label,input)=>{const l=el('label','rc-field');l.append(el('span','',label),input);return l};const save=el('button','rc-save',t('Tallenna','Spara','Save'));save.type='submit';const cancel=btn(t('Peruuta','Avbryt','Cancel'),()=>{creating=false;render()});form.append(field(t('Tapahtuma','Händelse','Event'),name),field(t('Alkaa','Börjar','Starts'),start),field(t('Päättyy','Slutar','Ends'),end),save,cancel,message);
    form.addEventListener('submit',async e=>{e.preventDefault();const title=name.value.trim();if(!title||start.value>=end.value){message.textContent=t('Tarkista nimi ja kellonajat','Kontrollera namn och tider','Check name and times');return}const date=key(selected);const from=new Date(date+'T'+start.value),to=new Date(date+'T'+end.value);save.disabled=true;try{await api('/api/app/calendar-events',{method:'POST',body:JSON.stringify({title,start:from.toISOString(),end:to.toISOString()})});creating=false;await refresh()}catch(e){message.textContent=e.message;save.disabled=false}});return form;
  }
  function event(s){const b=btn(time(s.starts_at)+' '+label(s),()=>{if(key(new Date(s.starts_at))===key(selected))selected=local(new Date(s.starts_at));activeId=s.id;creating=false;render()},'rc-event '+s.status);b.title=time(s.starts_at)+'–'+time(s.ends_at)+' '+label(s);return b}
  function choose(d){const outside=mode==='month'&&d.getMonth()!==selected.getMonth();if(mode==='year'||outside){selected=local(d);mode='month';creating=true;activeId=null;refresh()}else createFor(d)}
  function render(){googleText.textContent='Google Calendar · '+(googleStatus==='connected'?t('Synkronoitu','Synkroniserad','Synced'):googleStatus==='unavailable'?t('Ei voitu tarkistaa','Kunde inte kontrolleras','Could not verify'):googleStatus==='loading'?t('Tarkistetaan','Kontrollerar','Checking'):t('Ei yhdistetty','Inte ansluten','Not connected'));googleText.dataset.status=googleStatus;googleConnect.hidden=googleStatus==='connected'||googleStatus==='loading';googleRefresh.disabled=loading||creating;Object.entries(modeButtons).forEach(([m,b])=>b.setAttribute('aria-pressed',String(m===mode)));legend.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
    const [start,end]=range();title.textContent=mode==='year'?String(selected.getFullYear()):mode==='day'?fmt(selected,{dateStyle:'full'}):mode==='week'?fmt(start,{day:'numeric',month:'short'})+' – '+fmt(add(end,-1),{day:'numeric',month:'short',year:'numeric'}):fmt(selected,{month:'long',year:'numeric'});
    status.textContent=loading?t('Ladataan…','Laddar…','Loading…'):error||'';status.setAttribute('role','status');grid.replaceChildren();side.replaceChildren();grid.className='rc-grid rc-'+mode;
    if(mode==='year'){for(let i=0;i<12;i++){const d=new Date(selected.getFullYear(),i,1,12), box=el('div','rc-year-month');box.append(btn(fmt(d,{month:'long'}),()=>choose(d),'rc-month-name'));const mini=el('div','rc-mini');for(let j=0;j<(d.getDay()+6)%7;j++)mini.append(el('span'));for(let j=1;j<=new Date(d.getFullYear(),i+1,0).getDate();j++){const day=new Date(d.getFullYear(),i,j,12);const b=btn(String(j),()=>{selected=day;mode='day';refresh()},daySlots(day).length?'has-events':'');if(key(day)===key(new Date()))b.classList.add('today');mini.append(b)}box.append(mini);grid.append(box)}}
    else if(mode==='list'){for(let d=start;d<end;d=add(d,1)){if(d.getMonth()!==selected.getMonth())continue;const list=daySlots(d);if(!list.length)continue;const row=el('div','rc-agenda-row');row.append(el('strong','',fmt(d,{dateStyle:'full'})),...list.map(event));grid.append(row)}if(!grid.children.length)grid.append(el('p','rc-empty',t('Ei aikoja','Inga tider','No times')))}
    else if(mode==='month'){for(let i=0;i<7;i++)grid.append(el('div','rc-weekday',fmt(add(start,i),{weekday:'short'})));for(let d=start;d<end;d=add(d,1)){const date=d,cell=el('div','rc-cell');cell.addEventListener('click',e=>{if(!e.target.closest('button'))choose(date)});if(d.getMonth()!==selected.getMonth())cell.classList.add('outside');if(key(d)===key(selected))cell.classList.add('selected');const b=btn(String(d.getDate()),()=>choose(date),'rc-date');if(key(d)===key(new Date()))b.classList.add('today');b.setAttribute('aria-label',fmt(d,{dateStyle:'full'}));cell.append(b);const events=daySlots(d);cell.append(...events.slice(0,3).map(event));if(events.length>3)cell.append(btn('+'+(events.length-3),()=>{selected=date;mode='day';refresh()},'rc-more'));grid.append(cell)}}
    else {for(let d=start;d<end;d=add(d,1)){const date=d,col=el('div','rc-day-column');col.append(btn(fmt(d,{weekday:'short',day:'numeric',month:'short'}),()=>{createFor(date)},'rc-day-heading'));const timeline=el('div','rc-timeline');for(let h=0;h<24;h++){const row=el('div','rc-hour',String(h).padStart(2,'0')+':00');timeline.append(row)}for(const s of daySlots(d)){const dayStart=new Date(d),dayEnd=add(d,1);dayStart.setHours(0,0,0,0);dayEnd.setHours(0,0,0,0);const a=new Date(Math.max(+dayStart,+new Date(s.starts_at))),b=new Date(Math.min(+dayEnd,+new Date(s.ends_at))),n=event(s);const min=a.getHours()*60+a.getMinutes(),duration=Math.max(15,Math.min(1440-min,(b-a)/60000));n.style.top=(min/60*36)+'px';n.style.height=Math.max(20,duration/60*36)+'px';timeline.append(n)}col.append(timeline);grid.append(col)}}
    side.append(el('h4','',fmt(selected,{dateStyle:'full'})));const chosen=slots.find(s=>s.id===activeId);
    if(creating){side.append(eventForm());}else if(chosen){side.append(el('strong','',label(chosen)),el('p','',time(chosen.starts_at)+' – '+time(chosen.ends_at)));if(chosen.status==='open'||chosen.status==='manual'){const del=btn(t('Poista tapahtuma','Ta bort händelse','Delete event'),async()=>{if(!confirm(t('Poistetaanko vapaa aika?','Ta bort ledig tid?','Delete available time?')))return;del.disabled=true;try{await api((chosen.status==='manual'?'/api/app/calendar-events/':'/api/app/booking-slots/')+encodeURIComponent(chosen.id),{method:'DELETE'});activeId=null;refresh()}catch(e){del.disabled=false;status.textContent=e.message}},'rc-delete');side.append(del)}else side.append(el('p','',chosen.status==='google'?t('Google-kalenterin varaama aika.','Tid bokad i Google Kalender.','Busy in Google Calendar.'):chosen.status==='unverified'?t('Vapautta ei voitu varmistaa.','Tillgängligheten kunde inte bekräftas.','Availability could not be verified.'):chosen.status==='blocked'?t('Päällekkäinen tapahtuma estää varauksen.','En överlappande händelse blockerar bokning.','An overlapping event blocks booking.'):t('Asiakkaan varaus. Katso asiakkaiden pyynnöt Toiminnot-osiosta.','Kundbokning. Se kundförfrågningar under Funktioner.','Customer booking. See customer requests under Actions.')))}
    else {const list=daySlots(selected);if(!list.length)side.append(el('p','rc-empty',t('Ei aikoja tälle päivälle','Inga tider denna dag','No times for this day')));else side.append(...list.map(event));}
    if(!creating)side.append(btn(t('+ Lisää tapahtuma','+ Lägg till händelse','+ Add event'),()=>createFor(selected),'rc-side-add'));
  }
  const select=document.getElementById('dashboardSectionSelect');select?.addEventListener('change',()=>{if(select.value==='calendar')refresh()});document.querySelectorAll('[data-dashboard-nav],[data-dashboard-open]').forEach(b=>b.addEventListener('click',()=>{if((b.dataset.dashboardNav||b.dataset.dashboardOpen)==='calendar')refresh()}));
  root.addEventListener('respondo:calendar-open',()=>{if(!creating)refresh()});
  if(select?.value==='calendar')refresh();else render();
  window.addEventListener('focus',()=>{if(root.isConnected&&!creating&&!root.closest('.dashboard-view-hidden'))refresh()});
}
    mountRespondoCalendar();

    const bookingDurationSelect=$('#bookingDurationSelect');
    const bookingDurationCustom=$('#bookingDurationCustom');
    const syncBookingDuration=()=>{
      if(!bookingDurationSelect||!bookingDurationCustom) return;
      const isCustom=bookingDurationSelect.value==='custom';
      bookingDurationCustom.hidden=!isCustom;
      for(const input of bookingDurationCustom.querySelectorAll('input')){
        input.disabled=!isCustom;
        input.required=isCustom;
      }
    };
    bookingDurationSelect?.addEventListener('change',syncBookingDuration);
    syncBookingDuration();

    $('#bookingSlotsForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      const startDateRaw = String(form.get('startDate') || '');
      const endDateRaw = String(form.get('endDate') || '');
      const startTimeRaw = String(form.get('startTime') || '09:00');
      const endTimeRaw = String(form.get('endTime') || '16:00');
      const duration = parseBookingDurationMinutes(form.get('duration'),form.get('durationHours'),form.get('durationMinutes'));
      const weekdays = new Set(form.getAll('weekday').map(String));
      const button = e.currentTarget.querySelector('button[type="submit"]');
      const original = button.innerHTML;

      if (duration===null) {
        $('#bookingSlotsMsg').innerHTML='<div class="notice error">'+appText('Anna kelvollinen kesto (1 min – 23 h 59 min).','Ange en giltig tidslängd (1 min – 23 h 59 min).','Enter a valid duration (1 min – 23 h 59 min).')+'</div>';
        return;
      }

      if (!startDateRaw || !endDateRaw || !weekdays.size) {
        $('#bookingSlotsMsg').innerHTML = '<div class="notice error">' + appText('Valitse päivät ja vähintään yksi viikonpäivä.','Välj datum och minst en veckodag.','Select the dates and at least one weekday.') + '</div>';
        return;
      }

      const [sy,sm,sd] = startDateRaw.split('-').map(Number);
      const [ey,em,ed] = endDateRaw.split('-').map(Number);
      const startDate = new Date(sy,sm-1,sd,12,0,0,0);
      const endDate = new Date(ey,em-1,ed,12,0,0,0);
      if (endDate < startDate) {
        $('#bookingSlotsMsg').innerHTML = '<div class="notice error">' + appText('Päättymispäivän pitää olla aloituspäivän jälkeen.','Slutdatumet måste vara efter startdatumet.','The end date must be after the start date.') + '</div>';
        return;
      }

      const [sh,smin] = startTimeRaw.split(':').map(Number);
      const [eh,emin] = endTimeRaw.split(':').map(Number);
      const slots = [];
      const cursor = new Date(startDate);

      while (cursor <= endDate && slots.length < 300) {
        if (weekdays.has(String(cursor.getDay()))) {
          const dayStart = new Date(cursor.getFullYear(),cursor.getMonth(),cursor.getDate(),sh,smin,0,0);
          const dayEnd = new Date(cursor.getFullYear(),cursor.getMonth(),cursor.getDate(),eh,emin,0,0);
          let slotStart = new Date(dayStart);
          while (slotStart.getTime() + duration * 60000 <= dayEnd.getTime() && slots.length < 300) {
            const slotEnd = new Date(slotStart.getTime() + duration * 60000);
            slots.push({ start:slotStart.toISOString(), end:slotEnd.toISOString() });
            slotStart = slotEnd;
          }
        }
        cursor.setDate(cursor.getDate() + 1);
      }

      if (!slots.length) {
        $('#bookingSlotsMsg').innerHTML = '<div class="notice error">' + appText('Näillä asetuksilla ei syntynyt yhtään aikaa.','De här inställningarna skapade inga tider.','These settings did not produce any available times.') + '</div>';
        return;
      }

      button.disabled = true;
      button.innerHTML = appText('Luodaan','Skapar','Creating') + ' ' + slots.length + ' ' + appText('aikaa…','tider…','slots…');
      try {
        const result = await api('/api/app/booking-slots/generate', {
          method:'POST',
          body:JSON.stringify({ slots }),
        });
        $('#bookingSlotsMsg').innerHTML = '<div class="notice success">' + appText('Luotiin','Skapade','Created') + ' ' + Number(result.saved || 0) + ' ' + appText('uutta vapaata aikaa ✓','nya lediga tider ✓','new available slots ✓') + '</div>';
        setTimeout(() => {
          location.href = '/app?section=calendar';
        }, 650);
      } catch (err) {
        $('#bookingSlotsMsg').innerHTML = '<div class="notice error">' + esc(err.message) + '</div>';
        button.disabled = false;
        button.innerHTML = original;
      }
    });

    document.querySelectorAll('.delete-booking-slot').forEach((button) => {
      button.addEventListener('click', async () => {
        const id = button.dataset.id;
        const item = button.closest('.booking-slot-item');
        button.disabled = true;
        button.textContent = appText('Poistetaan…','Tar bort…','Removing…');
        try {
          await api('/api/app/booking-slots/' + encodeURIComponent(id), { method:'DELETE' });
          item?.remove();
        } catch (err) {
          button.disabled = false;
          button.textContent = appText('Poista','Ta bort','Remove');
          alert(err.message);
        }
      });
    });

    $('#disconnectGoogleCalendar')?.addEventListener('click', async (e) => {
      const button = e.currentTarget;
      const original = button.textContent;
      button.disabled = true;
      button.textContent = appText('Katkaistaan…','Kopplar från…','Disconnecting…');
      try {
        await api('/api/app/google-calendar/disconnect', { method:'POST', body:'{}' });
        location.href = '/app?section=calendar&calendar=disconnected';
      } catch (err) {
        $('#calendarConnectMsg').innerHTML = '<div class="notice error">' + esc(err.message) + '</div>';
        button.disabled = false;
        button.textContent = original;
      }
    });

    const calendarParam = new URLSearchParams(location.search).get('calendar');
    if (calendarParam === 'connected') {
      $('#calendarConnectMsg').innerHTML = '<div class="notice success">' + appText('Google Calendar yhdistetty ✓','Google Calendar ansluten ✓','Google Calendar connected ✓') + '</div>';
    } else if (calendarParam && !['disconnected'].includes(calendarParam)) {
      $('#calendarConnectMsg').innerHTML = '<div class="notice error">' + appText('Google Calendar -yhdistäminen ei valmistunut. Yritä uudelleen.','Anslutningen till Google Calendar slutfördes inte. Försök igen.','Google Calendar connection did not complete. Please try again.') + '</div>';
    }

    $('#connectStripeBusiness')?.addEventListener('click', async (e) => {
      const button = e.currentTarget;
      const original = button.innerHTML;
      const country = $('#stripeConnectCountry')?.value || 'FI';
      button.disabled = true;
      button.innerHTML = appText('Avataan Stripe…','Öppnar Stripe…','Opening Stripe…');
      try {
        const result = await api('/api/app/stripe-connect/onboard', {
          method:'POST',
          body:JSON.stringify({ country }),
        });
        location.href = result.url;
      } catch (err) {
        $('#stripeConnectMsg').innerHTML = '<div class="notice error">' + esc(err.message) + '</div>';
        button.disabled = false;
        button.innerHTML = original;
      }
    });

    $('#agentPresence')?.addEventListener('change',async(e)=>{
      const input=e.currentTarget; input.disabled=true;
      try { await api('/api/app/agent/status',{method:'POST',body:JSON.stringify({status:input.checked?'online':'offline'})}); location.reload(); }
      catch(err){ input.checked=!input.checked; input.disabled=false; }
    });
    $('#agentAvatarFile')?.addEventListener('change',async(e)=>{
      const file=e.currentTarget.files?.[0]; if(!file)return;
      const avatar=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result||''));reader.onerror=reject;reader.readAsDataURL(file);});
      try { await api('/api/app/agent/profile',{method:'POST',body:JSON.stringify({displayName:me.display_name||agent.display_name,avatar})}); location.reload(); }
      catch(err){ $('#agentProfileMsg').innerHTML='<div class="notice error">'+esc(err.message)+'</div>'; }
    });

    document.querySelectorAll('.support-agent-profile-toggle').forEach((button)=>button.addEventListener('click',()=>{
      const body=button.closest('.support-agent-profile')?.querySelector('.support-agent-profile-body');
      if (!body) return;
      const open=body.hasAttribute('hidden');
      if (open) body.removeAttribute('hidden'); else body.setAttribute('hidden','');
      button.setAttribute('aria-expanded',open?'true':'false');
    }));
    document.querySelectorAll('.support-agent-conversation-link').forEach((button)=>button.addEventListener('click',()=>{
      const thread=document.querySelector('.live-thread[data-thread-id="'+CSS.escape(button.dataset.threadTarget||'')+'"]');
      if (thread) { thread.scrollIntoView({behavior:'smooth',block:'center'}); thread.classList.add('focus-flash'); setTimeout(()=>thread.classList.remove('focus-flash'),1600); }
    }));

    $('#supportAgentForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form=e.currentTarget, fd=new FormData(form);
      let avatar='';
      const file=fd.get('avatarFile');
      if (file && file.size) {
        avatar=await new Promise((resolve,reject)=>{ const r=new FileReader(); r.onload=()=>resolve(String(r.result||'')); r.onerror=reject; r.readAsDataURL(file); });
      }
      try {
        await api('/api/app/support-agents',{method:'POST',body:JSON.stringify({displayName:fd.get('displayName'),username:fd.get('username'),password:fd.get('password'),avatar,languages:fd.getAll('languages')})});
        location.reload();
      } catch(err) { $('#supportAgentMsg').innerHTML='<div class="notice error">'+esc(err.message)+'</div>'; }
    });
    document.querySelectorAll('.support-agent-status').forEach((button)=>button.addEventListener('click',async()=>{
      const item=button.closest('.support-agent'); button.disabled=true;
      try { await api('/api/app/support-agents/'+encodeURIComponent(item.dataset.agentId)+'/status',{method:'POST',body:JSON.stringify({status:button.dataset.status})}); location.reload(); }
      catch(err){ button.disabled=false; }
    }));
    document.querySelectorAll('.support-agent-force-logout').forEach((button)=>button.addEventListener('click',async()=>{
      const item=button.closest('.support-agent'); button.disabled=true;
      try { await api('/api/app/support-agents/'+encodeURIComponent(item.dataset.agentId)+'/force-logout',{method:'POST',body:'{}'}); location.reload(); }
      catch(err){ button.disabled=false; alert(err.message); }
    }));
    document.querySelectorAll('.support-agent-reset-password').forEach((button)=>button.addEventListener('click',async()=>{
      const item=button.closest('.support-agent');
      const password=prompt(appText('Anna uusi salasana (vähintään 10 merkkiä)','Ange ett nytt lösenord (minst 10 tecken)','Enter a new password (at least 10 characters)'));
      if(!password) return;
      button.disabled=true;
      try {
        await api('/api/app/support-agents/'+encodeURIComponent(item.dataset.agentId)+'/password',{method:'POST',body:JSON.stringify({password})});
        alert(appText('Salasana vaihdettu. Vanhat istunnot on suljettu.','Lösenordet har ändrats. Gamla sessioner har stängts.','Password changed. Old sessions have been closed.'));
      } catch(err) { alert(err.message); }
      finally { button.disabled=false; }
    }));
    document.querySelectorAll('.support-agent-delete').forEach((button)=>button.addEventListener('click',async()=>{
      const item=button.closest('.support-agent'); button.disabled=true;
      try { await api('/api/app/support-agents/'+encodeURIComponent(item.dataset.agentId),{method:'DELETE'}); location.reload(); }
      catch(err){ button.disabled=false; }
    }));
    document.querySelectorAll('.live-agent-select').forEach((select)=>select.addEventListener('change',async()=>{
      const item=select.closest('.live-thread'); select.disabled=true;
      try { await api('/api/app/live/'+encodeURIComponent(item.dataset.threadId)+'/assign',{method:'POST',body:JSON.stringify({agentId:select.value})}); location.reload(); }
      catch(err){ select.disabled=false; }
    }));

    document.querySelectorAll('.agent-claim-chat').forEach((button)=>button.addEventListener('click',async()=>{
      const item=button.closest('.live-thread'); button.disabled=true;
      try { await api('/api/app/agent/claim/'+encodeURIComponent(item.dataset.threadId),{method:'POST',body:'{}'}); location.reload(); }
      catch(err){ item.querySelector('.live-msg').innerHTML='<div class="notice error">'+esc(err.message)+'</div>'; button.disabled=false; }
    }));

    document.querySelectorAll('.live-mode-toggle').forEach((button) => {
      button.addEventListener('click', async () => {
        const item = button.closest('.live-thread');
        const id = item?.dataset.threadId;
        const mode = button.dataset.mode;
        if (!id) return;
        button.disabled = true;
        try {
          await api('/api/app/live/' + encodeURIComponent(id) + '/mode', {
            method:'POST',
            body:JSON.stringify({ mode }),
          });
          item.classList.toggle('human-mode', mode === 'human');
          item.querySelector('.live-mode').textContent = mode === 'human' ? appText('● Ihminen vastaa','● En person svarar','● Human replying') : appText('● Automaattinen vastaus','● Automatiskt svar','● Automatic reply');
          button.dataset.mode = mode === 'human' ? 'ai' : 'human';
          button.textContent = mode === 'human' ? appText('Palauta automaattiselle vastaukselle','Återgå till automatiskt svar','Return to automatic reply') : appText('Ota haltuun','Ta över','Take over');
          item.querySelectorAll('.live-reply-form input,.live-reply-form button').forEach((el) => {
            el.disabled = mode !== 'human';
          });
        } catch (err) {
          item.querySelector('.live-msg').innerHTML = '<div class="notice error">' + esc(err.message) + '</div>';
        } finally {
          button.disabled = false;
        }
      });
    });

    document.querySelectorAll('.live-reply-form').forEach((formEl) => {
      formEl.addEventListener('submit', async (e) => {
        e.preventDefault();
        const item = formEl.closest('.live-thread');
        const id = item?.dataset.threadId;
        const input = formEl.elements.message;
        const message = String(input?.value || '').trim();
        if (!id || !message) return;
        const button = formEl.querySelector('button[type="submit"]');
        button.disabled = true;
        try {
          await api('/api/app/live/' + encodeURIComponent(id) + '/reply', {
            method:'POST',
            body:JSON.stringify({ message }),
          });
          const list = item.querySelector('.live-messages');
          list.insertAdjacentHTML('beforeend','<div class="live-message human"><small>' + appText('Sinä','Du','You') + '</small><p>' + esc(message) + '</p></div>');
          input.value = '';
          list.scrollTop = list.scrollHeight;
        } catch (err) {
          item.querySelector('.live-msg').innerHTML = '<div class="notice error">' + esc(err.message) + '</div>';
        } finally {
          button.disabled = false;
          input?.focus();
        }
      });
    });


    $('#commerceForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form=e.currentTarget;
      const button=form.querySelector('button[type="submit"]');
      const original=button?.innerHTML || '';
      if(button){button.disabled=true;button.innerHTML=appText('Tallennetaan…','Sparar…','Saving…');}
      const data=new FormData(form);
      try{
        await api('/api/app/commerce',{
          method:'POST',
          body:JSON.stringify({
            provider:String(data.get('provider') || ''),
            shopifyShopDomain:String(data.get('shopifyShopDomain') || ''),
            shopifyAccessToken:String(data.get('shopifyAccessToken') || ''),
            wooBaseUrl:String(data.get('wooBaseUrl') || ''),
            wooConsumerKey:String(data.get('wooConsumerKey') || ''),
            wooConsumerSecret:String(data.get('wooConsumerSecret') || ''),
          }),
        });
        const msg=$('#commerceMsg');
        if(msg) msg.innerHTML='<div class="notice success">'+appText('Verkkokauppayhteys tallennettu ✓','E-handelsanslutningen sparades ✓','Commerce connection saved ✓')+'</div>';
        if(button) button.innerHTML=appText('Tallennettu ✓','Sparat ✓','Saved ✓');
        if(form.elements.shopifyAccessToken) form.elements.shopifyAccessToken.value='';
        if(form.elements.wooConsumerKey) form.elements.wooConsumerKey.value='';
        if(form.elements.wooConsumerSecret) form.elements.wooConsumerSecret.value='';
        setTimeout(()=>{ if(button) button.innerHTML=original; },1500);
      }catch(err){
        const msg=$('#commerceMsg');
        if(msg) msg.innerHTML='<div class="notice error">'+esc(err.message)+'</div>';
        if(button) button.innerHTML=original;
      }finally{
        if(button) button.disabled=false;
      }
    });

    $('#testCommerce')?.addEventListener('click', async (e) => {
      const button=e.currentTarget;
      const original=button.textContent;
      button.disabled=true;
      button.textContent=appText('Testataan…','Testar…','Testing…');
      try{
        const result=await api('/api/app/commerce/test',{method:'POST',body:'{}'});
        const detail=result?.name ? ' · '+esc(result.name) : '';
        const msg=$('#commerceMsg');
        if(msg) msg.innerHTML='<div class="notice success">'+appText('Verkkokauppayhteys toimii ✓','E-handelsanslutningen fungerar ✓','Commerce connection works ✓')+detail+'</div>';
        button.textContent=appText('Toimii ✓','Fungerar ✓','Working ✓');
        setTimeout(()=>{button.textContent=original;},1600);
      }catch(err){
        const msg=$('#commerceMsg');
        if(msg) msg.innerHTML='<div class="notice error">'+esc(err.message)+'</div>';
        button.textContent=original;
      }finally{
        button.disabled=false;
      }
    });

    // Native mailbox OAuth is only launched after its provider registration
    // has been verified. A missing Microsoft app must not redirect back to
    // the bot preview with no explanation.
    // Fail closed: no unconfigured mailbox connection or sync CTA is displayed.
    const nativeMailOauthReady={gmail:false,outlook:false};
    // Gated forms are present in the HTML but must not appear as active until
    // the server confirms provider prerequisites for this workspace.
    const setProviderPanelAvailability=(panel,ready)=>{
      if(!panel)return;
      const next=ready===true?'yes':'no';
      const changed=panel.dataset.respondoConnectorAvailable!==next;
      panel.dataset.respondoConnectorAvailable=next;
      panel.hidden=ready!==true;
      if(changed)panel.dispatchEvent(new CustomEvent('respondo:provider-availability',{bubbles:true}));
    };
    const mailPanel=$('#native-mail-connections');
    const applyMailAvailability=(connections=[])=>{
      const permitted=mailPanel?.dataset.respondoPlanAllowed==='yes';
      const enabled=permitted&&(nativeMailOauthReady.gmail||nativeMailOauthReady.outlook);
      setProviderPanelAvailability(mailPanel,enabled);
      for(const provider of ['gmail','outlook']){
        const ready=enabled&&nativeMailOauthReady[provider]===true;
        document.querySelectorAll('[data-native-mail-connect="'+provider+'"]').forEach(el=>{el.hidden=!ready;});
        const saved=connections.some(x=>x.provider===provider&&x.connected===true);
        document.querySelectorAll('[data-native-mail-sync="'+provider+'"]').forEach(el=>{el.hidden=!ready||!saved;});
      }
    };
    applyMailAvailability();
    const nativeMailSetupNotice=(provider)=>provider==='outlook'
      ?appText('Outlook-yhdistäminen vaatii Microsoft-sovelluksen tunnukset Respondon palvelimelle. Yhteyttä ei ole vielä määritetty.',
        'Outlook kräver Microsoft-appens klientuppgifter på Respondos server. Anslutningen är inte konfigurerad.',
        'Outlook needs Microsoft app credentials configured on the Respondo server before connecting.')
      :appText('Gmail-yhteyttä ei voitu vahvistaa. Tarkista Respondon Google-yhdistämisen asetukset.',
        'Gmail-anslutningen kunde inte verifieras. Kontrollera Respondos Google-inställningar.',
        'Gmail authorization could not be verified. Check the Google connection settings.');
    document.querySelectorAll('[data-native-mail-connect]').forEach(button=>{
      button.addEventListener('click',()=>{
        const provider=button.dataset.nativeMailConnect;
        if(!['gmail','outlook'].includes(provider))return;
        if(nativeMailOauthReady[provider]!==true){
          const status=$('#nativeMailStatus');
          if(status)status.textContent=nativeMailSetupNotice(provider);
          return;
        }
        location.assign('/api/app/native/mail/'+provider+'/start');
      });
    });
    const loadNativeMailStatus=async()=>{
      const el=$('#nativeMailStatus');if(!el)return;
      try{
        const response=await api('/api/app/native/mail/status');
        nativeMailOauthReady.gmail=response?.oauthAvailable?.gmail===true;
        nativeMailOauthReady.outlook=response?.oauthAvailable?.outlook===true;
        const list=Array.isArray(response.connections)?response.connections:[];
        applyMailAvailability(list);
        el.replaceChildren();
        if(!list.length){
          el.appendChild(Object.assign(document.createElement('p'),{
            textContent:appText('Sähköposteja ei ole yhdistetty.','Ingen e-post är ansluten.','No mailboxes connected.')
          }));
        }
        for(const item of list){
          const p=document.createElement('p');
          const label=item.readCheck==='failed'
            ?appText('Synkronointi epäonnistui — yhdistä tarvittaessa uudelleen','Synkronisering misslyckades — anslut igen vid behov','Sync failed — reconnect if needed')
            :item.readCheck==='verified_recently'
              ?appText('Saapuvien viestien luku testattu','Läsning av inkommande mejl verifierad','Incoming mail read verified')
              :item.readCheck==='stale'
                ?appText('Luku aiemmin onnistunut — tarkista uudelleen','Läsning fungerade tidigare — testa igen','Read succeeded previously — test again')
                :appText('Yhteys tallennettu — testaa lukeminen','Anslutning sparad — testa läsning','Connection saved — test inbox read');
          p.textContent=item.provider+' · '+label;
          el.appendChild(p);
        }
        if(!nativeMailOauthReady.outlook){
          const notice=document.createElement('p');
          notice.setAttribute('role','status');
          notice.textContent=nativeMailSetupNotice('outlook');
          el.appendChild(notice);
        }
      }catch(error){
        nativeMailOauthReady.gmail=false;
        nativeMailOauthReady.outlook=false;
        applyMailAvailability();
        el.textContent=appText('Sähköpostiyhteyksiä ei voitu tarkistaa. Yhdistäminen on tilapäisesti estetty.',
          'E-postanslutningarna kunde inte verifieras. Anslutning är tillfälligt blockerad.',
          'Mailbox status could not be verified. Connecting is temporarily disabled.');
      }
    };
    if($('#nativeMailStatus'))loadNativeMailStatus();
    document.querySelectorAll('[data-native-mail-sync]').forEach(button=>{
      button.addEventListener('click',async()=>{
        const provider=button.dataset.nativeMailSync;
        button.disabled=true;
        const el=$('#nativeMailStatus');
        try{
          const result=await api('/api/app/native/mail/'+encodeURIComponent(provider)+'/sync',
            {method:'POST',body:'{}'});
          await loadNativeMailStatus();
          if(el)el.appendChild(Object.assign(document.createElement('p'),{textContent:
            appText('Uusia tarkistettavia viestejä: ','Nya meddelanden för granskning: ','New messages for review: ')+result.imported}));
        }catch(error){await loadNativeMailStatus();if(el)el.appendChild(Object.assign(document.createElement('p'),{textContent:error.message}));}
        finally{button.disabled=false;}
      });
    });
    const loadNativeMetaStatus=async()=>{
      const el=$('#nativeMetaStatus');if(!el)return;
      const panel=$('#meta-native-connections');
      try{
        // A saved Meta token does not make inbound webhooks usable.
        const readiness=await api('/api/app/integrations/readiness');
        const ready=readiness?.prerequisites?.whatsapp===true &&
          readiness?.prerequisites?.instagram===true &&
          readiness?.prerequisites?.facebook===true;
        if(!ready){setProviderPanelAvailability(panel,false);return;}
        const d=await api('/api/app/native/meta/status');
        setProviderPanelAvailability(panel,panel?.dataset.respondoPlanAllowed==='yes');
        el.replaceChildren();
        const list=Array.isArray(d.channels)?d.channels:[];
        if(!list.length){el.textContent=appText('Ei yhdistettyjä kanavia.','Inga anslutna kanaler.','No channels connected.');return;}
        for(const item of list){
          const p=document.createElement('p');
          p.textContent=item.provider+' · '+item.resourceId+' · '+
            (item.deliveryEnabled?appText('Webhook asetettu','Webhook konfigurerad','Webhook configured'):
             appText('Webhook-asetukset puuttuvat palvelimelta','Webhook saknas på servern','Webhook server settings missing'));
          el.appendChild(p);
        }
      }catch(error){setProviderPanelAvailability(panel,false);el.textContent=error.message}
    };
    if($('#nativeMetaConnectForm'))loadNativeMetaStatus();
    $('#nativeMetaConnectForm')?.addEventListener('submit',async e=>{
      e.preventDefault();const form=new FormData(e.currentTarget);
      const button=e.currentTarget.querySelector('button[type=submit]');button.disabled=true;
      const el=$('#nativeMetaConnectMsg');
      try{
        const r=await api('/api/app/native/meta/connect',{method:'POST',body:JSON.stringify({
          provider:form.get('provider'),resourceId:form.get('resourceId'),accessToken:form.get('accessToken')
        })});
        e.currentTarget.elements.accessToken.value='';
        if(el)el.textContent=r.connected?
          appText('Kanava vahvistettu. Meta webhook täytyy myös määrittää.','Kanalen verifierad. Meta-webhook måste också konfigureras.','Channel verified. Meta webhook setup is also required.'):
          appText('Yhteys ei ole valmis.','Anslutningen är inte klar.','Connection incomplete.');
        await loadNativeMetaStatus();
      }catch(error){if(el)el.textContent=error.message}
      finally{button.disabled=false;}
    });

    $('#integrationsForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const button = e.currentTarget.querySelector('button[type="submit"]');
      const original = button.innerHTML;
      button.disabled = true;
      button.innerHTML = appText('Tallennetaan…','Sparar…','Saving…');
      const form = new FormData(e.currentTarget);
      try {
        await api('/api/app/integrations', {
          method:'POST',
          body:JSON.stringify({ webhookUrl:form.get('webhookUrl') }),
        });
        $('#integrationMsg').innerHTML = '<div class="notice success">Integraatio tallennettu.</div>';
        button.innerHTML = appText('Tallennettu ✓','Sparat ✓','Saved ✓');
        setTimeout(() => (button.innerHTML = original), 1500);
      } catch (err) {
        $('#integrationMsg').innerHTML = '<div class="notice error">' + esc(err.message) + '</div>';
        button.innerHTML = original;
      } finally {
        button.disabled = false;
      }
    });

    $('#testIntegration')?.addEventListener('click', async (e) => {
      const button = e.currentTarget;
      const original = button.textContent;
      button.disabled = true;
      button.textContent = appText('Testataan…','Testar…','Testing…');
      try {
        await api('/api/app/integrations/test', { method:'POST', body:'{}' });
        $('#integrationMsg').innerHTML = '<div class="notice success">' + appText('Webhook vastasi onnistuneesti ✓','Webhook svarade korrekt ✓','Webhook responded successfully ✓') + '</div>';
        button.textContent = appText('Toimii ✓','Fungerar ✓','Working ✓');
        setTimeout(() => (button.textContent = original), 1600);
      } catch (err) {
        $('#integrationMsg').innerHTML = '<div class="notice error">' + esc(err.message) + '</div>';
        button.textContent = original;
      } finally {
        button.disabled = false;
      }
    });

    document.querySelectorAll('.copy-integration-value').forEach((button) => {
      button.addEventListener('click', async () => {
        const target = document.getElementById(button.dataset.target);
        const value = target?.dataset?.value || target?.textContent || '';
        if (!value) return;
        const original = button.textContent;
        try {
          await navigator.clipboard.writeText(value);
          button.textContent = appText('Kopioitu ✓','Kopierat ✓','Copied ✓');
          setTimeout(() => (button.textContent = original), 1300);
        } catch {
          button.textContent = appText('Kopioi käsin','Kopiera manuellt','Copy manually');
        }
      });
    });

    document.querySelectorAll('.mainio-human-review').forEach(button=>{
      button.addEventListener('click',async()=>{
        const item=button.closest('.action-request-item');
        const id=item?.dataset.actionId;
        const decision=button.dataset.decision;
        if(!id||!['approved','rejected'].includes(decision))return;
        const approve=decision==='approved';
        const text=approve
          ? appText('Hyväksy tarjouspyyntö jatkokäsittelyyn? Tämä EI vahvista muuttopäivää tai hintaa. Ota asiakkaaseen erikseen yhteyttä.',
            'Godkänna för uppföljning? Detta bekräftar INTE datum eller pris. Kontakta kunden separat.',
            'Approve for follow-up? This does NOT confirm the date or price. Contact the customer separately.')
          : appText('Hylätäänkö pyyntö? Asiakkaalle ei lähde automaattista viestiä.',
            'Avvisa förfrågan? Kunden meddelas inte automatiskt.',
            'Reject the request? The customer will not be notified automatically.');
        if(!window.confirm(text))return;
        item.querySelectorAll('.mainio-human-review').forEach(b=>b.disabled=true);
        try{
          await api('/api/app/action-requests/'+encodeURIComponent(id)+'/mainio-review',{
            method:'POST',body:JSON.stringify({decision})
          });
          item.classList.add('done');
          item.querySelector('.action-state').textContent=appText('Käsitelty','Behandlad','Reviewed');
          const review=item.querySelector('.action-booking-summary small');
          if(review)review.textContent=approve
            ? appText('Hyväksytty jatkokäsittelyyn – ota yhteyttä asiakkaaseen','Godkänd – kontakta kunden','Approved – contact the customer')
            : appText('Hylätty – ilmoita asiakkaalle','Avvisad – meddela kunden','Rejected – notify customer');
          item.querySelectorAll('.mainio-human-review').forEach(b=>b.remove());
        }catch(err){
          item.querySelectorAll('.mainio-human-review').forEach(b=>b.disabled=false);
          alert(err.message);
        }
      });
    });
    document.querySelectorAll('.mark-action-done').forEach((button) => {
      button.addEventListener('click', async () => {
        const item = button.closest('.action-request-item');
        const id = item?.dataset.actionId;
        if (!id) return;
        button.disabled = true;
        button.textContent = appText('Tallennetaan…','Sparar…','Saving…');
        try {
          await api('/api/app/action-requests/' + encodeURIComponent(id) + '/status', {
            method:'POST',
            body:JSON.stringify({ status:'done' }),
          });
          item.classList.add('done');
          item.querySelector('.action-state').textContent = appText('Hoidettu','Klart','Done');
          button.outerHTML = '<span class="action-done-label">✓ ' + appText('Hoidettu','Klart','Done') + '</span>';
        } catch (err) {
          button.disabled = false;
          button.textContent = appText('Merkitse hoidetuksi','Markera som klar','Mark as done');
          alert(err.message);
        }
      });
    });

    $('#accountEmailForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form=e.currentTarget;
      const button=form.querySelector('button[type="submit"]');
      const newEmail=String(form.elements.newEmail?.value || '').trim();
      const currentPassword=String(form.elements.currentPassword?.value || '');
      const msg=$('#accountEmailMsg');
      if(!newEmail || !currentPassword){
        if(msg) msg.innerHTML='<div class="notice error">'+appText('Täytä uusi sähköposti ja nykyinen salasana.','Fyll i ny e-postadress och nuvarande lösenord.','Enter the new email and your current password.')+'</div>';
        return;
      }
      const original=button?.innerHTML || '';
      if(button){button.disabled=true;button.innerHTML=appText('Vaihdetaan…','Byter…','Changing…');}
      try{
        const result=await api('/api/app/account/email',{
          method:'POST',
          body:JSON.stringify({newEmail,currentPassword}),
        });
        if(msg) msg.innerHTML='<div class="notice success">'+appText('Kirjautumissähköposti vaihdettu. Muut vanhat istunnot suljettiin.','Inloggningsadressen har ändrats. Andra gamla sessioner stängdes.','Login email changed. Other old sessions were closed.')+'</div>';
        const current=form.querySelector('input[readonly]');
        if(current) current.value=result.email || newEmail;
        form.elements.newEmail.value='';
        form.elements.currentPassword.value='';
      }catch(err){
        if(msg) msg.innerHTML='<div class="notice error">'+esc(err.message)+'</div>';
      }finally{
        if(button){button.disabled=false;button.innerHTML=original;}
      }
    });

    $('#accountPasswordForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form=e.currentTarget;
      const button=form.querySelector('button[type="submit"]');
      const currentPassword=String(form.elements.currentPassword?.value || '');
      const newPassword=String(form.elements.newPassword?.value || '');
      const confirmPassword=String(form.elements.confirmPassword?.value || '');
      const msg=$('#accountPasswordMsg');
      if(!customerPasswordValid(newPassword)){
        if(msg) msg.innerHTML='<div class="notice error">'+customerPasswordPolicyMessage()+'</div>';
        return;
      }
      if(newPassword !== confirmPassword){
        if(msg) msg.innerHTML='<div class="notice error">'+appText('Uudet salasanat eivät täsmää.','De nya lösenorden matchar inte.','The new passwords do not match.')+'</div>';
        return;
      }
      const original=button?.innerHTML || '';
      if(button){button.disabled=true;button.innerHTML=appText('Vaihdetaan…','Byter…','Changing…');}
      try{
        await api('/api/app/account/password',{
          method:'POST',
          body:JSON.stringify({currentPassword,newPassword}),
        });
        form.reset();
        if(msg) msg.innerHTML='<div class="notice success">'+appText('Salasana vaihdettu ✓','Lösenordet har bytts ✓','Password changed ✓')+'</div>';
      }catch(err){
        if(msg) msg.innerHTML='<div class="notice error">'+esc(err.message)+'</div>';
      }finally{
        if(button){button.disabled=false;button.innerHTML=original;}
      }
    });

    $('#billingPortal')?.addEventListener('click', async (e) => {
      const button = e.currentTarget;
      const original = button.innerHTML;
      button.disabled = true;
      button.innerHTML = appText('Avataan…','Öppnar…','Opening…');
      try {
        const result = await api('/api/billing/portal', { method: 'POST', body: '{}' });
        location.href = result.url;
      } catch (err) {
        button.disabled = false;
        button.innerHTML = original;
        alert(err.message);
      }
    });

    const doLogout = async () => {
      try { await api('/api/auth/logout', { method: 'POST', body: '{}' }); } catch {}
      location.href = '/';
    };
    $('#logout')?.addEventListener('click', doLogout);
    $('#logoutTop')?.addEventListener('click', doLogout);
    $('#logoutAgent')?.addEventListener('click', doLogout);

    $('#createGoogleSitesKey')?.addEventListener('click',async(e)=>{
      const button=e.currentTarget;
      button.disabled=true;
      const message=$('#googleSitesEmbedMsg');
      try{
        const website=String($('#googleSitesWebsite')?.value||'').trim();
        if(!isPublishedGoogleSitesUrl(website))throw new Error(appText('Anna julkaistu Google Sites -osoite, esimerkiksi https://sites.google.com/view/yritys.','Ange den publicerade Google Sites-adressen, till exempel https://sites.google.com/view/foretag.','Enter the published Google Sites URL, for example https://sites.google.com/view/company.'));
        const response=await api('/api/app/google-sites/installation-key',{
          method:'POST',body:JSON.stringify({website}),
        });
        const key=String(response.siteKey||'');
        if(!/^[a-f0-9]{48}$/.test(key))throw new Error(appText(
          'Asennustunniste puuttuu. Päivitä sivu.',
          'Installationsidentifieraren saknas. Uppdatera sidan.',
          'Installation key missing. Reload the page.'
        ));
        const code=$('#installCode');
        if(code){
          let html=code.textContent||'';
          html=html.replace(/\sdata-sites-key="[^"]*"/g,'');
          html=html.replace('></script>',' data-sites-key="'+key+'"></script>');
          html=html.replace(/(?:widget\.js(?:\?[^" ]*)?|embed\.js(?:\?[^" ]*)?)/, 'embed.js');
          code.textContent=html;
        }
        if(message)message.innerHTML='<div class="notice success">'+appText(
          'Asennuskoodi luotu. Kopioi yllä oleva päivitetty yksi koodi ja korvaa sillä Google Sitesin vanha HTML-upotus. Julkaise muutokset.',
          'Koden är klar. Kopiera den ovan och ersätt den gamla skriptraden i Google Sites. Publicera ändringarna.',
          'Code ready. Copy the code above, replace the old script line in Google Sites, and publish changes.'
        )+'</div>';
        const savedWebsite=String(response.website||website);
        const profileInput=$('#businessProfileForm')?.elements.website;
        if(profileInput)profileInput.value=savedWebsite;
        const linked=$('#install .license-lock:not(.google-sites-install-card)');
        if(linked){
          linked.dataset.savedWebsite=savedWebsite;
          const name=linked.querySelector('b'), hint=linked.querySelector('small');
          if(name)name.textContent=savedWebsite;
          if(hint)hint.textContent=appText('Tämä asennuskoodi toimii vain yllä olevalla verkkosivulla.','Installationskoden fungerar endast på webbplatsen ovan.','This installation code works only on the website above.');
        }
        const verify=$('#verifyInstallation');
        if(verify)verify.disabled=false;
        button.textContent=appText('Asennuskoodi luotu ✓','Kod skapad ✓','Code generated ✓');
        button.disabled=false;
      }catch(err){
        if(message)message.innerHTML='<div class="notice error">'+esc(err.message)+'</div>';
        button.disabled=false;
      }
    });

    $('#installExperienceMode')?.addEventListener('change',(event)=>{
      const select=event.currentTarget;
      const mode=['classic','smart','immersive'].includes(select.value)?select.value:'smart';
      const code=$('#installCode');
      if(code){
        code.textContent=String(code.textContent||'').replace(/data-experience="(?:classic|smart|immersive)"/,'data-experience="'+mode+'"');
      }
      try{localStorage.setItem('respondo-install-experience-'+String(select.dataset.tenantId||''),mode);}catch{}
      mountProductionWidgetPreview();
    });

    $('#copyCode')?.addEventListener('click', async (e) => {
      const code = $('#installCode')?.innerText || '';
      try {
        await navigator.clipboard.writeText(code);
        e.currentTarget.textContent = appText('Kopioitu ✓','Kopierat ✓','Copied ✓');
        setTimeout(() => (e.currentTarget.textContent = appText('Kopioi','Kopiera','Copy')), 1400);
      } catch {
        e.currentTarget.textContent = appText('Valitse ja kopioi','Markera och kopiera','Select and copy');
      }
    });
    // Existing customers start at the dashboard overview unless following a deep link.
    if (!$('#guidedSetup')) {
      const section=new URLSearchParams(location.search).get('section');
      // Preserve deep-link intent. Business & bot must open its editable setup,
      // never silently redirect to the bot preview.
      const legacySectionAliases={
        account:'profile',
        'business-profile':'settings',
        'live-preview':'bot',
        knowledge:'answers',
        unanswered:'answers',
        leads:'customers',
        actions2:'automation'
      };
      const view=legacySectionAliases[section]||section||'overview';
      const resumeImport=!section && new URLSearchParams(location.search).get('welcome')==='1' && $('#knowledgeList')?.dataset.hasApprovedWebsite==='0' && Boolean($('#businessProfileForm')?.elements.website?.value?.trim());
      if(resumeImport){
        if(location.hash.startsWith('#dashboard/'))history.replaceState(null,'',location.pathname+location.search);
        activateRespondoWorkspace({view:'bot',autoReview:true});
      }else activateRespondoWorkspace({view});
      if(resumeImport)requestAnimationFrame(()=>{const button=$('#importWebsite');if(button&&!button.disabled)button.click();});
    }
  }
}

if (location.pathname.replace(/\/+$/, '') !== '/kirjaudu') route().catch((error) => {
  console.error('Respondo route failed', error);
  // Never leave the error fallback invisible on a failed boot.
  document.documentElement.classList.remove('respondo-awaiting-client');
  const root = document.getElementById('app');
  if (root) {
    root.innerHTML = '<main class="app-crash-fallback"><div class="container"><div class="notice error"><b>Respondo ei saanut näkymää avattua.</b><p>Päivitä sivu. Jos ongelma jatkuu, kirjaudu ulos ja takaisin sisään.</p><button type="button" id="crashReload" class="btn">Päivitä sivu</button></div></div></main>';
    document.getElementById('crashReload')?.addEventListener('click', () => location.reload());
  }
});
