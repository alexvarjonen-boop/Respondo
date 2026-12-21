import {returnRequest} from './shop-support.mjs';
// A service noun can occur in an order, a shopping question or an after-sales request.
const fold = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const existingBooking = /(?:siirtaa|siirto|vaihtaa|perua|peruuttaa|reschedule|move|cancel|boka om|omboka|avboka).{0,55}(?:aika|ajan|varau|varaa|varaust|appointment|booking|bokning|tid)|(?:ajan|varaukse|appointment|booking|bokning).{0,28}(?:siirto|peruutus|reschedul|avbok)/;
const complaint = /(?:tyon jalki|lopputulos|tyon laatu).{0,40}(?:epatasai|huono|virhee|petty)|reklamaatio|reklamation|file a complaint|unhappy with the work/;
const advice = /etsin.{0,60}(?:alle \d+|sopiv|suositu)|tarvitsen (?:neuvoa|ohjeita|tietoa|apua valinnassa)|(?:tarvitsen|looking for|jag soker).{0,60}(?:keng|shoes|skor)|mita eroa|what.s the difference|vad ar skillnaden/;
const care = /(?:pesun|oljyaamisen|asennuksen|kasittelyn|huollon) jalkeen|kalusteet takaisin|ennen (?:kayntia|kuin tuutte|asennusta)|before (?:your|my|the) (?:visit|appointment)|infor besoket/;
export function supportPurpose(message){
 const q=fold(message);
 if(returnRequest(q)||/miss[aä] (?:mun |minun )?tilaus|tilausseuranta|seurata tilaust|where.s my order|track my order|spara min order/.test(q))return 'order_support';
 if(existingBooking.test(q))return 'existing_booking';
 if(complaint.test(q))return 'complaint';
 if(advice.test(q))return 'advice';
 if(care.test(q)&&(/\?/.test(q)||/^(?:milloin|koska|miten|mita|voinko|pit[a-z]*ko|when|how|can|nar|hur|kan)\b/.test(q)))return 'care';
 return '';
}
export function serviceQuestion(message){
 const q=String(message||'').trim();
 return q.replace(/^öljyättekö(?=\s|\?)/iu,'Voitteko öljytä');
}
export function asksPetPolicy(message){
 const q=fold(message);
 return /(?:koir\w*|lemmik\w*|dogs?|pets?|hund\w*|husdjur)/.test(q)&&/(?:mukaan|sisaan|tervetull|salli|bring|allowed|welcome|ta med|tillat|valkom)/.test(q);
}
export function unconfirmedPetPolicy(lang){
 return ({fi:'Meillä ei ole vahvistettua tietoa siitä, voiko lemmikin ottaa mukaan. Tarkistathan asian asiakaspalvelustamme ennen käyntiä.',sv:'Vi har ingen bekräftad uppgift om husdjur får följa med. Kontrollera gärna med vår kundtjänst före besöket.',en:'We have no confirmed pet policy. Please check with our team before your visit.'})[lang];
}

export function durationFollowup(message,history,rows){
 if(!/^(?:kauanko (?:siina|se|siihen) (?:menee|kestaa|vie)|kuinka kauan se kestaa|how long does (?:it|that) take|hur lang tid tar det)[?!. ]*$/.test(fold(message)))return null;
 const last=history?.at(-1);
 if(!last||last.handoff)return null;
 const prior=fold(last.question+' '+last.answer);
 const candidates=rows.filter(row=>{
  const label=fold(row.title).replace(/^(?:palvelut|services|tjanster)\s*:\s*/,'').trim();
  return label.length>=5&&prior.includes(label)&&/\d\s*(?:[-–]\s*\d+\s*)?(?:minuut|minut|minutes?|tunti|tunn|hours?|timm)/.test(fold(row.answer));
 });
 if(candidates.length!==1)return null;
 const row=candidates[0];
 const lines=String(row.answer).split(/(?<=[.!?])\s+|\n+/).filter(s=>/(?:kest[aä]|takes? |tar |duration|kesto)/i.test(s)&&/\d/.test(s));
 if(lines.length!==1||lines[0].length>380)return null;
 return {answer:lines[0],handoff:false,confidence:.92,intent:'Palvelut',selected:[row],sourceIds:[row.id].filter(Boolean)};
}

