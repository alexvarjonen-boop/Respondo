import {Card,CardHeader,PageHeader,StatTile,LoadingSpinner,AiNotice} from './sales-ui.js';
import {PIPELINE_STAGES,CHANNELS,OUTREACH_STATUSES,fmtMoney,quotedMonthlyAmount} from './sales-logic.js';
import {demoFunnel,demoStatTiles,fetchDemoLeads} from './sales-demo-funnel.js';
import {fetchProjects} from './sales-projects.js';
import {fetchOutreach} from './sales-outreach-library.js';

const count=v=>Number.isSafeInteger(Number(v))&&Number(v)>=0?Number(v):0;
const sum=(rows,key)=>rows.reduce((n,r)=>n+count(r[key]),0);
const percent=(n,d)=>d>0?Math.round(n/d*100):null;
const pct=v=>v===null?'—':v+'%';
const cents=v=>Math.round(v*100);
const euroAvg=(total,n)=>n?Math.round(total/n)/100:null;
function distribution(rows,key,options,otherLabel){
 const counts=new Map(options.map(o=>[o.id,0]));let other=0;
 for(const row of rows){const id=row[key];if(counts.has(id))counts.set(id,counts.get(id)+1);else other++;}
 const result=options.map(o=>({id:o.id,label:o.label,count:counts.get(o.id)}));
 if(other)result.push({id:'unclassified',label:otherLabel,count:other});
 return result;
}
export function performanceStats(leads,projects,outreach){
 const won=leads.filter(l=>l.pipeline_stage==='closed_won'),lost=leads.filter(l=>l.pipeline_stage==='closed_lost');
 const touches=sum(leads,'touch_count'),replies=sum(leads,'replies'),calls=sum(leads,'calls_booked');
 const prices=won.map(l=>quotedMonthlyAmount(l)).filter(v=>v!==null);
 const total=prices.reduce((s,v)=>s+cents(v),0);
 const completed=projects.filter(p=>p.project_phase==='complete');
 const completedPrices=completed.map(p=>quotedMonthlyAmount(p,'deal_value')).filter(v=>v!==null);
 const reasons=new Map();let unlogged=0;
 for(const lead of lost){const reason=typeof lead.loss_reason==='string'?lead.loss_reason.trim().replace(/\s+/g,' '):'';if(!reason){unlogged++;continue;}
  const key=reason.toLocaleLowerCase('fi');const prior=reasons.get(key);if(prior)prior.count++;else reasons.set(key,{label:reason,count:1});}
 const losses=[...reasons.values()].sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label,'fi'));
 const demo=demoFunnel(leads);
 return {
  leadCount:leads.length,touches,replies,calls,won:won.length,lost:lost.length,
  replyRate:percent(replies,touches),bookingRate:percent(calls,replies),closeRate:percent(won.length,won.length+lost.length),
  averageMonthly:euroAvg(total,prices.length),knownQuotes:prices.length,unknownQuotes:won.length-prices.length,
  agreedMonthly:total/100,projectCount:projects.length,completedCount:completed.length,activeCount:projects.length-completed.length,
  completedMonthly:completedPrices.reduce((s,v)=>s+cents(v),0)/100,completedUnknown:completed.length-completedPrices.length,
  stages:distribution(leads,'pipeline_stage',PIPELINE_STAGES,'Unknown stage'),channels:distribution(leads,'outreach_channel',CHANNELS,'Not specified'),
  outreachCount:outreach.length,outreach:distribution(outreach,'status',OUTREACH_STATUSES,'Unknown status'),losses,unlogged,demo
 };
}
export function performanceInsightInput(s){
 const f=s.demo;
 return {
  scope:'All accessible CRM records; cumulative snapshot, not a weekly activity report; no verified paid conversion or payment data in this view.',
  leads:s.leadCount,touches:s.touches,replies:s.replies,reply_rate_percent:s.replyRate,calls_booked:s.calls,booking_rate_percent:s.bookingRate,
  closed_won_agreements:s.won,closed_lost:s.lost,close_rate_percent:s.closeRate,average_agreed_monthly_eur:s.averageMonthly,won_quotes_with_known_plan:s.knownQuotes,won_quotes_missing_plan_or_price:s.unknownQuotes,agreed_monthly_quote_total_eur:s.agreedMonthly,
  customer_setups:s.projectCount,active_setups:s.activeCount,completed_setups:s.completedCount,completed_setup_monthly_quote_total_eur:s.completedMonthly,completed_setups_missing_plan_or_quote:s.completedUnknown,
  pipeline_by_stage:s.stages.map(({label,count})=>({label,count})),leads_by_channel:s.channels.map(({label,count})=>({label,count})),
  demo_funnel:{promised:f.promised,outstanding:f.outstanding,built:f.built,pitched:f.pitched,agreed_subscriptions:f.won,built_rate_percent:percent(f.built,f.promised),pitch_rate_percent:percent(f.pitched,f.built),agreement_rate_after_pitch_percent:percent(f.pitchedWon,f.pitched),agreed_monthly_quote_total_eur:f.revenue,average_monthly_quote_eur:f.average===null?null:Math.round(f.average*100)/100,missing_plan_or_quote:f.unknown},
  outreach_records:s.outreachCount,outreach_by_status:s.outreach.map(({label,count})=>({label,count})),
  recorded_loss_reasons:s.losses,closed_lost_missing_reason:s.unlogged
 };
}
export function channelAxis(max){
 const raw=Math.max(1,max)/4,power=10**Math.floor(Math.log10(raw)),normalized=raw/power;
 const step=Math.max(1,Math.ceil((normalized<=1?1:normalized<=2?2:normalized<=5?5:10)*power));
 const limit=Math.max(step,Math.ceil(max/step)*step);
 return {limit,ticks:Array.from({length:Math.round(limit/step)+1},(_,i)=>i*step)};
}
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
const btn=(label,fn,cls='sales-agency-quiet')=>{const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;};
function tileRow(specs,cls='sales-performance-tiles'){
 const row=el('div',cls);for(const spec of specs)row.append(StatTile(spec));return row;
}
function card(title,content){
 const body=el('div','sales-performance-card-body');body.append(content);return Card({children:[CardHeader({title}),body]});
}
function stageBars(stages){
 const root=el('div','sales-performance-stages'),total=stages.reduce((s,x)=>s+x.count,0);
 for(const stage of stages){
  const line=el('div','sales-performance-stage'),labels=el('div','sales-performance-stage-label'),track=el('div','sales-performance-track'),bar=el('div','sales-performance-fill');
  labels.append(el('span','',stage.label),el('strong','',String(stage.count)));bar.style.width=(total?stage.count/total*100:0)+'%';track.append(bar);track.setAttribute('aria-hidden','true');line.append(labels,track);root.append(line);
 }
 return root;
}
function channelChart(channels){
 const ns='http://www.w3.org/2000/svg',width=720,left=150,right=58,top=12,rowHeight=31,bottom=32;
 const height=top+channels.length*rowHeight+bottom,plot=width-left-right,axis=channelAxis(Math.max(0,...channels.map(c=>c.count)));
 const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 '+width+' '+height);svg.setAttribute('role','img');svg.setAttribute('aria-label','Leads by outreach channel: '+channels.map(c=>c.label+' '+c.count).join(', '));
 function shape(tag,attrs,value){
  const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=value;svg.append(n);return n;
 }
 for(const tick of axis.ticks){
  const x=left+plot*tick/axis.limit;
  shape('line',{x1:x,x2:x,y1:top,y2:height-bottom,class:'sales-performance-chart-grid'});
  shape('text',{x,y:height-10,'text-anchor':'middle',class:'sales-performance-chart-axis'},String(tick));
 }
 channels.forEach((c,i)=>{
  const y=top+i*rowHeight+rowHeight/2,w=plot*c.count/axis.limit;
  shape('text',{x:left-12,y:y+4,'text-anchor':'end',class:'sales-performance-chart-axis'},c.label);
  if(w>0)shape('rect',{x:left,y:y-8,width:w,height:16,rx:3,class:'sales-performance-chart-bar'});
  shape('text',{x:left+w+8,y:y+4,class:'sales-performance-chart-value'},String(c.count));
 });
 const wrap=el('div','sales-performance-chart');wrap.append(svg);return wrap;
}
function lossList(s){
 const wrap=el('div','sales-performance-losses');
 if(!s.losses.length)wrap.append(el('p','sales-create-muted','No losses logged yet. Write the reason down every time - it is the cheapest research you will ever do.'));
 for(const loss of s.losses){const row=el('div','sales-performance-loss');row.append(el('span','',loss.label),el('strong','',String(loss.count)));wrap.append(row);}
 if(s.unlogged)wrap.append(el('p','sales-create-muted',s.unlogged+' closed-lost leads have no recorded reason.'));
 return wrap;
}
export function createPerformancePage({container,header,api,getMe,notice}){
 let owner=null,epoch=0,request=0,visible=false,loading=false,reading=false,snapshot=null,insight=null,loadError=null,aiError=null,ui=null;
 const current=t=>epoch===t&&owner!==null&&getMe()?.id===owner;
 function reset(){epoch++;request++;owner=null;visible=loading=reading=false;snapshot=insight=loadError=aiError=ui=null;container.replaceChildren();container.hidden=true;}
 function hide(){visible=false;request++;loading=false;container.hidden=true;}
 function sync(){if(ui){ui.read.disabled=loading||reading||!snapshot;ui.read.textContent=reading?'Reading…':'Read my numbers';}}
 function draw(){
  if(!ui)return;sync();ui.content.replaceChildren();ui.review.replaceChildren();
  if(loading){ui.content.append(LoadingSpinner({label:'Loading performance'}));return;}
  if(loadError){ui.content.append(el('p','sales-pipeline-error',loadError.message),btn('Retry',()=>void refresh()));return;}
  if(!snapshot)return;
  const s=snapshot;
  ui.content.append(el('p','sales-create-muted','All accessible CRM records · cumulative totals, not a last-seven-days report. Agreements and setup completion do not verify payment.'));
  ui.content.append(tileRow([
   {label:'Touches',value:s.touches,hint:s.leadCount+' leads'},
   {label:'Replies',value:s.replies,hint:pct(s.replyRate)+' of touches'},
   {label:'Calls booked',value:s.calls,hint:pct(s.bookingRate)+' of replies'},
   {label:'Closed won',value:s.won,hint:pct(s.closeRate)+' of closed deals · '+s.lost+' lost'},
   {label:'Average monthly quote',value:s.averageMonthly===null?'—':fmtMoney(s.averageMonthly)+'/mo',hint:s.knownQuotes+' known · '+s.unknownQuotes+' unclassified'},
   {label:'Agreed monthly value',value:fmtMoney(s.agreedMonthly)+'/mo',hint:'Known won quotes only; not received revenue',tone:'accent'}
  ]));
  ui.content.append(card('Pipeline by stage',stageBars(s.stages)),card('By channel',channelChart(s.channels)));
  ui.content.append(card('Demo funnel',tileRow(demoStatTiles(s.demo),'sales-performance-demo-tiles')));
  ui.content.append(card('Customer setup',tileRow([
   {label:'Setups',value:s.projectCount,hint:s.activeCount+' active'},
   {label:'Completed',value:s.completedCount,hint:s.completedUnknown+' without classified quote'},
   {label:'Completed setup quote value',value:fmtMoney(s.completedMonthly)+'/mo',hint:'Monthly equivalent, not added to agreements or verified revenue'}
  ],'sales-performance-small-tiles')));
  ui.content.append(card('Outreach records',tileRow([{label:'Records',value:s.outreachCount},...s.outreach.map(o=>({label:o.label,value:o.count}))],'sales-performance-small-tiles')));
  ui.content.append(card('Where deals die',lossList(s)));
  if(reading)ui.review.append(card('This week',LoadingSpinner({label:'Reading your numbers'})));
  else if(insight){
   const wrap=el('div','sales-performance-insight');
   for(const observation of insight.observations)wrap.append(el('p','',observation));
   const actions=el('ol');for(const action of insight.actions)actions.append(el('li','',action));wrap.append(actions);ui.review.append(card('This week',wrap));
  }
  if(aiError)ui.review.append(AiNotice({error:aiError,lang:'en'}));
 }
 async function refresh(){
  if(!visible||!ui||reading)return;
  const token=epoch,seq=++request;loading=true;snapshot=insight=loadError=aiError=null;draw();
  try{
   const [leads,projects,outreach]=await Promise.all([fetchDemoLeads(api),fetchProjects(api),fetchOutreach(api)]);
   if(!current(token)||seq!==request||!visible)return;
   snapshot=performanceStats(leads,projects,outreach);
  }catch(e){if(current(token)&&seq===request&&visible){loadError=e;notice(e.message,true);}}
  finally{if(current(token)&&seq===request&&visible){loading=false;draw();}}
 }
 async function read(){
  if(!visible||!snapshot||loading||reading||!getMe())return;
  const token=epoch;reading=true;aiError=null;draw();
  try{
   const result=await api('/performance-insight','POST',{stats:performanceInsightInput(snapshot)});
   if(!current(token))return;
   if(!['observations','actions'].every(k=>Array.isArray(result?.[k])&&result[k].length===3&&result[k].every(s=>typeof s==='string'&&s.trim())))throw Error('Invalid insight response.');
   insight=result;
  }catch(e){if(current(token))aiError=e;}
  finally{if(current(token)){reading=false;if(visible)draw();}}
 }
 function show(){
  const user=getMe();if(!user)return;if(owner!==user.id){reset();owner=user.id;}
  visible=true;container.hidden=false;
  if(!ui){const readButton=btn('Read my numbers',()=>void read(),'primary'),review=el('div','sales-performance-review'),content=el('div','sales-performance-content');container.replaceChildren(review,content);ui={read:readButton,review,content};}
  header.replaceChildren(PageHeader({title:'Performance',subtitle:'The whole funnel in numbers, from first touch to agreed subscription and assistant setup.',buttons:ui.read}));
  if(reading)draw();else void refresh();
 }
 return {show,hide,reset,refresh,isBusy:()=>reading};
}
