import {supportPurpose,serviceQuestion} from './support-routing.mjs';
// An intake field is not an instruction to treat every visitor message as data.
const fold = value => String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const prefix = /^(?:(?:hei|moi|joo|okei|ok|hi|hej|thanks|kiitos)[,!. ]+)?(?:mutta\s+|mut\s+|ent[aä]\s+|also\s+|but\s+|men\s+)?/;
const interrogative = /^(?:ootteko|oletteks|paaseeko|tarviiko|voitteko|voisittek[oö]|pystyttek[oö]|pystyyk[oö]|onnistuuko|onnistuisiko|teettek[oö]|tarjoatteko|hoidatteko|saako|saisiko|saanko|onko|olisiko|oletteko|kuuluuko|kuuluvatko|miten|miksi|mink[aä]|mit[aä]|mika|miss[aä]|mista|milloin|mill[aä]|kuinka|kauanko|paljonko|maks[a-z]*ko|tarvi[st][a-z]*ko|pit[a-z]*ko|can (?:you|i|we)|could (?:you|i|we)|do (?:you|i|we)|does|is (?:it|there)|are (?:you|there)|would (?:you|it)|will (?:you|it)|how|what|when|where|why|which|kan (?:ni|jag|man)|skulle ni|erbjuder ni|gor ni|har ni|ar det|finns det|vad|hur|var|nar|varfor|vilken|va saljer|vad saljer|saljer ni|kan du|voiks|voitteks|saaks|teetteks)\b/u;
export function isIntakeSideQuestion(message){
 const raw=String(message||'').trim();
 // A tentative short answer such as "next week?" is still a field answer.
 return !!supportPurpose(raw)||interrogative.test(fold(serviceQuestion(raw)).replace(prefix,''))||(/\?\s*$/.test(raw)&&raw.split(/\s+/).length>=4);
}

// Narrow capability questions can be grounded in the actual service card.
// Match the requested action, not incidental terms like "after washing".
// Otherwise let the ordinary answer engine handle the interruption.
export function intakeCapabilityAnswer(message,rows,lang='fi',onSource){
 const q=fold(serviceQuestion(message)).replace(prefix,'').replace(/^(?:voiks te|voitteks)\b/, 'voitteko').replace(/^teetteks\b/, 'teetteko');
 const m=q.match(/^(?:voitteko|voisitteko|pystyttek[oö]|onnistuuko|onnistuisiko|teetteko|tarjoatteko|hoidatteko|can you|could you|do you|kan ni|skulle ni|erbjuder ni|gor ni)\s+(?:(?:myos|viel[aä]|also|too|aven|ocksa)\s+)*(\p{L}{4,})/u);
 if(!m)return null;
 const word=m[1];
 if(/^(?:kertoa|antaa|sanoa|auttaa|tarkistaa|vastata|luvata|vahvistaa|tietaa|selvittaa|tell|help|give|check|confirm|answer|provide|share|beratta|hjalpa|kontrollera|svara|tid|hinta|price|cost|pris|halpa|varata|book|boka)/.test(word))return null;
 const stem=word.slice(0,Math.min(word.length,word.length<=7?4:5));
 const rest=q.slice(m[0].length).replace(/\b(?:pesun|puhdistuksen|tyon) jalkeen\b|\bafter (?:the )?(?:wash|cleaning|work)\b|\befter (?:tvatt|rengoring)\w*\b/g,'');
 const terms=(rest.match(/[a-z]{4,}/g)||[]).filter(v=>!['myos','taman','tassa','sitten','terveisin','also','this','that','please','aven','ocksa','detta'].includes(v));
 const match=new RegExp('(?:^|[^a-z])'+stem+'[a-z]*','i');
 const neg=/\b(?:emme|ei|eivat|ilman|not|never|cannot|can.t|don.t|doesn.t|inte|ej|utan)\b/;
 const descriptions=[], labels=[];
 const hasTerms=text=>terms.every(term=>fold(text).includes(term.slice(0,4)));
 const isSpecificLabel=label=>label.length>=4&&label.length<=100&&label.split(/\s+/).length<=12&&!/[.!?;|]/.test(label)&&!/(?:muu\s*\/|en ole viela varma|not sure|other services|ovriga tjanster)/.test(fold(label));
 for(const row of rows||[]){
  if(row?.approved!==true||row?.source_type!=='website')continue;
  const title=String(row.title||'').replace(/^(?:Palvelut|Services|Tjänster)\s*:\s*/i,'').split(':')[0].trim();
  const answer=String(row.answer||'').trim();
  if(!title||!answer||neg.test(fold(title+' '+answer))||!hasTerms(title+' '+answer))continue;
  const sentences=answer.replace(/^([^:\n]{1,100}):\s*/,'').split(/(?<=[.!?])\s+|\n+/);
  // A full catalogue is not a service description. Prefer a verified
  // sentence in the company's own voice over any service list or label.
  for(const sentence of sentences){
   if(match.test(fold(sentence))&&/\b(?:teemme|tarjoamme|hoidamme|suoritamme|pesemme|oljyamme|maalaamme|we (?:offer|provide|perform|clean|wash|oil)|vi (?:erbjuder|utfor|tvattar|oljar))\b/.test(fold(sentence))&&sentence.length<=360&&hasTerms(title+' '+sentence))descriptions.push({text:sentence,row});
  }
  const lines=answer.split(/\r?\n|;|[•|]/).map(v=>v.trim()).filter(Boolean);
  // Some website builders flatten a menu into a single string. A run
  // of capitalized headings with a choice footer remains a list, not prose.
  const joined=lines.length===1&&/(?:en ole viela varma|not sure|inte saker)/.test(fold(answer))?answer.split(/(?<=[\p{Ll}])\s+(?=[\p{Lu}])/u):[];
  for(const label of [title,...lines,...(joined.length>=3?joined:[])].map(v=>v.replace(/^[-*•\d.) ]+/,'').replace(/^(?:Palvelut|Services|Tjänster)\s*:\s*/i,'').trim())){
   if(isSpecificLabel(label)&&match.test(fold(label))&&hasTerms(label))labels.push({text:label,row});
  }
 }
 const yes=({fi:'Kyllä! ',sv:'Ja! ',en:'Yes! '}[lang]||'Kyllä! ');
 const choose=items=>{
  const best=items.sort((a,b)=>a.text.length-b.text.length)[0];
  onSource?.(best.row,best.text);
  return best.text;
 };
 if(descriptions.length)return yes+choose(descriptions);
 if(labels.length){
  const label=choose(labels);
  const localized=label.charAt(0).toLowerCase()+label.slice(1);
  return ({fi:'Kyllä, meiltä saa myös ',sv:'Ja, vi erbjuder även ',en:'Yes, we also offer '}[lang]||'Kyllä, meiltä saa myös ')+localized+'.';
 }
 return null;
}