// A published, single-purpose instruction is preferable to a sales prompt.
// Ambiguous branch or service instructions stay with normal retrieval.
const visitorTopics=[
 ['entrance',/sisaankaynti|mista ovesta|which entrance|vilken ingang/,/sisaankaynti|entrance|ingang/],
 ['parking',/parkkeer|pysakoi|parkkipaik|paaseeko autolla|where (?:can i |to )?park|var kan jag parkera/,/pysakoi|parkkeer|pysakonti|parkering|parking|parkkipaik/],
 ['accessible',/esteeto|pyoratuol|wheelchair|rullstol/,/esteeto|pyoratuol|wheelchair|rullstol/],
 ['preparation',/ennen (?:kayntia|kuin tuutte|asennusta)|before (?:your|my|the) (?:visit|appointment)|infor besoket/,/valmistautumi|valmisteluohje|before your visit|preparing for|infor besoket/],
 ['aftercare',/kalusteet takaisin|jalkihoito|aftercare|eftervard/,/hoito-ohje|jalkihoito|aftercare|eftervard/],
 ['existing_booking',existingBooking,/ajan siirto|ajan peruutus|varauksen (?:muuttaminen|siirtaminen|peruuttaminen)|reschedul|cancel.*appointment|ombokning|avbokning/],
 ['complaint',complaint,/reklamaatio|reklamation|complaints?/],
];
export function publishedSupportInstruction(message,rows,lang){
 const query=fold(message);
 const topics=visitorTopics.filter(([,ask])=>ask.test(query));
 if(topics.length!==1)return null;
 const [topic,,heading]=topics[0];
 const records=rows.filter(row=>heading.test(fold(row.title))&&row.answer&&String(row.answer).length<=480&&(!row.lang||row.lang===lang));
 if(records.length!==1)return null;
 const row=records[0];
 // Only reuse a general instruction or an explicitly named subject.
 const subject=fold(row.title).replace(heading,'').replace(/^(?:faq|usein kysytyt|vanliga fragor)\s*[:–-]?/,'').replace(/[^a-z0-9 ]/g,' ').trim();
 if(subject.split(/\s+/).some(word=>word.length>=4&&!query.includes(word.slice(0,5))))return null;
 return {answer:String(row.answer).trim(),intent:topic==='existing_booking'?'Ajanvaraus':topic==='complaint'?'Reklamaatio':'Asiakaskysymys',confidence:.92,handoff:false,sourceIds:[row.id].filter(Boolean),selected:[row]};
}

export function serviceAdvice(message,rows,lang){
 const query=fold(message);
 const comparing=/mita eroa|difference between|vad ar skillnaden/.test(query);
 const symptom=(query.match(/\b(?:liuka\w*|vihrea\w*|sammal\w*|slippery|mossy|halka\w*|mossig\w*)/g)||[]);
 if(!comparing&&(!symptom.length||!/(terassi|deck|altan)/.test(query)))return null;
 const matches=rows.filter(r=>{
  if(!r.title||!r.answer||r.lang&&r.lang!==lang||String(r.answer).length>420)return false;
  const title=fold(r.title).replace(/^(?:palvelut|services|tjanster):\s*/,'').trim();
  if(comparing)return title.length>=5&&query.includes(title);
  const description=fold(r.answer);
  return /terassi|deck|altan/.test(title)&&symptom.every(word=>description.includes(word.slice(0,4)));
 });
 if(matches.length!==(comparing?2:1))return null;
 return {answer:matches.map(r=>comparing?r.title+' — '+r.answer:r.answer).join('\n'),intent:'Palvelut',confidence:.91,handoff:false,sourceIds:matches.map(r=>r.id).filter(Boolean),selected:matches};
}
