import {dailySalesIntro,createFocusDashboard,createFocusCompanies,playSalesLoginPortal} from './sales-focus-ui.js?v=20261216-company-demo-v1-no-estimator-v1';
import {createGrowthUI} from './sales-growth.js?v=20261207-industry';
import {SALES_ROUTES,salesHref,salesRoute,canAccessSalesRoute} from './sales-routes.js?v=20261216-admin-commissions-v1';
import {mountSalesNavigation,renderRouteHeader} from './sales-shell.js?v=20261216-admin-commissions-v1-owner-center-v1';
import {fmtMoney,fmtDate} from './sales-logic.js';
import {createMyAgencyPage} from './sales-my-agency.js';
import {createFindLeadsPage} from './sales-find-leads.js?v=20261215-minimal-v2-ranked-selection-v1-call-prep-v1';
import {createPipelinePage} from './sales-pipeline.js';
import {createLeadEditor} from './sales-lead-editor.js';
import {createCallQueuePage} from './sales-call-queue.js';
import {createWritingPage} from './sales-create.js';
import {createOutreachLibrary} from './sales-outreach-library.js';
import {createDemoSalesPage} from './sales-demo-funnel.js';
import {createOfferHub} from './sales-offers.js';
import {createObjectionsPage} from './sales-objections.js';
import {createTestimonialsPage} from './sales-testimonials.js';
import {createProjectsPage} from './sales-projects.js';
import {createQAPage} from './sales-qa.js';
import {createPerformancePage} from './sales-performance.js';
import {createAssistantPage} from './sales-assistant.js';
import {createDashboardPage} from './sales-dashboard.js?v=20261210-personal-greeting';
const $=id=>document.getElementById(id);
const labels={reserved:'Varattu',no_answer:'Ei vastannut',no_sale:'Ei kauppaa',callback:'Soita myöhemmin',trial:'Kokeilujakso / tilaus aloitettu',sale:'Maksettu kauppa',do_not_call:'Markkinointikielto',registry_archived:'Arkistoitu',registry_restored:'Palautettu listalle'};
const outcomes={monthly:'Kuukausitilaus',yearly:'Vuositilaus',lost:'Ei kauppaa',demo:'Demo'};
const callDate=fmtDate;
const commissionStates={confirmed:'Vahvistettu',reversed:'Peruttu',review:'Tarkistettava',paid:'Maksettu myyjälle'};
let me=null,rows=[],sequence=0,searchTimer,summarySequence=0;
const date=fmtDate;
const money=v=>fmtMoney(v/100);
function notice(s='',error=false){$('notice').textContent=s;$('notice').classList.toggle('error',error);}
async function api(path,method='GET',body){if(body===undefined&&!['GET','HEAD','OPTIONS'].includes(method.toUpperCase()))body={};const r=await fetch('/api/sales-crm'+path,{method,credentials:'same-origin',cache:'no-store',...(body===undefined?{}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})});let data;try{data=await r.json()}catch{data={}}if(r.status===401&&me){$('app').hidden=true;location.replace('/sales/sign-in');}if(!r.ok)throw Object.assign(new Error(data.error||'Toiminto epäonnistui.'),{status:r.status});return data;}
const el=(tag,text,cls)=>{const a=document.createElement(tag);if(text!==undefined)a.textContent=text;if(cls)a.className=cls;return a;};
function action(text,fn){const b=el('button',text);b.type='button';b.addEventListener('click',()=>run(fn));return b;}
function cell(tr,...nodes){const td=el('td');for(const n of nodes)td.append(typeof n==='string'?document.createTextNode(n):n);tr.append(td);return td;}
async function run(fn){try{await fn();}catch(e){notice(e.message,true);}}
function fillSelect(select,values){select.replaceChildren(...values.map(([value,text])=>{const o=el('option',text);o.value=value;return o;}))}
fillSelect($('filter'),[['','Lopputulos'],...Object.entries(outcomes)]);
$('filter').options[0].hidden=true;$('filter').options[0].disabled=true;
function showLogin(){dashboardPage.reset();assistantPage.reset();performancePage.reset();qaPage.reset();projectsPage.reset();testimonialsPage.reset();objectionsPage.reset();offerHub.reset();demoSales.reset();outreachLibrary.reset();writingPage.reset();callQueue.reset();leadEditor.reset();findLeads.reset();findLeads.hide();pipeline.reset();pipeline.hide();myAgency.reset();myAgency.hide();document.body.classList.remove('sales-authenticated');me=null;growthUI.reset(null);summarySequence++;$('avatar').hidden=true;$('roleLabel').textContent='';$('login').hidden=false;$('app').hidden=true;$('activate').hidden=true;$('settingsName').textContent='';$('settingsEmail').textContent='';$('settingsUsername').textContent='';$('passwordChangeForm').reset();$('terminationStatus').textContent='';$('logout').hidden=true;$('who').textContent='';}
async function initialize(){if(location.hash.startsWith('#invite=')){location.replace('/sales/sign-in'+location.hash);return;}try{me=await api('/me');}catch(e){if(e.status===401||e.status===403){location.replace(e.status===403?'/sales/no-access':'/sales/sign-in');return;}throw e;} $('login').hidden=true;$('activate').hidden=true;$('app').hidden=false;document.body.classList.add('sales-authenticated');$('who').textContent=me.name;$('avatar').textContent=me.name.slice(0,1).toUpperCase();$('avatar').hidden=false;$('roleLabel').textContent=me.admin?'Ylläpitäjä':'Myyntikumppani';$('workspaceLabel').textContent=me.admin?'Ylläpitäjän näkymä':'Myyjän näkymä';$('logout').hidden=me.admin;$('adminTab').hidden=!me.admin;$('settingsTab').hidden=me.admin;for(const t of document.querySelectorAll('[data-tab]'))t.setAttribute('aria-pressed',String(t.dataset.tab==='discovery'));for(const id of [...['discovery','companies','commissions','materials','training','sellers','settings'],'growth'])$(id).hidden=id!=='discovery';$('add').hidden=false;$('export').hidden=!me.admin;growthUI.reset(me);await playSalesLoginPortal(me);if(!me.admin){await dailySalesIntro(api,me);}await Promise.all([loadCompanies(),loadSummary(),growthUI.events(),showSalesRoute()]);}
function formData(form){return Object.fromEntries(new FormData(form));}
$('loginForm').onsubmit=e=>{e.preventDefault();run(async()=>{await api('/login','POST',formData(e.target));try{sessionStorage.setItem('respondo-sales-portal',String(Date.now()));}catch{}e.target.reset();notice();await initialize();});};
$('activateForm').onsubmit=e=>{e.preventDefault();run(async()=>{const token=location.hash.slice(8);await api('/activate','POST',{token,password:formData(e.target).password});history.replaceState(null,'',location.pathname);e.target.reset();notice('Tunnus aktivoitu. Kirjaudu sisään.');showLogin();});};
$('logout').onclick=()=>run(async()=>{await api('/logout','POST',{});location.replace('/sales/sign-in');});

