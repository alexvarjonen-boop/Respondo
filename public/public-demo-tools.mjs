// Small, silent tools for the existing website-first journey.
export const SAVED_DEMO_KEY='respondo-public-demo-setup-v1';
export const SAVED_DEMO_TTL=7*24*60*60*1000;
const bounded=(value,max)=>Math.min(max,Math.max(0,Number.isFinite(Number(value))?Number(value):0));
export function estimateMissedRevenue(enquiries,conversion,orderValue){
 return bounded(enquiries,100000)*bounded(conversion,100)*bounded(orderValue,1000000)/100;
}
export function normalizeSavedDemo(value,now=Date.now()){
 if(!value||!Number.isFinite(value.savedAt)||value.savedAt>now||now-value.savedAt>SAVED_DEMO_TTL)return null;
 let url;try{url=new URL(value.website)}catch{return null}
 const name=String(value.name||'').trim(),avatar=Number(value.avatar);
 if(!['http:','https:'].includes(url.protocol)||!url.hostname.includes('.')||url.username||url.password||url.href.length>260||!name||name.length>60||/[<>]/.test(name)||!Number.isInteger(avatar)||avatar<0||avatar>2)return null;
 url.hash='';url.search='';
 return {savedAt:value.savedAt,website:url.href,name,avatar};
}
export function readSavedDemo(storage,now=Date.now()){
 try{const item=normalizeSavedDemo(JSON.parse(storage.getItem(SAVED_DEMO_KEY)||'null'),now);if(!item)storage.removeItem(SAVED_DEMO_KEY);return item}catch{return null}
}
export function writeSavedDemo(storage,setup,now=Date.now()){
 const item=normalizeSavedDemo({...setup,savedAt:now},now);if(!item)return false;
 try{storage.setItem(SAVED_DEMO_KEY,JSON.stringify(item));return true}catch{return false}
}
export function clearSavedDemo(storage){try{storage.removeItem(SAVED_DEMO_KEY)}catch{}}
export function demoExplore({lang='fi',onChallenge,document:doc=globalThis.document}={}){
 const t=(fi,sv,en)=>lang==='sv'?sv:lang==='en'?en:fi;
 const node=(tag,cls='',text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 const btn=text=>{const b=node('button','ri-demo-link',text);b.type='button';return b};
 const root=node('details','ri-demo-fact-list');root.style.cssText='max-width:520px;width:100%;margin:12px auto;text-align:left';
 root.append(node('summary','ri-demo-subtitle',t('Tutustu ja testaa','Utforska och testa','Explore and test')));
 const revenue=node('details');revenue.append(node('summary','ri-demo-subtitle',t('Arvioi vastaamatta jääneiden kyselyiden arvo','Uppskatta värdet av obesvarade frågor','Estimate missed enquiry value')));
 const fields=[['missed',t('Vastaamatta jääneet kyselyt / kk','Obesvarade frågor / mån','Missed enquiries / month'),100000,10],['rate',t('Arvioitu konversio (%)','Uppskattad konvertering (%)','Estimated conversion (%)'),100,10],['order',t('Keskimääräinen kauppa (€)','Genomsnittligt ordervärde (€)','Average order value (€)'),1000000,250]];
 const controls={};for(const [key,label,max,initial] of fields){const l=node('label','ri-demo-subtitle',label),i=node('input','ri-demo-input');i.type='number';i.min='0';i.max=String(max);i.step='any';i.value=String(initial);i.style.cssText='display:block;width:100%;margin:6px 0 12px';l.append(i);revenue.append(l);controls[key]=i}
 const result=node('output','ri-demo-subtitle');result.style.display='block';result.setAttribute('aria-live','polite');const update=()=>{result.textContent=new Intl.NumberFormat(lang,{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(estimateMissedRevenue(controls.missed.value,controls.rate.value,controls.order.value))+' / '+t('kk','mån','month')};Object.values(controls).forEach(i=>i.addEventListener('input',update));update();revenue.append(result,node('p','ri-demo-disclaimer',t('Oma skenaario menetetystä liikevaihdosta, ei voitosta tai taatusta lisämyynnistä.','Eget scenario för utebliven omsättning, inte vinst eller garanterad försäljning.','Your scenario for missed revenue, not profit or guaranteed sales.')));
 const industry=node('details');industry.append(node('summary','ri-demo-subtitle',t('Ennen ja jälkeen: toimialat','Före och efter: branscher','Before and after: industries')));
 const data=[
 [t('Palveluyritys','Tjänsteföretag','Service business'),t('Mitä ikkunanpesu maksaa?','Vad kostar fönsterputs?','What does window cleaning cost?'),t('Kysely jää odottamaan työntekijää.','Frågan väntar på personalen.','The enquiry waits for staff.'),t('Avustaja voi kysyä kohteen koon ja kerätä tarjouspyynnön tiedot.','Assistenten kan fråga om storlek och samla offertuppgifter.','The assistant can ask about property size and collect quote details.')],
 [t('Verkkokauppa','Webbutik','Online store'),t('Miten palautus toimii?','Hur fungerar returer?','How do returns work?'),t('Asiakas etsii ehdot itse.','Kunden söker själv efter villkoren.','The customer searches for terms.'),t('Avustaja voi ohjata julkaistuihin palautusehtoihin.','Assistenten kan hänvisa till publicerade returvillkor.','The assistant can guide them to published return terms.')],
 [t('Matkailu','Resor','Travel'),t('Voiko retken varata lauantaille?','Kan utflykten bokas på lördag?','Can I book a tour on Saturday?'),t('Asiakas odottaa vastausta.','Kunden väntar på svar.','The customer waits for a reply.'),t('Avustaja voi kysyä osallistujamäärän ja ohjata varaamiseen, jos tiedot ovat saatavilla.','Assistenten kan fråga om antal deltagare och vägleda till bokning om information finns.','The assistant can ask for party size and guide toward booking if information is available.')]];
 const select=node('select','ri-demo-input');select.setAttribute('aria-label',t('Toimiala','Bransch','Industry'));data.forEach((a,i)=>{const option=node('option','',a[0]);option.value=String(i);select.append(option)});const q=node('p','ri-demo-subtitle'),before=node('p','ri-demo-subtitle'),after=node('p','ri-demo-subtitle');const draw=()=>{const a=data[Number(select.value)]||data[0];q.textContent=a[1];before.textContent=t('Ilman: ','Utan: ','Without: ')+a[2];after.textContent=t('Respondolla: ','Med Respondo: ','With Respondo: ')+a[3]};select.addEventListener('change',draw);draw();industry.append(select,q,before,after,node('p','ri-demo-disclaimer',t('Kuvitteellisia esimerkkejä, eivät mitattuja tuloksia.','Fiktiva exempel, inte uppmätta resultat.','Fictional examples, not measured results.')));
 const challenge=btn(t('Haasta avustaja','Utmana assistenten','Challenge the assistant'));challenge.addEventListener('click',()=>onChallenge?.());
 const limits=node('details');limits.append(node('summary','ri-demo-subtitle',t('Mitä Respondo osaa – ja mitä ei','Vad Respondo kan – och inte kan','What Respondo can – and cannot do')),node('p','ri-demo-subtitle',t('Puuttuvat tai ristiriitaiset verkkosivutiedot voivat rajoittaa vastauksia. Demo ei tee todellisia varauksia tai lähetä yhteydenottoja.','Saknade eller motstridiga webbuppgifter kan begränsa svaren. Demon gör inga riktiga bokningar eller kontaktförfrågningar.','Missing or conflicting website information can limit answers. The demo does not make real bookings or send enquiries.')));
 const nav=node('nav');nav.setAttribute('aria-label',t('Lisätiedot','Mer information','More information'));for(const [url,label] of [['/brand','Reno / Brand'],['/trust','Trust Center'],['/updates',t('Uudistukset','Nyheter','Updates')],['/brand/intelligence','Intelligence'],['/status','Status']]){const a=node('a','ri-demo-link',label);a.href=url+'?lang='+lang;a.style.display='block';nav.append(a)}
 root.append(revenue,industry,challenge,limits,nav);return root;
}
