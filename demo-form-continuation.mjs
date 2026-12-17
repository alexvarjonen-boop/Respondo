import {createCipheriv,createDecipheriv,createHash,createHmac,randomBytes} from 'node:crypto';
import {completeWebsiteForms,importedFormTurn} from './website-forms.mjs';

// The browser holds only an opaque, short-lived continuation in memory.
// Never accept a schema from the browser or store a demo submission as a lead.
const fingerprint=schema=>createHash('sha256').update(JSON.stringify(schema)).digest('hex');
const keyFor=(secret,scope)=>createHmac('sha256',secret).update('demo-forms/v1/'+scope).digest();
function seal(state,key){
 const {schema,...answers}=state;
 const iv=randomBytes(12);
 const cipher=createCipheriv('aes-256-gcm',key,iv);
 const encrypted=cipher.update(JSON.stringify({...answers,signature:fingerprint(schema)}),'utf8');
 return Buffer.concat([iv,encrypted,cipher.final(),cipher.getAuthTag()]).toString('base64url');
}
function open(token,key,rows,now){
 if(typeof token!=='string'||token.length>800000||!/^[A-Za-z0-9_-]+$/.test(token))return null;
 try{
  const data=Buffer.from(token,'base64url');
  if(data.length<29||data.toString('base64url')!==token)return null;
  const decipher=createDecipheriv('aes-256-gcm',key,data.subarray(0,12));
  decipher.setAuthTag(data.subarray(-16));
  const {signature,...state}=JSON.parse(Buffer.concat([decipher.update(data.subarray(12,-16)),decipher.final()]).toString('utf8'));
  if(!(state.expires>now))return null;
  const schema=completeWebsiteForms(rows).find(s=>fingerprint(s)===signature);
  return schema?{...state,schema}:null;
 }catch{return null;}
}
export function demoFormReply({scope,secret,token,message,lang='fi',rows,history=[],now=Date.now()}){
 const key=scope&&secret?keyFor(secret,scope):null;
 let state=null;
 const turn=text=>importedFormTurn({state,message:text,lang,rows,newId:'preview-form',preview:true,now});
 if(token){
  state=key&&open(token,key,rows,now);
  if(!state)return {answer:lang==='en'?'The form changed or expired. Please start again. Nothing was sent.':lang==='sv'?'Formuläret har ändrats eller gått ut. Börja om. Inget skickades.':'Lomake muuttui tai vanheni. Aloita pyyntö uudelleen. Mitään ei lähetetty.',formToken:null,language:lang};
 }else if(history.length){
  // Compatibility with old preview clients and dashboard sessions.
  for(const entry of history.slice(-90))state=turn(String(entry?.question||'').slice(0,1200))?.state||null;
 }
 const result=turn(message);
 if(!result?.answer)return null;
 const active=result.state?.importedForm&&result.state.phase!=='done';
 return {answer:result.answer,formToken:active&&key?seal({...result.state,expires:now+30*60*1000},key):null,language:result.state?.lang||lang};
}
