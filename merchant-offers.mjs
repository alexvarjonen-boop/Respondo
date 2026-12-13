export function approvedCodes(input) {
  if(typeof input!=='string'||input.length>800) throw new Error('Invalid code list');
  const list=[...new Set(input.split(/[,\s]+/).filter(Boolean))];
  if(list.length>10||list.some(code=>!/^[-A-Za-z0-9_]{1,64}$/.test(code))) throw new Error('Invalid code list');
  return list;
}
export const asksForCode = message => /alennuskood|alekood|tarjouskood|rabattkod|kampanjkod|discount code|promo code|coupon code/i.test(message);
export async function verifiedOffer(tenant, page, lookup) {
  if(tenant.ecommerce_provider!=='shopify')return null;
  const codes=approvedCodes((tenant.shopify_public_codes||[]).join(','));
  if(!codes.length)return null;
  let handle='';
  try { const u=new URL(page); if([new URL(tenant.website).hostname,tenant.shopify_shop_domain].includes(u.hostname))
    handle=u.pathname.match(/\/products\/([\w-]+)\/?$/)?.[1]||''; } catch {}
  const vars=Object.fromEntries(codes.map((c,i)=>['c'+i,c]));
  const fields=codes.map((_,i)=>'d'+i+':codeDiscountNodeByCode(code:$c'+i+'){codeDiscount{__typename ... on DiscountCodeBasic{ status context{__typename} minimumRequirement{__typename} usageLimit appliesOncePerCustomer customerGets{appliesOnOneTimePurchase items{__typename ... on DiscountProducts{products(first:100){nodes{handle}}}} value{__typename ... on DiscountPercentage{percentage}}}}}}');
  const results=await lookup(tenant,'query Offers('+codes.map((_,i)=>'$c'+i+':String!').join(',')+'){'+fields.join(' ')+'}',vars);
  let best=null;
  codes.forEach((code,i)=>{
    const d=results?.['d'+i]?.codeDiscount, g=d?.customerGets, items=g?.items;
    if(d?.__typename!=='DiscountCodeBasic'||d.status!=='ACTIVE'||d.context?.__typename!=='DiscountBuyerSelectionAll'||d.minimumRequirement!==null||d.usageLimit!==null||d.appliesOncePerCustomer!==false||g?.appliesOnOneTimePurchase!==true)return;
    if(items?.__typename!=='AllDiscountItems'&&!(handle&&items?.__typename==='DiscountProducts'&&items.products?.nodes?.some(p=>p.handle===handle)))return;
    const pct=g.value?.percentage;
    if(g.value?.__typename==='DiscountPercentage'&&typeof pct==='number'&&pct>0&&pct<=1&&(!best||pct>best.pct))best={code,pct};
  });
  return best;
}
export function offerReply(offer,lang){
  if(!offer)return ({fi:'En voi vahvistaa tähän ostokseen sopivaa alennuskoodia.',sv:'Jag kan inte bekräfta en rabattkod för det här köpet.',en:'I can’t confirm a discount code for this purchase.'})[lang];
  return ({fi:'Voit kokeilla koodia CODE kertatilaukseen. Lopullinen alennus näkyy kassalla.',sv:'Du kan prova koden CODE vid ett engångsköp. Den slutliga rabatten visas i kassan.',en:'Try CODE on a one-time purchase. Checkout confirms the final discount.'})[lang].replace('CODE',offer.code);
}
