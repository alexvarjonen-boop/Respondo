// Explicit assumptions; no inferred revenue or guaranteed savings.
export function roiEstimate(answered,settings){
 const n=Number(answered),minutes=Number(settings?.minutes),hourly=Number(settings?.hourly),monthly=Number(settings?.monthly);
 if(answered==null||![n,minutes,hourly,monthly].every(x=>Number.isFinite(x)&&x>=0))return null;
 const hours=n*minutes/60,gross=hours*hourly;return {hours,gross,net:gross-monthly};
}
export async function renoApi(id,kind='settings',method='GET',body,fetcher=fetch){
 if(!id||!['settings','memory','conversion'].includes(kind))throw Error('Invalid request');
 const res=await fetcher('/api/app/native/reno/'+kind,{method,credentials:'same-origin',cache:'no-store',headers:{'X-Respondo-Workspace':id,'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});
 if(!res.ok)throw Error('Reno operation failed');const d=(await res.json()).data;if(kind!=='conversion'&&d?.tenantId!==id)throw Error('Workspace changed');return d;
}
