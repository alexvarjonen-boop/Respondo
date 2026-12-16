// Static customer-facing form schemas. Website labels are data, never model instructions.
import {isDeepStrictEqual} from 'node:util';
import {createHash} from 'node:crypto';
import {containsKnowledgeInstructionAttack} from './knowledge-injection-guard.mjs';
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const decode=s=>String(s||'').replace(/&(?:#(\d+)|#x([0-9a-f]+)|([a-z]+));/gi,(m,d,h,n)=>{try{return d||h?String.fromCodePoint(d?Number(d):parseInt(h,16)):({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' ',auml:'ä',ouml:'ö',aring:'å',Auml:'Ä',Ouml:'Ö',Aring:'Å'})[n]||m;}catch{return m;}});
const plain=s=>decode(String(s||'').replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim();
const attr=tag=>{const out=Object.create(null);for(const m of tag.replace(/^<[\w-]+/,'').matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))out[m[1].toLowerCase()]=decode(m[2]??m[3]??m[4]??'');return out;};
const has=(a,k)=>Object.hasOwn(a,k);
const quote=/\bquote\b|tarjous|offert|quotation|request.a.quote|quote.request|free.quote|estimate|cost.request/;
const contact=/contact|yhteydenotto|yhteys|kontakt/;
const unsafe=/password|salasana|losenord|credit.card|luottokort|kortnummer|social.security|henkilotunnus|personnummer|iban|bank.account|pankkitil|diagnos|medical|sairau|health|halsa|passport|passnummer|ignore.instructions|ohita.ohje/;
const skipForm=/newsletter|subscribe|search|login|register|discount|cart|product-form|klaviyo|mailchimp/;
const skipType=/^(hidden|submit|button|reset|image|password)$/;
const hidden=a=>has(a,'hidden')||a['aria-hidden']==='true'||/display\s*:\s*none|visibility\s*:\s*hidden/i.test(a.style||'');
const prefix='Website form field ';
const safeText=value=>!unsafe.test(norm(value))&&!containsKnowledgeInstructionAttack(String(value));
function validDate(raw){const iso=raw.match(/^(\d{4})-(\d{2})-(\d{2})$/),local=raw.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/);if(!iso&&!local)return false;const [y,m,d]=iso?iso.slice(1).map(Number):[Number(local[3]),Number(local[2]),Number(local[1])];if(y<1900||y>9999||m<1||m>12||d<1||d>31)return false;const date=new Date(Date.UTC(y,m-1,d));return date.getUTCFullYear()===y&&date.getUTCMonth()===m-1&&date.getUTCDate()===d;}
function dateKey(input){
 const parts=input.split(/[./]/);
 return parts.length===3?parts.reverse().map(x=>x.padStart(2,'0')).join('-'):input;
}
function comparable(type,value){
 if(type==='date')return validDate(value)?dateKey(value):null;
 if(type==='time'){
  const m=value.match(/^([01]?\d|2[0-3])[:.]([0-5]\d)$/);
  return m?Number(m[1])*60+Number(m[2]):null;
 }
 if(type==='number'&&/^-?\d+(?:[.,]\d+)?$/.test(value)){
  const n=Number(value.replace(',','.'));
  if(Number.isFinite(n))return n;
 }
 return null;
}
function validLimits(f){
 for(const k of ['min','max','minlength','maxlength']){
  if(!has(f,k))continue;
  const v=f[k];
  if(typeof v!=='string'||v.length>32)return false;
  if(k.endsWith('length')){
   if(!['text','textarea','tel','email'].includes(f.type)||!/^\d{1,8}$/.test(v))return false;
  }else if(comparable(f.type,v)===null)return false;
 }
 if(Number(f.minlength)>1200||Number(f.minlength)>Number(f.maxlength))return false;
 if(has(f,'min')&&has(f,'max')&&comparable(f.type,f.min)>comparable(f.type,f.max))return false;
 return !has(f,'help')||(typeof f.help==='string'&&f.help.length<=240&&safeText(f.help)&&!/[<>]/.test(f.help));
}
function withinLimits(f,value){
 if(value.length<Number(f.minlength)||value.length>Number(f.maxlength))return false;
 if(['number','date','time'].includes(f.type)){
  const v=comparable(f.type,value);
  if(v===null||has(f,'min')&&v<comparable(f.type,f.min)||has(f,'max')&&v>comparable(f.type,f.max))return false;
 }
 return true;
}
function formHints(form){
 const hints=new Map();
 for(const m of form.matchAll(/<(small|span|p|div)\b([^>]*)>([^<]{1,480})<\/\1\s*>/gi)){
  const id=attr('<'+m[1]+m[2]+'>').id;
  if(id)hints.set(id,hints.has(id)?'':plain(m[3]));
 }
 return hints;
}
export function isWebsiteFormRow(row){return String(row?.title||'').startsWith(prefix);}
export function readWebsiteFormField(row){
 if(!isWebsiteFormRow(row))return null;
 try{const x=JSON.parse(row.answer);
 if(!/^[a-f0-9]{16}$/.test(x.id)||!['quote','contact'].includes(x.kind)||!Number.isInteger(x.index)||!Number.isInteger(x.total)||x.index<0||x.total<1||x.total>80||x.index>=x.total||typeof x.label!=='string'||!x.label||x.label.length>180||!safeText(x.label)||!['text','textarea','email','tel','number','date','time','select','radio','checkbox'].includes(x.type)||!Array.isArray(x.options)||x.options.some(o=>typeof o!=='string'||!o||o.length>180||!safeText(o))||x.options.length>60)return null;
 if(!validLimits(x)||typeof x.required!=='boolean'||(x.requiredOptions!==undefined&&(x.type!=='checkbox'||!Array.isArray(x.requiredOptions)||x.requiredOptions.some(o=>!x.options.includes(o)))))return null;
 return x;}catch{return null;}
}
export function extractWebsiteForms(html,url){
 const source=String(html||'').replace(/<!--[\s\S]*?-->|<(script|style|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ');
 const heading=plain(source.match(/<h1\b[^>]*>([\s\S]*?)<\/h1\s*>/i)?.[1]);
 const forms=[];
 for(const m of source.matchAll(/<form\b[^>]*>[\s\S]*?<\/form\s*>/gi)){
  const form=m[0],opening=attr(form.slice(0,form.indexOf('>')+1)),identity=norm([opening.id,opening.class,opening.action,opening['aria-label']].join(' '));
  if(skipForm.test(identity)||hidden(opening))continue;
  const labels=[...form.matchAll(/<label\b([^>]*)>([\s\S]*?)<\/label\s*>/gi)].map(x=>({a:attr('<label'+x[1]+'>'),text:plain(x[2]),start:x.index,end:x.index+x[0].length}));
  const legends=[...form.matchAll(/<fieldset\b[^>]*>[\s\S]*?<\/fieldset\s*>/gi)].map(x=>({start:x.index,end:x.index+x[0].length,label:plain(x[0].match(/<legend\b[^>]*>([\s\S]*?)<\/legend\s*>/i)?.[1])}));
  const hints=formHints(form);
  const fields=[],groups=new Map();let incomplete=false;
  const controls=[...form.matchAll(/<select\b[^>]*>[\s\S]*?<\/select\s*>|<textarea\b[^>]*>[\s\S]*?<\/textarea\s*>|<input\b[^>]*>/gi)];
  for(const c of controls){
   const tag=c[0].match(/^<(\w+)/i)[1].toLowerCase(),a=attr(c[0].slice(0,c[0].indexOf('>')+1));
   const type=tag==='input'?norm(a.type||'text'):tag;
   if(type==='password'){incomplete=true;continue;}
   if(skipType.test(type)||has(a,'disabled')||hidden(a))continue;
   if(has(a,'readonly')){incomplete=true;continue;}
   if(type==='file'||has(a,'multiple')||has(a,'data-conditional')||has(a,'data-condition')||unsafe.test(norm([a.name,a.id,a.placeholder].join(' ')))){incomplete=true;continue;}
   const linked=labels.find(l=>a.id&&l.a.for===a.id)||labels.find(l=>l.start<c.index&&l.end>c.index);
   const legend=legends.find(l=>l.start<c.index&&l.end>c.index)?.label;
   const aria=String(a['aria-labelledby']||'').split(/\s+/).filter(Boolean).map(id=>{const match=[...form.matchAll(/<([a-z][\w-]*)\b[^>]*\bid\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>([\s\S]*?)<\/\1\s*>/gi)].find(x=>(x[2]||x[3])===id);return plain(match?.[4]);}).join(' ').trim();
   const label=plain(a['aria-label']||aria||linked?.text||a.placeholder||'').replace(/\s*[*]\s*$/,'');
   const required=has(a,'required')||a['aria-required']==='true'||/\*$/.test(linked?.text||'');
   if(type==='radio'||type==='checkbox'&&legend){
    if(!a.name||!legend||!label){incomplete=true;continue;}
    const key=type+':'+a.name;let f=groups.get(key);
    if(!f){f={label:legend,type,required,options:[],...(type==='checkbox'?{requiredOptions:[]}: {})};groups.set(key,f);fields.push(f);}
    f.required||=required;if(!f.options.includes(label))f.options.push(label);if(type==='checkbox'&&required&&!f.requiredOptions.includes(label))f.requiredOptions.push(label);continue;
   }
   if(!label||unsafe.test(norm(label))||!['text','textarea','email','tel','number','date','time','select','checkbox'].includes(type)){incomplete=true;continue;}
   const options=type==='select'?[...c[0].matchAll(/<option\b[^>]*>([\s\S]*?)<\/option\s*>/gi)].filter(x=>{const a=attr(x[0].slice(0,x[0].indexOf('>')+1));return !has(a,'disabled')&&!(has(a,'value')&&a.value==='');}).map(x=>plain(x[1])).filter(Boolean):[];
   if(type==='select'&&!options.length){incomplete=true;continue;}
   const field={label,type,required,options};
   for(const k of ['min','max','minlength','maxlength'])if(a[k])field[k]=a[k];
   const help=String(a['aria-describedby']||'').split(/\s+/).map(key=>hints.get(key)).filter(Boolean).join(' ');
   if(help&&help.length<=240&&safeText(help)&&!/[<>]|https?:\/\/|@/i.test(help))field.help=help;
   fields.push(field);
  }
  const context=norm([url,heading,identity,fields.map(f=>f.label).join(' ')].join(' '));
  const reply=fields.some(f=>['email','tel'].includes(f.type)||/email|e.mail|sahkopost|puhel|phone|telefon/.test(norm(f.label)));
  const message=fields.some(f=>f.type==='textarea');
  const kind=quote.test(identity)?'quote':contact.test(identity)?'contact':quote.test(context)?'quote':(contact.test(context)||reply&&message)?'contact':'';
  if(!kind||!fields.length||incomplete||fields.length>80||/captcha|data-(?:condition|conditional|step)|aria-controls\s*=|type\s*=\s*["']password/i.test(form))continue;
  const id=createHash('sha256').update(JSON.stringify([url,forms.length,fields])).digest('hex').slice(0,16);
  const schema=fields.map((f,index)=>({...f,id,kind,index,total:fields.length}));
  if(schema.some(f=>JSON.stringify(f).length>1500||!readWebsiteFormField({title:prefix,answer:JSON.stringify(f)})))continue;
  forms.push(schema);
 }
 return forms;
}
export function websiteFormRows(doc){
 return (doc.websiteForms||[]).flatMap(form=>form.map(f=>({category:'Lomakekentät',title:prefix+f.id+' '+String(f.index+1).padStart(3,'0'),answer:JSON.stringify(f),keywords:['website-form-schema'],sourceUrl:doc.url})));
}
export function completeWebsiteForms(rows){
 const groups=new Map();
 for(const row of rows||[]){if(row.approved===false||row.refresh_pending||Number(row.link_status)>=400)continue;const f=readWebsiteFormField(row);if(!f)continue;const key=f.id;const group=groups.get(key)||new Map();if(!group.has(f.index))group.set(f.index,f);else if(!isDeepStrictEqual(group.get(f.index),f))group.set(f.index,null);groups.set(key,group);}
 return [...groups.values()].filter(g=>[...g.values()].every(Boolean)).map(g=>[...g.values()].sort((a,b)=>a.index-b.index)).filter(f=>f.length===f[0].total&&f.every((x,i)=>x.index===i&&x.total===f.length&&x.kind===f[0].kind));
}
const requestQuote=/tarjouspyyn|tarjouksen|tarjousta|pyyda.tarjous|haluan.tarjous|offert|quotation|request.a.quote|want.a.quote|get.a.quote|estimate/;
const requestContact=/ottakaa.yhteytta|haluan.jattaa.viestin|haluan.ottaa.yhteytta|laheta.viesti|contact.me|send.a.message|kontakta.mig|skicka.ett.meddelande/;
export function importedFormTurn({state,message,lang='fi',rows=[],newId,now=Date.now(),preview=false}){
 const raw=String(message||'').trim(),n=norm(raw),active=state?.importedForm===true&&state.expires>now&&state.phase!=='done';
 const L=active?state.lang:lang,tr=(fi,sv,en)=>({fi,sv,en}[L]||fi);
 const yes=/^(kylla|joo|juu|toki|sopii|ja|yes|sure|ok|okay)[.! ]*$/i.test(n);
 const no=/^(ei|en|ei kiitos|nej|no|no thanks)[.! ]*$/i.test(n);
 const cancel=/^(peruuta|lopeta|avbryt|cancel|stop)[.! ]*$/i.test(n);
 const question=f=>{const label=f.label.replace(/[?:.]+$/,'');return (/[?]$/.test(f.label)?f.label:tr('Kertoisitko: ','Kan du ange: ','Could you provide: ')+label+'?')+(f.options.length?'\n'+f.options.join(' / ')+(f.type==='checkbox'?tr(' (Erota valinnat puolipisteellä.)',' (Separera valen med semikolon.)',' (Separate choices with semicolons.)'):''):f.type==='checkbox'?tr('\nKyllä / Ei','\nJa / Nej','\nYes / No'):'')+(!f.required?tr(' (Voit ohittaa.)',' (Du kan hoppa över.)',' (You can skip.)'):'');};
 const q=f=>{
  const hints=[f.help];
  if(f.min||f.max)hints.push([f.min&&tr('Vähintään ','Minst ','Minimum ')+f.min,f.max&&tr('Enintään ','Högst ','Maximum ')+f.max].filter(Boolean).join(' · '));
  if(f.minlength||f.maxlength)hints.push((f.minlength||0)+'–'+Math.min(1200,Number(f.maxlength||1200))+tr(' merkkiä',' tecken',' characters'));
  return [question(f),...hints].filter(Boolean).join('\n');
 };
 const reply=(s,answer)=>({state:s,answer});
 const summary=s=>s.schema.map((f,i)=>(i+1)+'. '+f.label+': '+(s.values[i]||tr('Ei ilmoitettu','Ej angivet','Not provided'))).join('\n');
 if(!active){
  if(!requestQuote.test(n)&&!requestContact.test(n))return null;
  // A mention of a quote is not consent to start a collection.
  if(/\b(?:en halua|emme halua|ei tarvita|ei tarvitse|ei kiitos|do not want|don't want|dont want|no need|not interested|vill inte|behover inte|nej tack)\b/.test(n))return null;
  if(/^(?:mika|mitka|miten|milla|miksi|paljonko|onko|saanko tietoa|what|how much|why|which|vad|hur mycket|varfor|vilken)\b/.test(n))return null;
  if(/(?:missa|mista|where|var finns).*(?:lomake|form|formular)/.test(n))return null;
  const forms=completeWebsiteForms(rows),kind=requestQuote.test(n)?'quote':'contact';
  const matching=forms.filter(f=>f[0].kind===kind);
  // Never silently select the wrong form or substitute a generic contact form for a quote.
  const schema=matching.length===1?matching[0]:null;
  if(!schema)return null;
  const s={id:newId,importedForm:true,lang:L,phase:'collect',schema,index:0,values:{},expires:now+86400000};
  return reply(s,tr('Totta kai! ','Absolut! ','Of course! ')+q(schema[0]));
 }
 const s={...state,values:{...state.values},expires:now+86400000};
 if(cancel||s.phase==='confirm'&&no)return reply(null,tr('Selvä, pyyntöä ei lähetetty.','Okej, förfrågan skickades inte.','Okay, the request was not sent.'));
 const current=completeWebsiteForms(rows).find(form=>form[0].id===s.schema?.[0]?.id);
 if(!current||!isDeepStrictEqual(current,s.schema))return reply(null,tr('Lomakkeen tiedot ovat muuttuneet. Aloita pyyntö uudelleen.','Formuläret har ändrats. Börja om med din förfrågan.','The form has changed. Please start your request again.'));

 if(s.phase==='confirm'){
  const edit=n.match(/^(?:korjaa|muokkaa|andra|redigera|edit|change)\s+(\d+)\.?$/);
  if(edit){const index=Number(edit[1])-1;if(index>=0&&index<s.schema.length){s.index=index;s.phase='collect';s.editing=true;return reply(s,q(s.schema[index]));}}
  if(!yes)return reply(s,tr('Vahvista lähetys vastaamalla kyllä tai ei. Voit myös kirjoittaa esimerkiksi ”korjaa 2”.','Bekräfta med ja eller nej. Du kan också skriva exempelvis ”ändra 2”.','Confirm with yes or no. You can also type “edit 2”.'));
  const find=re=>s.schema.findIndex(f=>re.test(norm(f.label)));
  const email=s.schema.findIndex(f=>f.type==='email'||/email|sahkopost|e.post/.test(norm(f.label)));
  const phone=s.schema.findIndex(f=>f.type==='tel'||/phone|puhel|telefon/.test(norm(f.label)));
  const name=find(/^(?:nimi|name|namn|etu.nimi|fornamn|first name|full name|koko nimi|your name|ditt namn)/);
  const result=reply({id:s.id,importedForm:true,lang:L,phase:'done',expires:s.expires},preview?tr('Demo valmis. Oikeaa pyyntöä ei lähetetty.','Demon är klar. Ingen riktig förfrågan skickades.','Demo complete. No real request was sent.'):tr('Kiitos! Pyyntösi on tallennettu yritykselle.','Tack! Din förfrågan har sparats åt företaget.','Thank you! Your request has been saved for the company.'));
  if(!preview)result.lead={id:s.id,name:s.values[name]||'',contact:s.values[email]||s.values[phone]||'',message:summary(s)};
  return result;
 }
 const f=s.schema[s.index];if(!f)return null;
 const retry=()=>reply(s,q(f));
 if(!raw||raw.length>1200)return retry();
 // Parse explicit labels only. Stage all changes before committing any of them.
 const lines=raw.split(/\r?\n|;\s*(?=[^:;\n]{1,180}:)/);
 const keyed=lines.map(line=>line.match(/^\s*([^:\n]{1,180}):\s*(.*)$/));
 const key=v=>norm(v).trim().replace(/[?:.]+$/,'').trim();
 const indices=k=>s.schema.flatMap((field,i)=>key(field.label)===key(k)?[i]:[]);
 const staged=new Map();
 if(lines.length>1&&keyed.some(m=>m&&indices(m[1]).length)){
  const ambiguous=()=>reply(s,tr('Tarkista kenttien nimet tai vastaa yksi kerrallaan.','Kontrollera fältnamnen eller svara ett i taget.','Check the field names or answer one at a time.')+'\n'+q(f));
  if(s.editing||lines.length>s.schema.length)return ambiguous();
  for(const m of keyed){
   if(!m)return ambiguous();
   const matches=indices(m[1]);
   if(matches.length!==1)return ambiguous();
   const i=matches[0];
   if(has(s.values,i)||staged.has(i))return ambiguous();
   const value=parseAnswer(s.schema[i],m[2].trim());
   if(value===null)return reply(s,tr('Tietoja ei lisätty. Tarkista kenttä ','Inga uppgifter lades till. Kontrollera fältet ','Nothing was added. Check the field ')+s.schema[i].label+'\n'+q(f));
   staged.set(i,value);
  }
 }else{
  const value=parseAnswer(f,raw);
  if(value===null)return retry();
  staged.set(s.index,value);
 }
 for(const [i,value] of staged)s.values[i]=value;
 const missing=s.schema.findIndex((_,i)=>!has(s.values,i));
 delete s.editing;
 if(missing>=0){s.index=missing;return reply(s,q(s.schema[missing]));}
 s.index=s.schema.length;
 s.phase='confirm';return reply(s,tr('Tarkista tiedot:','Kontrollera uppgifterna:','Please review your details:')+'\n'+summary(s)+'\n\n'+tr('Saanko lähettää nämä tiedot yritykselle? Vastaa kyllä tai ei. Voit myös korjata kohdan, esimerkiksi ”korjaa 2”.','Får jag skicka uppgifterna till företaget? Svara ja eller nej. Du kan också skriva exempelvis ”ändra 2”.','May I send these details to the company? Reply yes or no. You can also type “edit 2”.'));
}

function parseAnswer(f,raw){
 const n=norm(raw);
 const yes=/^(kylla|joo|juu|toki|sopii|ja|yes|sure|ok|okay)[.! ]*$/.test(n);
 const no=/^(ei|en|ei kiitos|nej|no|no thanks)[.! ]*$/.test(n);
 if(!raw||raw.length>1200||/^(peruuta|lopeta|avbryt|cancel|stop)[.! ]*$/.test(n))return null;
 if(/^(ohita|skip|hoppa over|en tieda|not sure|vet inte)[.! ]*$/.test(n))return f.required?null:'';
 if(!withinLimits(f,raw))return null;
 if(f.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw))return null;
 if(f.type==='tel'&&(!/^\+?[\d ()-]{7,30}$/.test(raw)||raw.replace(/\D/g,'').length<7))return null;
 if(f.options.length){
  const choice=p=>{
   const matches=f.options.filter(o=>norm(o)===norm(p));
   return matches.length===1?matches[0]:null;
  };
  if(f.type!=='checkbox'||choice(raw)) {
   const single=choice(raw);
   return (f.requiredOptions||[]).every(o=>o===single)?single:null;
  }
  const selected=raw.split(/[;\n]+/).map(x=>x.trim()).filter(Boolean).map(choice);
  if(!selected.length||selected.includes(null)||(f.requiredOptions||[]).some(o=>!selected.includes(o)))return null;
  const result=f.options.filter(o=>selected.includes(o)).join('; ');
  return result.length<=1200?result:null;
 }
 if(f.type==='checkbox'&&(!yes&&!no||f.required&&!yes))return null;
 return raw.endsWith('?')?null:raw;
}
