// Standalone authentication entry point: only the password policy is imported.
import {customerPasswordValid,customerPasswordChecks,customerPasswordStrength} from './customer-password-policy.mjs?v=20261029-strength-v1';
const path=location.pathname.replace(/\/+$/,'')||'/';
const $=s=>document.querySelector(s);
const esc=value=>String(value??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
let cfg={supportEmail:'info@respondoai.fi',passwordResetAvailable:false};
function currentLang(){const q=new URLSearchParams(location.search).get('lang');if(['fi','sv','en'].includes(q))return q;try{const v=localStorage.getItem('respondo_lang');if(['fi','sv','en'].includes(v))return v;}catch{}return 'en';}
function appText(fi,sv,en){return currentLang()==='fi'?fi:currentLang()==='sv'?sv:en;}
async function api(url,options={}){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),url==='/api/public/config'?2500:20000);try{const response=await fetch(url,{...options,credentials:'same-origin',signal:controller.signal,headers:{'Content-Type':'application/json',...(options.headers||{})}});const data=await response.json().catch(()=>({}));if(!response.ok)throw Error(typeof data.error==='string'?data.error:'HTTP '+response.status);return data;}catch(e){if(e.name==='AbortError')throw Error(appText('Palvelu ei vastannut. Yritä uudelleen.','Tjänsten svarade inte. Försök igen.','The service did not respond. Please try again.'));throw e;}finally{clearTimeout(timer);}}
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


function languageFlagSvg(lang) {
  const flags = {
    fi: `<svg class="app-language-flag-icon" viewBox="0 0 22 16" aria-hidden="true" focusable="false"><rect width="22" height="16" rx="2" fill="#fff"/><rect x="6" width="3" height="16" fill="#003580"/><rect y="6.5" width="22" height="3" fill="#003580"/></svg>`,
    sv: `<svg class="app-language-flag-icon" viewBox="0 0 22 16" aria-hidden="true" focusable="false"><rect width="22" height="16" rx="2" fill="#006AA7"/><rect x="6" width="3" height="16" fill="#FECC00"/><rect y="6.5" width="22" height="3" fill="#FECC00"/></svg>`,
    en: `<svg class="app-language-flag-icon" viewBox="0 0 22 16" aria-hidden="true" focusable="false"><rect width="22" height="16" rx="2" fill="#012169"/><path d="M0 0 22 16M22 0 0 16" stroke="#fff" stroke-width="4"/><path d="M0 0 22 16M22 0 0 16" stroke="#C8102E" stroke-width="2"/><path d="M11 0v16M0 8h22" stroke="#fff" stroke-width="5"/><path d="M11 0v16M0 8h22" stroke="#C8102E" stroke-width="3"/></svg>`
  };
  return flags[lang] || flags.fi;
}

function languageSwitch() {
  const lang = currentLang();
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
        <form class="formcard premium-form login-card" id="login" method="post" action="/kirjaudu">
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


async function boot(){
 if(path!=='/kirjaudu')return;
 const root=document.getElementById('app');if(!root)return;
 document.documentElement.classList.remove('ri-home','ri-boot','ri-locked','respondo-awaiting-client');document.body.classList.add('cinematic-auth-page');document.documentElement.lang=currentLang();
 try{cfg={...cfg,...await api('/api/public/config')};}catch{}
 root.innerHTML=login();
 document.querySelectorAll('[data-lang-button]').forEach(button=>button.addEventListener('click',()=>{const lang=button.dataset.langButton;if(!['fi','sv','en'].includes(lang))return;try{localStorage.setItem('respondo_lang',lang)}catch{}const u=new URL(location.href);u.searchParams.set('lang',lang);location.assign(u.pathname+u.search+u.hash);}));
 bindCustomerPasswordStrength();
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


 document.querySelectorAll('a[href^="/api/auth/oauth/google/start?flow=login"]').forEach(link=>link.addEventListener('click',()=>{try{sessionStorage.setItem('respondo-portal',String(Date.now()))}catch{}}));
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
 document.getElementById('respondo-login-fallback')?.remove();
}
boot().catch(error=>{console.error('Respondo sign-in boot failed',error);document.documentElement.classList.remove('respondo-awaiting-client');const fallback=document.getElementById('respondo-login-fallback');if(fallback){fallback.hidden=false;fallback.querySelector('p').textContent=appText('Kirjautumissivun lataus epäonnistui. Päivitä sivu tai käytä Google-kirjautumista.','Inloggningssidan kunde inte laddas. Ladda om sidan eller använd Google.','Sign-in could not load. Reload or continue with Google.');}});
