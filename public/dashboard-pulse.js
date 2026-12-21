// Read-only workspace intelligence; all mutations require the existing owner workflow.
const number=v=>v!==null&&v!==undefined&&Number.isFinite(Number(v))&&Number(v)>=0?Number(v):null;
const date=v=>{const n=Date.parse(v);return Number.isFinite(n)?n:null;};
export function buildPulse(d,reviews,refresh,health,now=new Date()){
 const stats=d?.stats||{},month=stats.previousMonth||null,day=new Date(now);day.setUTCHours(0,0,0,0);day.setUTCDate(day.getUTCDate()-1);
 const yesterday=day.toISOString().slice(0,10),rows=Array.isArray(d?.daily)?d.daily:null;
 const prior=rows?rows.filter(x=>String(x.day).slice(0,10)===yesterday):null;
 const pending=Array.isArray(reviews?.reviews)?reviews.reviews.filter(x=>x.status==='pending'):null;
 const gaps=Array.isArray(d?.gaps)?d.gaps:null;
 const leads=Array.isArray(d?.leads)?d.leads:null;
 const requests=Array.isArray(d?.actionRequests)?d.actionRequests.filter(x=>['new','in_progress'].includes(x.status)):null;
 const slots=Array.isArray(d?.bookingSlots)?d.bookingSlots.filter(x=>date(x.starts_at)!==null&&date(x.ends_at)>date(x.starts_at)&&['booked','reserved','confirmed'].includes(x.status)).sort((a,b)=>date(a.starts_at)-date(b.starts_at)):null;
 let conflicts=0;if(slots)for(let i=0;i<slots.length;i++)for(let j=i+1;j<slots.length&&date(slots[j].starts_at)<date(slots[i].ends_at);j++)if(slots[i].id!==slots[j].id)conflicts++;
 return {yesterday,yesterdayCount:prior?prior.reduce((n,x)=>n+(number(x.total)??0),0):null,week:number(stats.last7),leads7:number(stats.leads7),monthAnswered:number(month?.answered),month:month?{questions:number(month.questions),leads:number(month.leads),actions:number(month.actions)}:null,pending,gaps,leads,requests,conflicts:slots?conflicts:null,refresh,health,truth:d?.truth||null,tenantId:d?.tenant?.id||null,lifetime:number(stats.conversations),daily:rows,recent:Array.isArray(d?.recentConversations)?d.recentConversations:null};
}
export function pulseAlerts(p){
 const alerts=[];if(p.health?.ok===false)alerts.push('health');if(p.refresh?.last_refresh_status==='failed'||p.refresh?.last_refresh_status==='error')alerts.push('refresh');if(p.pending?.length)alerts.push('knowledge');if(p.gaps?.length)alerts.push('quality');if(p.conflicts>0)alerts.push('calendar');if(p.requests?.length)alerts.push('requests');return alerts;
}
export async function readPulse(fetcher=fetch){
 const read=async url=>{try{const r=await fetcher(url,{credentials:'same-origin',cache:'no-store'});return r.ok||url==='/api/health'&&r.status===503?await r.json():null;}catch{return null;}};
 const [d,reviews,refresh,health,quality,capability]=await Promise.all(['/api/app/dashboard','/api/app/import-website/refresh-reviews','/api/app/import-website/auto-refresh','/api/health','/api/app/native/quality/scheduled','/api/app/native/capability-health'].map(read));
 if(!d?.tenant?.id)throw Error('Dashboard unavailable');return {...buildPulse(d,reviews,refresh,health),quality:quality?.data??quality,capability:capability?.data??capability};
}
