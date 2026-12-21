const fold=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
export function returnRequest(message){
 return /\b(?:haluan palauttaa|haluaisin palauttaa|aloita palautus|teen palautuksen|haluan tehda palautuksen|i (?:want|need|would like) to return|start (?:a |my )?return|jag vill returnera|jag vill lamna tillbaka|starta en retur)\b/.test(fold(message));
}
export function shipmentLinks(items){
 if(!Array.isArray(items))return [];
 return items.slice(0,5).map(x=>{
  let url='';
  try{const u=new URL(String(x?.url||''));if(u.protocol==='https:'&&!u.username&&!u.password)url=u.href;}catch{}
  return {company:String(x?.company||'').slice(0,100),number:String(x?.number||'').slice(0,120),url};
 }).filter(x=>x.url||x.number);
}
export function wooShipments(order){
 const meta=Array.isArray(order?.meta_data)?order.meta_data:[];
 const items=meta.find(x=>x.key==='_wc_shipment_tracking_items')?.value;
 return shipmentLinks(Array.isArray(items)?items.map(x=>({company:x.tracking_provider||x.custom_tracking_provider,number:x.tracking_number,url:x.custom_tracking_link})):[]);
}
