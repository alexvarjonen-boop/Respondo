// Tenant-specific opt-in, public-source boundaries and bounded fair-use admission.
export const LOCAL_AI_CONSENT_VERSION='owner-mac-public-v1';
export const LOCAL_AI_DISABLED_VERSION='owner-mac-disabled-v1';
// Default mode uses approved public company facts and a fixed synthetic prompt.
// This does not grant consent to send a visitor's message or conversation history.
export function tenantPublicHybridEnabled(tenant){
  return Boolean(tenant?.id && tenant.local_ai_consent_version!==LOCAL_AI_DISABLED_VERSION);
}
// Broad informational benefit questions are not requests to transact.
// Default automatic processing may use a fixed service prompt only.
export function publicServiceBenefitQuestion(message){
  const q=String(message||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  if(!q||q.length>240||/[@\d]|https?:|www\.|[\r\n]/.test(q))return false;
  if(/(?:hinta|maksa|kustan|tarjou|tilaa|tila[un]|varaa|vara[un]|saatavu|huomen|tanaan|takuu|palaut|toimitus|osoite|yhteys|price|cost|quote|book|order|available|refund|warranty|delivery|contact|address|pris|kost|offert|boka|bestall|ledig|garanti|leverans|kontakt)/.test(q))return false;
  return /^(?:(?:miten|kuinka)\s+(?:teidan|teijan|teijan|te[ij]an|teidan)\s+.{0,60}(?:palvel|botti|yritys).{0,80}(?:helpot|autta|hyodyt)|(?:miten|kuinka)\s+(?:teidan|teijan)\s+(?:muuttopalvel|palvel)\w*\s+(?:toimi|helpot|autta)|(?:how)\s+(?:does|do|would|can)\s+your\s+.{0,60}(?:service|company|bot).{0,80}(?:help|benefit|make|work)|hur\s+(?:kan|hjalper|underlattar|fungerar)\s+.{0,70}(?:tjanst|flytt|foretag|bot).{0,80}|(?:mita|millaisia)\s+(?:te\s+)?palvelu\w*\s+tarjoa\w*|what services do you offer|vilka tjanster erbjuder ni)/.test(q);
}
export function publicServiceCompositionQuestion(lang,benefit=false,focused=false){
  if(focused)return lang==='en'?'What practical help do you offer with this service?':lang==='sv'?'Vad kan ni hjälpa till med inom den här tjänsten?':'Mitä tässä palvelussa käytännössä tehdään?';
  if(benefit)return lang==='en'?'How do your services help the customer in practice?':lang==='sv'?'Hur hjälper era tjänster kunden i praktiken?':'Miten palvelunne auttaa asiakasta käytännössä?';
  return lang==='en'?'What services do you offer?':lang==='sv'?'Vilka tjänster erbjuder ni?':'Mitä palveluita tarjoatte?';
}
export function tenantLocalAiEnabled(tenant) {
  return Boolean(tenant?.id && tenant.local_ai_consent_version===LOCAL_AI_CONSENT_VERSION && tenant.local_ai_accepted_at);
}
export function localAiConsentRequest(body) {
  if(typeof body?.enabled!=='boolean'||typeof body?.tenantId!=='string'||!body.tenantId.trim()||body.tenantId.length>128)return null;
  if(body.enabled && body.version!==LOCAL_AI_CONSENT_VERSION)return null;
  return {tenantId:body.tenantId,enabled:body.enabled,version:body.enabled?LOCAL_AI_CONSENT_VERSION:null};
}
export function publicTenantLocalAiRows(rows,tenantId) {
  const id=String(tenantId||'');
  if(!id)return [];
  return (Array.isArray(rows)?rows:[]).filter(row=>row && String(row.tenant_id||'')===id &&
    row.approved===true && row.source_type==='website' && /^https:\/\/[^/\s]+/i.test(String(row.source_url||'')));
}
// Conservative screen, not an anonymization guarantee. No customer files,
// contact forms, order references or unfiltered history belong on the Mac.
export function tenantLocalAiQuestionSafe(value) {
  const q=typeof value==='string'?value.trim():'';
  if(!q||q.length>280||/[@\d]|https?:|www\.|[\r\n]/iu.test(q))return false;
  return !/(?:nimeni|olen nimelt|my name|i am called|mitt namn|jag heter|osoitteeni|address|adress|henkilötunn|henkilotunn|salasana|password|lösenord|tilausnumero|order number|ordernummer|sairau|diagno|lääkity|medical|patient|sjukdom|personnummer|pankki|bankkonto|bank account|credit card|korttinumero|henkilötieto|personal data)/iu.test(q);
}
export function tenantLocalAiHistory(history) {
  return (Array.isArray(history)?history:[]).slice(-2).flatMap(turn=>{
    const question=String(turn?.question||turn?.user||turn?.message||'').trim();
    return tenantLocalAiQuestionSafe(question)?[{question}]:[];
  });
}
// One global job is already enforced by the bridge. This extra per-tenant
// budget prevents a single busy workspace from monopolizing the shared slot.
// Nothing queues: on rejection use the existing response engine immediately.
export function makeTenantLocalAiGate({now=Date.now,windowMs=20000,maxCalls=3,maxTenants=1000}={}) {
  const windows=new Map();
  return function reserve(tenantId) {
    const id=String(tenantId||'');if(!id)return false;
    const time=now();
    for(const [key,item] of windows)if(time-item.start>=windowMs)windows.delete(key);
    let item=windows.get(id);
    if(!item){if(windows.size>=maxTenants)return false;item={start:time,used:0};windows.set(id,item);}
    if(item.used>=maxCalls)return false;
    item.used++;
    return true;
  };
}
export const reserveTenantLocalAi=makeTenantLocalAiGate();
