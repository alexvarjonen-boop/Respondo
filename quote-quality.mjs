import {conversationClosed} from './service-followups.mjs';
import {detectCustomerQuestionLanguage} from './question-language.mjs';
import {supportPurpose} from './support-routing.mjs';
import {isIntakeSideQuestion} from './intake-interruption.mjs';
import {ruleFor,noteLines} from './intake-details.mjs';
const fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const localized=(lang,fi,sv,en)=>({fi,sv,en}[lang]||fi);
export function priceQuestion(text){return /^(?:(?:hei|moi|hi|hej)[ ,!]+)?(?:paljonko|mita maksaa|mika on (?:.*hinta|minimiveloitus|vahimmaisveloitus)|how much|what(?:'s| is) (?:the |your )?(?:price|minimum charge|minimum fee)|vad kostar|hur mycket)\b/i.test(fold(text));}
const fee=/\b(?:minimiveloitus|vahimmaisveloitus|minimum (?:fee|charge)|minimidebitering)\s*(?::|on|is|ar)?\s*(\d+(?:[.,]\d{1,2})?)\s*(?:€|eur)/i;
export function minimumFees(rows){
 return (rows||[]).flatMap(r=>{
  if(r.approved===false||r.refresh_pending||Number(r.link_status)>=400||!/^https?:\/\//i.test(r.source_url||''))return [];
  const text=[r.title,r.answer].join(': '),m=fold(text).match(fee);
  return m?[{amount:Number(m[1].replace(',','.')),url:r.source_url,excerpt:text.slice(Math.max(0,m.index-30),m.index+m[0].length+90)}]:[];
 });
}
export function servicePriceReply(message,rows,policy={},lang='fi'){
 if(!priceQuestion(message))return null;
 const t=(fi,sv,en)=>localized(lang,fi,sv,en);
 const confirmed=(rows||[]).filter(r=>r.source_type==='owner_price'&&r.approved===true&&typeof r.keywords?.[0]==='string'&&fold(message).includes(fold(r.keywords[0]))).sort((a,b)=>Date.parse(b.verified_at)-Date.parse(a.verified_at));
 if(policy.prices!=='review'&&confirmed.length&&new Set(confirmed.map(r=>r.title)).size===1)return {answer:confirmed[0].answer};
 const ask=t('Haluatko, että teemme tarjouksen?','Vill du be om en offert?','Would you like us to prepare a quote?');
 const fees=minimumFees(rows),isMin=/minimiveloitus|vahimmaisveloitus|minimum (?:fee|charge)|minimidebitering/.test(fold(message));
 if(isMin&&policy.prices!=='review'&&policy.minimum!=null&&Number.isFinite(policy.minimum))return {answer:t('Vahvistettu minimiveloituksemme on ','Vår bekräftade minimidebitering är ','Our confirmed minimum charge is ')+policy.minimum+' €.'};
 if(isMin&&new Set(fees.map(f=>f.amount)).size>1)return {answer:t('Tarkistamme minimiveloituksen ennen hinnan vahvistamista.','Vi kontrollerar minimidebiteringen innan priset bekräftas.','We will verify the minimum charge before confirming a price.')+' '+ask};
 if(isMin&&fees.length&&new Set(fees.map(f=>f.amount)).size===1&&policy.prices!=='review')return {answer:fees[0].excerpt,answerSource:{url:fees[0].url,excerpt:fees[0].excerpt}};
 const terms=(fold(message).match(/[a-z]{4,}/g)||[]).filter(w=>!['much','does','cost','price','paljonko','maksaa','hinta','kostar','mycket','minimum','charge','what','your','does','would','miten','mika','kuinka','myos','taman','this','that','from','with'].includes(w)).map(w=>w.slice(0,4));
 const services=(rows||[]).filter(r=>r.approved!==false&&!r.refresh_pending&&/palvel|service|tjanst|hinna|pric|pris/.test(fold([r.title,r.category].join(' ')))&&terms.some(w=>fold([r.title,r.answer].join(' ')).includes(w)));
 if(!services.length&&!isMin&&policy.prices!=='review')return null;
 const lines=services.flatMap(r=>String(r.answer||'').replace(/([;\n])\s*(?=(?:matkakulut|matkakulu|kilometrikorvaus|travel (?:fees?|costs?)|resekostnad|moms|alv|vat)\b)/gi, ', ').split(/[\n;]/).filter(s=>s.length<=380&&/\d\s*(?:€|eur)/i.test(s)&&terms.length>0&&terms.every(w=>fold(s+' '+r.title).includes(w))).map(s=>({s,r})));
 if(policy.prices!=='review'&&lines.length&&new Set(lines.map(x=>x.s.trim())).size===1&&!(new Set(fees.map(f=>f.amount)).size>1&&fee.test(fold(lines[0].s))))return {answer:lines[0].s.trim(),answerSource:{url:lines[0].r.source_url,excerpt:lines[0].s}};
 return {answer:t('Vahvistamme hinnan kohteen tietojen perusteella.','Vi bekräftar priset utifrån uppgifterna om objektet.','We confirm the price after reviewing the job details.')+' '+ask};
}
export function datedPreference(raw,now=Date.now()){
 const weekdays=['sunnuntai sunday söndag','maanantai monday måndag','tiistai tuesday tisdag','keskiviikko wednesday onsdag','torstai thursday torsdag','perjantai friday fredag','lauantai saturday lördag'];
 const today=new Date(new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Helsinki',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)+'T12:00:00Z');
 const tomorrow=new Date(today);tomorrow.setUTCDate(tomorrow.getUTCDate()+1);
 const withDay=String(raw||'').replace(/\b(tänään|huomenna|tomorrow|today|idag|i dag|imorgon|i morgon)\b(?!\s*\()/gi,word=>{
  const d=/huomenna|tomorrow|morgon/i.test(word)?tomorrow:today;
  return word+' ('+d.getUTCDate()+'.'+(d.getUTCMonth()+1)+'.'+d.getUTCFullYear()+')';
 });
 return withDay.replace(/\b(?:(ensi|next|nästa)\s+)?(sunnuntai|maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunday|monday|tuesday|wednesday|thursday|friday|saturday|söndag|måndag|tisdag|onsdag|torsdag|fredag|lördag)(na|lle)?\b(?!\s*\()/gi,(match,next,day)=>{
  const d=new Date(today),offset=(weekdays.findIndex(days=>days.split(' ').includes(day.toLowerCase()))-today.getUTCDay()+7)%7;
  d.setUTCDate(d.getUTCDate()+(offset||7));return match+' ('+d.getUTCDate()+'.'+(d.getUTCMonth()+1)+'.'+d.getUTCFullYear()+')';
 });
}
export function scopeChange(raw){
 const m=String(raw).trim().match(/^(?:jätetään|jätä|poista|remove|ta bort)\s+(.+?)(?:\s+(?:sittenkin\s+)?pois)?[.!]?$/iu);
 return m?m[1].trim():null;
}
export function sameWork(a,b){
 const stem=v=>fold(v).replace(/^(?:myos|also|aven)\s+/,'').split(/\s/)[0]?.slice(0,4);
 return !!stem(a)&&stem(a).length===4&&stem(a)===stem(b);
}
export function sitePair(raw){
 const parts=String(raw).trim().split(/\s+(?:ja|and|och)\s+(?=(?:mokille|mökille|kotiin|toiseen kohteeseen|at (?:the |our )?(?:cottage|other site)|till stugan)\b)/i);
 return parts.length===2&&parts.every(x=>x.length>=6)?parts:null;
}
export function staffSummary(s){
 if(!s||s.phase==='done')return '';
 const pairs=Object.entries(s.values||{}).filter(([,v])=>v).map(([k,v])=>[s.schema?.[k]?.label||s.customFields?.[k]||k,v].join(': '));
 const pending=s.pendingAddon?'Confirm additional work: '+s.pendingAddon:s.phase==='collect'?'Pending: '+(s.schema?.[s.index]?.label||s.fields?.[s.index]||''):s.phase==='confirm'?'Pending: customer confirmation':null;
 return [pending,s.corrected?'':(s.initial||s.opening),...pairs,...noteLines(s,s.lang),...(s.addons||[]),...(s.exclusions||[]).map(v=>'Excluded: '+v)].filter(Boolean).join('\n').slice(0,1800);
}
export function coordinatedQuote(args,core){
 let {state}=args;
 const {message,lang='fi',now=Date.now()}=args;
 if(state&&state.expires>now&&state.phase!=='done'&&message){
  const language=detectCustomerQuestionLanguage(message,state.lang||lang);
  if(language!==state.lang){state={...state,lang:language};args={...args,state,lang:language};}
 }
 const t=(fi,sv,en)=>localized(state?.lang||lang,fi,sv,en);
 if(state&&conversationClosed(message))return {state:null,answer:t('Ole hyvä!','Varsågod!','You’re welcome!')};
 const active=state&&state.expires>now&&state.phase!=='done';
 const purpose=supportPurpose(message);
 if(!active&&purpose&&!/haluan tarjouksen|pyydän tarjousta|i want a quote|jag vill ha en offert/i.test(message))return null;
 const interrupt=isIntakeSideQuestion(message)||purpose;
 if(active&&interrupt&&(state.waitingPreference||state.waitingRule||state.chooseSites)){
  const resume=state.waitingRule||(state.waitingPreference?t('Miten haluaisit, että otamme yhteyttä?','Hur vill du bli kontaktad?','How would you like us to contact you?'):t('Haluatko kohteille erilliset tarjoukset?','Vill du ha separata offerter?','Would you like separate quotes?'));
  return {state,answer:resume,append:resume,sideQuestion:true};
 }
 const ask=t('Haluatko erilliset tarjoukset näille kahdelle kohteelle? Vastaa kyllä tai ei.','Vill du ha separata offerter för de två objekten? Svara ja eller nej.','Would you like separate quotes for these two sites? Reply yes or no.');
 const prefix=t('Haluan tarjouksen ','Jag vill ha en offert för ','I want a quote for ');
 const sites=!priceQuestion(message)&&(!state||state.phase==='done'||state.expires<=now)&&sitePair(message);
 if(sites){
  const first=core({...args,state:null,message:prefix+sites[0]});
  if(!first?.state)return first;
  return {state:{...first.state,chooseSites:sites},answer:ask+'\n1. '+sites[0]+'\n2. '+sites[1]};
 }
 if(state?.chooseSites&&state.expires>now){
  if(/^(?:peruuta|cancel|avbryt)$/i.test(message))return {state:null,answer:t('Peruutettu.','Avbrutet.','Cancelled.')};
  const separate=/^(kyllä|joo|erikseen|yes|ja)$/i.test(message);
  if(!separate&&!/^(ei|yhdessä|no|nej)$/i.test(message))return {state,answer:ask};
  const next=core({...args,state:null,message:prefix+(separate?state.chooseSites[0]:state.chooseSites.join(' / '))});
  if(next?.state&&separate)next.state.nextSite=state.chooseSites[1];
  return next;
 }
 if(state?.waitingRule&&state.expires>now){
  if(/^(?:peruuta|cancel|avbryt)$/i.test(message))return {state:null,answer:t('Peruutettu.','Avbrutet.','Cancelled.')};
  if(!message||message.length>500||/\?$/.test(message))return {state,answer:state.waitingRule};
  const draft={...state,ruleAnswer:{question:state.waitingRule,value:message}};
  const review=draft.savedReview;delete draft.waitingRule;delete draft.savedReview;
  return {state:draft,answer:noteLines(draft,draft.lang).slice(-1)[0]+'\n'+review,editChoices:draft.editChoices};
 }
 if(state?.phase==='confirm'&&state.expires>now&&!state.waitingRule){
  if(message==='edit contact preference')return {state:{...state,waitingPreference:true},answer:t('Miten ja milloin haluaisit, että otamme yhteyttä?','Hur och när vill du bli kontaktad?','How and when would you like us to contact you?')};
  if(state.waitingPreference&&!/^(?:peruuta|cancel|avbryt)$/i.test(message)){
   const draft={...state,notes:{...state.notes,contact:String(message).slice(0,200)}};delete draft.waitingPreference;
   const review=state.preferenceReview||'';
   return {state:draft,answer:review.replace(/(?:Yhteydenottotoive|Preferred contact|Önskad kontakt):[^\n]*\n?/g,'')+'\n'+noteLines(draft,draft.lang)[0],editChoices:state.editChoices};
  }
 }
 const result=core(args);
 if(result?.state&&args.ownerRule&&!result.state.ruleAnswer){
  const known=ruleFor(args.ownerRule,result.state,message);
  if(known?.value)result.state.ruleAnswer=known;
 }
 if(result?.state?.phase==='confirm'&&result.answer&&!result.sideQuestion&&!result.state.pendingAddon){
  const edits=(result.editChoices||result.state.editChoices||[]).filter(e=>e.value!=='edit contact preference');
  result.editChoices=[...edits,{label:t('Yhteydenottotoive','Kontaktönskemål','Contact preference'),value:'edit contact preference'}];
  result.state.editChoices=result.editChoices;result.state.preferenceReview=result.answer;
 }
 if(result?.state?.phase==='confirm'&&!result.sideQuestion&&!result.state.pendingAddon&&!result.state.ruleAnswer&&args.ownerRule&&(!result.state.importedForm||result.state.schema[0].kind==='quote')){
  const rule=ruleFor(args.ownerRule,result.state,message);
  if(rule){
   if(rule.value){result.state.ruleAnswer=rule;result.answer=rule.question+' '+rule.value+'\n'+result.answer;}
   else{result.state.waitingRule=rule.question;result.state.savedReview=result.answer;result.state.editChoices=result.editChoices||result.state.editChoices;result.answer=rule.question;delete result.editChoices;}
  }
 }

 if(state?.nextSite&&state.expires>now&&result?.state?.phase==='done'){
  const next=core({...args,state:null,message:prefix+state.nextSite});
  if(next?.state)return {...result,state:next.state,answer:result.answer+'\n\n'+t('Seuraava kohde: ','Nästa objekt: ','Next site: ')+state.nextSite+'\n'+(next.answer||next.append)};
 }
 return result;
}
export function amendedScope(text,removed){
 return String(text||'').split(/\s+(?:ja|and|och)\s+|[,;]/i).map(s=>s.trim()).filter(s=>s&&!s.split(/\s+/).some(word=>sameWork(word,removed))).join(', ');
}
export function schedulingQuestion(message){
 return /(?:voinko varata|haluan (?:varata|ajan)|onko .*?(?:aikaa|vapaata)|varaa aika|book (?:a |an )?(?:appointment|visit)|is .*available|boka (?:en )?tid)/i.test(fold(message));
}
export function promiseReply(message,policy,lang){
 if(policy?.dates==='review'&&schedulingQuestion(message))
  return {answer:localized(lang,'Tiimimme vahvistaa ajan. Voit jättää tarjouspyynnön ja kertoa toivomasi päivän.','Vårt team bekräftar tiden. Lämna gärna en förfrågan med önskad dag.','Our team confirms scheduling. You can request a quote and include your preferred date.')};
 return null;
}
