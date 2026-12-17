// An intake field is not an instruction to treat every visitor message as data.
const fold = value => String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const prefix = /^(?:(?:hei|moi|joo|okei|ok|hi|hej|thanks|kiitos)[,!. ]+)?(?:mutta\s+|mut\s+|ent[aä]\s+|also\s+|but\s+|men\s+)?/;
const interrogative = /^(?:voitteko|voisittek[oö]|pystyttek[oö]|pystyyk[oö]|onnistuuko|onnistuisiko|teettek[oö]|tarjoatteko|hoidatteko|saako|saisiko|saanko|onko|olisiko|oletteko|kuuluuko|kuuluvatko|miten|miksi|mink[aä]|mit[aä]|mika|miss[aä]|mista|milloin|mill[aä]|kuinka|kauanko|paljonko|maks[a-z]*ko|tarvi[st][a-z]*ko|pit[a-z]*ko|can (?:you|i|we)|could (?:you|i|we)|do (?:you|i|we)|does|is (?:it|there)|are (?:you|there)|would (?:you|it)|will (?:you|it)|how|what|when|where|why|which|kan (?:ni|jag|man)|skulle ni|erbjuder ni|gor ni|har ni|ar det|finns det|vad|hur|var|nar|varfor|vilken)\b/u;
export function isIntakeSideQuestion(message){
 const raw=String(message||'').trim();
 // A tentative short answer such as "next week?" is still a field answer.
 return interrogative.test(fold(raw).replace(prefix,''))||(/\?\s*$/.test(raw)&&raw.split(/\s+/).length>=4);
}

// Narrow capability questions can be grounded in the actual service card.
// Match the requested action, not incidental terms like "after washing".
// Otherwise let the ordinary answer engine handle the interruption.
export function intakeCapabilityAnswer(message,rows,lang='fi'){
 const q=fold(message).replace(prefix,'');
 const m=q.match(/^(?:voitteko|voisitteko|pystyttek[oö]|onnistuuko|onnistuisiko|teetteko|tarjoatteko|hoidatteko|can you|could you|do you|kan ni|skulle ni|erbjuder ni|gor ni)\s+(?:(?:myos|viel[aä]|also|too|aven|ocksa)\s+)*(\p{L}{4,})/u);
 if(!m)return null;
 const word=m[1];
 if(/^(?:kertoa|antaa|sanoa|auttaa|tarkistaa|vastata|luvata|vahvistaa|tietaa|selvittaa|tell|help|give|check|confirm|answer|provide|share|beratta|hjalpa|kontrollera|svara|tid|hinta|price|cost|pris|halpa|varata|book|boka)/.test(word))return null;
 const stem=word.slice(0,Math.min(word.length,word.length<=7?4:5));
 const rest=q.slice(m[0].length).replace(/\b(?:pesun|puhdistuksen|tyon) jalkeen\b|\bafter (?:the )?(?:wash|cleaning|work)\b|\befter (?:tvatt|rengoring)\w*\b/g,'');
 const terms=(rest.match(/[a-z]{4,}/g)||[]).filter(v=>!['myos','taman','tassa','sitten','terveisin','also','this','that','please','aven','ocksa','detta'].includes(v));
 const match=new RegExp('(?:^|[^a-z])'+stem+'[a-z]*','i');
 const neg=/\b(?:emme|ei|eivat|ilman|not|never|cannot|can.t|don.t|doesn.t|inte|ej|utan)\b/;
 const evidence=[];
 for(const row of rows||[]){
  if(row?.approved!==true||row?.source_type!=='website')continue;
  const title=String(row.title||'').replace(/^(?:Palvelut|Services|Tjänster)\s*:\s*/i,'').split(':')[0].trim();
  const answer=String(row.answer||'').trim();
  if(!title||!answer||neg.test(fold(title+' '+answer))||!terms.every(term=>fold(title+' '+answer).includes(term.slice(0,4))))continue;
  const sentences=answer.replace(/^([^:]{1,100}):\s*/,'').split(/(?<=[.!?])\s+/);
  const sentence=sentences.find(s=>match.test(fold(s))&&/\b(?:teemme|tarjoamme|hoidamme|suoritamme|pesemme|oljya[mn]\w*|maalaamme|palvelu\w*|we (?:offer|provide|perform|clean|wash|oil)|vi (?:erbjuder|utfor|tvattar|oljar))\b/.test(fold(s))&&s.length<=360);
  if(sentence)evidence.push(sentence);
  else if(match.test(fold(title))&&title.length<=100)evidence.push(({fi:'Meiltä saat myös tämän palvelun: ',sv:'Vi erbjuder även denna tjänst: ',en:'We also offer this service: '}[lang]||'Meiltä saat myös tämän palvelun: ')+title+'.');
 }
 if(!evidence.length)return null;
 const yes=({fi:'Kyllä! ',sv:'Ja! ',en:'Yes! '}[lang]||'Kyllä! ');
 return yes+evidence[0];
}