async function loadSettings(){
 if(!me||me.admin)return;
 const profile=await api('/me');
 if(!me||me.admin||me.id!==profile.id)return;
 $('settingsName').textContent=profile.name;
 $('settingsEmail').textContent=profile.email;$('settingsUsername').textContent=profile.username||profile.email;
 $('terminationStatus').textContent=profile.termination_requested_at?'Irtisanomisilmoitus vastaanotettu '+date(profile.termination_requested_at):'';
 $('terminationRequest').disabled=Boolean(profile.termination_requested_at);
}
$('settingsLogout').onclick=()=>$('logout').click();
$('passwordChangeForm').onsubmit=e=>{e.preventDefault();run(async()=>{
 if(!me||me.admin)return;
 const f=e.target,b=f.querySelector('button'),v=formData(f);
 if(v.newPassword!==v.confirmPassword)throw new Error('Uudet salasanat eivät täsmää.');
 b.disabled=true;
 try{await api('/me/password','POST',{currentPassword:v.currentPassword,newPassword:v.newPassword});f.reset();location.replace('/sales/sign-in');}finally{b.disabled=false;}
});};
$('terminationRequest').onclick=()=>run(async()=>{
 if(!me||me.admin||!confirm('Lähetetäänkö kirjallinen irtisanomisilmoitus? Ilmoitus tallennetaan ylläpitäjän käsiteltäväksi.'))return;
 const b=$('terminationRequest');b.disabled=true;
 try{await api('/me/termination','POST',{confirmed:true});await loadSettings();notice('Irtisanomisilmoitus on vastaanotettu.');}catch(e){b.disabled=false;throw e;}
});

