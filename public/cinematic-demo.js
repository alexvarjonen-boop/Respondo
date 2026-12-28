import {mountRenoUniverse} from './reno-universe.mjs?v=1';
import {localGreeting,SECRET_KEYS,secretKeyIndex,setRenoMood,attachRenoPlay,addNeuralArt} from './reno-playground.mjs?v=1';
import {workshop,demoDNA} from './respondo-studio.mjs?v=20261215-v2';
import {MASCOT_NAME,seasonFor,expressionFor} from './respondo-brand-experience.mjs?v=20261215-v1';
import {saveTrialDraft,clearTrialDraft} from './cinematic-trial.js?v=20261214-v1';
// Public website-first experience; all answers and scan totals come from existing public endpoints.
export function normalizeWebsite(input){
  const value=String(input||'').trim();
  if(!value||value.length>260)throw Error('Invalid website');
  const url=new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(value)?value:'https://'+value);
  if(!['https:','http:'].includes(url.protocol)||url.username||url.password||!url.hostname.includes('.'))throw Error('Invalid website');
  return url.href;
}
export function campaignActive(now=Date.now()){return now<Date.parse('2027-01-01T00:00:00+02:00')}
export function chatPayload({question,lang,website,imported,history}){
  return {message:question,lang,publicDemo:true,demoImportId:imported.demoImportId,profile:{website,companyName:String(imported.profile?.companyName||new URL(website).hostname).slice(0,180)},history:history.slice(-6)};
}
// The demo consumes the same verified product cards as the installed chat.
export function demoProductUrl(raw,image=false){
  if(typeof raw!=='string'||!raw)return '';
  try{const u=new URL(raw);return (image?u.protocol==='https:':['https:','http:'].includes(u.protocol))&&!u.username&&!u.password?u.href:''}catch{return ''}
}
export function demoProductCards(items){
  const cards=[],seen=new Set();
  for(const item of Array.isArray(items)?items:[]){
    const url=demoProductUrl(item?.url),name=typeof item?.name==='string'?item.name.trim().slice(0,180):'';
    if(!url||!name||seen.has(url))continue;seen.add(url);
    const price=Number.isFinite(item.price)&&item.price>=0?item.price:null;
    cards.push({name,url,imageUrl:demoProductUrl(item.imageUrl,true),price,maxPrice:price!==null&&Number.isFinite(item.maxPrice)&&item.maxPrice>price?item.maxPrice:null,currency:/^[A-Z]{3}$/.test(item.currency||'')?item.currency:''});
    if(cards.length>=4)break;
  }return cards;
}
export function demoProductPrice(product,lang){
  if(!Number.isFinite(product.price))return '';
  const locale=lang==='fi'?'fi-FI':lang==='sv'?'sv-SE':'en-GB';
  const format=n=>new Intl.NumberFormat(locale,product.currency?{style:'currency',currency:product.currency}:{maximumFractionDigits:2}).format(n);
  try{return format(product.price)+(Number.isFinite(product.maxPrice)&&product.maxPrice>product.price?' – '+format(product.maxPrice):'')}catch{return ''}
}
export function demoProductAnswer(answer,cards,lang){
  if(!cards.length||!/^\s*(?:Item|Product|Tuote|Produkt)\s*:/i.test(answer))return answer;
  return lang==='fi'?'Tässä muutama vaihtoehto valikoimastamme.':lang==='sv'?'Här är några alternativ från vårt sortiment.':'Here are a few options from our selection.';
}
const copy={
en:{title:"Don't take our word for it.",sub:"Enter your website. Experience the difference.",url:"yourwebsite.com",scan:"Build my assistant",loading:"Reading your website",loadingSub:"Discovering pages and learning about your business.",pages:"pages scanned",facts:"facts found",next:"Continue",name:"Name your assistant.",namePlaceholder:"Assistant name",face:"Give your assistant a face.",upload:"Upload your own",try:"Try your assistant",hi:"Hi! How can I help?",message:"Write a message…",offer:"Think this would be a good fit for your customer service?",trial:"We trust our product. Try it completely free for one week, with no commitment.",cta:"Start your 7-day free trial",promo:"Psst… Don't miss our Christmas offer: 20% off with XMAS26.",terms:"Monthly and annual subscriptions · offer ends 31 December 2026.",retry:"Try again",error:"We couldn't read this website. Check the address and try again.",replyError:"I couldn't reply just now. Please try again.",empty:"No usable information was found on this site.",demoNote:"Test conversation only. No real bookings or enquiries are sent.",avatarError:"Choose a PNG, JPEG or WebP image up to 5 MB.",change:"Change website",online:"Online",timeout:"The request timed out. Please try again.",valid:"Enter a valid website address."},
fi:{title:"Emme usko myyntipuheisiin.",sub:"Syötä verkkosivusi ja kokeile itse.",url:"yrityksesi.fi",scan:"Luo avustajani",loading:"Luemme verkkosivustoasi",loadingSub:"Etsimme sivuja ja keräämme tietoa yrityksestäsi.",pages:"sivua haettu",facts:"tietoa löydetty",next:"Jatka",name:"Anna avustajallesi nimi.",namePlaceholder:"Avustajan nimi",face:"Anna avustajallesi kasvot.",upload:"Lataa oma kuva",try:"Kokeile avustajaasi",hi:"Hei! Miten voin auttaa?",message:"Kirjoita viesti…",offer:"Sopisiko tämä yrityksesi asiakaspalveluun?",trial:"Luotamme tuotteeseemme. Kokeile sitä täysin ilmaiseksi viikon ajan, ilman sitoutumista.",cta:"Aloita 7 päivän ilmainen kokeilu",promo:"Psst… Älä missaa joulutarjoustamme: −20 % koodilla XMAS26.",terms:"Kuukausi- ja vuositilaukset · tarjous päättyy 31.12.2026.",retry:"Yritä uudelleen",error:"Sivustoa ei voitu lukea. Tarkista osoite ja yritä uudelleen.",replyError:"En saanut vastattua juuri nyt. Kokeile uudelleen.",empty:"Sivustolta ei löytynyt hyödynnettävää tietoa.",demoNote:"Testikeskustelu. Oikeita varauksia tai yhteydenottoja ei lähetetä.",avatarError:"Valitse PNG-, JPEG- tai WebP-kuva, enintään 5 Mt.",change:"Vaihda verkkosivua",online:"Paikalla",timeout:"Pyyntö aikakatkaistiin. Yritä uudelleen.",valid:"Syötä kelvollinen verkkosivun osoite."},
sv:{title:"Vi tror inte på säljsnack.",sub:"Ange din webbplats och prova själv.",url:"dittforetag.fi",scan:"Skapa min assistent",loading:"Läser din webbplats",loadingSub:"Hittar sidor och lär oss om ditt företag.",pages:"sidor lästa",facts:"uppgifter hittade",next:"Fortsätt",name:"Ge din assistent ett namn.",namePlaceholder:"Assistentens namn",face:"Ge din assistent ett ansikte.",upload:"Ladda upp egen bild",try:"Prova din assistent",hi:"Hej! Hur kan jag hjälpa dig?",message:"Skriv ett meddelande…",offer:"Skulle det här passa er kundservice?",trial:"Vi tror på vår produkt. Prova den helt gratis i en vecka, utan bindningstid.",cta:"Starta din kostnadsfria provvecka",promo:"Psst… Missa inte vårt julerbjudande: 20 % rabatt med XMAS26.",terms:"Månads- och årsabonnemang · erbjudandet slutar 31.12.2026.",retry:"Försök igen",error:"Webbplatsen kunde inte läsas. Kontrollera adressen.",replyError:"Jag kunde inte svara just nu. Försök igen.",empty:"Ingen användbar information hittades.",demoNote:"Testchatt. Inga riktiga bokningar eller förfrågningar skickas.",avatarError:"Välj PNG, JPEG eller WebP, högst 5 MB.",change:"Byt webbplats",online:"Online",timeout:"Begäran tog för lång tid.",valid:"Ange en giltig webbadress."}
};
// Estimates only: the customer supplies workload, time, hourly value and avoided share.
export function estimateDemoRoi(cases,minutes,rate,share){
 const bounded=(value,max)=>Math.min(max,Math.max(0,Number.isFinite(Number(value))?Number(value):0));
 const hours=bounded(cases,100000)*bounded(minutes,120)*bounded(share,100)/6000;
 const value=hours*bounded(rate,1000);
 return {hours,value,monthlyNet:value-99,annualEquivalentNet:value-79};
}
function el(tag,cls='',text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function button(label,cls='ri-demo-primary'){const n=el('button',cls,label);n.type='button';return n}
function svgAvatar(index){const palettes=[['#e8e9ed','#15181d','#fff'],['#697682','#111820','#bdf0ff'],['#c5b9ab','#282421','#fff1d9']],p=palettes[index]||palettes[0];return '<svg viewBox="0 0 96 96" aria-hidden="true"><rect width="96" height="96" rx="48" fill="#22252a"/><rect x="17" y="21" width="62" height="53" rx="24" fill="'+p[0]+'"/><rect x="23" y="29" width="50" height="34" rx="14" fill="'+p[1]+'"/><rect x="34" y="38" width="6" height="16" rx="3" fill="'+p[2]+'"/><rect x="56" y="38" width="6" height="16" rx="3" fill="'+p[2]+'"/><rect x="43" y="13" width="10" height="10" rx="5" fill="'+p[0]+'"/></svg>'}
export function mountCinematicDemo(dialog,{lang='en',mascot,renderMascot}){
  const t=copy[lang]||copy.en;let imported=null,website='',name='',avatar=0,logo='',avatarData='',history=[],controller=null,alive=true,revision=0,uploadRevision=0;
  const tr=(fi,sv,en)=>lang==='fi'?fi:lang==='sv'?sv:en;const challenge=new URLSearchParams(location.search).get('challenge')==='1';const salesPreview=new URLSearchParams(location.search).get('sales_preview')==='1';const takeover=salesPreview||new URLSearchParams(location.search).get('takeover')==='1';if(takeover){try{website=normalizeWebsite(new URLSearchParams(location.search).get('website')||'')}catch{}}
  const root=el('section','ri-demo');root.dataset.step='website';dialog.replaceChildren(root);dialog.dataset.phase='demo';dialog.setAttribute('aria-label','Respondo AI — demo');
  function cancel(){revision++;uploadRevision++;controller?.abort();controller=null}
  let stopScene=()=>{};function dispose(){stopScene();alive=false;clearTimeout(idleTimer);cancel();if(logo)URL.revokeObjectURL(logo)}
  let idleTimer=0,secretIndex=0;
  function secret(){
    const stage=root.querySelector('.ri-demo-stage');if(!stage)return;
    const existing=stage.querySelector('.ri-reno-secret');if(existing){existing.focus({preventScroll:true});return;}
    const entry=button(tr('Avaa Reno Lab','Öppna Reno Lab','Enter Reno Lab'),'ri-reno-secret');
    entry.type='button';entry.setAttribute('aria-expanded','false');entry.setAttribute('aria-controls','ri-reno-lab-panel');
    const panel=el('section','ri-reno-lab-panel');panel.id='ri-reno-lab-panel';panel.hidden=true;panel.setAttribute('aria-label','Reno Lab');
    panel.append(el('small','ri-reno-lab-kicker','RESPONDO / SECRET LAB'),el('h2','ri-reno-lab-title',tr('Löysit salaisen laboratorioni.','Du hittade mitt hemliga labb.','You found my secret lab.')));
    const art=el('img','ri-reno-lab-art');art.alt='Reno';setRenoMood(art,'wink');
    const caption=el('p','ri-reno-lab-caption',tr('Täällä minä harjoittelen ilmeitäni.','Här tränar jag mina uttryck.','This is where I practise my expressions.'));caption.setAttribute('aria-live','polite');
    const controls=el('div','ri-reno-lab-controls');
    const moods=[['happy',tr('Iloinen','Glad','Happy'),tr('Hyvä päivä olla robotti.','En bra dag att vara robot.','A good day to be a robot.')],['thinking',tr('Ajattele','Tänk','Think'),tr('Hetkinen… lasken.','Ett ögonblick… jag räknar.','One moment… calculating.')],['sleepy',tr('Nuku','Sov','Sleep'),tr('Viisi minuuttia lisää.','Fem minuter till.','Five more minutes.')],['celebrating',tr('Juhli','Fira','Celebrate'),tr('Laboratoriotesti läpäisty!','Laboratorietest godkänt!','Lab test passed!')]];
    for(const [mood,label,message] of moods){const b=button(label,'ri-reno-lab-action');b.type='button';b.addEventListener('click',()=>{setRenoMood(art,mood);caption.textContent=message;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)art.animate([{transform:'scale(1)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:280});});controls.append(b);}
    const close=button(tr('Takaisin demoon','Tillbaka till demon','Back to demo'),'ri-reno-lab-action ri-reno-lab-close');close.type='button';
    function toggle(open){panel.hidden=!open;entry.setAttribute('aria-expanded',String(open));if(open){clearTimeout(idleTimer);setRenoMood(art,'wink');close.focus({preventScroll:true});panel.scrollIntoView({block:'nearest',behavior:'auto'});}else{entry.focus({preventScroll:true});idle();}}
    entry.addEventListener('click',()=>toggle(panel.hidden));close.addEventListener('click',()=>toggle(false));panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();toggle(false);}});
    panel.append(art,caption,controls);mountRenoUniverse({panel,lang,art,caption});panel.append(close);stage.append(entry,panel);stage.classList.add('ri-reno-secret-stage');
  }
  function idle(){clearTimeout(idleTimer);idleTimer=setTimeout(()=>{if(!alive||!root.isConnected||document.hidden||root.querySelector('.ri-reno-lab-panel:not([hidden])')||['scan','chat'].includes(root.dataset.step))return;const guide=root.querySelector('.ri-demo-guide');if(!guide||root.contains(document.activeElement)&&document.activeElement?.matches('input,textarea,select'))return;const speech=guide.querySelector('.ri-demo-guide-speech'),art=guide.querySelector('.ri-demo-mascot'),visual=art.querySelector('img');speech.textContent=tr('Kop kop… oletko vielä siellä?','Knack knack… är du kvar?','Knock knock… still there?');setRenoMood(visual,'sleepy');if(!matchMedia('(prefers-reduced-motion: reduce)').matches)visual.animate([{transform:'rotate(0)'},{transform:'rotate(-5deg)'},{transform:'rotate(5deg)'},{transform:'rotate(0)'}],{duration:450});},20000)}
  root.addEventListener('pointerdown',idle);root.addEventListener('keydown',e=>{idle();if(e.target.closest?.('input,textarea,select,[contenteditable=true]')){secretIndex=0;return;}secretIndex=secretKeyIndex(secretIndex,e.key.length===1?e.key.toLowerCase():e.key);if(secretIndex===SECRET_KEYS.length){secretIndex=0;secret();}});
  function step(id){stopScene();stopScene=()=>{};root.dataset.step=id;root.replaceChildren();idle();root.scrollTop=0;const section=el('section','ri-demo-stage');root.append(section);return section}
  function focus(n){requestAnimationFrame(()=>{if(alive&&n.isConnected)n.focus({preventScroll:true})})}
  function title(section,heading,sub){const h=el('h2','ri-demo-title',heading);section.append(h);if(sub)section.append(el('p','ri-demo-subtitle',sub));return h}
  function guide(section,message,large=false){
    const wrap=el('div','ri-demo-guide'+(large?' ri-demo-guide-large':''));
    const art=button('','ri-demo-mascot');art.setAttribute('aria-label',MASCOT_NAME+' · Respondo mascot');art.dataset.season=seasonFor();
    art.style.cssText='position:relative;display:block;width:clamp(90px,18vw,180px);height:clamp(90px,18vw,180px);min-width:90px;flex-shrink:0;padding:0;border:0;background:transparent;cursor:pointer;pointer-events:auto;touch-action:manipulation;user-select:none;-webkit-user-select:none;isolation:isolate;z-index:8';
    const visual=el('img','ri-demo-expression');setRenoMood(visual,expressionFor(root.dataset.step));visual.alt='';visual.setAttribute('aria-hidden','true');art.append(visual);
    const speech=el('p','ri-demo-guide-speech',message);speech.setAttribute('role','status');speech.setAttribute('aria-live','polite');speech.style.userSelect='none';speech.style.webkitUserSelect='none';
    attachRenoPlay({art,visual,speech,lang,idle,onSecret:secret});
    if(root.dataset.step==='website'&&localGreeting(lang))speech.textContent=localGreeting(lang);
    wrap.append(art,speech);section.append(wrap);return wrap;
  }
  function scanArt(section){const art=el('div','ri-demo-ingest');art.setAttribute('aria-hidden','true');for(let i=0;i<5;i++){const page=el('span','ri-demo-data-page');page.style.setProperty('--i',String(i));page.append(el('i'),el('i'),el('i'));art.append(page)}const core=el('div','ri-demo-core'),logo=el('img');logo.src='/respondo-symbol.svg';logo.alt='';core.append(logo);art.append(core);section.append(art);addNeuralArt(section)}
  async function importWebsite(onProgress){
    const c=new AbortController();controller=c;const timer=setTimeout(()=>c.abort(),65000);
    try{const response=await fetch('/api/public/demo-import-website',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({website,lang,streamProgress:true}),signal:c.signal});
      if(!response.headers.get('content-type')?.includes('application/x-ndjson')){const data=await response.json();if(!response.ok||data.ok===false)throw Error(data.error||t.error);return data}
      if(!response.ok||!response.body)throw Error(t.error);
      const reader=response.body.getReader(),decoder=new TextDecoder();let buffer='',result=null;
      function accept(line){if(!line.trim())return;const event=JSON.parse(line);if(event.type==='progress'&&Number.isInteger(event.scanned)&&event.scanned>=0)onProgress(event.scanned);else if(event.type==='result')result=event.data;else if(event.type==='error')throw Error(event.error||t.error)}
      try{for(;;){const {done,value}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});let newline;while((newline=buffer.indexOf('\n'))!==-1){accept(buffer.slice(0,newline));buffer=buffer.slice(newline+1)}if(buffer.length>14000000)throw Error(t.error)}buffer+=decoder.decode();if(buffer.trim())accept(buffer);if(!result)throw Error(t.error);return result}finally{await reader.cancel().catch(()=>{})}
    }finally{clearTimeout(timer);if(controller===c)controller=null}
  }
  async function imageData(image){const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const context=canvas.getContext('2d');if(!context)throw Error('Image unavailable');const scale=Math.min(256/image.naturalWidth,256/image.naturalHeight);const w=image.naturalWidth*scale,h=image.naturalHeight*scale;context.drawImage(image,(256-w)/2,(256-h)/2,w,h);let data=canvas.toDataURL('image/webp',.86);if(data.length>240000)data=canvas.toDataURL('image/jpeg',.78);if(data.length>240000||!data.startsWith('data:image/'))throw Error('Image too large');return data}
  function presetData(index){return new Promise((resolve,reject)=>{const svg=svgAvatar(index).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" ');const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));const img=new Image();img.onload=()=>{imageData(img).then(resolve,reject).finally(()=>URL.revokeObjectURL(url))};img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('Avatar unavailable'))};img.src=url})}
  function errorNode(){const n=el('p','ri-demo-error');n.setAttribute('role','status');return n}
  async function post(path,payload,ms=65000){
    const c=new AbortController();controller=c;const timer=setTimeout(()=>c.abort(),ms);
    try{const response=await fetch(path,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:c.signal});const data=await response.json().catch(()=>({}));if(!response.ok||data.ok===false)throw Error(String(data.error||'Request failed').slice(0,250));return data}finally{clearTimeout(timer);if(controller===c)controller=null}
  }
  function serviceStatus(){
    const details=el('details','ri-demo-fact-list');details.style.cssText='max-width:520px;text-align:center;margin:12px auto';
    details.append(el('summary','ri-demo-subtitle',tr('Palvelun tila','Tjänstens status','Service status')));
    const status=el('p','ri-demo-subtitle');status.setAttribute('role','status');
    const refresh=button(tr('Tarkista tila','Kontrollera status','Check status'),'ri-demo-link');details.append(status,refresh);
    async function check(){if(refresh.disabled)return;refresh.disabled=true;status.textContent=tr('Tarkistetaan…','Kontrollerar…','Checking…');
      const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),8000);
      try{const response=await fetch('/api/health',{cache:'no-store',credentials:'omit',signal:ctrl.signal});const data=await response.json();
        if(!details.isConnected)return;
        if(typeof data.database!=='boolean'||typeof data.stripe!=='boolean')throw Error('invalid health response');
        status.textContent=(response.ok&&data.ok===true?tr('Perustarkistus läpäisty.','Grundkontroll godkänd.','Basic health check passed.'):tr('Perustarkistus ei läpäisty.','Grundkontroll misslyckades.','Basic health check did not pass.'))+' '+tr('Tietokanta: ','Databas: ','Database: ')+(data.database?tr('vastaa','svarar','responding'):tr('ei vahvistettu','ej verifierad','not verified'))+' · '+tr('Maksuasetukset: ','Betalningsinställningar: ','Payment configuration: ')+(data.stripe?tr('määritetty','konfigurerad','configured'):tr('ei vahvistettu','ej verifierad','not verified'))+' · '+new Date().toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit'});
      }catch{if(details.isConnected)status.textContent=tr('Tilaa ei voitu vahvistaa.','Status kunde inte verifieras.','Status could not be verified.');}
      finally{clearTimeout(timer);refresh.disabled=false;}
    }
    details.append(el('small','ri-demo-disclaimer',tr('Tarkistus ei mittaa botin vastausten laatua tai maksutapahtumia.','Kontrollen mäter inte svarskvalitet eller betalningstransaktioner.','This check does not measure answer quality or payment transactions.')));
    details.addEventListener('toggle',()=>{if(details.open&&!status.textContent)void check()});refresh.addEventListener('click',()=>void check());return details;
  }
  function showWebsite(message='',autoStart=false){
    cancel();try{clearTrialDraft(sessionStorage)}catch{};imported=null;const s=step('website');title(s,challenge?'Respondo Challenge':t.title,challenge?tr('Syötä verkkosivusi ja yritä löytää kysymys, johon botti ei osaa vastata.','Ange din webbplats och försök hitta en fråga som botten inte kan besvara.','Enter your website and try a question the bot cannot answer.'):t.sub);const f=el('form','ri-demo-url-form'),input=el('input','ri-demo-input');input.type='text';input.inputMode='url';input.autocomplete='url';input.maxLength=260;input.required=true;input.placeholder=t.url;input.setAttribute('aria-label',t.url);input.value=website;const submit=button(t.scan);submit.type='submit';f.append(input,submit);const err=errorNode();err.textContent=message;s.append(f,err);guide(s,tr('Anna yrityksesi verkkosivu. Minä hoidan tiedonhaun.','Ange företagets webbplats. Jag läser in den.','Enter your website. I’ll take care of the research.'));s.append(serviceStatus());
    f.addEventListener('submit',async e=>{e.preventDefault();if(!alive)return;try{website=normalizeWebsite(input.value)}catch{err.textContent=t.valid;return}const id=++revision;const load=step('scan');title(load,t.loading,t.loadingSub);scanArt(load);workshop(load,'RENO’S WORKSHOP');const progress=el('p','ri-demo-live-progress');progress.setAttribute('role','status');progress.textContent=t.loading+'…';load.append(progress,el('p','ri-demo-domain',new URL(website).hostname));guide(load,tr('Kerään tietoa juuri nyt.','Jag samlar in information just nu.','I’m learning about your business right now.'));const change=button(t.change,'ri-demo-link');change.addEventListener('click',()=>showWebsite());load.append(change);
      try{const result=await importWebsite(count=>{if(alive&&id===revision&&progress.isConnected)progress.textContent=count+' '+t.pages});if(!alive||id!==revision)return;if(!result.demoImportId||!Array.isArray(result.candidates)||!result.candidates.length||!Number.isInteger(result.pagesScanned)||result.pagesScanned<1)throw Error(t.empty);imported=result;if(salesPreview){name=String(result.profile?.companyName||new URL(website).hostname).slice(0,60);showChat();}else showCount()}catch(e){if(alive&&id===revision)showWebsite(e.name==='AbortError'?t.timeout:(e.message||t.error))}
    });
    if(autoStart&&website)f.requestSubmit();
  }
  function showCount(){const s=step('count');const number=el('div','ri-demo-count',String(imported.pagesScanned));number.setAttribute('aria-label',imported.pagesScanned+' '+t.pages);s.append(number,el('h2','ri-demo-count-label',t.pages));if(Number.isInteger(imported.factsFound))s.append(el('p','ri-demo-subtitle',imported.factsFound+' '+t.facts));const next=button(t.next);next.addEventListener('click',showName);const facts=el('div','ri-demo-fact-list');for(const fact of imported.candidates.filter(f=>!/^Website form field /i.test(f?.title||'')).slice(0,6)){const row=el('p','ri-demo-subtitle',String(fact.title||fact.category||'').slice(0,120));facts.append(row);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)row.animate([{opacity:0,transform:'translateX(-18px)'},{opacity:1,transform:'none'}],{duration:300,delay:facts.children.length*100,fill:'both'})}const dna=el('div','ri-demo-fact-list');dna.setAttribute('aria-label','Respondo DNA');dna.append(el('p','ri-demo-kicker','RESPONDO DNA'));const bars=el('div');bars.style.cssText='display:flex;align-items:center;justify-content:center;gap:4px;height:65px';const codes=Array.from(String(new URL(website).hostname));for(let i=0;i<32;i++){const bar=el('span');bar.style.cssText='width:5px;border-radius:8px;background:currentColor;opacity:.8;height:'+(14+((codes[i%codes.length].charCodeAt(0)*17+i*23+imported.pagesScanned)%48))+'px';bars.append(bar);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)bar.animate([{transform:'scaleY(.1)',opacity:0},{transform:'scaleY(1)',opacity:.8}],{duration:420,delay:i*20,fill:'both'})}dna.append(bars,el('p','ri-demo-subtitle',tr('Visuaalinen tunniste verkkotunnuksesta ja löydetyistä sivuista.','Visuell identitet från domän och hittade sidor.','Visual identity from your domain and discovered pages.')));s.append(facts,dna,next);guide(s,tr('Valmista! Nyt tehdään avustajasta sinun näköisesi.','Klart! Nu gör vi assistenten till din egen.','Done! Let’s make this assistant yours.'));focus(next)}
  function showName(){const s=step('name');s.append(el('p','ri-demo-kicker','01 / 02'));title(s,t.name);const f=el('form','ri-demo-identity-form'),input=el('input','ri-demo-input');input.type='text';input.required=true;input.maxLength=60;input.pattern='[^<>]+';input.placeholder=t.namePlaceholder;input.setAttribute('aria-label',t.namePlaceholder);input.value=name;const next=button(t.next);next.type='submit';f.append(input,next);s.append(f);f.addEventListener('submit',e=>{e.preventDefault();name=input.value.trim();if(name&&!/[<>]/.test(name))showFace()});guide(s,tr('Millä nimellä asiakkaasi kutsuvat minua?','Vad ska kunderna kalla mig?','What should your customers call me?'));focus(input)}
  function avatarNode(){const n=el('span','ri-demo-avatar');if(logo){const img=el('img');img.src=logo;img.alt='';n.append(img)}else n.innerHTML=svgAvatar(avatar);return n}
  function showFace(){const s=step('face');s.append(el('p','ri-demo-kicker','02 / 02'));title(s,t.face);const grid=el('div','ri-demo-avatars'),choices=[];for(let i=0;i<3;i++){const b=button('','ri-demo-avatar-choice');b.innerHTML=svgAvatar(i);b.setAttribute('aria-label','Avatar '+(i+1));b.setAttribute('aria-pressed',String(!logo&&avatar===i));choices.push(b);b.addEventListener('click',()=>{if(logo)URL.revokeObjectURL(logo);logo='';avatarData='';uploadRevision++;avatar=i;next.disabled=false;refresh()});grid.append(b)}const upload=el('label','ri-demo-upload',t.upload),input=el('input');input.type='file';input.accept='image/png,image/jpeg,image/webp';upload.append(input);const preview=el('div','ri-demo-upload-preview'),err=errorNode();
    function refresh(){choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(!logo&&avatar===i)));preview.replaceChildren();if(logo)preview.append(avatarNode());err.textContent=''}
    input.addEventListener('change',()=>{const f=input.files[0];if(!f)return;if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>5*1024*1024){err.textContent=t.avatarError;return}const url=URL.createObjectURL(f),img=new Image(),uploadId=++uploadRevision;next.disabled=true;img.onload=async()=>{try{const data=await imageData(img);if(!alive||!s.isConnected||uploadId!==uploadRevision)return;if(logo)URL.revokeObjectURL(logo);logo=url;avatarData=data;refresh()}catch{if(s.isConnected)err.textContent=t.avatarError}finally{if(logo!==url)URL.revokeObjectURL(url);if(s.isConnected&&uploadId===uploadRevision)next.disabled=false}};img.onerror=()=>{URL.revokeObjectURL(url);if(s.isConnected&&uploadId===uploadRevision){err.textContent=t.avatarError;next.disabled=false}};img.src=url});
    const next=button(t.try);next.addEventListener('click',()=>{const stage=step('handoff');const meeting=el('div');meeting.style.cssText='display:flex;align-items:center;justify-content:center;gap:0;width:min(100%,520px)';stage.append(meeting);const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const stops=[];for(let i=0;i<2;i++){const host=el('div','ri-demo-mascot');host.style.cssText='position:relative;width:50%;flex:0 0 50%;aspect-ratio:1';const fallback=mascot?mascot.cloneNode(true):el('div');if(!mascot)fallback.innerHTML=svgAvatar(i);host.append(fallback);if(renderMascot){const canvas=el('canvas');canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%';host.append(canvas);const model=el('div');model.style.cssText='position:absolute;inset:0';model.append(canvas);host.append(model);if(i)model.style.transform='scaleX(-1)';stops.push(renderMascot(canvas,model,()=> 'handshake',reduced));const observer=new MutationObserver(()=>{fallback.hidden=model.classList.contains('ri-webgl')});observer.observe(model,{attributes:true,attributeFilter:['class']});stops.push(()=>observer.disconnect())}meeting.append(host);if(!reduced)host.animate([{transform:'translateX('+(i?18:-18)+'px)'},{transform:'translateX('+(i?-12:12)+'px)'}],{duration:700,fill:'both'})}stopScene=()=>stops.forEach(stop=>stop());const identity=el('div','ri-demo-identity');identity.append(avatarNode(),el('strong','',name));stage.append(identity);title(stage,"I'll leave you two alone.");const go=button(t.try);go.addEventListener('click',showChat);stage.append(go);focus(go)});s.append(grid,upload,preview,err,next);guide(s,tr('Valitse yrityksesi tyyliin sopivat kasvot.','Välj ett ansikte som passar ert varumärke.','Pick a face that fits your brand.'));refresh();focus(next)}
  function showPlans(chatStage){const s=step('plans');title(s,tr('Valitse tilaus.','Välj abonnemang.','Choose your plan.'),tr('Molemmissa 7 päivän maksuton kokeilu.','Båda har 7 dagars gratis provperiod.','Both include a 7-day free trial.'));guide(s,tr('Psst… Vuositilaus on noin 20 % edullisempi. Säästät 240 € vuodessa normaalihinnoilla.','Psst… Årsabonnemanget är cirka 20 % billigare. Spara 240 € per år till ordinarie priser.','Psst… The annual plan is about 20% cheaper. Save €240 a year at standard prices.'));const grid=el('div','ri-demo-plans');for(const p of [{id:'respondo_monthly',title:tr('Kuukausitilaus','Månadsabonnemang','Monthly'),price:'99 €',detail:tr('99 € kuukaudessa kokeilun jälkeen.','99 € per månad efter provperioden.','€99 billed monthly after the trial.')},{id:'respondo_yearly',title:tr('Vuositilaus','Årsabonnemang','Annual'),price:'79 €',detail:tr('948 € vuodessa kokeilun jälkeen.','948 € per år efter provperioden.','€948 billed annually after the trial.')}]){const card=el('article','ri-demo-plan');card.append(el('h3','',p.title));if(p.id==='respondo_yearly')card.append(el('span','ri-demo-plan-saving',tr('Säästä 20 %','Spara 20 %','Save 20%')));const price=el('div','ri-demo-plan-price',p.price);price.append(el('small','',tr('/kk','/mån','/month')));card.append(price,el('p','',p.detail));const select=button(tr('Valitse','Välj','Choose')+' '+p.title.toLowerCase());select.addEventListener('click',()=>{location.href='/tilaus?plan='+p.id+'&lang='+lang+'&demo=1'});card.append(select);grid.append(card)}s.append(grid,el('p','ri-demo-disclaimer',tr('Hinnat sisältävät ALV:n Suomessa.','Priserna inkluderar moms i Finland.','Prices include VAT in Finland.')));if(campaignActive()){const whisper=guide(s,tr('Psst… XMAS26: −20 % molemmista tilauksista. Kuukausitilaus 79,20 €/kk ensimmäiset 3 maksullista kuukautta tai vuositilaus 758,40 € ensimmäiseltä vuodelta.','Psst… XMAS26: 20 % rabatt på båda abonnemangen. 79,20 €/mån de första 3 betalda månaderna eller 758,40 € för första året.','Psst… XMAS26: 20% off both plans. €79.20/month for the first 3 paid months, or €758.40 for the first year.'));const details=el('p','ri-demo-disclaimer',t.terms);s.append(details);const copy=button('XMAS26','ri-demo-language-button');copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('XMAS26');copy.textContent=tr('Kopioitu','Kopierad','Copied')}catch{copy.textContent='XMAS26'}});s.append(copy)}const back=button(tr('Palaa keskusteluun','Tillbaka till chatten','Back to chat'),'ri-demo-link');back.addEventListener('click',()=>{root.dataset.step='chat';root.replaceChildren(chatStage);root.scrollTop=0});s.append(back);focus(grid.querySelector('button'))}
  function showDecline(chatStage){const s=step('decline');guide(s,tr('Selvä. Minä olisin ollut valmis myös maanantaiaamuna.','Okej. Jag hade varit redo även på måndag morgon.','Fair enough. I would have been ready on Monday morning, too.'),true);title(s,tr('Takaisin vastaamaan samoihin kysymyksiin?','Tillbaka till samma frågor igen?','Back to answering the same questions?'));const actions=el('div','ri-demo-decisions');const reconsider=button(tr('Ehkä sittenkin','Kanske ändå','On second thought'));reconsider.addEventListener('click',()=>{root.dataset.step='chat';root.replaceChildren(chatStage);root.scrollTop=0});const finish=button(tr('Ei kiitos','Nej tack','Still not for us'),'ri-demo-decline');finish.addEventListener('click',()=>{clearTrialDraft(sessionStorage);const goodbye=step('goodbye');const departing=guide(goodbye,'',true);const art=departing.querySelector('.ri-demo-mascot');art.append(el('span','','▣'));if(!matchMedia('(prefers-reduced-motion: reduce)').matches)art.animate([{transform:'translateX(0)'},{transform:'translateX(160px)',opacity:0}],{duration:900,fill:'forwards'});title(goodbye,"See you when you're tired of answering the same questions.");const restart=button(tr('Aloita alusta','Börja om','Start over'),'ri-demo-link');restart.addEventListener('click',showWebsite);goodbye.append(restart);focus(restart)});actions.append(reconsider,finish);s.append(actions);focus(finish)}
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
  function showChat(){const s=step('chat');history=[];let formToken=null,replyLang=lang;const phone=el('section','ri-demo-phone');phone.setAttribute('aria-label',name);demoDNA(s,{name,website,pages:imported.pagesScanned,facts:imported.factsFound,avatar:avatarNode()},tr('Sivut / löydetyt tiedot','Sidor / hittade uppgifter','Pages / facts found'));if(takeover){const domain=new URL(website).hostname;const preview=el('div');preview.style.cssText='width:min(100%,520px);border:1px solid #444;border-radius:18px;padding:14px 18px;margin:0 auto 12px;text-align:left;background:#101012;color:#fff';preview.append(el('small','',tr('BRÄNDIESIKATSELU · EI OIKEA VERKKOSIVU','VARUMÄRKESFÖRHANDSVISNING · INTE DEN RIKTIGA WEBBPLATSEN','BRAND PREVIEW · NOT THE ACTUAL WEBSITE')),el('h3','',String(imported.profile?.companyName||domain).slice(0,100)),el('p','',domain));if(logo){const im=el('img');im.src=logo;im.alt='';im.style.cssText='width:46px;height:46px;object-fit:contain;float:right';preview.prepend(im)}s.append(preview)}const header=el('header','ri-demo-chat-head'),identity=el('div','ri-demo-identity');identity.append(avatarNode(),el('strong','',name),el('small','',tr('Tekoälyavustaja · Demo','AI-assistent · Demo','AI assistant · Demo')));header.append(identity);const log=el('div','ri-demo-chat-log');log.setAttribute('role','log');log.setAttribute('aria-live','polite');
    function bubble(text,user=false){const n=el('div','ri-demo-bubble'+(user?' ri-demo-user':''),text);log.append(n);log.scrollTop=log.scrollHeight;return n}bubble(t.hi);if(challenge)bubble(tr('Kysy vaikea kysymys. Jos tarvitsen ihmisen apua, kerron siitä.','Ställ en svår fråga. Jag säger till om jag behöver mänsklig hjälp.','Ask a difficult question. I will tell you if human help is needed.'));
    const composer=el('form','ri-demo-composer'),input=el('input','ri-demo-chat-input');
    input.type='text';input.placeholder=t.message;input.maxLength=1200;input.autocomplete='off';input.setAttribute('aria-label',t.message);
    const plus=button('+','ri-demo-attach');plus.setAttribute('aria-label',tr('Lisää kuva','Lägg till bild','Add image'));plus.setAttribute('aria-expanded','false');
    const send=button('↑','ri-demo-send');send.setAttribute('aria-label',tr('Lähetä','Skicka','Send'));send.type='submit';
    const attachments=el('div','ri-demo-attach-menu');attachments.hidden=true;
    const upload=el('input');upload.type='file';upload.accept='image/png,image/jpeg';upload.hidden=true;
    const imageStatus=el('div','ri-demo-image-status');imageStatus.hidden=true;imageStatus.setAttribute('role','status');
    const preview=el('div','ri-demo-image-preview');preview.hidden=true;
    let mode='text',imageBusy=false,imageController=null,selectedImage='',insertedText='';
    const status=message=>{imageStatus.textContent=message;imageStatus.hidden=!message};
    const closeMenu=()=>{attachments.hidden=true;plus.setAttribute('aria-expanded','false')};
    const labels={text:tr('Lue teksti kuvasta','Läs text från bild','Read text from image'),objects:tr('Tunnista näkyviä kohteita','Identifiera synliga objekt','Identify visible objects'),windows:tr('Arvioi ikkunoiden määrä','Uppskatta antal fönster','Estimate window count')};
    for(const [key,label] of Object.entries(labels)){const b=button(label,'ri-demo-attach-option');b.addEventListener('click',()=>{mode=key;closeMenu();upload.click()});attachments.append(b)}
    let requestPhotos=false;
    const sitePhotos=el('input');sitePhotos.type='file';sitePhotos.accept='image/png,image/jpeg';sitePhotos.multiple=true;sitePhotos.hidden=true;
    const photoUrls=new Set();let draftPhotos=[],sentPhotos=[];
    const photoSummary=()=>draftPhotos.length+({fi:' kuvaa liitetty',sv:' bilder bifogade',en:' photos attached'}[replyLang]||' photos attached');
    sitePhotos.addEventListener('change',()=>{
      const files=Array.from(sitePhotos.files||[]);sitePhotos.value='';
      if(!requestPhotos||!files.length||send.disabled)return;
      if(draftPhotos.length+files.length>3||files.some(file=>!['image/png','image/jpeg'].includes(file.type)||file.size>2_000_000)){
        status(({fi:'Valitse enintään kolme PNG- tai JPEG-kuvaa, korkeintaan 2 Mt per kuva.',sv:'Välj högst tre PNG- eller JPEG-bilder, högst 2 MB per bild.',en:'Choose up to three PNG or JPEG photos, up to 2 MB each.'})[replyLang]);return;
      }
      for(const file of files){
        const url=URL.createObjectURL(file);photoUrls.add(url);draftPhotos.push(url);
        const thumb=el('img');thumb.src=url;thumb.alt=file.name;
        thumb.addEventListener('load',()=>{
          if(draftPhotos.length!==1||!draftPhotos.includes(url))return;
          const canvas=document.createElement('canvas'),scale=Math.min(1,400/Math.max(thumb.naturalWidth,thumb.naturalHeight));
          canvas.width=Math.max(1,Math.round(thumb.naturalWidth*scale));canvas.height=Math.max(1,Math.round(thumb.naturalHeight*scale));canvas.getContext('2d').drawImage(thumb,0,0,canvas.width,canvas.height);
          if(needsDetailPhoto(canvas))status(tr('Kuvasta erottuu vähän yksityiskohtia. Voit liittää lähikuvan pinnasta.','Få detaljer syns. Bifoga gärna en närbild.','Few details are visible. You can add a close-up of the surface.'));
        },{once:true});
        const remove=button('×','ri-demo-image-remove');remove.setAttribute('aria-label',tr('Poista kuva','Ta bort bild','Remove photo'));
        const item=el('span');item.append(thumb,remove);preview.append(item);
        remove.onclick=()=>{draftPhotos=draftPhotos.filter(value=>value!==url);URL.revokeObjectURL(url);photoUrls.delete(url);item.remove();preview.hidden=!draftPhotos.length};
      }
      preview.hidden=false;status('');focus(input);
    });
    plus.addEventListener('click',()=>{if(requestPhotos){closeMenu();sitePhotos.click();return}attachments.hidden=!attachments.hidden;plus.setAttribute('aria-expanded',String(!attachments.hidden))});
    plus.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
    const clearImage=(removeText=false)=>{if(removeText&&insertedText&&input.value.endsWith(insertedText))input.value=input.value.slice(0,-insertedText.length).trim();selectedImage='';insertedText='';preview.replaceChildren();preview.hidden=true};
    const displayImage=(data,extracted)=>{selectedImage=data;insertedText=extracted;preview.replaceChildren();const image=el('img');image.src=data;image.alt=tr('Valittu kuva','Vald bild','Selected image');const remove=button('×','ri-demo-image-remove');remove.setAttribute('aria-label',tr('Poista kuva','Ta bort bild','Remove image'));remove.addEventListener('click',()=>{clearImage(true);status('')});preview.append(image,remove);preview.hidden=false};
    upload.addEventListener('change',async()=>{
      const file=upload.files?.[0];upload.value='';if(!file||imageBusy||send.disabled||!s.isConnected)return;
      if(!['image/png','image/jpeg'].includes(file.type)||file.size>2_000_000){status(tr('Valitse PNG- tai JPEG-kuva (enintään 2 Mt).','Välj PNG eller JPEG (högst 2 MB).','Choose a PNG or JPEG image (up to 2 MB).'));return}
      imageBusy=true;plus.disabled=true;send.disabled=true;status(tr('Analysoidaan kuvaa…','Analyserar bilden…','Analyzing image…'));
      const c=new AbortController();imageController=c;const timer=setTimeout(()=>c.abort(),mode==='windows'?40000:18000);
      try{
        const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(reader.error);reader.readAsDataURL(file)});
        if(!alive||!s.isConnected)return;
        const response=await fetch('/api/public/demo-image-analysis',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'text/plain;charset=UTF-8'},signal:c.signal,body:JSON.stringify({demoImportId:imported.demoImportId,website,mode,type:file.type,image:data.split(',',2)[1],lang:replyLang})});
        const result=await response.json().catch(()=>({}));
        if(!alive||!s.isConnected)return;
        if(!response.ok||result.status!=='read')throw Error(result.status||'unavailable');
        let extracted=typeof result.text==='string'?result.text:'';
        if(mode==='windows'&&Number.isInteger(result.count))extracted=tr('Kuvassa näyttää olevan noin ','Bilden verkar visa cirka ','The image appears to show about ')+result.count+tr(' ikkunaa.',' fönster.',' windows.');
        if(mode==='objects'&&Array.isArray(result.objects))extracted=tr('Kuvan kohdearvio: ','Uppskattade objekt: ','Estimated objects: ')+result.objects.map(item=>item.count+' × '+item.label).join(', ')+'.';
        if(!extracted.trim())throw Error('unreadable');
        const prior=insertedText&&input.value.endsWith(insertedText)?input.value.slice(0,-insertedText.length).trim():input.value.trim();
        const draft=[prior,extracted].filter(Boolean).join(' ');
        if(draft.length>1200){status(tr('Luonnos on liian pitkä. Lyhennä viestiä ja kokeile uudelleen.','Utkastet är för långt. Korta meddelandet och försök igen.','Draft is too long. Shorten your message and retry.'));return}
        input.value=draft;displayImage(data,extracted);status(tr('Tarkista kuvasta luetut tiedot tai arviot ennen lähetystä.','Kontrollera lästa uppgifter eller uppskattningar före sändning.','Review the extracted information or estimates before sending.'));
      }catch{if(alive&&s.isConnected)status(tr('Kuvaa ei voitu analysoida. Kokeile terävämpää kuvaa tai kirjoita tiedot itse.','Bilden kunde inte analyseras. Prova en skarpare bild eller skriv uppgifterna själv.','Image analysis failed. Try a clearer image or enter the details yourself.'))}
      finally{clearTimeout(timer);if(imageController===c)imageController=null;imageBusy=false;if(alive&&s.isConnected){plus.disabled=false;send.disabled=false;focus(input)}}
    });
    stopScene=()=>{imageController?.abort();controller?.abort();closeMenu();clearImage();for(const url of photoUrls)URL.revokeObjectURL(url);photoUrls.clear();};
    composer.append(plus,input,send);phone.append(header,log,attachments,preview,imageStatus,upload,sitePhotos,composer);
    function renderProducts(cards,language){
      if(!cards.length)return;const grid=el('div','ri-demo-product-cards');grid.setAttribute('aria-label',tr('Tuotteet','Produkter','Products'));
      for(const product of cards){
        const card=el('a','ri-demo-product-card');card.href=product.url;card.target='_blank';card.rel='noopener noreferrer';
        const fallback=()=>el('span','ri-demo-product-no-image',tr('Ei kuvaa','Ingen bild','No image'));
        let thumb=fallback();if(product.imageUrl){thumb=el('img','ri-demo-product-thumb');thumb.src=product.imageUrl;thumb.alt=product.name;thumb.loading='lazy';thumb.referrerPolicy='no-referrer';thumb.addEventListener('error',()=>thumb.replaceWith(fallback()),{once:true})}
        const copy=el('div','ri-demo-product-copy');copy.append(el('strong','',product.name),el('span','ri-demo-product-price',demoProductPrice(product,language)||(language==='fi'?'Hinta tuotesivulla':language==='sv'?'Pris på produktsidan':'Price on product page')),el('small','',language==='fi'?'Katso tuote →':language==='sv'?'Visa produkt →':'View product →'));card.append(thumb,copy);grid.append(card)
      }log.append(grid);
    }
    composer.addEventListener('submit',async e=>{
      e.preventDefault();const question=draftPhotos.length?[photoSummary(),input.value.trim()].filter(Boolean).join(' · '):input.value.trim();if(!question||send.disabled||imageBusy||!alive)return;
      closeMenu();const user=bubble(question,true);const submittedPhotos=[...draftPhotos];for(const url of draftPhotos){const photo=el('img','ri-demo-sent-image');photo.src=url;photo.alt=tr('Kohdekuva','Bild på objektet','Site photo');user.append(photo)}draftPhotos=[];if(selectedImage){const photo=el('img','ri-demo-sent-image');photo.src=selectedImage;photo.alt=tr('Lähetetty kuva','Skickad bild','Sent image');user.prepend(photo)}clearImage();status('');input.value='';
      plus.disabled=true;send.disabled=true;const pending=bubble('•••');pending.classList.add('ri-demo-typing');const id=++revision;
      try{
        const result=await post('/api/public/demo-chat',{...chatPayload({question,lang:replyLang,website,imported,history:formToken?[]:history}),...(formToken?{formToken}:{})});if(!alive||id!==revision||!s.isConnected)return;
        sentPhotos.push(...submittedPhotos);
        if(typeof result.teamPreview === 'string' && result.teamPreview.trim()){
          const details=el('details','ri-demo-fact-list');
          details.append(el('summary','',tr('Näytä mitä tiimini saisi','Visa vad teamet får','Show what my team would receive')));
          details.append(el('small','',tr('Esikatselu · Testipyyntöä ei lähetetä yritykselle.','Förhandsvisning · Testförfrågan skickas inte till företaget.','Preview · This test request is not sent to the company.')));
          const summary=el('p','',result.teamPreview);summary.style.whiteSpace='pre-wrap';details.append(summary);
          for(const url of sentPhotos){const img=el('img','ri-demo-sent-image');img.src=url;img.alt=tr('Kohdekuva','Objektbild','Site photo');details.append(img);}
          log.append(details);sentPhotos=[];
        }else if(!result.formToken)sentPhotos=[];
        requestPhotos=result.requestPhotos===true;
        if(['fi','sv','en'].includes(result.language))replyLang=result.language;
        const cards=demoProductCards(result.products),answer=demoProductAnswer(String(result.answer||t.replyError),cards,replyLang);pending.textContent=answer;if(formToken||Object.hasOwn(result,'formToken')){formToken=result.formToken||null;history=[];}
        else{history.push({question,answer});history=history.slice(-8);}
        if(result.formChoices)pending.textContent=answer.replace(result.formChoices.labels.join(' / '),'').trim();
        showFormChoices(log,result.formChoices||{edits:result.editChoices},value=>{if(send.disabled)return;input.value=value;composer.requestSubmit(send);},tr);
        if(salesPreview){
          const source=result.answerSource,href=demoProductUrl(source?.url);
          if(href&&source?.excerpt){
            const details=el('details','ri-demo-fact-list'),link=el('a','ri-demo-chat-link',new URL(href).hostname);
            const target=new URL(href);target.hash=':~:text='+encodeURIComponent(source.excerpt);link.href=target.href;link.target='_blank';link.rel='noopener noreferrer';
            details.append(el('summary','','Website source'),el('p','',source.excerpt),link);log.append(details);
          }else if(result.handoff||result.intent!=='Sales qualification'||/vahvistamaan tätä|can’t confirm|inte bekräfta/.test(answer)){
            log.append(el('small','ri-demo-challenge-note','No verified website source for this answer.'));
          }
        }
        renderProducts(cards,replyLang);if(challenge&&result.handoff===true){const mark=el('p','ri-demo-challenge-note',tr('Tässä kysymyksessä botti pyytää ihmisen apua.','Den här frågan behöver mänsklig hjälp.','This question needs human assistance.'));log.append(mark)}const productUrls=new Set(cards.map(card=>card.url));
        for(const action of Array.isArray(result.actions)?result.actions.slice(0,3):[]){const url=demoProductUrl(action?.url);if(!url||productUrls.has(url))continue;const a=el('a','ri-demo-chat-link',String(action.label||new URL(url).hostname).slice(0,120));a.href=url;a.target='_blank';a.rel='noopener noreferrer';log.append(a)}
      }catch(e){if(alive&&id===revision&&s.isConnected)pending.textContent=e.name==='AbortError'?t.timeout:t.replyError}
      finally{if(alive&&id===revision&&s.isConnected){pending.classList.remove('ri-demo-typing');plus.disabled=false;send.disabled=false;log.scrollTop=log.scrollHeight;focus(input)}}
    });
    s.append(phone);
    phone.setAttribute('aria-description',t.demoNote);
    if(salesPreview&&imported.intakeCheck){
      const check=el('details','ri-demo-fact-list');
      check.open=!imported.intakeCheck.ok;
      check.append(el('summary','',imported.intakeCheck.ok?'Form test passed':'Form needs review'),el('p','',imported.intakeCheck.detail));for(const report of imported.intakeCheck.forms||[]){
        check.append(el('p','',(report.ok?'✓ ':'⚠ ')+report.kind+' · '+report.firstField+' · '+report.url+' — '+report.detail));
      }
      for(const warning of imported.coverage?.unreadForms||[]){
        const href=demoProductUrl(warning.url);if(!href)continue;
        check.open=true;const link=el('a','ri-demo-chat-link',tr('Avaa alkuperäinen sivu','Öppna originalsidan','Open original page'));
        link.href=href;link.target='_blank';link.rel='noopener noreferrer';check.append(el('p','',warning.reason),link);
      }
      s.append(check);
    }
    if(salesPreview){const change=button(t.change,'ri-demo-link');change.addEventListener('click',()=>showWebsite());s.append(change);focus(input);return;}
    const decisions=el('div','ri-demo-decisions');
    const forward=button(tr('Jatka','Gå vidare','Move forward')),decline=button(tr('Ei meille','Inte för oss','Not for us'),'ri-demo-decline');
    const trialError=errorNode();
    forward.addEventListener('click',async()=>{if(forward.disabled)return;forward.disabled=true;decline.disabled=true;try{const face=avatarData||await presetData(avatar);if(!s.isConnected)return;if(!saveTrialDraft(sessionStorage,{createdAt:Date.now(),demoImportId:imported.demoImportId,website,name,avatar:face,companyName:imported.profile?.companyName||''}))throw Error('storage');showPlans(s)}catch{trialError.textContent=tr('Asetuksia ei voitu siirtää. Yritä uudelleen.','Inställningarna kunde inte överföras. Försök igen.','Could not carry your setup over. Please try again.')}finally{forward.disabled=false;decline.disabled=false}});
    decline.addEventListener('click',()=>showDecline(s));
    decisions.append(decline,forward);s.append(decisions,trialError);focus(input);
  }
  showWebsite('',salesPreview);return dispose;
}
