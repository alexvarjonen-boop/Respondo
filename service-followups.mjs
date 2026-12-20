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
