import { SALES_GROUPS, salesHref, salesRoute, canAccessSalesRoute } from './sales-routes.js?v=20261216-admin-commissions-v1';
import { PageHeader } from './sales-ui.js';

const ns='http://www.w3.org/2000/svg';
const glyphs={
  dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  search:'M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16 M17 17l4 4',
  pipeline:'M4 4h16v16H4z M10 4v16 M15 4v16',
  phone:'M7 3H4a1 1 0 0 0-1 1c0 9 8 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2c-4-2-5-3-7-7l2-2z',
  sparkle:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z',
  building:'M3 21h18 M5 21V3h10v18 M15 9h4v12 M8 7h3 M8 11h3 M8 15h3',
  plus:'M12 5v14 M5 12h14',
  mail:'M3 5h18v14H3z M3 6l9 7 9-7',
  wallet:'M3 6h18v14H3z M3 6l15-3v3 M15 11h6v5h-6z',
  tag:'M3 3h8l10 10-8 8L3 11z M7 7h.01',
  message:'M4 4h16v13H9l-5 4z M8 9h8 M8 13h5',
  star:'m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z',
  folder:'M3 6h7l2 3h9v11H3z',
  checklist:'M5 3h14v18H5z M8 8l1 1 2-2 M13 8h3 M8 14l1 1 2-2 M13 14h3',
  chart:'M3 3v18h18 M7 17v-5 M12 17V8 M17 17V4',
  users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M22 21v-2a4 4 0 0 0-3-3.87 M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M16 3.13a4 4 0 0 1 0 7.75',
  book:'M4 3h7a2 2 0 0 1 2 2v16H6a2 2 0 0 1-2-2z M13 5a2 2 0 0 1 2-2h5v16h-5a2 2 0 0 0-2 2',
  settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2',
  logout:'M10 3H4v18h6 M9 12h12 M17 8l4 4-4 4'
};
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
function icon(name){
  const svg=document.createElementNS(ns,'svg');
  for(const [key,value] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.6','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false'}))svg.setAttribute(key,value);
  const p=document.createElementNS(ns,'path');p.setAttribute('d',glyphs[name]||glyphs.dashboard);svg.append(p);return svg;
}
export function mountSalesNavigation({container,onNavigate,onSignOut}) {
  const nav=el('aside','sales-sidebar');
  const brand=el('div','sales-shell-brand');
  const logo=el('img');logo.src='/respondo-approved-arrow-20261012.png';logo.alt='';logo.width=32;logo.height=32;
  const word=el('div','sales-shell-wordmark','Respondo');word.append(el('span','sales-shell-accent',' Sales'));
  brand.append(logo,word);
  const tagline=el('div','eyebrow sales-shell-tagline','Prospect to paid subscription');
  const links=el('nav','sales-shell-nav');links.setAttribute('aria-label','Sales navigation');
  for(const group of SALES_GROUPS){
    const block=el('div','sales-nav-group');block.append(el('div','eyebrow sales-nav-label',group.label));
    for(const route of group.items){
      const a=el('a','sales-nav-link');a.href=salesHref(route.path);a.dataset.route=route.path;a.append(icon(route.icon),el('span','',route.path==='/pipeline'?'Companies':route.label));
      a.addEventListener('click',event=>{if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();onNavigate(route.path);});
      if(route.role)a.style.display='none';
      block.append(a);
    }
    links.append(block);
  }
  const footer=el('div','sales-shell-footer');
  const logout=el('button','sales-shell-logout');logout.type='button';logout.append(icon('logout'),el('span','','Kirjaudu ulos'));logout.addEventListener('click',onSignOut);
  const ownerCenter=el('a','sales-nav-link');ownerCenter.href='/owner';ownerCenter.hidden=true;ownerCenter.style.display='none';ownerCenter.append(icon('dashboard'),el('span','','Respondo Owner'));
  footer.append(ownerCenter,logout);nav.append(brand,tagline,links,footer);container.append(nav);
  const setActive=path=>{
    for(const a of links.querySelectorAll('a')){
      if(a.dataset.route===path)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    }
    const a=links.querySelector('[aria-current="page"]');
    if(a&&window.matchMedia('(max-width: 899px)').matches) {
      // Scroll only the horizontal strip, not the page.
      const bounds=links.getBoundingClientRect(), item=a.getBoundingClientRect();
      if(item.left<bounds.left)links.scrollLeft+=item.left-bounds.left-12;
      else if(item.right>bounds.right)links.scrollLeft+=item.right-bounds.right+12;
    }
  };
  const setRole=me=>{
    ownerCenter.hidden=!me?.admin;ownerCenter.style.display=me?.admin?'':'none';
    for(const a of links.querySelectorAll('a')){
      const route=salesRoute(a.getAttribute('href'));
      a.style.display=canAccessSalesRoute(route,me)?'':'none';
    }
  };
  return {setActive,setRole};
}
export function renderRouteHeader(container,route) {
  container.replaceChildren(PageHeader({title:route.label}));
}