export const timingInRequest=/\b(?:(?:tanaan|huome(?:nna|nelle|n|ksi)?|huomis(?:elle|eksi)|ylihuomen(?:na|nelle)|ensi viik(?:olla|olle)|(?:ensi )?(?:maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai)(?:na|lle|ksi|n)?|tomorrow|today|tonight|next week|(?:next )?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)|i morgon|imorgon|idag|i dag|ikvall|nasta vecka|(?:nasta )?(?:mandag|tisdag|onsdag|torsdag|fredag|lordag|sondag))(?:\s+(?:aamulla|iltapaivalla|illalla|morning|afternoon|evening|formiddag|eftermiddag|kvall))?(?:\s+(?:klo\.?|kello|kl\.?|at)\s*\d{1,2}(?::\d{2})?)?)(?![a-z0-9])/;
export const areaInRequest=/(?<![\d.,-])(\d{1,6}(?:[.,]\d{1,2})?)\s*(?:m\s*[²2]|neliometr\w*|nelio(?:ta|n)?|kvadratmetr\w*|square\s+met(?:er|re)s?)(?![\p{L}\d])/u;
// Extract only values with explicit units, date words, or an address marker.
export function quoteFacts(raw){
 const folded=fold(raw);
 const facts={};
 const spans=[];
 const take=(key,match,value)=>{
   if(!match)return;
   facts[key]=value??raw.slice(match.index,match.index+match[0].length);
   spans.push([match.index,match.index+match[0].length]);
 };
 const areas=[...folded.matchAll(new RegExp(areaInRequest.source,'gu'))];
 if(areas.length===1&&Number(areas[0][1].replace(',','.'))>0)take('size',areas[0],areas[0][1]+' m²');
 const times=[...folded.matchAll(new RegExp(timingInRequest.source,'g'))];
 if(times.length===1)take('timing',times[0]);
 if(times.length===2&&/^\s*(?:tai|or|eller|vaihtoehtoisesti)\s*$/i.test(folded.slice(times[0].index+times[0][0].length,times[1].index))){
  const end=times[1].index+times[1][0].length;facts.timing=raw.slice(times[0].index,end);spans.push([times[0].index,end]);
 }
 const email=raw.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
 take('contact',email);
 const street=raw.match(/\b[\p{L}-]+(?:katu|tie|kuja|polku|tori|vägen|gatan)\s+\d+[a-z]?(?:\s+[A-Z]\s*\d+)?\b/iu);
 take('address',street);
 const city=raw.match(/(?<!\p{L})(?:Turussa|Raisiossa|Helsingissä|Tampereella|Espoossa|Vantaalla|[A-ZÅÄÖ][\p{Ll}-]{2,}(?:ssa|ssä))(?=[\s,.!?]|$)/u)
   ||raw.match(/\b(?:turussa|raisiossa|helsingissä|tampereella|espoossa|vantaalla)\b/iu);
 if(city&&!/kuussa$|viikossa$/iu.test(city[0]))take('city',city);
 let description=raw;
 for(const [a,b] of spans.sort((x,y)=>y[0]-x[0]))description=description.slice(0,a)+' '+description.slice(b);
 description=description.replace(/^[\s,.:–-]+|[\s,.:–-]+$/g,'').replace(/\s+,/g,',').replace(/\s+/g,' ');
 return {facts,description};
}

export function quoteDescription(description){
 return description.replace(/^(?:(?:haluan|haluaisin|tarvitsen)\s+)?(?:tarjouksen|tarjousta|tarjouspyyntö|tarjous)\s+(?:kohteesta\s+)?|^(?:i (?:want|need|would like) (?:a |an )?(?:quote|estimate) for |jag vill ha (?:en )?offert (?:på|för) )/iu,'').trim();
}

export function quoteAddon(raw,serviceKnowledge,L,state){
   let source;
   const answer=intakeCapabilityAnswer(raw,serviceKnowledge,L,(row,excerpt)=>{if(row.source_url)source={url:row.source_url,excerpt};});
   const extra=serviceQuestion(raw).replace(/^(?:voitteks|voiks te|teetteks|voitteko|voisitteko|teettekö|tarjoatteko|onnistuuko|can you|could you|do you|kan ni|erbjuder ni)\s+(?:(?:myös|also|även|också)\s+)?/iu,'').replace(/[?!.]+$/,'').trim().slice(0,120);
   return answer&&extra&&extra!==raw&&(state.addons?.length||0)<12&&!state.addons?.includes(extra)?{answer,extra,...(source?{source}:{})}:null;

}
