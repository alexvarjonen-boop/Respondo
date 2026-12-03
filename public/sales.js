const $=id=>document.getElementById(id);
const labels={reserved:'Varattu',no_answer:'Ei vastannut',no_sale:'Ei kauppaa',callback:'Soita myöhemmin',trial:'Kokeilujakso / tilaus aloitettu',sale:'Maksettu kauppa',do_not_call:'Markkinointikielto'};
const commissionStates={confirmed:'Vahvistettu',reversed:'Peruttu',review:'Tarkistettava',paid:'Maksettu myyjälle'};
let me=null,rows=[],sequence=0,searchTimer,summarySequence=0;
const date=v=>v?new Date(v).toLocaleString('fi-FI'):'–';
const money=v=>(v/100).toLocaleString('fi-FI',{style:'currency',currency:'EUR'});
function notice(s='',error=false){$('notice').textContent=s;$('notice').classList.toggle('error',error);}
async function api(path,method='GET',body){const r=await fetch('/api/sales-crm'+path,{method,credentials:'same-origin',cache:'no-store',...(body===undefined?{}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})});let data;try{data=await r.json()}catch{data={}}if(!r.ok)throw Object.assign(new Error(data.error||'Toiminto epäonnistui.'),{status:r.status});return data;}
const el=(tag,text,cls)=>{const a=document.createElement(tag);if(text!==undefined)a.textContent=text;if(cls)a.className=cls;return a;};
function action(text,fn){const b=el('button',text);b.type='button';b.addEventListener('click',()=>run(fn));return b;}
function cell(tr,...nodes){const td=el('td');for(const n of nodes)td.append(typeof n==='string'?document.createTextNode(n):n);tr.append(td);return td;}
async function run(fn){try{await fn();}catch(e){notice(e.message,true);}}
function fillSelect(select,values){select.replaceChildren(...values.map(([value,text])=>{const o=el('option',text);o.value=value;return o;}))}
fillSelect($('filter'),[['','Kaikki tilat'],...Object.entries(labels)]);
fillSelect($('editStatus'),Object.entries(labels).filter(([k])=>!['reserved','sale'].includes(k)));
function showLogin(){me=null;summarySequence++;$('avatar').hidden=true;$('roleLabel').textContent='';$('login').hidden=false;$('app').hidden=true;$('activate').hidden=true;$('logout').hidden=true;$('who').textContent='';}
async function initialize(){if(location.hash.startsWith('#invite=')){$('activate').hidden=false;return;}try{me=await api('/me');}catch(e){if(e.status===401||e.status===403){showLogin();return;}throw e;} $('login').hidden=true;$('activate').hidden=true;$('app').hidden=false;$('who').textContent=me.name;$('avatar').textContent=me.name.slice(0,1).toUpperCase();$('avatar').hidden=false;$('roleLabel').textContent=me.admin?'Ylläpitäjä':'Myyntikumppani';$('workspaceLabel').textContent=me.admin?'Ylläpitäjän näkymä':'Myyjän näkymä';$('logout').hidden=me.admin;$('adminTab').hidden=!me.admin;$('add').hidden=me.admin;$('export').hidden=!me.admin;await Promise.all([loadCompanies(),loadSummary()]);}
function formData(form){return Object.fromEntries(new FormData(form));}
$('loginForm').onsubmit=e=>{e.preventDefault();run(async()=>{await api('/login','POST',formData(e.target));e.target.reset();notice();await initialize();});};
$('activateForm').onsubmit=e=>{e.preventDefault();run(async()=>{const token=location.hash.slice(8);await api('/activate','POST',{token,password:formData(e.target).password});history.replaceState(null,'',location.pathname);e.target.reset();notice('Tunnus aktivoitu. Kirjaudu sisään.');showLogin();});};
$('logout').onclick=()=>run(async()=>{await api('/logout','POST',{});showLogin();notice();});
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
 const result=await api('/companies?'+new URLSearchParams({q:query,status}));
 if(id!==sequence)return;
 rows=result;$('result').dataset.kind=query?(rows.length?'found':status?'':'clear'):'';$('result').textContent=query?(rows.length?rows.length+' yritystä löytyi rekisteristä. Tarkista tila.':status?'Ei tuloksia valitulla suodattimella.':'Ei hakutuloksia. Tarkista myös Y-tunnus ja muut kirjoitusasut.'):'Näytetään '+rows.length+' yritystä.';
 const body=$('companyRows');body.replaceChildren();
 for(const c of rows){
  const tr=el('tr'),name=el('strong',c.name),detail=el('div',c.business_id+(c.website?' · '+c.website:''),'sub');
  cell(tr,name,detail);cell(tr,c.city||'–');cell(tr,c.seller);
  const expired=c.status==='reserved'&&c.reserved_until&&Date.parse(c.reserved_until)<Date.now();
  const statusText=expired?'Varaus vanhentunut':labels[c.status]||c.status;
  const st=cell(tr,el('span',statusText,'pill '+c.status));if(c.callback_at)st.append(el('div',date(c.callback_at),'sub'));
  cell(tr,date(c.updated_at));const actions=cell(tr);actions.className='row';
  const mine=me.id===c.seller_id;
  if((mine||me.admin)&&(!expired||me.admin)&&c.status!=='sale'&&(c.status!=='do_not_call'||me.admin))actions.append(action('Kirjaa',()=>edit(c)));
  if(expired&&!me.admin)actions.append(action('Varaa',async()=>{await api('/companies/'+c.id+'/claim','POST',{});await loadCompanies();notice('Yritys varattu.');}));
  if(mine&&c.ref_token&&!expired)actions.append(action('Tilauslinkki',()=>copy(location.origin+'/sales/ref/'+c.ref_token)));
  actions.append(action('Historia',async()=>{const hist=await api('/companies/'+c.id+'/history');$('historyRows').replaceChildren(...hist.map(h=>{const box=el('div',undefined,'panel');box.append(el('strong',labels[h.status]||h.status),el('div',h.actor+' · '+date(h.at),'sub'),el('div',h.notes));return box;}));$('historyDialog').showModal();}));
  body.append(tr);
 }
 emptyRow(body,6,query?'Ei hakutuloksia':'Yritysrekisteri on vielä tyhjä',query?'Kokeile toista nimeä tai Y-tunnusta.':me.admin?'Myyjien lisäämät yritykset näkyvät tässä.':'Varaa ensimmäinen yritys ja kirjaa puhelun tulos.');
}
function edit(c){$('editTitle').textContent=c.name;const f=$('editForm');f.elements.id.value=c.id;f.elements.status.value=['reserved','sale'].includes(c.status)?'no_sale':c.status;f.elements.notes.value=c.notes||'';const d=c.callback_at?new Date(c.callback_at):null;f.elements.callback_at.value=d?new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16):'';$('editDialog').showModal();}
$('editForm').onsubmit=e=>{e.preventDefault();run(async()=>{const data=formData(e.target),id=data.id;delete data.id;if(data.callback_at)data.callback_at=new Date(data.callback_at).toISOString();await api('/companies/'+id,'PATCH',data);$('editDialog').close();await loadCompanies();await loadSummary();notice('Puhelun tulos tallennettu.');});};
$('add').onclick=()=>{$('companyForm').reset();$('companyForm').elements.name.value=$('search').value.trim();$('companyDialog').showModal();};
$('companyForm').onsubmit=e=>{e.preventDefault();run(async()=>{await api('/companies','POST',formData(e.target));$('companyDialog').close();$('search').value='';$('filter').value='';await loadCompanies();await loadSummary();notice('Yritys varattu. Voit soittaa ja kirjata tuloksen.');});};
$('search').oninput=()=>{clearTimeout(searchTimer);searchTimer=setTimeout(()=>run(loadCompanies),250);};
$('filter').onchange=()=>run(loadCompanies);$('refresh').onclick=()=>run(()=>Promise.all([loadCompanies(),loadSummary()]));
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>$(b.dataset.close).close();
async function loadCommissions(){const list=await api('/commissions');const totals=['confirmed','paid','review'].map(s=>{const m=el('div',undefined,'metric');m.append(el('span',commissionStates[s],'muted'),el('b',money(list.filter(x=>x.state===s).reduce((a,x)=>a+x.cents,0))));return m;});$('metrics').replaceChildren(...totals);$('commissionRows').replaceChildren(...list.map(p=>{const tr=el('tr');for(const v of [p.name,p.seller,money(p.cents),commissionStates[p.state]||p.state,date(p.confirmed_at)])cell(tr,v);const td=cell(tr);if(me.admin&&p.state==='confirmed')td.append(action('Merkitse maksetuksi',async()=>{if(!confirm('Onko provisiolasku jo maksettu myyjälle? Tämä ei siirrä rahaa.'))return;await api('/commissions/'+p.company_id+'/paid','POST',{paymentRecorded:true});await loadCommissions();await loadSummary();notice('Maksu kirjattu.');}));return tr;}));emptyRow($('commissionRows'),6,'Ei vielä provisioita','Provisio näkyy, kun asiakkaan tilausmaksu on vahvistettu.');}
async function loadSellers(){const sellers=await api('/sellers');$('sellerRows').replaceChildren(...sellers.map(s=>{const tr=el('tr');cell(tr,s.name);cell(tr,s.email);cell(tr,!s.active?'Suljettu':s.activated?'Aktiivinen':'Kutsuttu');cell(tr,String(s.contacts));cell(tr,String(s.sales));const td=cell(tr,action(s.active?'Sulje tunnus':'Avaa tunnus',async()=>{if(s.active&&!confirm('Suljetaanko myyjän käyttöoikeus?'))return;await api('/sellers/'+s.id,'PATCH',{active:!s.active});await loadSellers();await loadSummary();}));if(s.active)td.append(action('Uusi kutsu',async()=>{if(!confirm('Luodaanko uusi kutsu ja mitätöidään vanha salasana sekä istunnot?'))return;const x=await api('/sellers/'+s.id+'/invite','POST',{});$('inviteLink').value=location.origin+x.invite;$('inviteBox').hidden=false;await loadSellers();}));return tr;}));emptyRow($('sellerRows'),6,'Ei vielä myyjiä','Luo ensimmäinen myyjätunnus yllä.');}
$('sellerForm').onsubmit=e=>{e.preventDefault();run(async()=>{const result=await api('/sellers','POST',{...formData(e.target),agreementConfirmed:e.target.elements.agreementConfirmed.checked});$('inviteLink').value=location.origin+result.invite;$('inviteBox').hidden=false;e.target.reset();await loadSellers();await loadSummary();notice('Myyjätunnus luotu.');});};
$('copyInvite').onclick=()=>run(()=>copy($('inviteLink').value));
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>run(async()=>{for(const t of document.querySelectorAll('[data-tab]'))t.setAttribute('aria-pressed',String(t===b));for(const id of ['companies','commissions','sellers'])$(id).hidden=id!==b.dataset.tab;if(b.dataset.tab==='companies')await loadCompanies();if(b.dataset.tab==='commissions')await loadCommissions();if(b.dataset.tab==='sellers')await loadSellers();});
setInterval(()=>{if(me&&!document.hidden)run(()=>Promise.all([loadSummary(),...(!$('companies').hidden?[loadCompanies()]:[])]));},15000);
run(initialize);
