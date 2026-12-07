// All dynamic values are written with textContent, never innerHTML.
export function createGrowthUI({api,getMe,notice,run,formData,action,fillSelect,loadCompanies,loadSummary}){
 const $=id=>document.getElementById(id);
 const node=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=String(text);if(cls)x.className=cls;return x;};
 const money=v=>(Number(v||0)/100).toLocaleString('fi-FI',{style:'currency',currency:'EUR'});
 const date=v=>v?new Date(v).toLocaleString('fi-FI',{timeZone:'Europe/Helsinki'}):'–';
 const status={trialing:'Kokeilujakso',active:'Aktiivinen',past_due:'Maksu myöhässä',unpaid:'Maksamatta',canceled:'Peruttu',incomplete:'Kesken',incomplete_expired:'Vanhentunut',paused:'Keskeytetty'};
 const commission={confirmed:'Maksettava',paid:'Maksettu',review:'Tarkistettava',reversed:'Peruttu'};
 const eventLabels={trial:'Kokeilu aloitettu',sale:'Uusi maksava asiakas',no_sale:'Tilaus peruttu ennen maksua'};
 const monthNow=()=>new Intl.DateTimeFormat('sv-SE',{year:'numeric',month:'2-digit',timeZone:'Europe/Helsinki'}).format(new Date());
 function metrics(target,values){$(target).replaceChildren(...values.map(([label,value])=>{const x=node('div',undefined,'metric');x.append(node('span',label,'muted'),node('b',value));return x;}));}
 function table(target,rows,cols){
  const body=$(target);
  body.replaceChildren(...rows.map(values=>{const tr=node('tr');for(const v of values)tr.append(node('td',v??'–'));return tr;}));
  if(!rows.length){const tr=node('tr'),td=node('td','Ei vielä tietoja.','empty-cell');td.colSpan=cols;tr.append(td);body.append(tr);}
 }
 let agencySellers=[],agencySellerId='',availabilityBusy=false;
 let scope=null,lastEvent=null,searchPage=0,siteOffset=0,searchQuery=null,searchSeq=0,searchItems=new Map(),searchStats={scanned:0,excluded:0,withoutWebsite:0,checkedSites:0,unverified:0},searchPartial=false,polling=false;
 function reset(me){
  scope=me;agencySellers=[];agencySellerId='';$('agencyCallOutcome').replaceChildren();$('agencyCallOutcome').hidden=true;lastEvent=null;searchPage=0;siteOffset=0;searchQuery=null;searchSeq++;searchItems.clear();searchStats={scanned:0,excluded:0,withoutWebsite:0,checkedSites:0,unverified:0};searchPartial=false;$('growthSearchCsv').disabled=true;
  for(const id of ['growthMetrics','growthSellerRows','growthTrackingRows','growthStatementRows','growthStatementTotals','growthEventRows','growthSearchRows','growthSupportRows','growthContractRows'])$(id).replaceChildren();
  $('growthSearchForm').reset();$('growthSupportForm').reset();$('growthContractForm').reset();
  $('growthSearchStatus').textContent='';$('growthArchiveStatus').textContent='';
  $('growthPrev').disabled=true;$('growthNext').disabled=true;
  $('growthMonth').value=monthNow();
  for(const id of ['growthOverview','growthOwnerNav','growthArchive','growthContractsNav'])$(id).hidden=!me?.admin;
  $('growthSupportForm').hidden=Boolean(me?.admin);
 }
 const current=me=>me&&getMe()===me;
 async function overview(){
  const me=getMe();if(!me?.admin)return;
  const r=await api('/growth/overview');if(!current(me))return;
  const a=r.summary;
  metrics('growthMetrics',[['Vahvistetut uudet asiakkaat',a.paid_customers],['Kuukausitilaukset',a.monthly],['Vuositilaukset',a.yearly],['Listahintainen kuukausiarvo',money(Number(a.monthly)*25000+Number(a.yearly)*20000)],['Maksettavat provisiot',money(a.pending_cents)],['Maksetut provisiot',money(a.paid_cents)]]);
  table('growthSellerRows',r.sellers.map(s=>[s.name+(s.active?'':' (suljettu)'),s.sales,s.trials,money(s.pending_cents)]),4);
 }
 async function tracking(){
  const me=getMe();if(!me)return;const r=await api('/growth/subscriptions');if(!current(me))return;
  table('growthTrackingRows',r.map(c=>[c.name,c.seller,c.link_clicks,status[c.subscription_status]||c.subscription_status||'Ei tilaustietoa',c.commission_state?(commission[c.commission_state]||c.commission_state)+' · '+money(c.cents):'Ei provisiota']),5);
 }
 async function statement(){
  const me=getMe();if(!me)return;
  const m=$('growthMonth').value;if(!m)return;
  const r=await api('/growth/statement?month='+encodeURIComponent(m));if(!current(me)||$('growthMonth').value!==m)return;
  metrics('growthStatementTotals',Object.entries(r.totals).map(([k,v])=>[commission[k],money(v)]));
  table('growthStatementRows',r.rows.map(p=>[p.name,p.seller,money(p.cents),commission[p.state],date(p.confirmed_at)]),5);
 }
 async function events(){
  const me=getMe();if(!me||polling)return;polling=true;
  try{
   if(scope!==me)reset(me);
   const r=await api('/growth/notifications');if(!current(me))return;
   const box=$('growthEventRows');
   box.replaceChildren(...r.map(p=>{const x=node('article',undefined,'materials-card');x.append(node('strong',eventLabels[p.status]||p.status),node('p',p.name+' · '+p.seller),node('small',date(p.at),'sub'));return x;}));
   if(!r.length)box.append(node('p','Ei vielä uusia tilaustapahtumia.','sub'));
   if(r.length){if(lastEvent&&r[0].id!==lastEvent){const fresh=r.filter(x=>BigInt(x.id)>BigInt(lastEvent));if(fresh.length)notice(fresh.length+' uutta tilaustapahtumaa: '+(eventLabels[fresh[0].status]||fresh[0].status)+' · '+fresh[0].name);}lastEvent=r[0].id;}
  }finally{polling=false;}
 }
 function sortedCompanies(){
  const sort=$('growthSort').value;
  return [...searchItems.values()].sort((a,b)=>sort==='name'?a.name.localeCompare(b.name,'fi'):sort==='city'?a.city.localeCompare(b.city,'fi')||a.name.localeCompare(b.name,'fi'):b.score-a.score||a.name.localeCompare(b.name,'fi'));
 }
 function externalLink(label,url){const a=node('a',label,'secondary-link');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
 function renderSearch(){
  const rows=$('growthSearchRows');rows.replaceChildren();
  for(const c of sortedCompanies()){
   const x=node('article',undefined,'materials-card');
   x.append(node('span','Verkkosivu tarkistettu','agency-verified'),node('h3',c.name),node('p',[c.city,c.industryLabel,'Y-tunnus '+c.id].filter(Boolean).join(' · '),'sub'));
   const links=node('div',undefined,'agency-actions');
   links.append(externalLink('Verkkosivu',c.website));
   const phones=c.phones||[];
   if(phones.length)links.append(node('span',phones.map(p=>p.value).join(' · '),'agency-contact sub'));
   if(phones[0]?.source)links.append(externalLink('Puhelimen lähde',phones[0].source));
   for(const p of c.emails||[])links.append(node('span',p.value,'agency-contact sub'));
   x.append(links);
   const evidence=node('div',undefined,'ops-evidence');
   for(const reason of (c.reasons||[]).slice(0,3))evidence.append(node('span',reason));
   for(const signal of (c.signals||[]).slice(0,4))evidence.append(node('span',signal));
   if(evidence.children.length)x.append(evidence);
   const hint=node('p','Soveltuvuus '+Number(c.score||0)+'/100 · arvio rekisteritiedoista, ei ostotodennäköisyys.','sub');x.append(hint);
   const signals=c.signals||[];
   const question=signals.some(s=>s.includes('chat-palvelun'))?'Onko teillä jo chat käytössä verkkosivuillanne? Mihin kysymyksiin se pystyy vastaamaan tällä hetkellä?':signals.some(s=>s.includes('verkkokauppa'))?'Miten tuotetiedustelut, toimituksiin liittyvät kysymykset ja palautukset hoidetaan tällä hetkellä?':signals.some(s=>s.includes('Ajanvaraukseen'))?'Kuinka paljon teille tulee varauksiin ja palveluihin liittyviä kysymyksiä ennen varausta?':signals.some(s=>s.includes('Tarjouspyyntöihin'))?'Miten verkkosivujen kautta tulevat tarjouspyynnöt ja palvelukysymykset hoidetaan tällä hetkellä?':'Miten teidän verkkosivujen kautta tulevat asiakaskysymykset hoidetaan tällä hetkellä?';
   const guide=node('details');guide.append(node('summary','Myyntivinkki'),node('p',question,'sub'),node('p','Avaa omalla nimelläsi, kerro Respondo AI ja kaupallinen tarkoitus. Kysy, älä oleta ongelmaa.','sub'));
   guide.append(action('Kopioi tarvekysymys',async()=>{try{await navigator.clipboard.writeText(question);notice('Tarvekysymys kopioitu.');}catch{notice(question);}}));x.append(guide);
   const actions=node('div',undefined,'agency-actions');
   const phone=phones.length>1?node('select'):null;
   if(phone){phone.setAttribute('aria-label','Valitse puhelinnumero');fillSelect(phone,phones.map(p=>[p.value,p.value]));actions.append(phone);}
   const seller= getMe()?.admin?node('select'):null;
   if(seller){seller.setAttribute('aria-label','Kontaktoija');fillSelect(seller,[['','Valitse kontaktoija'],...agencySellers.map(s=>[s.id,s.name])]);seller.value=agencySellerId;seller.onchange=()=>{agencySellerId=seller.value;for(const other of rows.querySelectorAll('select[aria-label="Kontaktoija"]'))other.value=agencySellerId;};actions.append(seller);}
   const dial=action(phones.length?'Soita':'Kirjaa soittoyritys',async()=>{
    if(!phones.length&&!confirm('Oletko soittamassa yritykselle nyt? Yritys poistuu pysyvästi uusien yritysten hausta.'))return;
    if(seller&&!seller.value)throw Error('Valitse kontaktoija. Valinta säilyy muille yrityksille.');
    const number=phone?.value||phones[0]?.value;
    dial.disabled=true;
    try{
     let result;
     try{result=await api('/companies','POST',{candidateId:c.id,callStarted:true,outcome:'',...(seller?{sellerId:seller.value}:{})});}
     catch(e){if(e.status===409){searchItems.delete(c.id);renderSearch();}throw e;}
     searchItems.delete(c.id);renderSearch();
     showCallOutcome(result.id,c.name);
     if(number)location.href='tel:'+number;
     await Promise.all([loadCompanies(),loadSummary()]);
     notice('Soittoyritys kirjattu. Valitse puhelun lopputulos.');
    }finally{dial.disabled=false;}
   });
   dial.classList.add('primary');actions.append(dial);x.append(actions);
   if(!phones.length)x.append(node('p','Puhelinnumeroa ei löytynyt. Kirjaa soitto, jos soitat käsin.','sub'));
   rows.append(x);
  }
  if(!searchItems.size)rows.append(node('p','Ei uusia ehdokkaita vielä. Hae lisää tai muuta hakuehtoja.'));
  $('growthSearchCsv').disabled=!searchItems.size;
 }
 function showCallOutcome(id,name){
  const area=$('agencyCallOutcome'), card=node('article',undefined,'materials-card');
  area.hidden=false;card.append(node('strong',name+' · Puhelun lopputulos'));
  const actions=node('div',undefined,'agency-actions');
  for(const [label,payload] of [['Ei vastannut',{stage:'no_answer'}],['Kiinnostunut',{stage:'callback'}],['Kuukausitilaus',{outcome:'monthly'}],['Vuositilaus',{outcome:'yearly'}],['Ei kauppaa',{outcome:'lost'}]])actions.append(action(label,async()=>{
   for(const b of actions.querySelectorAll('button'))b.disabled=true;
   try{await api('/companies/'+encodeURIComponent(id),'PATCH',payload);card.remove();area.hidden=!area.children.length;await Promise.all([loadCompanies(),loadSummary()]);notice('Puhelun tulos tallennettu.');}
   finally{for(const b of actions.querySelectorAll('button'))b.disabled=false;}
  }));
  const stop=action('Markkinointikielto',async()=>{
   if(!confirm('Kirjataanko pysyvä markkinointikielto?'))return;
   for(const b of actions.querySelectorAll('button'))b.disabled=true;
   try{await api('/companies/'+encodeURIComponent(id)+'/opt-out','POST',{});card.remove();area.hidden=!area.children.length;await Promise.all([loadCompanies(),loadSummary()]);notice('Markkinointikielto tallennettu.');}
   finally{for(const b of actions.querySelectorAll('button'))b.disabled=false;}
  });stop.classList.add('owner-danger');actions.append(stop);
  card.append(actions);area.prepend(card);
 }
 async function refreshAvailability(){
  const me=getMe();if(!me||!searchItems.size||availabilityBusy||document.hidden)return;
  availabilityBusy=true;
  try{
   const r=await api('/growth/search/availability','POST',{candidates:[...searchItems.values()].map(c=>({id:c.id,name:c.name}))});
   if(!current(me))return;
   let changed=false;for(const id of r.excluded||[])changed=searchItems.delete(id)||changed;
   if(changed)renderSearch();
  }catch{}finally{availabilityBusy=false;}
 }
 setInterval(refreshAvailability,15000);
 window.addEventListener('focus',refreshAvailability);
 async function search(offset,query,within=0){
  const me=getMe();if(!me)return;
  const seq=++searchSeq;
  if(offset===0&&within===0&&!searchQuery){searchItems.clear();searchStats={scanned:0,excluded:0,withoutWebsite:0,checkedSites:0,unverified:0};searchPartial=false;renderSearch();}
  const params=new URLSearchParams({location:query.location||'',industry:query.industry||'',name:query.name||'',segment:query.segment||'',postcode:query.postcode||'',form:query.form||'',nearby:query.nearby?'1':'0',websiteOnly:'1',agency:'1',offset:String(offset),siteOffset:String(within)});
  $('growthSearchStatus').textContent='Haetaan ja suodatetaan yrityksiä PRH:n rekisteristä…';
  $('growthNext').disabled=true;
  const submit=$('growthSearchForm').querySelector('[type=submit]');submit.disabled=true;
  try{
   if(me.admin&&!agencySellers.length)agencySellers=(await api('/sellers')).filter(s=>s.active);
   const r=await api('/growth/search?'+params);if(!current(me)||seq!==searchSeq)return;
   searchPage=r.nextOffset;siteOffset=r.nextSiteOffset||0;searchQuery=query;
   for(const c of r.results)if(c.verified&&c.website)searchItems.set(c.id,c);
   for(const k of Object.keys(searchStats))searchStats[k]+=Number(r[k]||0);
   searchPartial ||= r.partial;
   renderSearch();
   $('growthSearchStatus').textContent=searchItems.size+' varmennettua yritystä · '+searchStats.scanned+' rekisterimerkintää tarkastettu · '+searchStats.withoutWebsite+' ilman ilmoitettua verkkosivua · '+searchStats.excluded+' jo käsiteltyä · '+searchStats.checkedSites+' verkkosivua tarkistettu · '+searchStats.unverified+' ei voitu varmentaa.'+(searchPartial?' Osa lähdehauista epäonnistui.':'')+(searchPage===null?' Haku päättynyt.':' Hae lisää kasvattaaksesi listaa.');
   $('growthNext').disabled=searchPage===null||searchItems.size>=1000;
  }catch(e){if(current(me)&&seq===searchSeq){$('growthSearchStatus').textContent=e.message;$('growthNext').disabled=!searchQuery||searchPage===null;}throw e;}
  finally{if(seq===searchSeq)submit.disabled=false;}
 }
 function exportSearch(){
  const cells=v=>{let s=String(v??'');if(/^\s*[=+@-]|^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
  const rows=[['Yritys','Y-tunnus','Paikkakunta','Postinumero','Toimiala','Verkkosivu (PRH)','Soveltuvuus (arvio)','Lähde'],...sortedCompanies().map(c=>[c.name,c.id,c.city,c.postcode,c.industryLabel||c.industry,c.website,c.score,'PRH / YTJ CC BY 4.0'])];
  const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(cells).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const a=node('a');a.href=url;a.download='respondo-yrityshaku.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 async function support(){
  const me=getMe();if(!me)return;const r=await api('/growth/support');if(!current(me))return;
  const box=$('growthSupportRows');box.replaceChildren();
  for(const p of r){
   const x=node('article',undefined,'materials-card');x.append(node('h3',p.subject),node('small',p.seller+' · '+date(p.created_at)+' · '+(p.closed?'Suljettu':'Avoin'),'sub'),node('p',p.message));
   if(p.reply)x.append(node('strong','Respondon vastaus'),node('p',p.reply),node('small',date(p.replied_at),'sub'));
   if(me.admin&&!p.closed){
    const f=node('form',undefined,'stack'),a=node('textarea');a.name='reply';a.rows=3;a.maxLength=3000;a.placeholder='Vastaa myyjälle';a.value=p.reply||'';
    const label=node('label',undefined,'row'),check=node('input');check.type='checkbox';label.append(check,node('span','Sulje tukipyyntö'));
    const b=node('button','Tallenna vastaus','primary');b.type='submit';f.append(a,label,b);
    f.onsubmit=e=>{e.preventDefault();run(async()=>{b.disabled=true;try{await api('/growth/support/'+encodeURIComponent(p.id),'PATCH',{reply:a.value,closed:check.checked});await support();notice('Tukipyyntö päivitetty.');}finally{b.disabled=false;}});};x.append(f);
   }
   if(me.admin&&p.closed)x.append(action('Poista suljettu pyyntö',async()=>{if(!confirm('Poistetaanko tukipyyntö, jota ei enää tarvitse säilyttää?'))return;await api('/growth/support/'+encodeURIComponent(p.id),'DELETE',{confirmed:true});await support();}));
   box.append(x);
  }
  if(!r.length)box.append(node('p','Ei vielä tukipyyntöjä.','sub'));
 }
 async function contracts(){
  const me=getMe();if(!me?.admin)return;
  const [r,sellers]=await Promise.all([api('/growth/contracts'),api('/sellers')]);if(!current(me))return;
  const f=$('growthContractForm'),sel=f.elements.sellerId,old=sel.value;
  fillSelect(sel,[['','Valitse myyjä'],...sellers.map(x=>[x.id,x.name])]);sel.value=old;
  f.hidden=!r.enabled;$('growthArchiveStatus').textContent=r.enabled?'PDF:t salataan palvelimella.':'Sopimusarkisto ei ole käytössä: palvelimen salausavain puuttuu.';
  const box=$('growthContractRows');box.replaceChildren(...r.rows.map(p=>{const x=node('article',undefined,'materials-card');x.append(node('h3',p.seller),node('p',p.filename+' · '+p.signed_on+' · '+Math.ceil(p.bytes/1000)+' kt'));
   const a=node('a','Lataa PDF','secondary-link');a.href='/api/sales-crm/growth/contracts/'+encodeURIComponent(p.id)+'/download';x.append(a,action('Poista',async()=>{if(!confirm('Poistetaanko sopimus pysyvästi? Varmista ensin, ettei lakisääteinen säilytysvelvoite tai oikeusvaade edellytä sitä.'))return;await api('/growth/contracts/'+encodeURIComponent(p.id),'DELETE',{confirmed:true});await contracts();}));return x;}));
  if(!r.rows.length)box.append(node('p','Ei arkistoituja sopimuksia.','sub'));
 }
 async function load(){
  const me=getMe();if(!me)return;if(scope!==me)reset(me);
  const jobs=[tracking(),statement(),events(),support(),...(me.admin?[overview(),contracts()]:[])];
  const r=await Promise.allSettled(jobs);if(current(me)&&r.some(x=>x.status==='rejected'))notice('Osa myynnin työkaluista ei latautunut. Kokeile Päivitä tiedot.',true);
 }
 $('growthRefresh').onclick=()=>run(load);
 $('growthSearchForm').onsubmit=e=>{e.preventDefault();searchQuery=null;siteOffset=0;searchPage=0;run(()=>search(0,formData(e.target)));};
 $('growthNext').onclick=()=>{if(searchQuery&&searchPage!==null)run(()=>search(searchPage,searchQuery,siteOffset));};
 $('growthSort').onchange=renderSearch;
 $('growthSearchCsv').onclick=exportSearch;
 $('growthStatementLoad').onclick=()=>run(statement);
 $('growthMonth').onchange=()=>run(statement);
 $('growthStatementCsv').onclick=()=>{const month=$('growthMonth').value;if(month)location.assign('/api/sales-crm/growth/statement?format=csv&month='+encodeURIComponent(month));};
 $('growthSupportForm').onsubmit=e=>{e.preventDefault();run(async()=>{const f=e.target,b=f.querySelector('button');b.disabled=true;try{await api('/growth/support','POST',formData(f));f.reset();await support();notice('Tukipyyntö lähetetty.');}finally{b.disabled=false;}});};
 $('growthContractForm').onsubmit=e=>{e.preventDefault();run(async()=>{
  const f=e.target,file=f.elements.document.files[0],b=f.querySelector('button');
  if(!file||file.size>250000)throw Error('Valitse enintään 250 kt PDF.');
  b.disabled=true;try{const bytes=new Uint8Array(await file.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=16384)binary+=String.fromCharCode(...bytes.subarray(i,i+16384));await api('/growth/contracts','POST',{sellerId:f.elements.sellerId.value,signedOn:f.elements.signedOn.value,filename:file.name,pdf:btoa(binary),signedConfirmed:f.elements.signedConfirmed.checked});f.reset();await contracts();notice('Sopimus arkistoitu.');}finally{b.disabled=false;}
 });};
 return {reset,load,events};
}
