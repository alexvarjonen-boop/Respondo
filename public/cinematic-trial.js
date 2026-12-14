// Same-tab checkout draft; never put the public import identifier or avatar in a URL.
export const DEMO_DRAFT_KEY='respondo-cinematic-trial-v1';
export const DEMO_DRAFT_TTL=7200000;
const bounded=(n,max)=>Math.min(max,Math.max(0,Number.isFinite(Number(n))?Number(n):0));
export function estimateSavings(questions,minutes,hourly,automation){
 const hours=bounded(questions,100000)*bounded(minutes,60)/60*bounded(automation,100)/100;
 const gross=hours*bounded(hourly,500);
 return {hours,gross,net:gross-250,weeklyHours:hours*12/52};
}
export function normalizeTrialDraft(value,now=Date.now()){
 if(!value||!Number.isFinite(value.createdAt)||value.createdAt>now+60000||now-value.createdAt>DEMO_DRAFT_TTL)return null;
 const id=String(value.demoImportId||''),name=String(value.name||'').trim();
 if(!/^[a-zA-Z0-9_-]{10,80}$/.test(id)||!name||name.length>60||/[<>]/.test(name))return null;
 let url;try{url=new URL(value.website)}catch{return null}
 if(!['https:','http:'].includes(url.protocol)||url.username||url.password||url.href.length>500)return null;
 const avatar=String(value.avatar||'robot-1');
 if(!/^robot-(?:[1-9]|10)$/.test(avatar)&&!(/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(avatar)&&avatar.length<=240000))return null;
 return {createdAt:value.createdAt,demoImportId:id,website:url.href,name,avatar,companyName:String(value.companyName||'').slice(0,180)};
}
export function readTrialDraft(storage,now=Date.now()){try{return normalizeTrialDraft(JSON.parse(storage.getItem(DEMO_DRAFT_KEY)||'null'),now)}catch{return null}}
export function saveTrialDraft(storage,value){const draft=normalizeTrialDraft(value);if(!draft)return false;try{storage.setItem(DEMO_DRAFT_KEY,JSON.stringify(draft));return true}catch{return false}}
export function clearTrialDraft(storage){try{storage.removeItem(DEMO_DRAFT_KEY)}catch{}}
