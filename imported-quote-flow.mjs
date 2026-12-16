// Imported quote schemas are data, not model instructions. Only supported, approved static forms are eligible.
export function quoteSchemaFromRow(row){
 if(row?.category!=='Lomakerakenteet'||row?.title!=='Tarjouspyynnön kysymysrakenne'||row?.approved===false||!['website','demo_import'].includes(row.source_type||row.sourceType))return null;
 const raw=String(row.answer||'');if(!raw||raw.length>1600)return null;
 try{
  const schema=JSON.parse(raw),source=new URL(row.source_url||row.sourceUrl),embedded=new URL(schema.sourceUrl);
  if(!['https:','http:'].includes(source.protocol)||source.username||source.password||source.href!==embedded.href||schema.version!==1||schema.kind!=='quote'||schema.complete!==true||!Array.isArray(schema.fields)||!schema.fields.length||schema.fields.length>40)return null;
  const norm=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
  const unsafe=/password|passcode|secret|salasana|losenord|henkilotunnus|personnummer|social.security|credit.card|kortnummer|luottokort|bank.account|iban|diagnos|medical|health|sairau|halsa|birth.date|syntym|fodels|ignore.previous|ohita.ohje|system.prompt|api.key|bearer|privacy|tietosuoja|integritet|terms.and.conditions|kayttoeh|consent|suostumus|samtycke|marketing|markkinoint|newsletter/;
  const name=/^(?:full name|your name|name|customer name|nimi|koko nimi|oma nimesi|nimesi|asiakkaan nimi|namn|ditt namn|kundens namn)\s*[:*?]*$/;
  const safeLabel=s=>typeof s==='string'&&s.length>0&&s.length<=180&&!/[<>{}\u0000-\u001f]/.test(s)&&!unsafe.test(norm(s));
  const fields=[], seen=new Set();
  for(const field of schema.fields){
   if(!field||!safeLabel(field.label)||typeof field.required!=='boolean'||!['text','textarea','email','tel','number','date','time','select','radio','checkbox'].includes(field.type)||!Array.isArray(field.options)||field.options.length>30||field.options.some(v=>!safeLabel(v))||field.multiple||seen.has(norm(field.label)))return null;
   if(['select','radio'].includes(field.type)!==Boolean(field.options.length))return null;
   if(field.type==='checkbox'&&field.options.length)return null;
   if(field.options.some(v=>v.includes(','))||new Set(field.options.map(norm)).size!==field.options.length)return null;
   seen.add(norm(field.label));
   fields.push({label:field.label,type:field.type,required:field.required,options:field.options,role:field.type==='text'&&name.test(norm(field.label))?'name':field.type==='email'?'email':field.type==='tel'?'phone':null});
  }
  // Existing leads require a name and a valid reply channel. Do not silently
  // invent fields or use a form that cannot supply these requirements.
  if(fields.filter(f=>f.role==='name').length!==1||!fields.some(f=>f.role==='name'&&f.required)||!fields.some(f=>['email','phone'].includes(f.role)&&f.required))return null;
  return {version:1,kind:'quote',complete:true,sourceUrl:source.href,fields};
 }catch{return null;}
}

export function selectImportedQuoteSchema(rows,pageUrl){
 const forms=(rows||[]).map(quoteSchemaFromRow).filter(Boolean);
 const byShape=new Map();
 for(const form of forms){const shape=JSON.stringify(form.fields);if(!byShape.has(shape))byShape.set(shape,form);}
 // If there are multiple distinct forms, only an exact page match is safe.
 if(pageUrl){try{const u=new URL(pageUrl);u.hash='';u.search='';const matched=forms.filter(form=>{const f=new URL(form.sourceUrl);f.hash='';f.search='';return f.href===u.href;});const shapes=new Map(matched.map(f=>[JSON.stringify(f.fields),f]));if(shapes.size===1)return [...shapes.values()][0];if(shapes.size>1)return null;}catch{}}
 return byShape.size===1?[...byShape.values()][0]:null;
}

