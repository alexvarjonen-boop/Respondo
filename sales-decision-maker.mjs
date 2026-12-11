// Conservative extraction of publicly published business decision-maker work numbers.
// Do not use personal directories, infer numbers, or treat a general switchboard as a direct contact.
const roles=[
 [/(?<![\p{L}\p{N}])(?:toimitusjohtaja|verkställande direktör|verkstallande direktor|ceo|chief executive officer|managing director)(?![\p{L}\p{N}])/iu,'CEO / toimitusjohtaja',100],
 [/(?<![\p{L}\p{N}])(?:yrittäjä|yrittaja|omistaja|perustaja|företagare|ägare|grundare|owner|founder|co-founder)(?![\p{L}\p{N}])/iu,'Owner / yrittäjä',95],
 [/(?<![\p{L}\p{N}])(?:liiketoimintajohtaja|operatiivinen johtaja|operativ chef|chief operating officer|coo|business director|operations director)(?![\p{L}\p{N}])/iu,'Business / operations director',85],
 [/(?<![\p{L}\p{N}])(?:myyntijohtaja|markkinointijohtaja|asiakkuusjohtaja|kaupallinen johtaja|försäljningschef|marknadschef|sales director|marketing director|head of marketing|commercial director|head of customer service|asiakaspalvelujohtaja)(?![\p{L}\p{N}])/iu,'Sales / marketing director',80],
 [/(?<![\p{L}\p{N}])(?:myyntipäällikkö|markkinointipäällikkö|asiakaspalvelupäällikkö|sales manager|marketing manager|customer service manager|it-päällikkö|it manager)(?![\p{L}\p{N}])/iu,'Business manager',65]
];
const shared=/(?<![\p{L}\p{N}])(?:vaihde|vaihteemme|keskus|asiakaspalvelu|asiakaspalvelumme|asiakastuki|ajanvaraus|varaukset|päivystys|palvelunumero|yleinen numero|switchboard|reception|customer service|customer support|booking|reservations|main number|kundservice|växel|bokning|jour)(?![\p{L}\p{N}])/iu;
const normalizePhone=value=>{
 let raw=String(value||'').trim().replace(/[()\s.\-]/g,'');
 if(!/^(?:\+358|00358|0)\d{6,10}$/.test(raw))return '';
 if(raw.startsWith('00358'))raw='+'+raw.slice(2);
 if(raw.startsWith('0'))raw='+358'+raw.slice(1);
 return raw;
};
function plain(html){
 return String(html||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;|&#xA0;/gi,' ').replace(/&amp;/gi,'&').replace(/&auml;/gi,'ä').replace(/&ouml;/gi,'ö').replace(/&aring;/gi,'å').replace(/&#(\d+);/g,(_,n)=>{const x=Number(n);return x>=32&&x<=65535?String.fromCharCode(x):' ';}).replace(/\s+/g,' ').trim();
}
function phoneEntries(html){
 const entries=new Map();
 for(const m of html.matchAll(/<a\b[^>]*\bhref\s*=\s*["']tel:([^"'<>]+)["'][^>]*>([\s\S]{0,300}?)<\/a>/gi)){
  const value=normalizePhone(m[1].split(';')[0]);if(value)entries.set(value,plain(m[2]));
 }
 // Plain numbers must be explicitly published in a phone-like Finnish format,
 // with a mobile prefix or international country code, not an arbitrary number.
 for(const m of plain(html).matchAll(/(?:\+358|00358)\s*(?:\d[\s().-]*){7,10}\d|(?<!\d)0(?:4\d|50)\s*(?:\d[\s.-]*){6,7}\d(?!\d)/g)){
  const value=normalizePhone(m[0]);if(value&&!entries.has(value))entries.set(value,'');
 }
 return entries;
}
export function extractDecisionMakerPhones(html,source){
 const doc=String(html||'').slice(0,800000).replace(/<(script|style|noscript|nav|footer|header)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'').replace(/<!--[\s\S]*?-->/g,'');
 // Collect bounded, structurally related HTML blocks. Never use a broad
 // page-wide role match to assign a phone to an executive.
 const stack=[],blocks=[];
 for(const m of doc.matchAll(/<\/?(div|article|section|li|p|address|tr|td|figure|h[1-6])\b[^>]*>/gi)){
  const tag=m[1].toLowerCase();
  if(!m[0].startsWith('</')){if(stack.length<100)stack.push({tag,start:m.index});continue;}
  let i=stack.length-1;while(i>=0&&stack[i].tag!==tag)i--;
  if(i<0)continue;
  const start=stack[i].start;stack.length=i;
  const end=m.index+m[0].length;
  if(end-start<=16000&&blocks.length<5000)blocks.push({start,end,html:doc.slice(start,end)});
 }
 // Prefer the smallest evidence block with a role and exactly one phone.
 const found=new Map(),blocked=new Set();
 for(const b of blocks.sort((a,b)=>(a.end-a.start)-(b.end-b.start))){
  const content=plain(b.html);if(content.length>550)continue;
  const phones=phoneEntries(b.html);if(phones.size!==1)continue;
  const [value,label]=phones.entries().next().value;
  const role=roles.find(([pattern])=>pattern.test(content));
  if(shared.test(label)||(!role&&shared.test(content))){blocked.add(value);continue;}
  if(!role||shared.test(content.replace(role[0],'')))continue;
  if(found.has(value))continue;
  // A role is accepted only with contact evidence on the same small block.
  // Optional name is extracted from an explicit heading, never guessed.
  let name='';
  for(const heading of b.html.matchAll(/<h[2-6]\b[^>]*>([\s\S]{1,160}?)<\/h[2-6]>/gi)){
   const candidate=plain(heading[1]);
   if(/^[\p{Lu}][\p{L}'’.-]+(?:\s+[\p{Lu}][\p{L}'’.-]+){1,3}$/u.test(candidate)&&!roles.some(([p])=>p.test(candidate))&&!shared.test(candidate)&&!/(?<![\p{L}\p{N}])(?:oy|ab|team|tiimi|yhteystiedot|contact|management|johto)\b/i.test(candidate)){name=candidate;break;}
  }
  found.set(value,{value,source,role:role[1],score:role[2],name});
 }
 return [...found.values()].filter(p=>!blocked.has(p.value)).sort((a,b)=>b.score-a.score).slice(0,6);
}
