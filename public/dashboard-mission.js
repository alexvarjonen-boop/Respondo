// Mission Control operates on owner-scoped data and never sends customer messages.
export function missionSummary(p,m){
 const tasks=Array.isArray(m?.tasks?.tasks)?m.tasks.tasks.filter(x=>x.status==='open'):null;
 const approvals=Array.isArray(m?.workflows?.approvals)?m.workflows.approvals.filter(x=>x.status==='pending'):null;
 const repairs=Array.isArray(m?.repair?.suggestions)?m.repair.suggestions:null;
 const topics=Array.isArray(p?.gaps)?p.gaps.filter(x=>x.question).slice().sort((a,b)=>(Number(b.asks)||0)-(Number(a.asks)||0)).slice(0,5):null;
 const opportunities=Array.isArray(p?.recent)?p.recent.filter(x=>x.handoff===true&&/tarjous|tilaa|varaa|quote|book|purchase|offert|boka/i.test(String(x.question||''))).slice(0,5):null;
 const next=tasks?.find(x=>x.priority==='urgent')?'tasks':approvals?.length?'approval':repairs?.length?'learn':tasks?.length?'tasks':opportunities?.length?'opportunity':topics?.length?'trends':null;
 return {tasks,approvals,repairs,topics,opportunities,next};
}
export function normalizeGoal(value){const n=Number(value);return Number.isSafeInteger(n)&&n>=1&&n<=1000000?n:null;}
export function goalProgress(current,target){return typeof current==='number'&&Number.isFinite(current)&&current>=0&&normalizeGoal(target)?Math.min(100,Math.round(current/target*100)):null;}
export async function fetchMission(tenantId,fetcher=fetch){
 if(!tenantId)throw Error('Missing workspace');
 const r=await fetcher('/api/app/native/mission-control',{credentials:'same-origin',cache:'no-store',headers:{'X-Respondo-Workspace':tenantId}});
 if(!r.ok)throw Error('Mission unavailable');
 const m=(await r.json()).data;if(m?.tenantId!==tenantId)throw Error('Workspace changed');return m;
}
export async function missionWrite(tenantId,path,method,payload,fetcher=fetch){
 if(!tenantId||!(/^\/api\/app\/native\/tasks\/[0-9a-f-]{36}$/i.test(path)||path==='/api/app/native/quality/repair'))throw Error('Invalid operation');
 const r=await fetcher(path,{method,credentials:'same-origin',headers:{'Content-Type':'application/json','X-Respondo-Workspace':tenantId},body:JSON.stringify(payload)});
 if(!r.ok)throw Error('Action failed');return (await r.json()).data;
}
