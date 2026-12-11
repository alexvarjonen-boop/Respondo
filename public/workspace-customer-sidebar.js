// Customer workspace only. Navigation delegates to existing authenticated route handlers.
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
export const customerNavGroups=Object.freeze([
 {id:'overview',names:['Yleiskatsaus','Översikt','Overview'],keys:['overview','metrics']},
 {id:'customers',names:['Keskustelut','Konversationer','Conversations'],keys:['conversations','live-inbox']},
 {id:'sales',names:['Liidit ja tarjouspyynnöt','Leads och offertförfrågningar','Leads & quotes'],keys:['leads','actions2']},
 {id:'booking',names:['Ajanvaraukset','Bokningar','Bookings'],keys:['booking-calendar','tools/calendar']},
 {id:'bot',names:['Botti','Bot','Bot'],keys:['bot','setup','imported-information','knowledge','unanswered','install']},
 {id:'assistant',names:['Tekoälyavustaja','AI-assistent','AI assistant'],keys:['dashboard-assistant']},
 {id:'settings',names:['Asetukset','Inställningar','Settings'],keys:['settings','support-team','billing','workspaces','account-security','commerce-integration']}
]);
const paths={assistant:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z',overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',bot:'M4 5h16v12H9l-5 4z M8 10h8 M8 13h5',customers:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21v-2a8 8 0 0 1 16 0v2',sales:'M3 18l6-6 4 4 8-10 M15 6h6v6',settings:'M12 3v3 M12 18v3 M3 12h3 M18 12h3 M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'};
function glyph(id){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.5','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);p.setAttribute('d',paths[id]||paths.overview);svg.append(p);return svg;}
export function createCustomerSidebar({workspace,catalog,keyFor,isAvailable,translate,navigate,activeKey}){
 const existing=workspace.querySelector('.rs-customer-sidebar');if(existing)existing.remove();
 workspace.querySelector('.rs-customer-menu')?.remove();
 workspace.querySelector('.rs-customer-backdrop')?.remove();
 workspace.classList.remove('rs-customer-menu-open');
 workspace.classList.add('rs-customer-shell');
 const sidebar=el('aside','rs-customer-sidebar'),brand=el('div','rs-customer-brand'),mark=workspace.querySelector('.respondo-workspace-brand-logo')?.cloneNode(true);
 if(mark)brand.append(mark);brand.append(el('strong','','Respondo AI'));
 const closeButton=el('button','rs-customer-close','×');closeButton.type='button';closeButton.setAttribute('aria-label',translate('Sulje valikko','Stäng menyn','Close menu'));brand.append(closeButton);sidebar.id='rsCustomerSidebar';sidebar.append(brand);
 const backdrop=el('button','rs-customer-backdrop');backdrop.type='button';backdrop.tabIndex=-1;backdrop.setAttribute('aria-label',translate('Sulje valikko','Stäng menyn','Close menu'));
 const nav=el('nav','rs-customer-nav');nav.id='rsCustomerNav';nav.setAttribute('aria-label',translate('Työtilan navigaatio','Arbetsytans navigering','Workspace navigation'));sidebar.append(nav);
 const toggle=el('button','rs-customer-menu','☰');toggle.type='button';toggle.setAttribute('aria-label',translate('Valikko','Meny','Menu'));toggle.setAttribute('aria-controls','rsCustomerSidebar');toggle.setAttribute('aria-expanded','false');
 workspace.querySelector('.respondo-workspace-header')?.prepend(toggle);
 const footer=el('div','rs-customer-footer');sidebar.append(footer);
 const original=document.getElementById('workspaceSwitcher');if(original){const label=el('label','rs-customer-switcher',translate('Yritys','Företag','Company'));label.append(original);footer.append(label);}
 for(const [id,names] of [['workspaceAddButton',['Lisää yritys','Lägg till företag','Add company']],['logoutTop',['Kirjaudu ulos','Logga ut','Sign out']]]){
  const original=document.getElementById(id);if(!original)continue;const b=el('button','rs-customer-footer-action',translate(...names));b.type='button';b.addEventListener('click',()=>{close();original.click();});footer.append(b);
 }
 workspace.querySelector('.respondo-workspace-header')?.after(backdrop,sidebar);
 const close=()=>{workspace.classList.remove('rs-customer-menu-open');toggle.setAttribute('aria-expanded','false');};
 const closeAndFocus=()=>{close();toggle.focus({preventScroll:true});};
 toggle.addEventListener('click',()=>{const open=workspace.classList.toggle('rs-customer-menu-open');toggle.setAttribute('aria-expanded',String(open));if(open)closeButton.focus({preventScroll:true});});
 closeButton.addEventListener('click',closeAndFocus);
 backdrop.addEventListener('click',closeAndFocus);
 sidebar.addEventListener('keydown',e=>{if(e.key==='Escape'&&workspace.classList.contains('rs-customer-menu-open')){e.preventDefault();closeAndFocus();}if(e.key==='Tab'&&workspace.classList.contains('rs-customer-menu-open')){const items=[...sidebar.querySelectorAll('button:not([disabled]),select:not([disabled])')];if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1)?.focus();}else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0]?.focus();}}});
 function sync(){
  const key=activeKey();const focused=nav.contains(document.activeElement)?document.activeElement?.dataset.customerRoute:null;const scroll=nav.scrollTop;const entries=new Map(catalog.map(e=>[keyFor(e),e]));nav.replaceChildren();
  // Core routes only; keep advanced tools accessible through the existing
  // feature finder and saved deep links, not in daily navigation.
  const bookingActive=Boolean(document.querySelector('#booking-calendar .booking-slot-item, #booking-calendar .calendar-sync-card.connected') || ['booking-calendar','tools/calendar'].includes(key));
  const makeLink=(k,label,group,selected)=>{const b=el('button','rs-customer-link');b.type='button';b.dataset.customerRoute=k;b.append(glyph(group),el('span','',label));if(selected)b.setAttribute('aria-current','page');b.onclick=()=>{close();navigate(k);};return b;};
  for(const group of customerNavGroups){
   if(group.id==='booking'&&!bookingActive)continue;
   const available=group.keys.filter(k=>{const entry=entries.get(k);return k==='overview'||Boolean(entry&&isAvailable(entry));});
   if(!available.length)continue;
   const section=el('section','rs-customer-group');
   const active=available.includes(key);
   const main=makeLink(available[0],translate(...group.names),group.id,key===available[0]);
   section.append(main);
   if(active){
    for(const k of available){
     if(k===available[0])continue;
     const item=makeLink(k,translate(...entries.get(k)[0]),group.id,k===key);
     item.style.paddingInlineStart='22px';
     section.append(item);
    }
    if(group.id==='settings'&&!bookingActive&&entries.has('booking-calendar')&&isAvailable(entries.get('booking-calendar'))){
     section.append(makeLink('booking-calendar',translate('Ota ajanvaraukset käyttöön','Aktivera bokningar','Set up bookings'),'booking',false));
    }
   }
   nav.append(section);
  }
  nav.scrollTop=scroll;if(focused){const target=[...nav.querySelectorAll('[data-customer-route]')].find(b=>b.dataset.customerRoute===focused);target?.focus({preventScroll:true});}
 }
 sync();return {sync,close};
}