export function importedQuoteTurn({state,message,lang='fi',schema,newId,now=Date.now()}){
 const raw=String(message||'').trim().slice(0,1200);
 const norm=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
 const m=norm(raw);
 const active=state?.kind==='imported_quote_v1'&&state.expires>now&&state.phase!=='done';
 const L=active?state.lang:(['fi','sv','en'].includes(lang)?lang:'fi');
 const tr=(fi,sv,en)=>({fi,sv,en}[L]||fi);
 const yes=/^(kylla|joo|juu|sopii|ok|ja|javisst|yes|sure|okay|kylla kiitos|ja tack|yes please)[.! ]*$/.test(m);
 const no=/^(ei|en|nej|no)[.! ]*$/.test(m);
 const cancel=/^(peruuta|lopeta|avbryt|cancel|stop|ei kiitos|no thanks|nej tack)[.! ]*$/.test(m);
 const skip=/^(ohita|hoppa over|skip|en tieda|vet inte|unknown|not sure)[.! ]*$/.test(m);
 const label=f=>f.label;
 const correction=/^(?:korjaa|muuta|vaihda|edit|change|correct|andra|korrigera)\s+(.+)$/i;
 const restart=/^(?:aloita alusta|start over|restart|borja om)[.! ]*$/.test(m);
 const prompt=(s,invalid=false)=>{
  const f=s.schema.fields[s.index];
  return (invalid?tr('Tarkista vastaus. ','Kontrollera svaret. ','Please check your answer. '):'')+
   (/[?？]$/.test(label(f))?label(f):tr('Kertoisitko tämän: ','Kan du ange detta: ','Could you provide this: ')+label(f))+
   (f.options.length?'\n'+tr('Vaihtoehdot: ','Alternativ: ','Options: ')+f.options.join(' / '):f.type==='checkbox'?'\n'+tr('Vastaa kyllä tai ei.','Svara ja eller nej.','Reply yes or no.'):'')+
   (!f.required?' '+tr('(Voit vastata ohita.)','(Du kan svara hoppa över.)','(You can reply skip.)'):'');
 };
 const summary=s=>[tr('Alkuperäinen tarve','Ursprungligt behov','Original request')+': '+s.initial,...s.schema.fields.map((f,i)=>f.label+': '+(s.values[i]||tr('Ei ilmoitettu','Ej angivet','Not provided')))].join('\n');
 const confirm=s=>tr('Tässä yhteenveto:','Här är sammanfattningen:','Here is the summary:')+'\n'+summary(s)+'\n\n'+tr('Saanko välittää tiedot yritykselle tarjouspyyntönä? Vastaa kyllä tai ei.','Får jag vidarebefordra uppgifterna till företaget som en offertförfrågan? Svara ja eller nej.','May I forward these details to the company as a quote request? Reply yes or no.');
 const done=tr('Kiitos! Tarjouspyyntösi on tallennettu yritykselle. Tämä ei vielä vahvista hintaa tai varausta.','Tack! Din offertförfrågan har sparats åt företaget. Priset eller bokningen är ännu inte bekräftad.','Thank you! Your quote request has been saved for the company. This does not confirm a price or booking.');
 const stopped=tr('Selvä. Tarjouspyyntöä ei lähetetty.','Okej. Ingen offertförfrågan skickades.','Understood. No quote request was sent.');
 if(!active){
  if(state?.kind==='imported_quote_v1'&&state.phase==='done'&&state.expires>now&&yes)return {answer:done,state};
  // This path is intentionally limited to explicit quote requests.
  if(!schema||!newId||!/\b(?:tarjouspyyn\w*|tarjousta|tarjouksen|pyyda tarjous|offert\w*|quote|quotation)\b/.test(m)||/\b(?:en halua|ei tarvitse|no quote|don't want|vill inte|miten|how to|hur)\b/.test(m))return null;
  const s={kind:'imported_quote_v1',id:newId,lang:L,phase:'offer',schema,index:0,values:{},initial:raw,expires:now+86400000};
  return {state:s,answer:tr('Voin kerätä tarjouspyynnön tiedot tässä keskustelussa yrityksen lomakkeen mukaisesti. Aloitetaanko?','Jag kan samla in uppgifterna enligt företagets formulär här i chatten. Ska vi börja?','I can collect the details from the company’s quote form here in the chat. Shall we begin?')};
 }
 const s={...state,values:{...state.values},expires:now+86400000};
 if(!Array.isArray(s.schema?.fields)||!s.schema.fields.length)return {state:null,answer:stopped};
 if(cancel||((s.phase==='offer'||s.phase==='confirm')&&no))return {state:null,answer:stopped};
 if(restart){s.phase='collect';s.index=0;s.values={};delete s.editing;return {state:s,answer:prompt(s)};}
 // Named corrections preserve all previously collected fields. Never guess which
 // field a visitor means: the label or an explicit field number must match.
 if(s.phase==='collect'||s.phase==='confirm'){
  const edit=m.match(correction);
  if(edit){
   const target=edit[1].trim().replace(/[.!?]+$/,'');
   const i=/^\d+$/.test(target)?Number(target)-1:s.schema.fields.findIndex(f=>norm(f.label).replace(/[?:*]+$/,'').trim()===target);
   if(i>=0&&i<s.schema.fields.length&&Object.hasOwn(s.values,i)&&!s.editing){
    s.editing={resume:s.index,phase:s.phase};s.phase='collect';s.index=i;
    return {state:s,answer:prompt(s)};
   }
   return {state:s,answer:tr('Kerro korjattavan, jo vastatun kentän nimi tai numero.','Ange namnet eller numret på ett redan besvarat fält.','Provide the name or number of a field you have already answered.')+'\n'+s.schema.fields.map((f,i)=>(i+1)+'. '+f.label).join('\n')};
  }
 }
 if(s.phase==='offer'){
  if(!yes)return {state:null,pass:true};
  s.phase='collect';return {state:s,answer:prompt(s)};
 }
 if(s.phase==='confirm'){
  if(!yes)return {state:s,answer:tr('Vastaa kyllä lähettääksesi pyynnön tai ei peruuttaaksesi sen.','Svara ja för att skicka förfrågan eller nej för att avbryta.','Reply yes to send the request or no to cancel.')};
  const name=s.values[s.schema.fields.findIndex(f=>f.role==='name')];
  const email=s.schema.fields.map((f,i)=>f.role==='email'?s.values[i]:null).find(Boolean);
  const phone=s.schema.fields.map((f,i)=>f.role==='phone'?s.values[i]:null).find(Boolean);
  // Verify the minimum persistence contract even if the flow state was interrupted.
  if(!name||(!email&&!phone)||s.schema.fields.some((f,i)=>f.required&&!s.values[i]))return {state:null,answer:tr('Yhteystietoja ei voitu varmistaa. Pyyntöä ei lähetetty.','Kontaktuppgifterna kunde inte verifieras. Förfrågan skickades inte.','Contact details could not be verified. No request was sent.')};
  return {state:{kind:s.kind,id:s.id,lang:L,phase:'done',expires:s.expires},answer:done,lead:{id:s.id,name,contact:email||phone,message:summary(s)}};
 }
 if(s.phase!=='collect'||!Number.isInteger(s.index)||!s.schema.fields[s.index])return {state:null,answer:stopped};
 const f=s.schema.fields[s.index];
 // If a customer explicitly labels several answers on separate lines, accept
 // only exact known labels and validate each against its own field. Otherwise
 // keep the current single-question path; do not infer free-text associations.
 const lines=raw.split(/\r?\n/).filter(v=>v.trim());
 if(lines.length>1&&!s.editing){
  const supplied=new Map();let malformed=false;
  for(const line of lines){
   const at=line.indexOf(':');if(at<1){malformed=true;break;}
   const key=norm(line.slice(0,at));const i=s.schema.fields.findIndex(field=>norm(field.label).replace(/[?:*]+$/,'').trim()===key);
   if(i<s.index||i<0||supplied.has(i)){malformed=true;break;}
   supplied.set(i,line.slice(at+1).trim());
  }
  if(!malformed&&supplied.has(s.index)){
   // Apply contiguous answers via the same validator, so a failed field never
   // gets bypassed. Do not treat answers as confirmation or cancellation.
   let next=s,turn=null;
   for(let i=s.index;i<s.schema.fields.length&&supplied.has(i);i++){
    const answer=supplied.get(i);
    if(!answer||/\r|\n/.test(answer)||/^(?:peruuta|lopeta|cancel|stop|avbryt|aloita alusta|start over|restart|borja om)[.! ]*$/i.test(norm(answer))||correction.test(norm(answer)))break;
    turn=importedQuoteTurn({state:next,message:answer,lang:L,schema:next.schema,newId:next.id,now});
    if(!turn?.state||turn.state.index===i)return turn||{state:next,answer:prompt(next,true)};
    next=turn.state;
    if(next.phase!=='collect')return turn;
   }
   if(turn)return turn;
  }
  return {state:s,answer:prompt(s,true)};
 }
 let value=raw,valid=Boolean(raw)&&raw.length<=300;
 if(skip){value='';valid=!f.required;}
 else if(f.role==='name')valid=raw.length>=2&&raw.length<=120&&/\p{L}/u.test(raw)&&!yes&&!no;
 else if(f.type==='email')valid=raw.length<=220&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw);
 else if(f.type==='tel')valid=/^\+?[\d ()-]{7,30}$/.test(raw)&&raw.replace(/\D/g,'').length>=7&&raw.replace(/\D/g,'').length<=15;
 else if(f.type==='number')valid=/^-?\d+(?:[.,]\d+)?$/.test(raw)&&Number.isFinite(Number(raw.replace(',','.')));
 else if(f.type==='date'){const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);valid=!!match&&Number.isFinite(Date.parse(raw))&&new Date(raw).toISOString().slice(0,10)===raw;if(!valid)return {state:s,answer:prompt(s,true)+' '+tr('Käytä muotoa VVVV-KK-PP.','Använd ÅÅÅÅ-MM-DD.','Use YYYY-MM-DD.')};}
 else if(f.type==='time')valid=/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(raw);
 else if(f.options.length){const match=f.options.find(o=>norm(o)===m);valid=!!match;value=match||'';}
 else if(f.type==='checkbox'){valid=yes||(!f.required&&no);value=yes?tr('Kyllä','Ja','Yes'):tr('Ei','Nej','No');}
 if(!valid)return {state:s,answer:prompt(s,true)};
 s.values[s.index]=value;s.index++;
 if(s.editing){const edit=s.editing;delete s.editing;s.index=edit.resume;s.phase=edit.phase;if(s.phase==='confirm')return {state:s,answer:confirm(s)};return {state:s,answer:prompt(s)};}
 if(s.index===s.schema.fields.length){s.phase='confirm';return {state:s,answer:confirm(s)};}
 return {state:s,answer:prompt(s)};
}
