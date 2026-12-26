const fold=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
const tr=(l,fi,sv,en)=>({fi,sv,en}[l]||fi);
export function conversationClosed(s){return /^(?:kiitti|kiitos|tack|thanks)[,!. ]+(?:taa selvis|tama selvisi|asia selvisi|siina kaikki|det loste sig|that worked|that.s all)[. !]*$/.test(fold(s));}
export function repeatedQuestion(s){return /et vastannut|ei vastannut kysymykseen|kysyin jo|didn.t answer|you didn.t answer|du svarade inte/.test(fold(s));}
export function nextTroubleshootingStep(message,history,rows,lang){
 const prev=history?.at(-1);
 const context=fold(message+' '+(prev?.question||''));
 if(!/tilausvahvistus|tilausvahvistusta|order confirmation|orderbekraftelse/.test(context))return null;
 const matches=rows.filter(r=>/tilausvahvistus|order confirmation|orderbekraftelse/.test(fold(r.title)));
 if(matches.length!==1)return null;
 const r=matches[0];
 const steps=String(r.answer).split(/\n+|(?<=[.!?])\s+/).map(s=>s.replace(/^\s*\d+[.)]\s*/,'').trim()).filter(Boolean);
 if(steps.length<2||steps.length>8||steps.some(s=>s.length>350))return null;
 const done=/tarkistin|katsoin|kokeilin|checked|tried|kollat|kontrollerat/.test(fold(message));
 if(prev&&!done&&!/en saanut|ei tullut|didn.t get|inte fatt/.test(fold(message)))return null;
 let index=0;
 if(done){
  const found=steps.findIndex(s=>prev?.answer?.includes(s));
  if(found>=0)index=found+1;
  else if(/roskapost|spam|skrappost/.test(fold(message)))index=steps.findIndex(s=>/roskapost|spam|skrappost/.test(fold(s)))+1;
  else return null;
 }
 if(index>=steps.length)return null;
 return sourced(steps[index],[r]);
}
const sourced=(answer,selected)=>({answer,selected,sourceIds:selected.map(r=>r.id).filter(Boolean),intent:'Asiakaskysymys',confidence:.93,handoff:false});
export function referencedOffer(message,history,rows,parse,lang){
 const m=fold(message).replace(/[.!?]+$/,'');
 const selector=/^(?:(?:tarkoitin|haluan nahda|nayta|show me|i meant|jag menade|visa) )?(?:(?:sita|sen|se|the|den) )?(eka|ekan|ensimmainen|ensimmaista|first|forsta|toinen|toista|second|andra|halvempi|halvempaa|edullisempi|edullisempaa|cheaper(?: one)?|billigare|sininen|sinista|blue(?: one)?|bla)$/.exec(m);
 if(!selector)return null;
 const prev=fold(history?.at(-1)?.answer);
 if(!prev)return null;
 const items=rows.map(row=>({row,p:parse(row)})).filter(({p})=>p?.name&&prev.includes(fold(p.name))).sort((a,b)=>prev.indexOf(fold(a.p.name))-prev.indexOf(fold(b.p.name)));
 if(items.length<2)return null;
 const key=selector[1];
 let candidates;
 if(/halv|edull|cheap|billig/.test(key)){
  if(items.some(x=>!Number.isFinite(x.p.price))||new Set(items.map(x=>x.p.currency)).size!==1)candidates=[];
  else candidates=items.filter(x=>x.p.price===Math.min(...items.map(y=>y.p.price)));
 }else if(/sin|blue|bla/.test(key))candidates=items.filter(x=>/sininen|blue|bla/.test(fold([x.p.name,x.p.colors].join(' '))));
 else candidates=[items[/toinen|toista|second|andra/.test(key)?1:0]];
 if(candidates.length!==1)return {answer:tr(lang,'Mitä näistä tuotteista tarkoitit?','Vilken av produkterna menade du?','Which product did you mean?')+' '+items.slice(0,4).map(x=>x.p.name).join(' / '),handoff:false,intent:'Tarkennus',confidence:.9,sourceIds:[],selected:[]};
 const {p,row}=candidates[0];
 return {...sourced(p.name+(Number.isFinite(p.price)?' · '+p.price+' '+(p.currency||''):'')+'.',[row]),intent:'Tuotteet'};
}
export function formatPrevious(message,history,rows){
 const last=history?.at(-1),q=fold(message).replace(/[.!?]+$/,'');
 if(!last||!['lyhyesti','tiivista','short version','kortfattat','nayta vaiheittain','vaiheittain','step by step','steg for steg'].includes(q))return null;
 const matches=rows.filter(r=>r.answer&&String(r.answer).length>12&&(last.answer===r.answer||last.answer?.includes(r.answer)));
 if(matches.length!==1)return null;
 const r=matches[0];
 const lines=String(r.answer).split(/\n+|(?<=[.!?])\s+/).map(s=>s.trim()).filter(Boolean);
 if(/vaihe|step|steg/.test(q))return sourced(lines.map((s,i)=>(i+1)+'. '+s.replace(/^\d+[.)]\s*/, '')).join('\n'),[r]);
 const filtered=lines.filter(s=>!/^((lisatiet|lue lisa|read more|las mer)|voit myos ottaa yhteytta)/.test(fold(s)));
 return sourced((filtered.length?filtered:lines).join(' '),[r]);
}
export function department(message){
 const s=fold(message);
 if(/laskukopio|laskutuk|invoice copy|billing department|fakturakopia/.test(s))return /laskutus|billing|fakturering/i;
 if(/rikkoutunut|rikki|broken product|trasig vara/.test(s))return /huolto|korjaus|repairs?|serviceverkstad/i;
 if(/noutopiste|pickup point|utlamningsstalle/.test(s))return /noutopiste|pickup|utlämningsställe/i;
 return null;
}
export function noticeReply(message,rows,now=Date.now()){
 const words=fold(message).split(/[^a-z0-9]+/).filter(Boolean);
 const hits=rows.filter(r=>r.source_type==='owner_notice'&&Date.parse(r.valid_until)>now&&Array.isArray(r.keywords)&&r.keywords.some(k=>words.some(w=>w.startsWith(fold(k))&&fold(k).length>=4)));
 if(hits.length!==1)return null;
 return sourced(hits[0].answer,hits);
}
export function colloquialQuestion(text){
 const raw=String(text||'').trim();
 const pairs=[[/^onko\b/i,'Onks'],[/^voiko\b/i,'Voiks'],[/^saako\b/i,'Saaks'],[/^miten\b/i,'Mites'],[/^can you\b/i,'Could you'],[/^finns det\b/i,'Har ni']];
 for(const [p,repl] of pairs)if(p.test(raw))return raw.replace(p,repl);
 return raw;
}
export function catalogPriceConflicts(rows){
 const groups=new Map();
 for(const r of rows){
  if(!r.approved||r.refresh_pending||r.source_type!=='website'||!r.source_url)continue;
  const a=String(r.answer||'').trim().match(/^([^:\n]{3,80}):\s*(\d+(?:[.,]\d+)?)\s*(€|EUR)(\s*\/\s*(?:h|kpl|m²))?\s*\.?$/i);
  if(!a)continue;
  const key=fold(a[1]+' '+(a[4]||'')),group=groups.get(key)||[];
  group.push({title:a[1],amount:Number(a[2].replace(',','.')),unit:a[4]||'',url:r.source_url});groups.set(key,group);
 }
 return [...groups.values()].filter(g=>new Set(g.map(v=>v.amount)).size>1&&new Set(g.map(v=>v.url)).size>1);
}
export function currentProductHelp({message,history,rows,pageUrl,parse,lang}){
 const previous=history?.at(-1),q=fold(message);
 const compatible=/sopiiko tama|yhteensopiv|compatible with|work with my|passar den|kompatibel/.test(q);
 const modelPrompt=/mika laitteen malli|which device model|vilken enhetsmodell/.test(fold(previous?.answer));
 const alternate=/vaihtoehto|tilalle|alternative|instead|alternativ/.test(q);
 if(!compatible&&!modelPrompt&&!alternate)return null;
 const products=rows.map(parse).filter(p=>p?.url);
 const cleanUrl=v=>{try{const u=new URL(v);return u.origin+u.pathname.replace(/\/$/,'');}catch{return '';}};
 const p=products.find(p=>cleanUrl(p.url)===cleanUrl(pageUrl));
 if(!p)return null;
 if(compatible||modelPrompt){
  const specs=(p.specs||[]).filter(s=>/yhteensopiv|compatib|kompatib|tuetut mallit|supported models/.test(fold(s.name)));
  if(specs.length)return sourced(p.name+' · '+specs.map(s=>s.name+': '+s.value).join('; '),[p.row]);
  if(!modelPrompt&&!/\d/.test(q))return {answer:tr(lang,'Mikä laitteen malli on?','Vilken enhetsmodell har du?','Which device model do you have?'),handoff:false,intent:'Tarkennus',sourceIds:[],selected:[],confidence:.9};
  return {answer:tr(lang,'Emme pysty vahvistamaan mallin yhteensopivuutta tuotetiedoista. Voimme tarkistaa sen asiakaspalvelussa.','Vi kan inte bekräfta kompatibiliteten i produktuppgifterna. Kundtjänsten kan kontrollera den.','We cannot confirm compatibility from the product information. Our team can check.'),handoff:true,supportHandoff:true,confidence:.3,intent:'Tuotteet',sourceIds:[],selected:[]};
 }
 if(!p.productType||!Number.isFinite(p.price)||!p.currency||!['outofstock','out of stock','ei varastossa'].includes(fold(p.availability).replace(/^https?:\/\/schema.org\//,'')))return null;
 const size=fold((previous?.question||'')+' '+message).match(/(?:koko|size|storlek)\s*(\d{1,2}|xxl|xl|xs|s|m|l)\b/)?.[1];
 // A listed size alone cannot establish that a specific variant is in stock.
 const alternatives=products.filter(v=>v.url!==p.url&&v.productType===p.productType&&v.currency===p.currency&&Number.isFinite(v.price)&&(v.maxPrice??v.price)<=p.price&&['instock','in stock','varastossa'].includes(fold(v.availability).replace(/^https?:\/\/schema.org\//,''))&&(!size||(v.sizes?.length===1&&fold(v.sizes[0])===size))&&(p.materials||[]).every(m=>v.materials?.includes(m))&&(p.colors||[]).every(c=>v.colors?.includes(c))).slice(0,3);
 if(!alternatives.length)return null;
 return {...sourced(alternatives.map(v=>v.name+' · '+v.price+' '+v.currency).join('\n'),alternatives.map(v=>v.row)),intent:'Tuotteet'};
}
export function channelPolicy(message,history,rows,lang){
 const prev=history?.at(-1),q=fold(message);
 const follow=/ostitko tuotteen|did you buy the item|kopte du varan/.test(fold(prev?.answer));
 if(!follow&&!/palauttaa.*myymalaan|return.*(?:in store|to (?:the |a )?store)|returnera.*butik/.test(q))return null;
 const policy=rows.filter(r=>/palaut|return|retur/.test(fold(r.title)));
 const online=policy.filter(r=>/verkkokaup|online|natbutik/.test(fold(r.title))),store=policy.filter(r=>/myymala|in.store|butikskop/.test(fold(r.title)));
 if(online.length!==1||store.length!==1||online[0]===store[0])return null;
 const selected=/netista|verkosta|verkkokaupasta|bought online|^online|pa natet/.test(q)?online:/(?:ostin |ostettu |^)(?:myymalasta|liikkeesta)|bought in.store|^in.store|i butik/.test(q)?store:null;
 if(selected)return sourced(selected[0].answer,selected);
 return {answer:tr(lang,'Ostitko tuotteen verkosta vai myymälästä?','Köpte du varan online eller i butik?','Did you buy the item online or in store?'),intent:'Tarkennus',handoff:false,sourceIds:[],selected:[],confidence:.95};
}

export function requestedTerm(message){
 const text=String(message||'').trim().replace(/[?!. ]+$/,'');
 const patterns=[/^mit[aä]\s+(.+?)\s+tarkoittaa$/iu,/^mit[aä]\s+tarkoittaa\s+(.+)$/iu,
   /^what does\s+(.+?)\s+(?:mean|stand for)$/iu,/^(?:define|definition of)\s+(.+)$/iu,
   /^vad (?:betyder|innebär)\s+(.+)$/iu,/^vad står\s+(.+?)\s+för$/iu];
 for(const pattern of patterns){
   const term=text.match(pattern)?.[1]?.trim();
   if(term && term.length<=80)return term;
 }
 return '';
}
