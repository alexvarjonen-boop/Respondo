// Live inventory is a read-only, tenant-scoped provider operation.
// Never send customer text to the provider, infer stock from old catalog data,
// expose unpublished items, or treat a failed request as an out-of-stock item.
import {canonicalCatalogProductPath,extractCustomerProductUrl} from './product-url-match.mjs';
const fold=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const stock=/\b(?:varastossa|varastosaldo\w*|saatavilla|saatavuus\w*|in stock|stock|availability|available|lager|lagerstatus|tillganglig\w*)\b/;
const local=/\b(?:myymala\w*|toimipiste\w*|butik\w*|store location|physical store|branch)\b/;
const mixed=/\b(?:price|cost|hinta\w*|maksaa|pris|kostar|shipping|delivery|toimitus\w*|leverans\w*|return\w*|palautus\w*)\b/;
const identity=v=>fold(v).replace(/[^a-z0-9]+/g,' ').trim();
const handle=v=>/^[a-z0-9][a-z0-9_-]{0,199}$/i.test(v||'')?v:null;
export function liveInventoryTarget({provider,rows,selected,message,pageContext,parseProduct}={}){
 const q=fold(message);
 if(!['shopify','woocommerce'].includes(provider)||!stock.test(q)||local.test(q)||mixed.test(q)||typeof parseProduct!=='function')return null;
 const approved=(Array.isArray(rows)?rows:[]).filter(r=>r?.approved===true&&r.id);
 const chosen=new Set((Array.isArray(selected)?selected:[]).map(r=>r?.id));
 const link=extractCustomerProductUrl(message);
 const context=canonicalCatalogProductPath(pageContext?.url);
 const ref=/\b(?:this product|this item|tama tuote|tata tuotetta|tata tuotetta|den har produkten|denna produkt)\b/.test(q);
 const candidates=[];
 for(const row of approved){
  const p=parseProduct(row);
  if(!p?.name||!p.url)continue;
  const path=canonicalCatalogProductPath(p.url);
  if(!path)continue;
  const exact=identity(p.name);
  const named=exact.length>=4&&(' '+identity(message)+' ').includes(' '+exact+' ');
  if(link?path!==canonicalCatalogProductPath(link):ref&&context?path!==context:!named&&!chosen.has(row.id))continue;
  let u;try{u=new URL(p.url);}catch{continue}
  const bits=u.pathname.split('/').filter(Boolean);
  const slug=handle(bits.at(-1));
  if(!slug||(provider==='shopify'&&bits.at(-2)!=='products'))continue;
  // A variant specified in the URL or in the question needs an explicit
  // variant mapping; never turn a product-level result into a variant claim.
  if(u.searchParams.has('variant')||link?.searchParams.has('variant')||/\b(?:size|colour|color|koko|vari|storlek|farg|variant)\b/.test(q))continue;
  candidates.push({row,product:p,slug,path});
 }
 const paths=new Set(candidates.map(x=>x.path));
 return paths.size===1?candidates[0]:null;
}
export function normalizeShopifyStock(data,target){
 const p=data?.product;
 if(!p||p.status!=='ACTIVE'||p.handle!==target.slug||identity(p.title)!==identity(target.product.name)||!p.onlineStoreUrl)return null;
 const variants=p.variants?.nodes;
 if(!Array.isArray(variants)||!variants.length||p.variants?.pageInfo?.hasNextPage||variants.some(v=>typeof v.availableForSale!=='boolean'))return null;
 const available=variants.filter(v=>v.availableForSale);
 if(!available.length)return 'unavailable';
 if(available.length!==variants.length)return 'mixed';
 if(available.every(v=>Number.isSafeInteger(v.inventoryQuantity)&&v.inventoryQuantity>0))return 'in';
 return 'orderable';
}
export function normalizeWooStock(data,target){
 if(!Array.isArray(data))return null;
 const exact=data.filter(p=>p?.slug===target.slug&&p.status==='publish'&&p.catalog_visibility!=='hidden'&&identity(p.name)===identity(target.product.name)&&canonicalCatalogProductPath(p.permalink)===target.path);
 if(exact.length!==1)return null;
 const p=exact[0];
 if(p.type!=='simple'||p.purchasable!==true&&p.stock_status!=='outofstock')return null;
 return ({instock:'in',outofstock:'unavailable',onbackorder:'orderable'})[p.stock_status]||null;
}
export async function readLiveInventory({target,tenant,shopify,woo,lang='fi'}={}){
 if(!target)return null;
 let state;
 try{
  if(tenant?.ecommerce_provider==='shopify'){
   const data=await shopify(tenant,`query RespondoLiveStock($identifier:ProductIdentifierInput!){product:productByIdentifier(identifier:$identifier){title handle status onlineStoreUrl variants(first:100){nodes{availableForSale inventoryQuantity} pageInfo{hasNextPage}}}}`,{identifier:{handle:target.slug}});
   state=normalizeShopifyStock(data,target);
  }else if(tenant?.ecommerce_provider==='woocommerce'){
   state=normalizeWooStock(await woo(tenant,'products',{slug:target.slug,per_page:3,status:'publish'}),target);
  }
 }catch{return null;}
 if(!state)return null;
 const t={
  fi:{in:'on varastossa',unavailable:'ei ole tällä hetkellä tilattavissa',mixed:'on tilattavissa vain osassa vaihtoehdoista',orderable:'on tilattavissa, mutta varastosaldoa ei voida vahvistaa'},
  sv:{in:'finns i lager',unavailable:'kan inte beställas just nu',mixed:'kan beställas i vissa varianter',orderable:'kan beställas, men lagersaldot kan inte bekräftas'},
  en:{in:'is in stock',unavailable:'is currently unavailable to order',mixed:'is available in some variants only',orderable:'can be ordered, but stock quantity cannot be confirmed'}
 };
 const l=Object.hasOwn(t,lang)?lang:'fi';
 const prefix={fi:'Verkkokaupan juuri tarkistetun tiedon mukaan',sv:'Enligt den nyss kontrollerade butiksinformationen',en:'According to the store data checked just now'};
 return {answer:prefix[l]+' '+target.product.name+' '+t[l][state]+'.',intent:'Tuotteet',confidence:0.99,handoff:false,sourceIds:[target.row.id],selected:[target.row],liveInventory:{provider:tenant.ecommerce_provider,state,checkedAt:new Date().toISOString()}};
}
