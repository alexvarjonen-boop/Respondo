export async function readRenoBusiness(id,fetcher=fetch){
 const r=await fetcher('/api/app/native/reno/business',{credentials:'same-origin',cache:'no-store',headers:{'X-Respondo-Workspace':id}});
 if(!r.ok)throw Error('Unavailable');const d=(await r.json()).data;if(d?.tenantId!==id)throw Error('Workspace changed');return d;
}
export async function checkpointApi(id,method='GET',messages,fetcher=fetch){
 if(method!=='GET'&&!id)throw Error('Missing workspace');
 const r=await fetcher('/api/app/native/reno/checkpoint',{method,credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json',...(id?{'X-Respondo-Workspace':id}:{})},...(method==='PUT'?{body:JSON.stringify({messages})}:{})});
 if(!r.ok)throw Error('Unavailable');const d=(await r.json()).data;if(!d?.tenantId||(id&&d.tenantId!==id))throw Error('Workspace changed');return d;
}
export function benchmarkChange(current,previous){if(current==null||previous==null||!Number.isFinite(Number(current))||!Number.isFinite(Number(previous))||Number(previous)<=0)return null;return Math.round((Number(current)-Number(previous))/Number(previous)*100);}
