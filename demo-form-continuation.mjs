import {createCipheriv,createDecipheriv,createHash,createHmac,randomBytes} from 'node:crypto';
import {completeWebsiteForms,importedFormTurn} from './website-forms.mjs';
import {sitePair} from './quote-quality.mjs';
import {salesTurn,isDetailedQuote} from './sales-conversation.mjs';
import {industryIntakeKind} from './industry-intake.mjs';
import {usableWebsiteRow} from './website-knowledge.mjs';

// The browser holds only an opaque, short-lived continuation in memory.
// Never accept a schema from the browser or store a demo submission as a lead.
const fingerprint=schema=>createHash('sha256').update(JSON.stringify(schema)).digest('hex');
const keyFor=(secret,scope)=>createHmac('sha256',secret).update('demo-forms/v1/'+scope).digest();
const trustedServices=rows=>(Array.isArray(rows)?rows:[]).filter(row=>row?.source_type==='website'&&row.approved===true&&usableWebsiteRow(row)).slice(0,2000);
const salesSignature=rows=>fingerprint(rows.map(row=>[row.title,row.answer,row.source_url]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b))));
function seal(state,key,serviceRows){
 const {schema,...answers}=state;
 const iv=randomBytes(12);
 const cipher=createCipheriv('aes-256-gcm',key,iv);
 const encrypted=cipher.update(JSON.stringify({...answers,signature:state.salesPreview?salesSignature(serviceRows):fingerprint(schema)}),'utf8');
 return Buffer.concat([iv,encrypted,cipher.final(),cipher.getAuthTag()]).toString('base64url');
}
function open(token,key,rows,serviceRows,now){
 if(typeof token!=='string'||token.length>800000||!/^[A-Za-z0-9_-]+$/.test(token))return null;
 try{
  const data=Buffer.from(token,'base64url');
  if(data.length<29||data.toString('base64url')!==token)return null;
  const decipher=createDecipheriv('aes-256-gcm',key,data.subarray(0,12));
  decipher.setAuthTag(data.subarray(-16));
  const {signature,...state}=JSON.parse(Buffer.concat([decipher.update(data.subarray(12,-16)),decipher.final()]).toString('utf8'));
  if(!(state.expires>now))return null;
  if(state.salesPreview)return serviceRows.length&&signature===salesSignature(serviceRows)?state:null;
  const schema=completeWebsiteForms(rows).find(s=>fingerprint(s)===signature);
  return schema?{...state,schema}:null;
 }catch{return null;}
}
export function demoFormReply({scope,secret,token,message,lang='fi',rows,serviceRows=[],previous=null,ownerRule=null,now=Date.now()}){
 const key=scope&&secret?keyFor(secret,scope):null;
 let state=previous;
 serviceRows=trustedServices(serviceRows);
 const turn=text=>importedFormTurn({state,message:text,lang,rows,serviceRows,ownerRule,newId:'preview-form',preview:true,now});
 if(token){
  state=key&&open(token,key,rows,serviceRows,now);
  if(!state)return {answer:lang==='en'?'The form changed or expired. Please start again. Nothing was sent.':lang==='sv'?'Formuläret har ändrats eller gått ut. Börja om. Inget skickades.':'Lomake muuttui tai vanheni. Aloita pyyntö uudelleen. Mitään ei lähetetty.',formToken:null,language:lang};
 }
 // A real, complete imported form always takes precedence. If the site
 // offers services but no quote form, simulate the same sales intake used by
 // the installed widget. An anonymous demo cannot submit or notify anyone.
 const imported=state?.salesPreview?null:turn(message);
 if(imported?.answer){
  const active=imported.state?.importedForm&&imported.state.phase!=='done';
  return {answer:imported.answer,...(imported.teamPreview?{teamPreview:imported.teamPreview}:{}),...(imported.editChoices?{editChoices:imported.editChoices}:{}),...(imported.answerSource?{answerSource:imported.answerSource}:{}),...(imported.formChoices?{formChoices:imported.formChoices}:{}),...(imported.sideQuestion?{sideQuestion:true}:{}),formToken:active&&key?seal({...imported.state,expires:now+30*60*1000},key,serviceRows):null,language:imported.state?.lang||lang};
 }
 const intentOnly=String(message||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const informational=/^(?:miten|kuinka|mista|missa|mika|mitka|paljonko|onko|what|how|where|which|why|vad|hur|var|vilken)\b/.test(intentOnly);
 if(!key||!serviceRows.length||(!state?.salesPreview&&(informational||(industryIntakeKind(message)!=='quote'&&!isDetailedQuote(message)&&!sitePair(message)))))return null;
 const knowledge=serviceRows.map(row=>[row.title,row.answer].join(': '));
 const args={lang,ownerRule,knowledge,serviceKnowledge:serviceRows,newId:'preview-sales',now,simulation:true};
 let result=salesTurn({...args,state:state?.salesPreview?state:null,message});
 if(result?.state?.phase==='offer'&&!result.state.chooseSites&&!state?.salesPreview){
  // The visitor already explicitly requested a quote. No extra opt-in to
  // gathering details is needed; actual submission remains impossible.
  const offer=result.state;
  result=salesTurn({...args,state:offer,message:({fi:'kyllä',sv:'ja',en:'yes'})[lang]||'kyllä'});
 }
 if(!result?.answer&&!result?.append)return null;
 const active=result.state&&result.state.phase!=='done';
 return {answer:result.answer||result.append,...(result.teamPreview?{teamPreview:result.teamPreview}:{}),...(result.state?.phase==='confirm'&&!result.state.waitingRule&&!result.state.pendingAddon?{editChoices:result.state.editChoices}:{}),...(result.answerSource?{answerSource:result.answerSource}:{}),...(active&&result.state.phase==='collect'&&result.state.fields[result.state.index]==='photos'?{requestPhotos:true}:{}),...(result.sideQuestion?{sideQuestion:true}:{}),formToken:active?seal({...result.state,salesPreview:true,expires:now+30*60*1000},key,serviceRows):null,language:result.state?.lang||lang};
}
