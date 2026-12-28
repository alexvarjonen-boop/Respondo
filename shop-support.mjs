const fold=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
// Evaluate independent requests separately so a condition on one clause does
// not suppress an explicit action in the next.
function clauses(message){
 return fold(message).replace(/[’‘]/g,"'").split(/[.!?;\n]+|\s+(?:mutta|but|men)\s+/).map(s=>s.trim()).filter(Boolean);
}
export function returnRequest(message){
 return clauses(message).some(part=>{
  if(/\b(?:jos|mikali|if|om|en halua|don't want|do not want|vill inte)\b/.test(part))return false;
  return /\b(?:halu(?:a(?:n|isin)|isin)|tahdon)\s+(?:(?:myos|viel[aä])\s+)?palauttaa\b|\b(?:aloita palautus|teen palautuksen|haluan tehda palautuksen|voitteko aloittaa palautuksen|please start (?:a |my )?return|i (?:also )?(?:want|need|would like) to return|i'd like to return|start (?:a |my )?return|jag vill (?:ocksa )?(?:returnera|lamna tillbaka)|jag skulle vilja returnera|starta en retur)\b/.test(part);
 });
}
export function personalShipmentQuestion(message){
 return clauses(message).some(part=>/\b(?:missa(?:han)? (?:mun |minun |meidan )?(?:paketti(?:ni)?|tilaus|tilaukseni|lahetys)(?: on)?|milloin (?:mun |minun )?(?:paketti(?:ni)?|tilaukseni) (?:tulee|saapuu)|missas (?:se |mun )?paketti(?:ni)?|missa (?:se )?mun paketti menee|where(?:'s| is) (?:my|our) (?:order|package|parcel)|track my (?:order|package|parcel)|var (?:ar|finns) (?:mitt paket|min (?:order|bestallning))|spara (?:mitt paket|min bestallning))\b/.test(part));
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
