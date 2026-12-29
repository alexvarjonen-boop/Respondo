// Anonymous demo composition is distinct from authenticated tenant AI.
import {makeTenantLocalAiGate,tenantLocalAiQuestionSafe} from './tenant-local-ai-policy.mjs';
function host(url){try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password?u.hostname.toLowerCase().replace(/^www\./,''):''}catch{return ''}}
export function verifiedDemoModelRows(rows,website){
 const domain=host(website);if(!domain)return [];
 return (Array.isArray(rows)?rows:[]).filter(row=>row?.source_type==='website'&&row.approved!==false&&/^demo-import-\d+$/.test(String(row.id))&&host(row.source_url)===domain).map(row=>({...row,approved:true}));
}
export function demoLocalAllowed({publicDemo,importId,website,rows,message}={}){
 return publicDemo===true&&typeof importId==='string'&&importId.length>0&&importId.length<=80&&tenantLocalAiQuestionSafe(message)&&verifiedDemoModelRows(rows,website).length>0;
}
// Only fixed text goes to the worker, never visitor wording, history or profile.
export function demoCompositionQuestion(lang,overview=false,catalog=false){
 if(catalog)return lang==='fi'?'Mitä tuotteita myytte?':lang==='sv'?'Vad säljer ni?':'What products do you sell?';
 if(overview)return lang==='fi'?'Mitä palveluita tarjoatte?':lang==='sv'?'Vilka tjänster erbjuder ni?':'What services do you offer?';
 return lang==='fi'?'Kerro tästä asiasta lyhyesti asiakkaalle.':lang==='sv'?'Berätta kort om detta för kunden.':'Explain this briefly to the customer.';
}
const reservePerImport=makeTenantLocalAiGate({windowMs:20000,maxCalls:3});
const reserveGlobal=makeTenantLocalAiGate({windowMs:20000,maxCalls:3});
export function reserveDemoLocalAi(id){return reservePerImport('demo:'+id)&&reserveGlobal('public-demo');}