async function copy(value){try{await navigator.clipboard.writeText(value);notice('Kopioitu.');}catch{notice('Kopioi tämä linkki: '+value);}}
async function loadSummary(){
 const seq=++summarySequence;
 const data=await api('/summary');
 if(seq!==summarySequence||!me)return;
 const number=v=>Number(v||0).toLocaleString('fi-FI');
 $('totalCompanies').textContent=number(data.companies);
 $('totalSales').textContent=number(data.sales);
 $('totalPending').textContent=money(Number(data.pending_cents||0));
 $('totalFourth').textContent=number(me.admin?data.active_sellers:data.trials);
 $('totalFourthLabel').textContent=me.admin?'Aktiiviset myyjät':'Kokeilujaksot';
 $('totalFourthCard').querySelector('small').textContent=me.admin?'Aktivoidut myyjätunnukset':'Ei vielä provisiota';
 $('totalSalesCard').querySelector('small').textContent=me.admin?'Vahvistettu Stripe-maksulla':'Omat vahvistetut kaupat';
 $('totalPendingCard').querySelector('small').textContent=me.admin?'Odottaa maksua myyjille':'Omat maksettavat provisiot';
}
function emptyRow(body,columns,title,description){
 if(body.children.length)return;
 const tr=el('tr'),td=el('td',undefined,'empty-cell');td.colSpan=columns;
 td.append(el('strong',title),el('span',description));tr.append(td);body.append(tr);
}
async function loadCompanies(){
 const id=++sequence,query=$('search').value.trim(),status=$('filter').value;
 $('refresh').textContent=status?'Tyhjennä suodatus':'Päivitä';
 const result=await api('/companies?'+new URLSearchParams({q:query,status}));
 if(id!==sequence)return;
 rows=result;$('result').dataset.kind=query?(rows.length?'found':status?'':'clear'):'';$('result').textContent=query?(rows.length?rows.length+' yritystä löytyi rekisteristä. Älä soita näihin yrityksiin.':status?'Ei tuloksia valitulla suodattimella.':'Ei hakutuloksia. Tarkista myös muut kirjoitusasut.'):'Näytetään '+rows.length+' yritystä.';
 const body=$('companyRows');body.replaceChildren();
 for(const c of rows){
  const tr=el('tr');
  const company=cell(tr,el('strong',c.name));if(c.city)company.append(el('div',c.city,'sub'));if(c.website){const a=el('a','Verkkosivu','sub');a.href=c.website;a.target='_blank';a.rel='noopener noreferrer';company.append(a);}cell(tr,c.seller);cell(tr,callDate(c.contacted_at||c.updated_at));
  const expired=c.status==='reserved'&&c.reserved_until&&Date.parse(c.reserved_until)<Date.now();
  const outcome=c.call_outcome;
  const statusText=c.status==='sale'?'Maksettu kauppa':c.status==='trial'?'Kokeilu käynnissä':c.status==='do_not_call'?'Markkinointikielto':outcomes[outcome]||({reserved:'Uusi liidi',callback:'Kiinnostunut',no_answer:'Ei vastannut',no_sale:'Ei kauppaa'}[c.status]||'Ei vielä kirjattu');
  const st=cell(tr,el('span',statusText,'pill '+(outcome||c.status)));
  if(c.status==='do_not_call')st.append(el('div',c.registry_archived_at?'Arkistoitu · Ei saa kontaktoida':'Ei saa kontaktoida','sub'));
  else if(c.status==='sale')st.append(el('div','Maksu vahvistettu','sub'));
  else if(outcome==='monthly'||outcome==='yearly')st.append(el('div',c.status==='no_sale'?'Tilaus peruttu / ei maksua':'Provisio vahvistetaan maksusta','sub'));
  const actions=el('div',undefined,'registry-actions');
  const mine=me.id===c.seller_id;
  if(me.admin&&c.owner_editable){
    actions.append(action('Muokkaa',()=>ownerEdit(c)));
    const remove=action('Poista',async()=>{if(!confirm('Poistetaanko yritys '+c.name+' myyntiputkesta? Yritys jää pysyvästi pois yrityshausta.'))return;await api('/companies/'+encodeURIComponent(c.id),'DELETE',{confirmed:true});await loadCompanies();await loadSummary();notice('Yritys poistettu.');});
    remove.classList.add('owner-danger');actions.append(remove);
  }else if(!me.admin&&mine&&!['sale','do_not_call'].includes(c.status))actions.append(action('Muokkaa',()=>edit(c)));
  if((mine||me.admin)&&['reserved','callback','no_answer','no_sale'].includes(c.status)){
    const quick=el('div',undefined,'agency-actions');
    for(const [label,payload] of [['Kiinnostunut',{stage:'callback'}],['Ei vastannut',{stage:'no_answer'}],['Kuukausitilaus',{outcome:'monthly'}],['Vuositilaus',{outcome:'yearly'}],['Ei kauppaa',{outcome:'lost'}],['Demo',{outcome:'demo'}]])quick.append(action(label,async()=>{await api('/companies/'+encodeURIComponent(c.id),'PATCH',payload);await Promise.all([loadCompanies(),loadSummary()]);notice('Liidin tila tallennettu.');}));
    st.append(quick);
  }
  if(me.admin&&c.status==='do_not_call'){
    const archived=Boolean(c.registry_archived_at);
    const archive=action(archived?'Palauta listalle':'Poista listalta',async()=>{if(!confirm(archived?'Palautetaanko yritys näkyvälle listalle? Markkinointikielto säilyy.':'Arkistoidaanko yritys näkyvältä listalta? Markkinointikielto ja historia säilyvät. Löydät yrityksen edelleen haulla.'))return;await api('/owner/companies/'+encodeURIComponent(c.id)+'/archive','POST',{archived:!archived,confirmed:true});await loadCompanies();await loadSummary();notice(archived?'Yritys palautettu listalle.':'Yritys arkistoitu. Markkinointikielto säilyy.');});
    if(!archived)archive.classList.add('owner-danger');actions.append(archive);
  }
  if(me.admin)actions.append(action('Historia',async()=>{const entries=await api('/companies/'+encodeURIComponent(c.id)+'/history');const list=$('historyRows');list.replaceChildren(...entries.map(h=>el('p',date(h.at)+' · '+h.actor+' · '+(outcomes[h.status]||labels[h.status]||h.status)+(h.notes?' · '+h.notes:''))));if(!entries.length)list.append(el('p','Ei historiatietoja.'));$('historyDialog').showModal();}));
  if(mine&&c.ref_token&&!expired&&outcome!=='lost')actions.append(action('Tilauslinkki',()=>copy(location.origin+'/sales/ref/'+c.ref_token)));
  if((mine||me.admin)&&!['sale','do_not_call'].includes(c.status))actions.append(action('Älä kontaktoi',async()=>{if(!confirm('Merkitäänkö yritykselle pysyvä markkinointikielto?'))return;await api('/companies/'+c.id+'/opt-out','POST',{});await loadCompanies();await loadSummary();}));
  if(c.status!=='do_not_call')st.append(el('div','Ei uutta soittoa','sub'));
  if(actions.children.length)st.append(actions);
  body.append(tr);
 }
 emptyRow(body,4,query?'Ei hakutuloksia':'Yritysrekisteri on vielä tyhjä',query?'Kokeile toista kirjoitusasua.':me.admin?'Myyjien lisäämät yritykset näkyvät tässä.':'Varaa ensimmäinen yritys ja kirjaa puhelun tulos.');
}
const isoDay=v=>v?new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Helsinki',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(v)):'';
async function ownerSellerOptions(select,selected=''){
 const sellers=await api('/sellers');
 fillSelect(select,[['','Valitse kontaktoija'],...sellers.map(x=>[x.id,x.name+(x.active?'':' (suljettu)')])]);select.value=selected;
}
async function ownerEdit(c){
 const f=$('ownerEditForm');f.reset();f.elements.id.value=c.id;f.elements.name.value=c.name;f.elements.date.value=isoDay(c.contacted_at||c.updated_at);f.elements.outcome.value=c.call_outcome||'';
 await ownerSellerOptions(f.elements.sellerId,c.seller_id);$('ownerEditDialog').showModal();
}
$('ownerEditForm').onsubmit=e=>{e.preventDefault();run(async()=>{const d=formData(e.target);await api('/owner/companies/'+encodeURIComponent(d.id),'PATCH',d);$('ownerEditDialog').close();await loadCompanies();await loadSummary();notice('Yritystiedot korjattu.');});};
$('sellerEditForm').onsubmit=e=>{e.preventDefault();run(async()=>{const d=formData(e.target);const r=await api('/owner/sellers/'+encodeURIComponent(d.id),'PATCH',d);$('sellerEditDialog').close();await loadSellers();await loadSummary();notice(r.inviteRequired?'Tiedot päivitetty. Luo uusi kutsu myyjälle.':'Myyjän tiedot päivitetty.');});};
function edit(c){$('editTitle').textContent=c.name;const f=$('editForm');f.elements.id.value=c.id;f.elements.outcome.value=c.call_outcome||'';$('editContact').value=c.seller;$('editDate').value=callDate(new Date());$('editDialog').showModal();}
$('editForm').onsubmit=e=>{e.preventDefault();run(async()=>{const data=formData(e.target),id=data.id;await api('/companies/'+id,'PATCH',{outcome:data.outcome});$('editDialog').close();await loadCompanies();await loadSummary();notice('Puhelun tulos tallennettu.');});};
$('add').onclick=()=>run(async()=>{$('companyForm').reset();$('companyForm').elements.name.value=$('search').value.trim();$('companyContact').value=me.name;$('companyDate').value=callDate(new Date());$('companyContactLabel').hidden=me.admin;$('ownerCompanyContactLabel').hidden=!me.admin;$('ownerCompanyContact').disabled=!me.admin;$('ownerCompanyContact').required=me.admin;if(me.admin)await ownerSellerOptions($('ownerCompanyContact'));$('companyDialog').showModal();});
async function saveCompany(reserve=false){const form=$('companyForm');if(!form.reportValidity())return;const data=formData(form);if(!reserve&&!data.outcome){notice('Valitse puhelun lopputulos tai varaa yritys ennen soittoa.',true);return;}await api('/companies','POST',{name:data.name,outcome:reserve?'':data.outcome,...(me.admin?{sellerId:data.sellerId}:{})});$('companyDialog').close();$('search').value='';$('filter').value='';await loadCompanies();await loadSummary();notice(reserve?'Uusi yritys varattu. Voit soittaa kerran nyt; kirjaa tulos. Älä soita uudelleen.':'Puhelun tulos tallennettu. Älä soita uudelleen.');}
$('companyForm').onsubmit=e=>{e.preventDefault();run(()=>saveCompany(false));};
$('reserveOnly').onclick=()=>run(()=>saveCompany(true));
$('search').oninput=()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>run(loadCompanies),250);};
$('filter').onchange=()=>run(loadCompanies);$('refresh').onclick=()=>run(()=>{$('filter').value='';return Promise.all([loadCompanies(),loadSummary()]);});
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>$(b.dataset.close).close();
let commissionRender=0;
async function loadCommissions(){
 const token=++commissionRender,actor=me?.id,isAdmin=!!me?.admin;
 const active=()=>token===commissionRender&&me?.id===actor&&!$('commissions').hidden;
 $('salesRouteHeader').replaceChildren(el('h1','Provisiot','sf-page-title'));
 const labels=[['confirmed','Vahvistettu'],['paid','Maksettu'],['review','Tarkistettava']];
 const tiles=$('metrics'),rows=$('commissionRows');tiles.replaceChildren();rows.replaceChildren();
 const stat=(label,value)=>{const card=el('article',undefined,'sf-stat');card.append(el('span',label,'sf-muted'),el('strong',value));return card;};
 for(const [,label] of labels)tiles.append(stat(label,'—'));
 try{
  const result=await api('/commissions/summary');if(!active())return;
  tiles.replaceChildren(...labels.map(([key,label])=>stat(label,money(Number(result.totals[key]||0)))));
  const sellers=[...result.sellers].sort((a,b)=>a.name.localeCompare(b.name,'fi'));
  for(const s of sellers){
   const card=el('details',undefined,'sf-commission-seller'),name=el('summary',s.name,'sf-commission-name'),content=el('div',undefined,'sf-commission-content'),values=el('div',undefined,'sf-commission-values');
   for(const [key,label] of labels){const cell=el('div',undefined,'sf-commission-value');cell.append(el('span',label,'sf-muted'),el('strong',money(Number(s[key]||0))));values.append(cell);}
   content.append(values);card.append(name,content);
   // Preserve the existing verified payout recording flow without a company table in the main view.
   if(isAdmin&&Number(s.confirmed)>0){
    const detail=el('details',undefined,'sf-commission-detail'),summary=el('summary','Kirjaa maksetuksi'),body=el('div',undefined,'sf-commission-payments');
    detail.append(summary,body);content.append(detail);let loading=false;
    detail.addEventListener('toggle',async()=>{if(!detail.open||loading||!active())return;loading=true;body.replaceChildren(el('p','Ladataan…','sf-muted'));
     try{const items=await api('/commissions/seller/'+encodeURIComponent(s.seller_id));if(!active())return;body.replaceChildren();for(const p of items){
      const row=el('div',undefined,'sf-commission-payment');row.append(el('span',p.name),el('strong',money(Number(p.cents))));
      const b=action('Merkitse maksetuksi',async()=>{if(!confirm('Onko provisiolasku jo maksettu myyjälle? Tämä ei siirrä rahaa.'))return;b.disabled=true;try{await api('/commissions/'+p.company_id+'/paid','POST',{paymentRecorded:true});await loadCommissions();await loadSummary();notice('Maksu kirjattu.');}finally{b.disabled=false;}});b.classList.add('sf-button');row.append(b);body.append(row);
     }if(!items.length)body.append(el('p','Ei vahvistettuja provisioita.','sf-muted'));
     }catch(e){if(active())body.replaceChildren(el('p',e.message,'sf-error'));}finally{loading=false;}
    });
   }
   rows.append(card);
  }
  if(!sellers.length)rows.append(el('p',isAdmin?'Ei aktiivisia myyjiä.':'Ei provisiotietoja.','sf-muted sf-commission-empty'));
 }catch(e){if(active()){rows.replaceChildren(el('p',e.message,'sf-error'));const retry=action('Yritä uudelleen',loadCommissions);retry.classList.add('sf-button');rows.append(retry);}}
}
async function loadOnboarding(){
  if(!me?.admin)return;
  const list=await api('/onboarding/requests');
  const box=$('onboardingRows');
  box.replaceChildren();
  if(!list.length){box.append(el('p','Ei vielä täyttölinkkejä tai lähetettyjä tietoja.','sub'));return;}
  for(const x of list){
    const card=el('div',undefined,'invite stack');
    card.append(el('strong',x.submitted_at?x.name:'Odottaa täyttämistä'),el('p',x.submitted_at?'Tiedot vastaanotettu '+date(x.submitted_at):'Voimassa '+date(x.expires_at),'sub'));
    if(x.submitted_at){
      const billing=x.billing_method==='company'?'Oma yritys':'Laskutuspalvelu';
      for(const [label,value] of [['Sähköposti',x.email],['Osoite',x.address],['Y-tunnus',x.business_id||'Ei ole'],['Laskutustapa',billing]]){
        const line=el('div');line.style.whiteSpace='pre-wrap';line.style.overflowWrap='anywhere';line.append(el('span',label+': ','sub'),document.createTextNode(value));card.append(line);
      }
      card.append(action('Kopioi sopimustiedot',()=>copy(['Nimi: '+x.name,'Sähköposti: '+x.email,'Osoite: '+x.address,'Y-tunnus: '+(x.business_id||'Ei ole'),'Laskutustapa: '+billing].join('\n'))));
      card.append(action('Esitäytä tunnuksen luonti',async()=>{const f=$('sellerForm');f.elements.name.value=x.name;f.elements.email.value=x.email;f.elements.agreementConfirmed.checked=false;$('sellerNext').disabled=false;setSellerStep(2);}));
    }
    card.append(action(x.submitted_at?'Poista lomaketiedot':'Mitätöi kutsu',async()=>{if(!confirm(x.submitted_at?'Poistetaanko lomaketiedot pysyvästi?':'Mitätöidäänkö täyttölinkki?'))return;await api('/onboarding/requests/'+encodeURIComponent(x.id),'DELETE',{});$('onboardingInvite').hidden=true;$('onboardingLink').value='';$('sellerNext').disabled=true;await loadOnboarding();}));
    box.append(card);
  }
}
let sellerWizardBusy=false;
function setSellerStep(step){
 $('onboardingAdmin').hidden=step!==1;$('sellerCredentialStep').hidden=step!==2;$('inviteBox').hidden=step!==3;
 $('sellerWizardTitle').textContent=step===3?'Myyjätunnus luotu':'Uusi myyjä';
 $('sellerWizardError').textContent='';
}
async function sellerWizardAction(fn){if(sellerWizardBusy||!me?.admin)return;sellerWizardBusy=true;$('sellerWizardError').textContent='';try{await fn();}catch(e){$('sellerWizardError').textContent=e.message;}finally{sellerWizardBusy=false;}}
$('newSeller').onclick=()=>{if(!me?.admin)return;setSellerStep(1);$('sellerWizard').showModal();void sellerWizardAction(()=>loadOnboarding());};
$('closeSellerWizard').onclick=()=>{if(!sellerWizardBusy)$('sellerWizard').close();};
$('sellerWizard').addEventListener('cancel',e=>{if(sellerWizardBusy)e.preventDefault();});
$('sellerNext').onclick=()=>{if(!$('sellerNext').disabled)setSellerStep(2);};
$('sellerBack').onclick=()=>setSellerStep(1);
$('createOnboarding').onclick=()=>void sellerWizardAction(async()=>{const b=$('createOnboarding');b.disabled=true;try{const x=await api('/onboarding/invites','POST',{});$('onboardingLink').value=location.origin+x.invite;$('onboardingInvite').hidden=false;$('sellerNext').disabled=false;await loadOnboarding();}finally{b.disabled=false;}});
$('copyOnboarding').onclick=()=>run(()=>copy($('onboardingLink').value));
function initializeOnboarding(){
  $('onboarding').hidden=false;
  const token=new URLSearchParams(location.hash.slice(1)).get('invite')||'';
  if(!/^[a-f0-9]{64}$/.test(token)){$('onboardingMissing').hidden=false;return;}
  history.replaceState(null,'',location.pathname);
  const f=$('onboardingForm');f.hidden=false;
  f.elements.billingMethod.onchange=()=>{f.elements.businessId.required=f.elements.billingMethod.value==='company';};
  f.onsubmit=e=>{e.preventDefault();run(async()=>{const b=f.querySelector('button[type="submit"]');b.disabled=true;try{await api('/onboarding/submit','POST',{...formData(f),token,privacyRead:f.elements.privacyRead.checked});f.reset();f.hidden=true;$('onboardingSuccess').hidden=false;notice();}finally{b.disabled=false;}});};
}
async function loadSellers(){
 if(!me?.admin)return;
 const sellers=await api('/sellers');
 function sellerCard(s){
  const card=el('article',undefined,'sf-seller-card'),info=el('div',undefined,'sf-seller-info'),actions=el('div',undefined,'sf-seller-actions');
  info.append(el('strong',s.name),el('span',s.email,'sf-muted'));
  if(!s.active||!s.activated)info.append(el('span',!s.active?'Suljettu':'Odottaa aktivointia','sf-muted'));
  if(s.termination_requested_at)info.append(el('span','Irtisanomisilmoitus '+date(s.termination_requested_at),'sf-muted'));
  const btn=(label,fn)=>{const b=action(label,fn);b.classList.add('sf-button');return b;};
  actions.append(btn('Muokkaa',()=>{const f=$('sellerEditForm');f.elements.id.value=s.id;f.elements.name.value=s.name;f.elements.email.value=s.email;$('sellerEditDialog').showModal();}));
  actions.append(btn(s.active?'Sulje tunnus':'Avaa tunnus',async()=>{if(s.active&&!confirm('Suljetaanko myyjän käyttöoikeus?'))return;await api('/sellers/'+s.id,'PATCH',{active:!s.active});await loadSellers();await loadSummary();}));
  if(s.active)actions.append(btn('Uusi kutsu',async()=>{if(!confirm('Luodaanko uusi kutsu ja mitätöidään vanha salasana sekä istunnot?'))return;const x=await api('/sellers/'+s.id+'/invite','POST',{});$('inviteLink').value=location.origin+x.invite;setSellerStep(3);if(!$('sellerWizard').open)$('sellerWizard').showModal();await loadSellers();}));
  const remove=btn('Poista',async()=>{if(!confirm('Poistetaanko myyjä '+s.name+' pysyvästi? Poisto onnistuu vain, jos myyjällä ei ole myyntihistoriaa.'))return;await api('/sellers/'+encodeURIComponent(s.id),'DELETE',{confirmed:true});await loadSellers();await loadSummary();notice('Myyjä poistettu.');});remove.classList.add('owner-danger');actions.append(remove);
  const management=el('details',undefined,'sf-seller-management');management.append(el('summary','Hallitse'),actions);card.append(info,management);return card;
 }
 const active=sellers.filter(s=>s.active&&s.activated),other=sellers.filter(s=>!s.active||!s.activated);
 $('sellerRows').replaceChildren(...active.map(sellerCard));$('sellerOtherRows').replaceChildren(...other.map(sellerCard));
 if(!active.length)$('sellerRows').append(el('p','Ei aktiivisia myyjiä.','sf-muted'));
 if(!other.length)$('sellerOtherRows').append(el('p','Ei muita tunnuksia.','sf-muted'));
}
$('sellerForm').onsubmit=e=>{e.preventDefault();void sellerWizardAction(async()=>{if($('sellerNext').disabled||!e.target.reportValidity())return;const b=e.target.querySelector('button[type="submit"]');b.disabled=true;try{const result=await api('/sellers','POST',{...formData(e.target),agreementConfirmed:e.target.elements.agreementConfirmed.checked});$('inviteLink').value=location.origin+result.invite;e.target.reset();$('sellerNext').disabled=true;$('onboardingInvite').hidden=true;$('onboardingLink').value='';setSellerStep(3);await loadSellers();await loadSummary();}finally{b.disabled=false;}});};
$('copyInvite').onclick=()=>run(()=>copy($('inviteLink').value));
const growthUI=createGrowthUI({api,getMe:()=>me,notice,run,formData,action,fillSelect,loadCompanies,loadSummary});
const myAgency=createMyAgencyPage({container:$('salesMyAgency'),header:$('salesRouteHeader'),api,getMe:()=>me,notice});
const findLeads=createFindLeadsPage({container:$('salesFindLeads'),header:$('salesRouteHeader'),legacy:$('discovery'),api,getMe:()=>me,notice,onImported:async()=>{history.pushState(null,'',salesHref('/pipeline'));await showSalesRoute();}});
const leadEditor=createLeadEditor({api,getMe:()=>me,notice,onChanged:change=>{pipeline.applyLeadChange(change);document.dispatchEvent(new CustomEvent('sales:lead-changed',{detail:change}));},onState:()=>pipeline.refreshControls()});
const pipeline=createPipelinePage({container:$('salesImportedLeads'),header:$('salesRouteHeader'),legacy:$('companies'),api,getMe:()=>me,notice,editor:leadEditor,openLegacy:()=>showLegacySalesView('companies')});
const callQueue=createCallQueuePage({container:$('salesCallQueue'),header:$('salesRouteHeader'),api,getMe:()=>me,notice,onChanged:change=>{pipeline.applyLeadChange(change);document.dispatchEvent(new CustomEvent('sales:call-logged',{detail:change}));}});
const writingPage=createWritingPage({container:$('salesCreate'),header:$('salesRouteHeader'),api,getMe:()=>me,notice,onSaved:record=>document.dispatchEvent(new CustomEvent('sales:outreach-saved',{detail:record}))});
const outreachLibrary=createOutreachLibrary({container:$('salesOutreach'),header:$('salesRouteHeader'),api,getMe:()=>me,notice,onChanged:change=>document.dispatchEvent(new CustomEvent('sales:lead-changed',{detail:change}))});
const demoSales=createDemoSalesPage({container:$('salesDemoFunnel'),header:$('salesRouteHeader'),legacy:$('growth'),legacyTabs:$('salesLegacyTabs'),api,getMe:()=>me,notice,openLegacy:()=>showLegacySalesView('growth'),onChanged:change=>{pipeline.applyLeadChange(change);document.dispatchEvent(new CustomEvent('sales:lead-changed',{detail:change}));}});
const offerHub=createOfferHub({container:$('salesOffers'),header:$('salesRouteHeader'),api,getMe:()=>me,notice,onSaved:offer=>document.dispatchEvent(new CustomEvent('sales:offer-saved',{detail:offer}))});
const objectionsPage=createObjectionsPage({container:$('salesObjections'),header:$('salesRouteHeader'),api,getMe:()=>me,notice});
const testimonialsPage=createTestimonialsPage({container:$('salesTestimonials'),header:$('salesRouteHeader'),api,getMe:()=>me,notice,onChanged:change=>document.dispatchEvent(new CustomEvent('sales:testimonial-changed',{detail:change}))});
const projectsPage=createProjectsPage({container:$('salesProjects'),header:$('salesRouteHeader'),api,getMe:()=>me,notice,onChanged:project=>document.dispatchEvent(new CustomEvent('sales:project-changed',{detail:project}))});
const qaPage=createQAPage({container:$('salesQA'),header:$('salesRouteHeader'),api,getMe:()=>me,notice,onChanged:project=>document.dispatchEvent(new CustomEvent('sales:project-changed',{detail:project}))});
const performancePage=createPerformancePage({container:$('salesPerformance'),header:$('salesRouteHeader'),api,getMe:()=>me,notice});
const assistantPage=createAssistantPage({container:$('salesAssistant'),header:$('salesRouteHeader'),api,getMe:()=>me,notice,onChanged:lead=>{const change={kind:'update',lead};pipeline.applyLeadChange(change);document.dispatchEvent(new CustomEvent('sales:lead-changed',{detail:change}));}});
const dashboardPage=createDashboardPage({container:$('salesDashboard'),header:$('salesRouteHeader'),api,getMe:()=>me,notice,onImported:leads=>{for(const lead of leads){const change={kind:'create',id:lead.id,lead};pipeline.applyLeadChange(change);document.dispatchEvent(new CustomEvent('sales:lead-changed',{detail:change}));}}});
document.addEventListener('sales:outreach-saved',()=>void outreachLibrary.refresh());
document.addEventListener('sales:lead-changed',()=>{void callQueue.refresh();void writingPage.refresh();void demoSales.refresh();});
document.addEventListener('sales:call-logged',()=>{void writingPage.refresh();void demoSales.refresh();});
document.addEventListener('click',event=>{const target=event.target.closest?.('[data-open-lead]');if(!target||!me||!target.dataset.openLead)return;event.preventDefault();void leadEditor.open(target.dataset.openLead);});
const focusDashboard=createFocusDashboard({container:$('salesDashboard'),header:$('salesRouteHeader'),api});
const focusCompanies=createFocusCompanies({container:$('salesImportedLeads'),header:$('salesRouteHeader'),api,notice,getMe:()=>me});
const salesViewIds=['discovery','companies','commissions','materials','training','sellers','settings','growth'];
async function showLegacySalesView(view){
  if(!me)return;
  if(view==='companies'){ $('companies').hidden=true;void focusCompanies.show();return; }
  if((['sellers','commissions'].includes(view)&&!me.admin)||(view==='settings'&&me.admin))return;
  for(const t of document.querySelectorAll('[data-tab]'))t.setAttribute('aria-pressed',String(t.dataset.tab===view));
  for(const id of salesViewIds)$(id).hidden=id!==view;
  if(view==='companies')await loadCompanies();
  if(view==='commissions')await loadCommissions();
  if(view==='materials'||view==='training'){$('salesRouteHeader').replaceChildren(el('h1',view==='materials'?'Myyntimateriaalit':'Perehdytys','sf-page-title'));for(const d of $(view).querySelectorAll('details'))d.open=false;}
  if(view==='sellers'){$('salesRouteHeader').replaceChildren(el('h1','Myyjät','sf-page-title'));await loadSellers();}
  if(view==='settings')await loadSettings();
  if(view==='growth')await growthUI.load();
}
async function showSalesRoute(){
  if(!me)return;
  let route=salesRoute(location.pathname)||SALES_ROUTES[0];
  if(!canAccessSalesRoute(route,me)){
    route=SALES_ROUTES[0];
    history.replaceState(null,'',salesHref(route.path));
  }
  salesNavigation.setRole(me);
  salesNavigation.setActive(route.path==='/call-queue'?'/pipeline':route.path);
  focusDashboard.hide();focusCompanies.hide();
  if(route.path!=='/my-agency'){myAgency.hide();renderRouteHeader($('salesRouteHeader'),route);}
  if(route.path!=='/find-leads')findLeads.hide();
  if(route.path!=='/pipeline')pipeline.hide();
  if(route.path!=='/call-queue')callQueue.hide();
  if(route.path!=='/create')writingPage.hide();
  if(route.path!=='/outreach')outreachLibrary.hide();
  if(route.path!=='/sales')demoSales.hide();
  if(route.path!=='/offers')offerHub.hide();
  if(route.path!=='/objections')objectionsPage.hide();
  if(route.path!=='/testimonials')testimonialsPage.hide();
  if(route.path!=='/projects')projectsPage.hide();
  if(route.path!=='/qa')qaPage.hide();
  if(route.path!=='/performance')performancePage.hide();
  if(route.path!=='/assistant')assistantPage.hide();
  if(route.path!=='/')dashboardPage.hide();
  $('overview').hidden=true;
  $('salesLegacyTabs').hidden=true;
  $('salesLegacyHeader').hidden=true;
  for(const id of salesViewIds)$(id).hidden=true;
  if(route.path==='/'){void focusDashboard.show();return;}
  if(route.path==='/pipeline'||route.path==='/call-queue'){void focusCompanies.show();return;}
  if(route.path==='/my-agency'){await myAgency.show();return;}
  if(route.path==='/find-leads'){findLeads.show();return;}
  if(route.path==='/create'){writingPage.show();return;}
  if(route.path==='/outreach'){outreachLibrary.show();return;}
  if(route.path==='/sales'){demoSales.show();return;}
  if(route.path==='/offers'){offerHub.show();return;}
  if(route.path==='/objections'){objectionsPage.show();return;}
  if(route.path==='/testimonials'){testimonialsPage.show();return;}
  if(route.path==='/projects'){projectsPage.show();return;}
  if(route.path==='/qa'){qaPage.show();return;}
  if(route.path==='/performance'){performancePage.show();return;}
  if(route.path==='/assistant'){assistantPage.show();return;}
  if(route.view&&route.view!=='overview')await showLegacySalesView(route.view);
}
const salesNavigation=mountSalesNavigation({
  container:$('salesShell'),
  onNavigate:path=>run(async()=>{
    const href=salesHref(path);
    if(location.pathname!==href)history.pushState(null,'',href);
    window.scrollTo({top:0,behavior:'instant'});
    await showSalesRoute();
  }),
  onSignOut:()=>run(async()=>{
    if(!me)return;
    if(focusCompanies.isBusy()||leadEditor.isBusy()||pipeline.isAdding()||callQueue.isBusy()||writingPage.isSaving()||outreachLibrary.isBusy()||demoSales.isBusy()||offerHub.isBusy()||objectionsPage.isBusy()||testimonialsPage.isBusy()||projectsPage.isBusy()||qaPage.isBusy()||performancePage.isBusy()||assistantPage.isBusy()||dashboardPage.isBusy())throw Error('Lead update in progress.');
    leadEditor.close();
    if(!await myAgency.flush())throw Error('Profile changes could not be saved. Retry before signing out.');
    if(me.admin){
      const r=await fetch('/api/auth/logout',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:'{}'});
      if(!r.ok)throw Error('Uloskirjautuminen epäonnistui.');
      location.replace('/sales/sign-in');
    }else $('logout').click();
  })
});
window.addEventListener('popstate',()=>{if(me)run(showSalesRoute);});
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>run(async()=>{
  if(!me)return;
  if(b.dataset.tab==='discovery'||b.dataset.tab==='companies'){
    const path=b.dataset.tab==='discovery'?'/find-leads':'/pipeline';
    history.pushState(null,'',salesHref(path));await showSalesRoute();return;
  }
  await showLegacySalesView(b.dataset.tab);
});
setInterval(()=>{if(me&&!document.hidden)run(()=>Promise.all([loadSummary(),growthUI.events(),...(!$('companies').hidden?[loadCompanies()]:[])]));},15000);
if(location.pathname.replace(/\/$/,'')==='/sales/onboarding')initializeOnboarding();else run(initialize);
