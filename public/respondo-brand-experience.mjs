// First-party experience; never applied to a customer's white-label bot.
export const MASCOT_NAME='Reno';
export const EXPRESSIONS=Object.freeze(['neutral','happy','curious','thinking','focused','surprised','wink','sleepy','confused','proud','excited','sympathetic','determined','relieved','celebrating']);
export const ROADMAP_TOPICS=Object.freeze(['analytics','calendar','knowledge','commerce','accessibility']);
export function seasonFor(date=new Date()){
 const m=date.getUTCMonth()+1,d=date.getUTCDate();
 return m===12&&d<=26?'winter':m===12||m===1&&d<=7?'new-year':m===6&&d>=15&&d<=25?'summer':'default';
}
export function expressionFor(step){return ({website:'curious',count:'proud',name:'happy',face:'excited',plans:'wink',decline:'sympathetic',chat:'focused',handoff:'celebrating'})[step]||'neutral'}
export function mascotSrc(expression='neutral'){return '/brand-expressions/'+(EXPRESSIONS.includes(expression)?expression:'neutral')+'.svg'}
export function earnedMilestones(events){const n=Math.max(0,Number(events)||0);return [100,1000,10000].filter(v=>n>=v)}
export function workspaceYears(created,now=new Date()){if(!created)return 0;const start=new Date(created),end=new Date(now);if(!Number.isFinite(+start)||!Number.isFinite(+end)||end<start)return 0;let y=end.getUTCFullYear()-start.getUTCFullYear();if(end.getUTCMonth()<start.getUTCMonth()||end.getUTCMonth()===start.getUTCMonth()&&end.getUTCDate()<start.getUTCDate())y--;return Math.max(0,y)}
export function benchmarkEstimate(cases,minutes,rate){const valid=(v,max)=>Math.min(max,Math.max(0,Number(v)||0));const hours=valid(cases,1000000)*valid(minutes,120)/60;return {hours,value:hours*valid(rate,1000)}}
