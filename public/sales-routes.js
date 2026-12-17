/* Respondo Sales routes are relative to /sales, never to the public site. */
export const SALES_BASE = '/sales';
const group = (label, items) => Object.freeze({label, items:Object.freeze(items.map(([path,label,icon,view,role])=>Object.freeze({path,label,icon,view,role})))});
export const SALES_GROUPS = Object.freeze([
  group('Daily', [
    ['/','Dashboard','dashboard','overview'],
    ['/find-leads','Find leads','search','discovery'],
    ['/pipeline','Pipeline','pipeline','companies'],
    ['/call-queue','Call queue','phone'],
    ['/assistant','Assistant','sparkle']
  ]),
  group('Voice', [
    ['/my-agency','Brand & voice','building'],
    ['/create','Create','plus'],
    ['/outreach','Outreach library','mail']
  ]),
  group('Sell', [
    ['/sales','Sales','wallet','growth'],
    ['/offers','Offer hub','tag'],
    ['/objections','Objections','message'],
    ['/testimonials','Testimonials','star']
  ]),
  group('Myyntitiimi', [
    ['/sellers','Myyjät','users','sellers','admin'],
    ['/materials','Myyntimateriaalit','book','materials'],
    ['/training','Perehdytys','checklist','training'],
    ['/commissions','Provisiot','wallet','commissions','admin'],
    ['/tools','Myynnin työkalut','chart','growth'],
    ['/settings','Omat asetukset','settings','settings','seller']
  ]),
  group('Customer setup', [
    ['/projects','Customer setup','folder'],
    ['/qa','Assistant QA','checklist'],
    ['/performance','Performance','chart']
  ])
]);
export const SALES_ROUTES = Object.freeze(SALES_GROUPS.flatMap(g=>g.items));
export function salesHref(path) {
  if (!SALES_ROUTES.some(r=>r.path===path)) throw new TypeError('Unknown Sales route');
  return path==='/' ? SALES_BASE : SALES_BASE+path;
}
export function salesRoute(pathname) {
  const clean=String(pathname).replace(/\/+$/,'');
  if (clean===SALES_BASE) return SALES_ROUTES[0];
  return SALES_ROUTES.find(r=>r.path!=='/' && SALES_BASE+r.path===clean) || null;
}

// Keep role-specific links hidden and reject direct access to restricted views.
export function canAccessSalesRoute(route,me) {
  return Boolean(route && me && (!route.role || (route.role==='admin' ? me.admin===true : me.admin===false)));
}
