// Extract published form schemas without submitting forms or collecting values.
// Static HTML only. Complete means no recognized omissions, not verified dynamic coverage.
export function extractWebsiteForms(html,pageUrl){
 const clean=v=>String(v??'').replace(/<[^>]*>/g,' ').replace(/&(?:amp|lt|gt|quot|apos|nbsp|#\d+|#x[\da-f]+);/gi,t=>{const k=t.slice(1,-1).toLowerCase();if(k[0]==='#'){const n=k[1]==='x'?parseInt(k.slice(2),16):Number(k.slice(1));return n>0&&n<=0x10ffff?String.fromCodePoint(n):' ';}return ({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '})[k]||' ';}).replace(/\s+/g,' ').trim();
 const attrs=tag=>{const out=Object.create(null);for(const m of tag.replace(/^<\/?[\w:-]+\s*/,'').replace(/\/?>$/,'').matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))out[m[1].toLowerCase()]=clean(m[2]??m[3]??m[4]??'');return out;};
 const norm=s=>clean(s).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
 const hidden=a=>'hidden'in a||'disabled'in a||a['aria-hidden']==='true'||/display\s*:\s*none|visibility\s*:\s*hidden/i.test(a.style||'');
 const excluded=/newsletter|subscribe|mailchimp|klaviyo|login|sign.?in|register|search|cart|checkout/;
 const sensitive=/password|passcode|secret|salasana|losenord|henkilotunnus|personnummer|social.security|credit.card|kortnummer|luottokort|bank.account|iban|diagnos|medical|health|sairau|halsa|birth.date|syntym|fodels/;
 let url;try{url=new URL(pageUrl);if(!/^https?:$/.test(url.protocol)||url.username||url.password)return [];}catch{return [];}
 const source=String(html||'').replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'');
 const result=[];
 for(const match of source.matchAll(/(<form\b[^>]*>)([\s\S]*?)<\/form\s*>/gi)){
  const a=attrs(match[1]),body=match[2],marker=norm([a.id,a.class,a.name,a['aria-label'],a.action].join(' '));
  if(hidden(a)||excluded.test(marker))continue;
  const context=norm(marker+' '+url.pathname);
  const kind=/tarjous|quote|estimate|offert|prisforslag/.test(context)?'quote':/ajanvaraus|appointment|booking|tidsbokning/.test(context)?'booking':/yhteydenotto|yhteystiedot|contact|kontakt/.test(context)?'contact':null;
  const labels=new Map();
  for(const l of body.matchAll(/(<label\b[^>]*>)([\s\S]*?)<\/label\s*>/gi)){const la=attrs(l[1]);if(la.for&&clean(l[2]))labels.set(la.for,clean(l[2]));}
  const fields=[],groups=new Map();
  let incomplete=/<(?:div|fieldset|section|iframe)\b[^>]*(?:\bhidden\b|\bdisabled\b|display\s*:\s*none|aria-hidden\s*=\s*["']true)|\b(?:data-condition|data-conditional|data-step|data-show-if|data-visible-if)\b/i.test(body);
  // Match void inputs separately from controls with closing tags.
  for(const m of body.matchAll(/<input\b[^>]*>|<(textarea|select)\b[^>]*>[\s\S]*?<\/\1\s*>/gi)){
   const opening=m[0].match(/^<[^>]+>/)?.[0]||'',fa=attrs(opening),tag=m[1]?.toLowerCase()||'input',type=tag==='input'?(fa.type||'text').toLowerCase():tag;
   if(['hidden','submit','button','reset','image'].includes(type))continue;
   if(hidden(fa)||!['text','email','tel','number','date','time','datetime-local','url','textarea','select','radio','checkbox'].includes(type)){incomplete=true;continue;}
   const before=body.slice(0,m.index),after=body.slice(m.index+m[0].length),lower=before.toLowerCase(),startLabel=lower.lastIndexOf('<label');
   const enclosing=startLabel>lower.lastIndexOf('</label')?clean(before.slice(startLabel)+opening+after.split(/<\/label\s*>/i)[0]):'';
   const label=clean(labels.get(fa.id)||fa['aria-label']||enclosing||'');
   if(!label||label.length>180||sensitive.test(norm([label,fa.name,fa.id,fa.autocomplete].join(' ')))){incomplete=true;continue;}
   const required='required'in fa||fa['aria-required']==='true';
   if(['radio','checkbox'].includes(type)){
    const start=lower.lastIndexOf('<fieldset'),end=lower.lastIndexOf('</fieldset'),legend=start>end?clean(before.slice(start).match(/<legend\b[^>]*>([\s\S]*?)<\/legend\s*>/i)?.[1]||''):'';
    if(type==='radio'||legend){
     if(!legend||!fa.name||sensitive.test(norm(legend))){incomplete=true;continue;}
     const key=start+':'+fa.name+':'+type;let group=groups.get(key);
     if(!group){group={label:legend,type,required,options:[]};groups.set(key,group);fields.push(group);}
     group.required||=required;if(!group.options.includes(label))group.options.push(label);
    }else fields.push({label,type,required,options:[]});
   }else{
    const options=type==='select'?[...m[0].matchAll(/(<option\b[^>]*>)([\s\S]*?)<\/option\s*>/gi)].filter(o=>{const oa=attrs(o[1]);return !hidden(oa)&&(!('value'in oa)||oa.value!=='');}).map(o=>clean(o[2])).filter(Boolean):[];
    if(type==='select'&&!options.length){incomplete=true;continue;}
    fields.push({label,type,required,options,multiple:type==='select'&&'multiple'in fa});
   }
  }
  const resolvedKind=kind||(fields.some(f=>['email','tel'].includes(f.type))&&fields.some(f=>f.type==='textarea')?'contact':null);
  if(!resolvedKind||!fields.length)continue;
  if(fields.length>80||fields.some(f=>f.options.length>80))incomplete=true;
  result.push({version:1,kind:resolvedKind,sourceUrl:url.href,complete:!incomplete,fields:fields.slice(0,80).map(f=>({...f,options:f.options.slice(0,80)}))});
 }
 return result;
}
