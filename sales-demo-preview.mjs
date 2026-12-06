import {summarizeInstantDemoHtml} from './instant-website-demo.mjs';
// Private seller preview from the already fetched public homepage only.
// No extra network requests, tenant data, lead capture or automated actions.
export function buildSalesDemo(html, inspection={}){
 if(inspection.reachable!==true||inspection.redirected===true)return null;
 try{
  const url=new URL(inspection.source);
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password)return null;
  const snapshot=summarizeInstantDemoHtml(html,url.href);
  const items=[];
  const add=(id,question,answer,source=null)=>items.push({id,question,answer,source});
  add('about','Mitä yritys tarjoaa?',snapshot.description?'Etusivun julkinen kuvaus: '+snapshot.description:'Tarkistetulta etusivulta ei löytynyt riittävää kuvausta.',snapshot.description?url.href:null);
  const contacts=[...(inspection.emails||[]),...(inspection.phones||[])].filter(item=>{
   try{const source=new URL(item.source);return ['http:','https:'].includes(source.protocol)&&!source.username&&!source.password&&source.hostname.replace(/^www\./,'')===url.hostname.replace(/^www\./,'')&&typeof item.value==='string'&&item.value.length<=120&&/^(?:\+?[0-9]{6,15}|[a-z0-9._-]+@[a-z0-9.-]+\.[a-z]{2,})$/i.test(item.value);}catch{return false;}
  });
  const first=contacts[0];
  add('contact','Miten saan yhteyttä?',first?'Sivulla ilmoitettu yhteystieto: '+first.value:'Tarkistetuilta sivuilta ei löytynyt varmennettavaa yhteystietolinkkiä.',first?.source||null);
  add('price','Mitä palvelu maksaa?','Hintaa ei ole varmennettu tässä esikatselussa.');
  add('booking','Voinko varata ajan?','Saatavuutta ei ole varmennettu eikä esikatselu tee varauksia.');
  return {title:snapshot.title,items,limitedPreview:true,fullWebsiteImported:false,actionsEnabled:false};
 }catch{return null;}
}
