// Deterministic owner-side insights; no customer messages, edits or external API calls.
export function prioritizeLeads(rows,now=Date.now()){
 return (Array.isArray(rows)?rows:[]).filter(x=>['new','pending','unread'].includes(String(x.status||'').toLowerCase())).map(x=>{
 const age=Math.max(0,(now-Date.parse(x.created_at))/3600000);
 const intent=/tarjous|tilaa|varaa|quote|book|purchase|offert|boka/i.test(String(x.message||''));
 return {id:x.id,message:String(x.message||'').slice(0,200),ageHours:Number.isFinite(age)?Math.floor(age):null,priority:(intent?2:0)+(age>=24?1:0),intent};
 }).sort((a,b)=>b.priority-a.priority||(b.ageHours??0)-(a.ageHours??0));
}
export function activityForecast(rows,now=new Date()){
 if(!Array.isArray(rows))return null;
 const end=new Date(now);end.setUTCHours(0,0,0,0);
 const byDay=new Map();for(const r of rows){const key=String(r.day).slice(0,10),n=Number(r.total);if(/^\d{4}-\d{2}-\d{2}$/.test(key)&&Number.isFinite(n)&&n>=0)byDay.set(key,n);}
 const days=[];for(let n=1;n<=14;n++){const d=new Date(end);d.setUTCDate(d.getUTCDate()-n);const k=d.toISOString().slice(0,10);if(!byDay.has(k))return null;days.push(byDay.get(k));}
 return Math.round(days.reduce((a,b)=>a+b,0)/14);
}
export function achievements(p){
 const out=[];if(p.lifetime>=100)out.push('100');if(p.lifetime>=1000)out.push('1000');if(p.leads?.length)out.push('lead');return out;
}
export function timeline(p){
 const rows=[...(p.leads||[]).map(x=>({kind:'lead',at:x.created_at})),...(p.requests||[]).map(x=>({kind:'request',at:x.created_at})),...(p.recent||[]).map(x=>({kind:'conversation',at:x.created_at}))];
 return rows.filter(x=>Number.isFinite(Date.parse(x.at))).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)).slice(0,8);
}
export function commandRoute(q,available){
 const s=String(q||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 if(!/^(?:nayta|avaa|vie minut|show|open|go to|visa|oppna)\b/.test(s)||/\b(?:poista|delete|send|laheta|cancel|peru|change|muuta)\b/.test(s))return null;
 const k=[['actions2',/tarjous|quote|offert|request|pyynt/],['leads',/liid|lead|kontakt/],['booking-calendar',/kalenter|calendar|bokning/],['conversations',/keskustel|conversation|samtal/],['unanswered',/puuttu|unanswered|svarsluck/],['knowledge',/tietopoh|knowledge|kunskap/],['metrics',/tilast|statistic|statistik/],['settings',/asetuk|settings|installning/]].find(([k,re])=>available.includes(k)&&re.test(s))?.[0];
 return k||null;
}
