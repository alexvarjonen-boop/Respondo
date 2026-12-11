// Customer workspace only. Navigation delegates to existing authenticated route handlers.
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
export const customerNavGroups=Object.freeze([
 {id:'overview',names:['Yleiskatsaus','Översikt','Overview'],keys:['overview','metrics']},
 {id:'bot',names:['Botti','Botten','Assistant'],keys:['bot','setup','knowledge','unanswered','imported-information','tools/docs','tools/quality','install']},
 {id:'customers',names:['Asiakkaat','Kunder','Customers'],keys:['leads','conversations','live-inbox','support-team','tools/contacts','tools/inbox','tools/tickets']},
 {id:'sales',names:['Myynti ja työt','Försäljning och jobb','Sales & work'],keys:['actions2','quote-engine','tools/quotes','tools/calendar','tools/tasks','tools/orders','tools/rules','tools/flows','tools/insights']},
 {id:'settings',names:['Asetukset','Inställningar','Settings'],keys:['settings','booking-calendar','crm-integration','business-integrations','commerce-integration','stripe-connect','meta-native-connections','tools/helpdesk','billing','workspaces','account-security']}
]);
const paths={overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',bot:'M4 5h16v12H9l-5 4z M8 10h8 M8 13h5',customers:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21v-2a8 8 0 0 1 16 0v2',sales:'M3 18l6-6 4 4 8-10 M15 6h6v6',settings:'M12 3v3 M12 18v3 M3 12h3 M18 12h3 M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'};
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
  const used=new Set();
  for(const group of customerNavGroups){
   const section=el('section','rs-customer-group'),label=el('h2','rs-customer-group-title',translate(...group.names));section.append(label);
   for(const k of group.keys){const entry=entries.get(k);if(k!=='overview'&&(!entry||!isAvailable(entry)))continue;
    const b=el('button','rs-customer-link');b.type='button';b.dataset.customerRoute=k;b.append(glyph(group.id),el('span','',k==='overview'?translate('Dashboard','Översikt','Dashboard'):translate(...entry[0])));if(k===key)b.setAttribute('aria-current','page');b.onclick=()=>{close();navigate(k);};section.append(b);used.add(k);}
   if(section.childElementCount>1)nav.append(section);
  }
  // Future catalog entries remain reachable without a sidebar rewrite.
  const other=el('section','rs-customer-group');other.append(el('h2','rs-customer-group-title',translate('Muut työkalut','Övriga verktyg','Other tools')));
  for(const [k,entry] of entries){if(used.has(k)||!isAvailable(entry))continue;const b=el('button','rs-customer-link',translate(...entry[0]));b.type='button';b.dataset.customerRoute=k;if(k===key)b.setAttribute('aria-current','page');b.onclick=()=>{close();navigate(k);};other.append(b);}
  if(other.childElementCount>1)nav.append(other);
  nav.scrollTop=scroll;if(focused){const target=[...nav.querySelectorAll('[data-customer-route]')].find(b=>b.dataset.customerRoute===focused);target?.focus({preventScroll:true});}
 }
 sync();return {sync,close};
}
