// No customer data in browser storage; render untrusted values as text.
export function createOperationsUI({api,getMe,notice,run,copy,loadCompanies,loadSummary}){
 const root=document.getElementById('operations'),$=id=>document.getElementById(id);
 const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(cls)n.className=cls;return n;};
 const button=(label,fn,cls)=>{const b=node('button',label,cls);b.type='button';b.onclick=()=>run(fn);return b;};
 const num=v=>Number(v||0).toLocaleString('fi-FI');
 const money=v=>(Number(v||0)/100).toLocaleString('fi-FI',{style:'currency',currency:'EUR'});
 const actions={send_link:'Lähetä sovittu tilauslinkki',prepare_demo:'Valmistele sovittu demo',review_trial:'Tarkista kokeilu',internal_review:'Sisäinen tarkistus'};
 const state={reserved:'Puhelun tulos kirjaamatta',callback:'Kiinnostunut / tilausprosessi',trial:'Kokeilujakso'};
 const outcomeOptions=[['Ei vastannut',{stage:'no_answer'}],['Kiinnostunut',{stage:'callback'}],['Kuukausitilaus',{outcome:'monthly'}],['Vuositilaus',{outcome:'yearly'}],['Ei kauppaa',{outcome:'lost'}]];
 let sequence=0,queueSequence=0,offset=0,nextOffset=null,opened=null;
 const dialog=$('opsEditDialog'),form=$('opsEditForm');
 function reset(){sequence++;queueSequence++;offset=0;nextOffset=null;opened=null;if(dialog.open)dialog.close();form.reset();for(const id of ['opsMetrics','opsTrend','opsQueue','opsSellerRows'])$(id).replaceChildren();$('opsStatus').textContent='';$('opsQueueStatus').textContent='';$('opsDays').value='30';$('opsDue').checked=false;$('opsSellerBlock').hidden=true;}
 function metrics(data){
  const m=data.metrics||{},ratio=m.contacts?num(Math.round(1000*m.cohort_paid/m.contacts)/10)+' %':'–';
  const list=[['Kontaktoidut',num(m.contacts),'Valitulla ajanjaksolla'],['Vahvistetut kaupat',num(m.payments),'Ensimmäinen maksu ajanjaksolla'],['Kontaktien konversio',ratio,'Ajanjakson kontaktoiduista vahvistuneet tähän asti'],['Kokeilussa',num(m.trials),'Tämänhetkinen tila'],['Kiinnostuneet',num(m.interested),'Tämänhetkinen tila'],['Kirjaamatta',num(m.unrecorded),'Puhelun lopputulos puuttuu'],['Tehtäviä erääntynyt',num(m.due),'Tänään tai aiemmin'],['Maksettava provisio',money(m.pending_cents),'Tarkistuksessa '+num(m.commission_review)]];
  $('opsMetrics').replaceChildren(...list.map(([label,value,detail])=>{const box=node('article',undefined,'metric');box.append(node('span',label,'metric-label'),node('b',value),node('small',detail));return box;}));
  const graph=$('opsTrend');graph.replaceChildren();
  const max=Math.max(1,...data.trend.flatMap(x=>[Number(x.contacts),Number(x.payments)]));
  for(const d of data.trend){
   const item=node('div',undefined,'ops-day');item.title=d.day+' · Kontaktoidut '+d.contacts+' · Kaupat '+d.payments;
   const bars=node('div',undefined,'ops-bars');
   for(const [v,cls] of [[d.contacts,'ops-contact-bar'],[d.payments,'ops-sale-bar']]){
    const bar=node('span',undefined,cls);bar.style.height=(100*Number(v)/max)+'%';bars.append(bar);
   }
   item.append(bars,node('small',d.day.slice(8)+'.'+d.day.slice(5,7)));graph.append(item);
  }
  $('opsSellerBlock').hidden=!getMe()?.admin;
  $('opsSellerRows').replaceChildren(...data.sellers.map(s=>{const tr=node('tr');for(const v of [s.name+(s.active?'':' (suljettu)'),num(s.contacts),num(s.payments),s.contacts?num(Math.round(1000*s.cohort_paid/s.contacts)/10)+' %':'–',num(s.trials)])tr.append(node('td',v));return tr;}));
 }
 async function overview(){
  const me=getMe(),seq=++sequence;if(!me)return;
  $('opsStatus').textContent='Ladataan mittareita…';
  try{const data=await api('/operations/overview?days='+encodeURIComponent($('opsDays').value));if(getMe()!==me||seq!==sequence)return;metrics(data);$('opsStatus').textContent='Päivitetty '+new Date().toLocaleTimeString('fi-FI',{hour:'2-digit',minute:'2-digit'});}
  catch(e){if(getMe()===me&&seq===sequence)$('opsStatus').textContent='Mittareita ei voitu ladata. Päivitä tiedot.';throw e;}
 }
 function edit(c){
  opened=c;form.reset();$('opsEditName').textContent=c.name;form.elements.kind.value=c.next_action||'';form.elements.due.value=c.next_action_on||'';form.elements.notes.value=c.notes||'';dialog.showModal();
 }
 async function changeOutcome(c,payload){
  await api('/companies/'+encodeURIComponent(c.id),'PATCH',payload);await refreshAll();notice('Puhelun tulos tallennettu.');
 }
 async function optOut(c){
  if(!confirm('Merkitäänkö pysyvä markkinointikielto yritykselle '+c.name+'?'))return;
  await api('/companies/'+encodeURIComponent(c.id)+'/opt-out','POST',{});await refreshAll();notice('Markkinointikielto tallennettu.');
 }
 function renderQueue(rows){
  const target=$('opsQueue');target.replaceChildren();
  for(const c of rows){
   const box=node('article',undefined,'ops-task'),top=node('div',undefined,'ops-task-top');
   const title=node('div');title.append(node('h3',c.name),node('p',[c.city,getMe()?.admin?c.seller:null,state[c.status]].filter(Boolean).join(' · '),'sub'));
   top.append(title,node('span',c.next_action_on||'Ei määräpäivää','ops-date'));box.append(top);
   if(c.next_action)box.append(node('p',actions[c.next_action]||'Tehtävä'));
   if(c.notes)box.append(node('p',c.notes,'ops-note'));
   const controls=node('div',undefined,'agency-actions');
   if(c.status==='reserved'){
    const select=node('select');select.setAttribute('aria-label','Puhelun tulos: '+c.name);
    const placeholder=node('option','Valitse lopputulos');placeholder.value='';select.append(placeholder);
    outcomeOptions.forEach(([label],i)=>{const o=node('option',label);o.value=String(i);select.append(o);});
    const save=button('Tallenna',async()=>{if(select.value==='')throw Error('Valitse lopputulos.');save.disabled=true;try{await changeOutcome(c,outcomeOptions[Number(select.value)][1]);}finally{save.disabled=false;}},'primary');controls.append(select,save);
   }else{
    controls.append(button(c.next_action?'Muokkaa tehtävää':'Lisää seuraava tehtävä',()=>edit(c),'primary'));
    if(c.next_action)controls.append(button('Merkitse tehdyksi',async()=>{await api('/operations/queue/'+encodeURIComponent(c.id),'PATCH',{kind:'',due:'',notes:c.notes||'',revision:c.ops_revision});await refreshAll();notice('Tehtävä valmis.');}));
    if(c.ref_token)controls.append(button('Kopioi tilauslinkki',()=>copy(location.origin+'/sales/ref/'+c.ref_token)));
   }
   controls.append(button('Markkinointikielto',()=>optOut(c),'owner-danger'));box.append(controls,node('small','Ei uutta kylmäsoittoa. Jatkotoimet vain asiakkaan kanssa sovitusti.','sub'));target.append(box);
  }
  if(!rows.length)target.append(node('p','Ei tehtäviä tässä näkymässä.','sub'));
 }
 async function queue(page=offset){
  const me=getMe(),seq=++queueSequence;if(!me)return;
  $('opsQueueStatus').textContent='Ladataan työjonoa…';
  try{const data=await api('/operations/queue?'+new URLSearchParams({offset:String(page),due:$('opsDue').checked?'1':'0'}));
   if(getMe()!==me||seq!==queueSequence)return;
   offset=page;nextOffset=data.nextOffset;renderQueue(data.rows);
   $('opsPrev').disabled=offset===0;$('opsNext').disabled=nextOffset===null;
   $('opsQueueStatus').textContent=data.rows.length?'Näytetään '+(offset+1)+'–'+(offset+data.rows.length):'Ei tuloksia.';
  }catch(e){if(getMe()===me&&seq===queueSequence)$('opsQueueStatus').textContent='Työjono ei latautunut.';throw e;}
 }
 async function load(){await Promise.all([overview(),queue()]);}
 async function refreshAll(){await Promise.all([overview(),queue(0),loadCompanies(),loadSummary()]);}
 form.onsubmit=e=>{e.preventDefault();run(async()=>{
  const c=opened,me=getMe();if(!c||!me)return;
  const b=form.querySelector('button[type=submit]');b.disabled=true;
  const kind=form.elements.kind.value;
  try{await api('/operations/queue/'+encodeURIComponent(c.id),'PATCH',{kind,due:kind?form.elements.due.value:'',notes:form.elements.notes.value,revision:c.ops_revision,agreed:form.elements.agreed.checked});
   if(getMe()!==me||opened!==c)return;dialog.close();opened=null;await refreshAll();notice('Tehtävä tallennettu.');
  }finally{b.disabled=false;}
 });};
 $('opsCancel').onclick=()=>dialog.close();
 $('opsRefresh').onclick=()=>run(load);
 $('opsDays').onchange=()=>run(overview);
 $('opsDue').onchange=()=>run(()=>queue(0));
 $('opsPrev').onclick=()=>run(()=>queue(Math.max(0,offset-40)));
 $('opsNext').onclick=()=>{if(nextOffset!==null)run(()=>queue(nextOffset));};
 $('opsFind').onclick=()=>document.querySelector('[data-tab="discovery"]').click();
 return {reset,load,edit};
}
