import {customerNotes,movementCities,conflictingArea,noteLines,scopedMove} from './intake-details.mjs';
import {coordinatedQuote,scopeChange,sameWork,amendedScope,datedPreference,priceQuestion} from './quote-quality.mjs';
import {unknownSize,measurementLabel,measuredArea,dimensionPrompt} from './intake-measurements.mjs';
import {clarifyQuoteDay} from './quote-day.mjs';
import {quoteFacts,quoteDescription,quoteAddon,isIntakeSideQuestion} from './intake-interruption.mjs';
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
const booking=/\b(?:booking|bookings|reservations?|appointments?|ajanvaraus|varaus(?:lomake|pyynto)?|varaa aika|boka tid|bokning(?:sformular)?|tidsbokning)\b/;
const contact=/contact|yhteydenotto|yhteys|kontakt/;
const unsafe=/password|salasana|losenord|credit.card|luottokort|kortnummer|social.security|henkilotunnus|personnummer|iban|bank.account|pankkitil|diagnos|medical|sairau|health|halsa|passport|passnummer|ignore.instructions|ohita.ohje/;
const skipForm=/newsletter|subscribe|search|login|register|discount|cart|product-form|klaviyo|mailchimp/;
const skipType=/^(hidden|submit|button|reset|image|password)$/;
const hidden=a=>has(a,'hidden')||a['aria-hidden']==='true'||/display\s*:\s*none|visibility\s*:\s*hidden/i.test(a.style||'');
const prefix='Website form field ';
const safeText=value=>!unsafe.test(norm(value))&&!containsKnowledgeInstructionAttack(String(value));
// A bounded structural view of the static form, not a browser or executable DOM.
// Only explicitly declared radio-driven branches are understood. No scripts run.
function formNodes(markup){
 const nodes=[],stack=[];
 for(const m of markup.matchAll(/<\/?([a-z][\w-]*)\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi)){
  const tag=m[1].toLowerCase(),closing=m[0][1]==='/';
  if(closing){
   const i=stack.findLastIndex(n=>n.tag===tag);
   if(i<0)continue;
   for(const n of stack.splice(i)){n.close=m.index;n.end=m.index+m[0].length;}
  }else{
   const n={tag,a:attr(m[0]),start:m.index,openEnd:m.index+m[0].length,end:markup.length,close:markup.length,parent:stack.at(-1)};
   nodes.push(n);
   if(/^(?:input|br|hr|img|area|base|col|embed|link|meta|param|source|track|wbr)$/.test(tag)||/\/\s*>$/.test(m[0]))n.end=n.close=n.openEnd;
   else stack.push(n);
  }
 }
 return nodes;
}
const ancestors=n=>{const out=[];for(let p=n?.parent;p;p=p.parent)out.push(p);return out;};
const nodeText=(s,n)=>n?plain(s.slice(n.openEnd,n.close)):'';
function conditionalVariants(form){
 const nodes=formNodes(form);
 const radios=nodes.filter(n=>n.tag==='input'&&norm(n.a.type)==='radio'&&n.a.name&&n.a.value);
 const first=radios[0];
 if(!first)return null;
 const key='data-'+first.a.name.toLowerCase().replace(/_/g,'-');
 if(!/^data-[a-z][a-z0-9-]{0,60}$/.test(key)||key==='data-step'||key==='data-condition'||key==='data-conditional')return null;
 const conditions=nodes.filter(n=>has(n.a,key));
 if(!conditions.length)return null;
 const options=radios.filter(n=>n.a.name===first.a.name);
 if(options.length<2||options.length>5||new Set(options.map(n=>n.a.value)).size!==options.length||options.some(n=>!has(n.a,'required')||ancestors(n).some(p=>has(p.a,key)))||conditions.some(n=>!options.some(o=>o.a.value===n.a[key])))return null;
 // Do not guess branches from CSS or arbitrary data attributes.
 const controls=nodes.filter(n=>['input','select','textarea'].includes(n.tag)&&!skipType.test(norm(n.a.type)));
 if(controls[0]!==first||conditions.some(n=>!['div','span','section','fieldset','p','label'].includes(n.tag)))return null;
 const variants=[];
 for(const option of options){
  const changes=[];
  for(const n of conditions)if(n.a[key]!==option.a.value&&!ancestors(n).some(p=>has(p.a,key)&&p.a[key]!==option.a.value))changes.push([n.start,n.end,'']);
  for(const [a,b] of changes)if(b<=a||b===form.length)return null;
  for(const n of controls)if(ancestors(n).some(p=>p.a[key]===option.a.value)&&!ancestors(n).some(p=>has(p.a,key)&&p.a[key]!==option.a.value)&&has(n.a,'disabled')){
   changes.push([n.start,n.openEnd,form.slice(n.start,n.openEnd).replace(/\sdisabled(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?(?=\s|\/?>)/i,'')]);
  }
  let html=form;
  for(const [a,b,replacement] of changes.sort((a,b)=>b[0]-a[0]))html=html.slice(0,a)+replacement+html.slice(b);
  const explicit=option.a.id?nodes.filter(n=>n.tag==='label'&&n.a.for===option.a.id):[];
  if(explicit.length>1)return null;
  const label=explicit[0]||ancestors(option).find(n=>n.tag==='label'&&!has(n.a,'for'));
  if(!label||!nodeText(form,label))return null;
  variants.push({html,choice:nodeText(form,label)});
 }
 return variants;
}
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
 if(!/^[a-f0-9]{16}$/.test(x.id)||!['quote','contact','booking'].includes(x.kind)||!Number.isInteger(x.index)||!Number.isInteger(x.total)||x.index<0||x.total<1||x.total>80||x.index>=x.total||typeof x.label!=='string'||!x.label||x.label.length>180||!safeText(x.label)||!['text','textarea','email','tel','number','date','time','select','radio','checkbox'].includes(x.type)||!Array.isArray(x.options)||x.options.some(o=>typeof o!=='string'||!o||o.length>180||!safeText(o))||x.options.length>60)return null;
 if(!validLimits(x)||typeof x.required!=='boolean'||(x.requiredOptions!==undefined&&(x.type!=='checkbox'||!Array.isArray(x.requiredOptions)||x.requiredOptions.some(o=>!x.options.includes(o))))||has(x,'when')&&(typeof x.when!=='string'||!x.when||x.when.length>180||!safeText(x.when)))return null;
 return x;}catch{return null;}
}
export function extractWebsiteForms(html,url){
 const source=String(html||'').replace(/<!--[\s\S]*?-->|<(script|style|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,' ');
 const heading=plain(source.match(/<h1\b[^>]*>([\s\S]*?)<\/h1\s*>/i)?.[1]);
 const forms=[];
 for(const m of source.matchAll(/<form\b[^>]*>[\s\S]*?<\/form\s*>/gi)){
  const original=m[0],opening=attr(original.slice(0,original.indexOf('>')+1)),identity=norm([opening.id,opening.class,opening.action,opening['aria-label']].join(' '));
  if(skipForm.test(identity)||hidden(opening))continue;
  const localHeading=plain([...source.slice(Math.max(0,m.index-6000),m.index).split(/<\/form\s*>/i).at(-1).matchAll(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]\s*>/gi)].at(-1)?.[1]);
  // All variants must be valid; do not silently import a partially known form.
  const variants=conditionalVariants(original);
  if(!variants&&formNodes(original).some((n,_,all)=>n.tag==='input'&&norm(n.a.type)==='radio'&&n.a.name&&all.some(p=>has(p.a,'data-'+n.a.name.toLowerCase().replace(/_/g,'-')))))continue;
  const parsed=[];
  for(const variant of variants||[{html:original}]){
  const form=variant.html;
  const structure=formNodes(form);
  const idNodes=new Map();
  for(const node of structure){
   if(node.a.id)idNodes.set(node.a.id,idNodes.has(node.a.id)?null:node);
  }
  const referencedLabel=ids=>String(ids||'').trim().split(/\s+/).map(id=>nodeText(form,idNodes.get(id))).filter(Boolean).join(' ');
  const stepper=structure.some(n=>has(n.a,'data-stepper-step'));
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
   const node=structure.find(n=>n.start===c.index);
   const parents=ancestors(node);
   const group=parents.find(p=>p.a.role==='radiogroup'||p.a.role==='group'||type==='checkbox'&&/\bcheckboxes\b/.test(p.a.class||''));
   const labelledBy=group?.a['aria-labelledby'];
   const groupLabel=labelledBy?referencedLabel(labelledBy):group?nodeText(form,structure.find(n=>n.parent===group&&/\blabel\b/.test(n.a.class||'')&&n.tag!=='label')):'';
   const legend=legends.find(l=>l.start<c.index&&l.end>c.index)?.label||groupLabel;
   const aria=referencedLabel(a['aria-labelledby']);
   let label=plain(aria||a['aria-label']||linked?.text||a.placeholder||'').replace(/\s*[*]\s*$/,'');
   // Distinguish repeated field labels using the actual preceding section heading.
   const step=stepper&&parents.find(p=>has(p.a,'data-stepper-step'));
   const section=step&&structure.findLast(n=>n.parent===step&&/^h[1-6]$/.test(n.tag)&&n.start<c.index);
   if(section&&label&&!['radio','checkbox'].includes(type))label=nodeText(form,section)+' – '+label;
   const required=has(a,'required')||a['aria-required']==='true'||/\*$/.test(linked?.text||'');
   if(type==='radio'||type==='checkbox'&&legend){
    if(!a.name||!legend||!label){incomplete=true;continue;}
    const key=type+':'+(group&&type==='checkbox'?group.start:a.name);let f=groups.get(key);
    if(!f){f={label:legend,type,required,options:[],...(type==='checkbox'?{requiredOptions:[]}: {})};groups.set(key,f);fields.push(f);}
    f.required||=required;if(!f.options.includes(label))f.options.push(label);if(type==='checkbox'&&required&&!f.requiredOptions.includes(label))f.requiredOptions.push(label);continue;
   }
   if(!label||unsafe.test(norm(label))||!['text','textarea','email','tel','number','date','time','select','checkbox'].includes(type)){incomplete=true;continue;}
   const options=type==='select'?[...c[0].matchAll(/<option\b[^>]*>([\s\S]*?)<\/option\s*>/gi)].filter(x=>{const a=attr(x[0].slice(0,x[0].indexOf('>')+1));return !has(a,'disabled')&&!(has(a,'value')&&a.value==='');}).map(x=>plain(x[1])).filter(Boolean):[];
   if(type==='select'&&!options.length){incomplete=true;continue;}
   // Some forms expose semantic email/phone fields as ordinary text inputs.
   const effectiveType=type==='text'&&/^(?:email|e-mail|sahkoposti|e-post)$/.test(norm(label))?'email':type==='text'&&/^(?:phone|puhelin|telefon)$/.test(norm(label))?'tel':type;
   const field={label,type:effectiveType,required,options};
   for(const k of ['min','max','minlength','maxlength'])if(a[k])field[k]=a[k];
   const help=String(a['aria-describedby']||'').split(/\s+/).map(key=>hints.get(key)).filter(Boolean).join(' ');
   if(help&&help.length<=240&&safeText(help)&&!/[<>]|https?:\/\/|@/i.test(help))field.help=help;
   fields.push(field);
  }
  const context=norm([url,heading,localHeading,identity,fields.map(f=>f.label).join(' ')].join(' '));
  const reply=fields.some(f=>['email','tel'].includes(f.type)||/email|e.mail|sahkopost|puhel|phone|telefon/.test(norm(f.label)));
  const message=fields.some(f=>f.type==='textarea');
  // Prefer form-local intent over the URL of a shared contact page.
  // Booking schemas are reserved for the calendar, never collected as leads here.
  const localKind=value=>booking.test(value)?'booking':quote.test(value)?'quote':contact.test(value)?'contact':'';
  const kind=localKind(identity)||localKind(norm(localHeading))||localKind(context)||(reply&&message?'contact':'');
  if(!kind||!fields.length||incomplete||fields.length>80||/captcha|data-(?:condition|conditional|step)\b|aria-controls\s*=|type\s*=\s*["']password/i.test(form)){parsed.length=0;break;}
  parsed.push({fields,kind,choice:variant.choice});
  }
  if(parsed.length!==(variants?.length||1))continue;
  const kind=parsed[0].kind;
  let fields=parsed[0].fields;
  if(variants){
   const selector=fields[0];
   if(selector.type!=='radio'||!selector.required||selector.options.length!==parsed.length||!parsed.every(v=>v.kind===kind&&selector.options.includes(v.choice)&&isDeepStrictEqual(v.fields[0],selector)&&v.fields.length>1))continue;
   fields=[selector,...parsed.flatMap(v=>v.fields.slice(1).map(f=>({...f,when:v.choice})))];
  }
  if(fields.length>80)continue;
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
 return [...groups.values()].filter(g=>[...g.values()].every(Boolean)).map(g=>[...g.values()].sort((a,b)=>a.index-b.index)).filter(f=>f.length===f[0].total&&f.every((x,i)=>x.index===i&&x.total===f.length&&x.kind===f[0].kind)&&(!f.some(x=>has(x,'when'))||f[0].type==='radio'&&f[0].required&&!has(f[0],'when')&&f.slice(1).every(x=>f[0].options.includes(x.when))&&f[0].options.every(o=>f.slice(1).some(x=>x.when===o))));
}
const requestQuote=/tarjouspyyn|tarjouksen|tarjousta|pyyda.tarjous|haluan.tarjous|offert|quotation|request.a.quote|want.a.quote|get.a.quote|estimate/;
const requestContact=/ottakaa.yhteytta|haluan.jattaa.viestin|haluan.ottaa.yhteytta|laheta.viesti|contact.me|send.a.message|kontakta.mig|skicka.ett.meddelande/;
export function importedFormTurn(args){return coordinatedQuote(args,coreTurn);}
function coreTurn({state,message,lang='fi',rows=[],serviceRows=[],newId,now=Date.now(),preview=false}){
 let raw=String(message||'').trim(),n=norm(raw),active=state?.importedForm===true&&state.expires>now&&state.phase!=='done';
 const L=active?state.lang:lang,tr=(fi,sv,en)=>({fi,sv,en}[L]||fi);
 const yes=/^(kylla|joo|juu|toki|sopii|ja|yes|sure|ok|okay)[.! ]*$/i.test(n);
 const no=/^(ei|en|ei kiitos|nej|no|no thanks)[.! ]*$/i.test(n);
 const cancel=/^(peruuta|lopeta|avbryt|cancel|stop)[.! ]*$/i.test(n);
 const promptFor=label=>{
  if(L==='fi'){
   const natural=new Map([
    ['muuttotyyppi','Muuttotyyppi – minkä muuton haluat?'],
    ['nimi','Mikä on nimesi?'],['yhteyshenkilo','Kuka on yhteyshenkilö?'],
    ['yrityksen nimi','Yrityksen nimi – minkä yrityksen puolesta kysyt?'],
    ['puhelin','Mistä numerosta sinut tavoittaa?'],['puhelinnumero','Mistä numerosta sinut tavoittaa?'],
    ['sahkoposti','Sähköposti – mihin osoitteeseen voimme vastata?'],
    ['toivottu muuttoajankohta','Milloin haluaisit muuttaa?'],
    ['arvioitu muuttoajankohta','Milloin muutto arviolta tapahtuu?'],
    ['lisatiedot','Lisätiedot – haluatko kertoa vielä jotain muuta?'],
    ['lisapalvelut','Mitä lisäpalveluita tarvitset?'],
    ['tarvittavat palvelut','Mitä palveluita tarvitset?']
   ]);
   if(natural.has(norm(label)))return natural.get(norm(label));
   const scoped=norm(label).match(/^(mista|mihin)\s*[–—-]\s*(.+)$/);
   if(scoped){
    const from=scoped[1]==='mista';
    const place=from?'lähtöosoitteessa':'uudessa osoitteessa';
    const phrases={
     'katuosoite':from?'Mikä on nykyinen katuosoitteesi?':'Mikä on uusi katuosoitteesi?',
     'postinumero':from?'Mikä on lähtöosoitteen postinumero?':'Mikä on uuden osoitteen postinumero?',
     'kaupunki':from?'Mistä kaupungista muutat?':'Mihin kaupunkiin muutat?',
     'asukkaat':from?'Kuinka monta henkilöä asuu nykyisessä asunnossa?':'Kuinka monta henkilöä muuttaa uuteen asuntoon?',
     'talotyyppi':from?'Millaisesta rakennuksesta muutat?':'Millaiseen rakennukseen muutat?',
     'hissi':'Onko '+place+' hissi?',
     'kerros':'Missä kerroksessa asunto on '+place+'?',
     'pinta-ala (m²)':'Kuinka monta neliömetriä asunnossa on '+place+'?'
    };
    if(phrases[scoped[2]])return phrases[scoped[2]];
   }
  }
  return label+'?';
 };
 const question=f=>{const label=f.label.replace(/[?:.]+$/,'');return (/[?]$/.test(f.label)?f.label:promptFor(label))+(f.options.length?'\n'+f.options.join(' / ')+(f.type==='checkbox'?tr(' (Voit valita useita.)',' (Du kan välja flera.)',' (You can choose several.)'):''):f.type==='checkbox'?tr('\nKyllä / Ei','\nJa / Nej','\nYes / No'):'')+(!f.required?tr(' (Voit ohittaa.)',' (Du kan hoppa över.)',' (You can skip.)'):'');};
 const q=f=>{
  const hints=[f.help];
  if(f.min||f.max)hints.push([f.min&&tr('Vähintään ','Minst ','Minimum ')+f.min,f.max&&tr('Enintään ','Högst ','Maximum ')+f.max].filter(Boolean).join(' · '));
  if(f.minlength||f.maxlength)hints.push((f.minlength||0)+'–'+Math.min(1200,Number(f.maxlength||1200))+tr(' merkkiä',' tecken',' characters'));
  return [question(f),...hints].filter(Boolean).join('\n');
 };
 const reply=(s,answer)=>{
  const field=s?.phase==='collect'&&!s.pendingAddon?s.schema[s.index]:null;
  const choices=field?.options?.length&&answer.includes(field.options.join(' / '))?{labels:field.options,multiple:field.type==='checkbox',optional:!field.required}:null;
  const editChoices=s?.phase==='confirm'&&!s.pendingAddon?visibleIndices(s).map((i,n)=>({label:s.schema[i].label,value:'edit '+(n+1)})):null;
  return {state:s,answer,...(editChoices?{editChoices}:{}),...(choices?{formChoices:choices}:{})};
 };
 const applicable=(s,f)=>!has(f,'when')||s.values[0]===f.when;
 const visibleIndices=s=>s.schema.flatMap((f,i)=>applicable(s,f)?[i]:[]);
 const summary=s=>[...visibleIndices(s).map((i,n)=>(n+1)+'. '+s.schema[i].label+': '+(s.estimateFields?.[i]?tr('Pinta-ala arvioitava','Ytan behöver uppskattas','Area to be estimated'):s.values[i]||tr('Ei ilmoitettu','Ej angivet','Not provided'))),...noteLines(s,L),...(s.exclusions?.length?[tr('Rajattu pois','Ingår inte','Excluded')+': '+s.exclusions.join(', ')]:[]),...(s.addons?.length?[tr('Lisätyöt','Tilläggsarbeten','Additional work')+': '+s.addons.join(', ')]:[])].join('\n');
 // Only fill unambiguous fields using the original form's validator.
 const inferredValues=(draft,opening=false)=>{
  const {facts,description}=quoteFacts(raw);
  if(opening&&description!==quoteDescription(description))facts.scope=quoteDescription(description);
  const kinds={city:/^(?:paikkakunta|kaupunki|city|town|ort|stad)$/,size:/^(?:pinta-ala|koko|area|yta)(?:\s*\(m²\))?$/,address:/^(?:katuosoite|kohdeosoite|osoite|address|street address|gatuadress)$/,timing:/^(?:toivottu ajankohta|ajankohta|timing|preferred date|onskad tidpunkt)$/,contact:/^(?:sahkoposti|e-?mail|e-post)$/,scope:/^(?:palvelu|tyon kuvaus|service|tjanst)$/};
  const mapped=[];
  const move=scopedMove(raw);
  const route=movementCities(raw);
  for(const i of visibleIndices(draft)){
   const field=draft.schema[i],key=norm(field.label).match(/^(mista|mihin)\s*[–—-]\s*(kerros|hissi|kaupunki|paikkakunta)$/);
   if(!key)continue;
   const val=/kaupunki|paikkakunta/.test(key[2])?route[key[1]==='mista'?'from':'to']:move[key[1]+' '+(key[2]==='hissi'?'lift':'floor')];
   if(val&&parseAnswer(field,val)!==null)mapped.push([i,val]);
  }
  for(const [kind,value] of Object.entries(facts)){
   if(!kinds[kind])continue;
   const targets=visibleIndices(draft).filter(i=>kinds[kind].test(norm(draft.schema[i].label)));
   if(targets.length!==1)continue;
   const index=targets[0],field=draft.schema[index];
   const valid=parseAnswer(field,kind==='size'&&field.type==='number'?value.split(' ')[0]:value);
   if(valid!==null)mapped.push([index,valid]);
  }
  return mapped;
 };
 const review=draft=>tr('Tarkista tiedot:','Kontrollera uppgifterna:','Please review your details:')+'\n'+summary(draft)+'\n\n'+(preview?tr('Viimeistelläänkö demo? Vastaa kyllä tai ei tai kirjoita ”korjaa 2”. Tietoja ei lähetetä yritykselle.','Avsluta demon? Svara ja eller nej eller skriv ”ändra 2”. Inget skickas till företaget.','Finish the demo? Reply yes or no, or type “edit 2”. Nothing will be sent to the company.'):tr('Saanko välittää nämä tiedot tiimillemme? Vastaa kyllä tai ei. Voit myös korjata kohdan, esimerkiksi ”korjaa 2”.','Får jag skicka uppgifterna till vårt team? Svara ja eller nej. Du kan också skriva exempelvis ”ändra 2”.','May I send these details to our team? Reply yes or no. You can also type “edit 2”.'));
 const advance=draft=>{
  const missing=visibleIndices(draft).find(i=>!has(draft.values,i));
  draft.index=missing??draft.schema.length;
  draft.phase=missing===undefined?'confirm':'collect';
  return draft.phase==='confirm'?review(draft):q(draft.schema[missing]);
 };
 const booking=/\b(?:varaa(?:n)? (?:aika|ajan|kaynti)|varata (?:ajan|kaynnin)|ajanvaraus|varauspyynto|sopia kaynnin|book (?:a |an )?(?:appointment|visit|time)|boka (?:en )?tid)\b/;
 const kindFor=n=>requestQuote.test(n)||n==='tarjouspyynto'?'quote':booking.test(n)?'booking':requestContact.test(n)||n==='yhteydenotto'?'contact':null;
 const routeLabel={quote:tr('Tarjouspyyntö','Offert','Quote'),booking:tr('Ajanvaraus','Tidsbokning','Booking'),contact:tr('Yhteydenotto','Kontakt','Contact')};
 const begin=(schema,opening)=>{
  const s={id:active?state.id:newId,importedForm:true,lang:L,phase:'collect',schema,index:0,values:{},expires:now+86400000};
  s.opening=opening;s.notes=customerNotes(opening);raw=opening;
  for(const [i,v] of inferredValues(s,true))s.values[i]=v;
  return reply(s,tr('Totta kai! ','Absolut! ','Of course! ')+advance(s));
 };
 if(!active||state.phase==='route'){
  if(active&&(cancel||no))return reply(null,tr('Selvä, peruutettu.','Avbrutet.','Cancelled.'));
  const kind=kindFor(n);
  const vague=/^(?:tarvitsen |haluaisin apua |i need |jag behöver )/i.test(raw)&&!isIntakeSideQuestion(raw);
  if(!active&&!kind&&!vague)return null;
  // A mention of a quote is not consent to start a collection.
  if(/\b(?:en halua|emme halua|ei tarvita|ei tarvitse|ei kiitos|do not want|don't want|dont want|no need|not interested|vill inte|behover inte|nej tack)\b/.test(n))return null;
  if(/^(?:mika|mitka|miten|milla|miksi|paljonko|onko|saanko tietoa|what|how much|why|which|vad|hur mycket|varfor|vilken)\b/.test(n))return null;
  if(/(?:missa|mista|where|var finns).*(?:lomake|form|formular)/.test(n))return null;
  const forms=completeWebsiteForms(rows);
  const candidates=active?forms.filter(f=>state.routeIds.includes(f[0].id)):forms.filter(f=>!kind||f[0].kind===kind);
  if(!candidates.length||!active&&!kind&&new Set(candidates.map(f=>f[0].kind)).size<2)return null;
  const unique=candidates.filter((f,i)=>!candidates.slice(0,i).some(g=>isDeepStrictEqual(f.map(({id,...v})=>v),g.map(({id,...v})=>v))));
  const label=f=>{
   const title=routeLabel[f[0].kind];
   if(unique.filter(g=>g[0].kind===f[0].kind).length===1)return title;
   const source=rows.find(r=>readWebsiteFormField(r)?.id===f[0].id);
   let path='';try{path=new URL(source.sourceUrl||source.source_url).pathname;}catch{}
   return title+' '+(unique.indexOf(f)+1)+' · '+(path==='/'?'':path+' · ')+f[0].label;
  };
  if(active){
   const selected=unique.find(f=>norm(label(f))===n)||((kind&&unique.filter(f=>f[0].kind===kind).length===1)?unique.find(f=>f[0].kind===kind):null);
   if(selected)return begin(selected,state.opening);
  }else if(unique.length===1)return begin(unique[0],raw);
  const choices=unique.map(label);
  const s={id:active?state.id:newId,importedForm:true,lang:L,phase:'route',schema:unique[0],routeIds:unique.map(f=>f[0].id),opening:active?state.opening:raw,values:{},expires:now+86400000};
  return {state:s,answer:tr('Miten haluaisit edetä?','Hur vill du gå vidare?','How would you like to proceed?')+'\n'+choices.join(' / '),formChoices:{labels:choices,multiple:false}};

 }
 const s={...state,values:{...state.values},expires:now+86400000};
 if(cancel||s.phase==='confirm'&&no&&!s.pendingAddon)return reply(null,tr('Selvä, pyyntöä ei lähetetty.','Okej, förfrågan skickades inte.','Okay, the request was not sent.'));
 const current=completeWebsiteForms(rows).find(form=>form[0].id===s.schema?.[0]?.id);
 if(!current||!isDeepStrictEqual(current,s.schema))return reply(null,tr('Lomakkeen tiedot ovat muuttuneet. Aloita pyyntö uudelleen.','Formuläret har ändrats. Börja om med din förfrågan.','The form has changed. Please start your request again.'));

 const areaFields=visibleIndices(s).filter(i=>measurementLabel.test(s.schema[i].label)&&!s.schema[i].options.length);
 if(s.areaChoice&&!cancel){
  const value=raw.match(/^(\d+(?:[.,]\d+)?)(?:\s*m[²2])?$/i)?.[1]?.replace(',','.');
  if(value&&s.areaChoice.values.includes(value)&&parseAnswer(s.schema[s.areaChoice.index],value)!==null){
   s.values[s.areaChoice.index]=value;delete s.areaChoice;return reply(s,advance(s));
  }
  return reply(s,s.areaChoice.values.join(' / ')+' m²?');
 }
 if(areaFields.length===1){
  const i=areaFields[0],v=conflictingArea(raw,s.values[i]);
  if(v&&parseAnswer(s.schema[i],v[1])!==null){s.areaChoice={index:i,values:v};return reply(s,tr('Mitoista tulee ','Måtten ger ','The dimensions give ')+v[1]+' m². '+tr('Kumpi pinta-ala kuuluu työhön?','Vilken yta gäller arbetet?','Which area is included in the work?')+' '+v.join(' / ')+' m²?');}
 }
 const notes=customerNotes(raw);
 if(Object.keys(notes).length&&!isIntakeSideQuestion(raw)){
  s.notes={...s.notes,...notes};
  const contact=raw.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}|\+?\d[\d -]{6,}\d/i)?.[0];
  const f=s.schema[s.index];
  if(contact&&f&&['email','tel'].includes(f.type)&&parseAnswer(f,contact)!==null){s.values[s.index]=contact;}
  return reply(s,tr('Kirjasin tämän. ','Noterat. ','Noted. ')+advance(s));
 }
 const removed=s.schema[0].kind==='quote'&&scopeChange(raw);
 if(removed){
  s.addons=(s.addons||[]).filter(v=>!sameWork(v,removed));
  s.exclusions=[...new Set([...(s.exclusions||[]),removed])];
  for(const [i,v] of Object.entries(s.values))if(/palvelu|service|työn kuvaus|tjänst/i.test(s.schema[i].label)&&!s.schema[i].options.length)s.values[i]=amendedScope(v,removed);
  delete s.pendingAddon;return reply(s,advance(s));
 }
 if(s.pendingAddon&&(yes||no)){
  if(yes)s.addons=[...new Set([...(s.addons||[]),s.pendingAddon])];
  delete s.pendingAddon;
  return reply(s,(yes?tr('Lisäsin työn tarjouspyyntöön. ','Jag lade till arbetet. ','I added the work. '):'')+advance(s));
 }
 if(isIntakeSideQuestion(raw)&&s.schema[0].kind==='quote'){
  const offer=quoteAddon(raw,serviceRows,L,s);
  if(offer){s.pendingAddon=offer.extra;return {...(offer.source?{answerSource:offer.source}:{}),...reply(s,offer.answer+' '+tr('Lisätäänkö tämä työ tarjouspyyntöön?','Vill du ta med arbetet i offerten?','Would you like this work included in the quote?'))};}
 }
 if(s.pendingAddon&&!isIntakeSideQuestion(raw))return reply(s,tr('Lisätäänkö työ? Vastaa kyllä tai ei.','Lägg till arbetet? Svara ja eller nej.','Add the work? Reply yes or no.'));
 if(/\b(?:olikin|onkin|sori|tarkoitin|actually|i meant|egentligen|korjaus)\b/.test(n)){
  const changes=inferredValues(s);
  for(const [i,value] of changes){
   const label=norm(s.schema[i].label);
   const side=label.match(/^(mista|mihin)\s*[–—-]\s*(?:kaupunki|paikkakunta)$/)?.[1];
   if(side&&s.values[i]&&norm(s.values[i])!==norm(value)){
    for(const j of visibleIndices(s)){
     const parts=norm(s.schema[j].label).split(/\s*[–—-]\s*/);
     if(parts[0]===side&&['osoite','katuosoite','postinumero'].includes(parts[1]))delete s.values[j];
    }
   }
   s.values[i]=value;
  }
  if(changes.length)return reply(s,(Object.keys(movementCities(raw)).length?tr('Päivitin reitin. Mahdollinen aiempi hinta-arvio pitää tarkistaa. ','Jag uppdaterade rutten. En tidigare prisuppskattning behöver ses över. ','I updated the route. Any previous estimate needs to be checked. '):'')+advance(s));
  return reply(s,tr('Mitä tietoa haluat korjata?','Vilken uppgift vill du ändra?','Which detail would you like to change?'));
 }
 if(s.phase==='confirm'){
  if(isIntakeSideQuestion(raw))return {...reply(s,tr('Vahvista lähetys vastaamalla kyllä tai ei.','Bekräfta med ja eller nej.','Confirm with yes or no.')),sideQuestion:true};
  const edit=n.match(/^(?:korjaa|muokkaa|andra|redigera|edit|change)\s+(\d+)\.?$/);
  if(edit){const index=visibleIndices(s)[Number(edit[1])-1];if(index!==undefined){s.index=index;s.phase='collect';s.editing=true;return reply(s,q(s.schema[index]));}}
  if(!yes)return reply(s,tr('Vahvista lähetys vastaamalla kyllä tai ei. Voit myös kirjoittaa esimerkiksi ”korjaa 2”.','Bekräfta med ja eller nej. Du kan också skriva exempelvis ”ändra 2”.','Confirm with yes or no. You can also type “edit 2”.'));
  const find=re=>s.schema.findIndex(f=>applicable(s,f)&&re.test(norm(f.label)));
  const email=s.schema.findIndex(f=>applicable(s,f)&&(f.type==='email'||/email|sahkopost|e.post/.test(norm(f.label))));
  const phone=s.schema.findIndex(f=>applicable(s,f)&&(f.type==='tel'||/phone|puhel|telefon/.test(norm(f.label))));
  const name=find(/^(?:nimi|name|namn|etu.nimi|fornamn|first name|full name|koko nimi|your name|ditt namn|yhteyshenkilo|contact person)/);
  const result=reply({id:s.id,importedForm:true,lang:L,phase:'done',expires:s.expires},preview?tr('Demo valmis. Oikeaa pyyntöä ei lähetetty.','Demon är klar. Ingen riktig förfrågan skickades.','Demo complete. No real request was sent.'):tr('Kiitos! Pyyntösi on tallennettu meille.','Tack! Din förfrågan har sparats hos oss.','Thank you! Your request has been saved for us.'));
  if(preview)result.teamPreview=summary(s);
  if(!preview)result.lead={id:s.id,name:s.values[name]||'',contact:s.values[email]||s.values[phone]||'',message:(s.schema[0].kind==='booking'?tr('Varauspyyntö – aika vahvistettava','Bokningsförfrågan – tid ska bekräftas','Booking request – time to be confirmed')+'\n':'')+summary(s)+(s.schema.some((f,i)=>applicable(s,f)&&s.values[i]&&(f.type==='date'||/ajankohta|toiveaika|preferred date|önskad tid/i.test(f.label)))&&s.schema[0].kind==='quote'?tr('\nAvoin asia: vahvista toivottu ajankohta.','\nÅterstår: bekräfta önskad tid.','\nPending: confirm the requested date.'):'')};
  return result;
 }
 const f=s.schema[s.index];if(!f)return null;
 const retry=()=>reply(s,f.options.length?tr('En saanut valinnasta varmuutta. Voit tarkentaa tai käyttää vaihtoehdon nimeä.','Jag kunde inte avgöra valet. Förtydliga gärna eller använd alternativets namn.','I could not identify the choice. Please clarify or use the option name.')+'\n'+q(f):q(f));
 if(!raw||raw.length>1200)return retry();
 if(isIntakeSideQuestion(raw))return {...reply(s,q(f)),sideQuestion:true};
 if(L==='fi'&&!f.options.length&&(f.type==='date'||/ajankohta|päivämäärä/i.test(f.label))){
  const date=clarifyQuoteDay(raw,s.pendingDay,now);
  if(date?.question){s.pendingDay=date.day;return reply(s,date.question);}
  if(date?.value)raw=date.value;
 }
 if(measurementLabel.test(f.label)&&!f.options.length&&['text','number','textarea'].includes(f.type)){
  if(unknownSize.test(raw)&&!s.awaitDimensions){s.awaitDimensions=true;return reply(s,dimensionPrompt(tr));}
  const area=measuredArea(raw);
  if(area)raw=f.type==='number'?area:area+' m²';
  if(s.awaitDimensions&&unknownSize.test(raw)){
   // The chat records a request for a human estimate, never a fabricated measurement.
   s.values[s.index]='';s.estimateFields={...s.estimateFields,[s.index]:true};
   delete s.awaitDimensions;delete s.editing;
   return reply(s,advance(s));
  }
 }
 // Parse explicit labels only. Stage all changes before committing any of them.
 const lines=raw.split(/\r?\n|;\s*(?=[^:;\n]{1,180}:)/);
 const keyed=lines.map(line=>line.match(/^\s*([^:\n]{1,180}):\s*(.*)$/));
 const key=v=>norm(v).trim().replace(/[?:.]+$/,'').trim();
 const indices=k=>s.schema.flatMap((field,i)=>applicable(s,field)&&key(field.label)===key(k)?[i]:[]);
 const staged=new Map();
 if(lines.length>1&&keyed.some(m=>m&&indices(m[1]).length)){
  const ambiguous=()=>reply(s,tr('Tarkista kenttien nimet tai vastaa yksi kerrallaan.','Kontrollera fältnamnen eller svara ett i taget.','Check the field names or answer one at a time.')+'\n'+q(f));
  if(s.editing||lines.length>s.schema.length||s.schema.some(f=>has(f,'when'))&&!has(s.values,0))return ambiguous();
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
  const mapped=inferredValues(s);
  if((mapped.length>1||mapped.length&&Object.keys(scopedMove(raw)).length)&&!s.editing){
   for(const [i,v] of mapped)if(!has(s.values,i))staged.set(i,v);
  }else{
   let value=parseAnswer(f,raw);
   if(f.type==='checkbox'&&f.options.length){
    const pending=s.unresolvedChoices?.index===s.index?s.unresolvedChoices.labels:[];
    const withoutRequired={...f,requiredOptions:[]};
    const negative=/\b(?:ei|en|not|no|inte|nej|ilman|without|utan)\b/.test(norm(raw));
    if(!negative&&value!==''&&pending.length){
     const addition=parseAnswer(withoutRequired,raw);
     if(addition)value=parseAnswer(f,[...pending,addition].join('; '));
    }
    if(!negative&&value===null){
     const parts=raw.split(/,(?![^()]*\))|;|\s+(?:ja|and|och)\s+/iu).map(v=>v.trim()).filter(Boolean);
     const known=new Set(pending),unknown=[];
     for(const part of parts){
      const label=parseAnswer(withoutRequired,part);
      if(label&&f.options.includes(label))known.add(label);
      else unknown.push(part);
     }
     if(known.size&&unknown.length){
      s.unresolvedChoices={index:s.index,labels:[...known]};
      return reply(s,f.label+'\n'+tr('Tunnistin: ','Jag uppfattade: ','I understood: ')+[...known].join(', ')+'. '+tr('Mitä vaihtoehtoa tarkoitit ilmauksella ','Vilket alternativ menade du med ','Which option did you mean by ')+ '“'+unknown.join(', ')+'”?\n'+f.options.filter(o=>!known.has(o)).join(' / '));
     }
    }
   }
   if(value===null)return retry();
   delete s.unresolvedChoices;
   staged.set(s.index,value);
  }
 }
 for(const [i,value] of staged){
  if(i===0&&s.schema.some(f=>has(f,'when'))&&s.values[0]!==value)for(const k of Object.keys(s.values))if(k!=='0')delete s.values[k];
  if(s.estimateFields)s.estimateFields=Object.fromEntries(Object.entries(s.estimateFields).filter(([index])=>Number(index)!==i));
  s.values[i]=/ajankohta|toiveaika|toivottu aika|preferred date|önskad tid/i.test(s.schema[i].label)?datedPreference(value,now):value;
 }
 delete s.editing;
 delete s.pendingDay;
 delete s.awaitDimensions;
 return reply(s,advance(s));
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
  // The canonical website labels remain the only stored values. Accept a
  // unique abbreviation or a distinctive phrase from an option, never guess
  // between multiple matches or interpret negated selections as affirmative.
  const key=p=>norm(p).trim().replace(/[.!]+$/,'').trim().replace(/\s+/g,' ');
  const choice=p=>{
   const value=key(p);
   if(!value)return null;
   const exact=f.options.filter(o=>key(o)===value);
   if(exact.length)return exact.length===1?exact[0]:null;
   if(/[?]/.test(value))return null;
   if(/\b(?:ei|en|not|no|inte|nej|ilman|without|utan)\b/.test(value))return null;
   if(norm(f.label)==='muuttotyyppi'&&/^(koti|yritys)$/.test(value)){
    const short=f.options.filter(o=>key(o)===value+'muutto');
    if(short.length===1)return short[0];
   }
   if(!/^[a-z][a-z -]{4,}$/.test(value))return null;
   const aliases={laatikot:/\bmuuttolaatikot\b/,kierratys:/\bkierratys(?:palvelu)?\b/};
   const match=o=>{
    const option=key(o);
    // Whole-option prefix, or complete distinctive words in a longer
    // checkbox label (e.g. "kierrätyspalvelu" within an alternative).
    if(f.type==='checkbox'&&Object.hasOwn(aliases,value)&&aliases[value].test(option))return true;
    if(option.startsWith(value)&&value.length>=Math.ceil(option.length*.6))return true;
    if(f.type!=='checkbox'||value.length<7)return false;
    const words=option.split(/[^a-z0-9]+/).filter(Boolean);
    const requested=value.split(/[ -]+/).filter(Boolean);
    return requested.every(w=>w.length>=3)&&words.some((_,i)=>requested.every((w,j)=>words[i+j]===w));
   };
   const matches=f.options.filter(match);
   return matches.length===1?matches[0]:null;
  };
  const single=choice(raw);
  if(single)return (f.requiredOptions||[]).every(o=>o===single)?single:null;
  if(f.type!=='checkbox')return null;
  if(!f.required&&no)return '';
  // Keep comma-containing literal labels intact via the exact match above.
  // For a list, treat commas outside parentheses, semicolons and line breaks
  // as separators; conjunctions are only a fallback for an unmatched part.
  const chunks=raw.split(/[;\n]+|,(?![^()]*\))/).map(x=>x.trim()).filter(Boolean);
  const selected=[];
  for(const chunk of chunks){
   const direct=choice(chunk);
   if(direct){selected.push(direct);continue;}
   const parts=chunk.split(/\s+(?:ja|and|och)\s+/i);
   if(parts.length<2)return null;
   for(const part of parts){const option=choice(part);if(!option)return null;selected.push(option);}
  }
  if(!selected.length||(f.requiredOptions||[]).some(o=>!selected.includes(o)))return null;
  const result=f.options.filter(o=>selected.includes(o)).join('; ');
  return result.length<=1200?result:null;
 }
 if(f.type==='checkbox'&&(!yes&&!no||f.required&&!yes))return null;
 return raw.endsWith('?')?null:raw;
}
