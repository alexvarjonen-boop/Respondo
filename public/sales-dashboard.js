import {PageHeader,Card,CardHeader,StatTile,Pill,EmptyState,LoadingSpinner} from './sales-ui.js';
import {todayISO,isClosed,quotedMonthlyAmount,fmtMoney,ROUTINE_ITEMS} from './sales-logic.js';
import {salesHref} from './sales-routes.js';
import {fetchDemoLeads} from './sales-demo-funnel.js';
import {fetchProjects} from './sales-projects.js';
import {sampleDataPanel} from './sales-sample-data.js';

export function dashboardNumbers(leads,projects,date=todayISO()){
 const open=leads.filter(l=>!isClosed(l.pipeline_stage));
 const due=open.filter(l=>typeof l.next_action_date==='string'&&/^\d{4}-\d{2}-\d{2}/.test(l.next_action_date)&&l.next_action_date.slice(0,10)<=date).sort((a,b)=>a.next_action_date.localeCompare(b.next_action_date)||String(a.id).localeCompare(String(b.id)));
 const completed=projects.filter(p=>p.project_phase==='complete'&&String(p.completed_date??'').slice(0,7)===date.slice(0,7));
 const prices=completed.map(p=>quotedMonthlyAmount(p,'deal_value')).filter(v=>v!==null);
 return {open:open.length,due,demos:open.filter(l=>l.demo_status==='demo_promised').length,active:projects.filter(p=>p.project_phase!=='complete').length,completed:completed.length,monthly:prices.reduce((s,v)=>s+Math.round(v*100),0)/100,unknown:completed.length-prices.length};
}
export function greeting(user){if(user?.id==='admin'&&user?.admin===true)return 'Good to see you, Mr CEO';if(typeof user?.dashboardGreeting==='string'&&user.dashboardGreeting)return user.dashboardGreeting;const first=typeof user?.name==='string'?user.name.trim().split(/\s+/)[0]:'';return first?'Good to see you, '+first:'Your command centre';}
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
const btn=(label,fn,cls='sales-agency-quiet')=>{const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;};
function link(label,path,cls='sales-agency-quiet'){const a=el('a',cls,label);a.href=salesHref(path);return a;}
export function createDashboardPage({container,header,api,getMe,notice,onImported=()=>{}}){
 let owner=null,epoch=0,seq=0,visible=false,loading=false,busy=false,snapshot=null,ui=null,error='',timer=null;
 const current=t=>epoch===t&&owner!==null&&getMe()?.id===owner;
 function reset(){epoch++;seq++;owner=null;visible=loading=busy=false;snapshot=ui=null;error='';clearInterval(timer);timer=null;container.replaceChildren();container.hidden=true;}
 function hide(){visible=false;seq++;loading=false;clearInterval(timer);timer=null;container.hidden=true;}
 function draw(){
  if(!ui)return;ui.replaceChildren();
  if(error){const err=el('p','sales-pipeline-error',error);err.setAttribute('role','alert');ui.append(err);}
  if(loading){ui.append(LoadingSpinner({label:'Loading dashboard'}));return;}
  if(!snapshot){ui.append(btn('Retry',()=>void refresh()));return;}
  const {numbers:n,profile,briefing,routine,date}=snapshot;
  if(!profile){
   const body=el('div','sales-dashboard-profile');body.append(el('strong','','Start with your brand profile'),el('p','sales-create-muted','Every writing tool here reads from it, so the messages come out in your voice rather than a generic one.'),link('Fill in my profile','/my-agency'));ui.append(Card({children:body}));
  }
  const tiles=el('div','sales-dashboard-tiles');
  for(const t of [
   {label:'Leads in pipeline',value:n.open,link:salesHref('/pipeline')},
   {label:'Follow-ups due',value:n.due.length,tone:n.due.length?'accent':'neutral',link:salesHref('/pipeline')},
   {label:'Demos owed',value:n.demos,tone:n.demos?'danger':'neutral',hint:n.demos?'Promised, not built':'All clear',link:salesHref('/pipeline')},
   {label:'Active setups',value:n.active,link:salesHref('/projects')},
   {label:'Completed setup quote value this month',value:fmtMoney(n.monthly)+'/mo',hint:n.completed+' completed · '+n.unknown+' unclassified · not paid revenue',link:salesHref('/projects')}
  ])tiles.append(StatTile(t));
  ui.append(tiles);
  const briefingBody=el('div','sales-dashboard-body');
  if(!briefing)briefingBody.append(el('p','sales-create-muted','No briefing yet today. It arrives every weekday at 7am, and you can ask the assistant for one any time.'));
  else{
   briefingBody.append(el('p','sales-dashboard-summary',briefing.summary??''));
   if(Array.isArray(briefing.actions)&&briefing.actions.length){const actions=el('ol','sales-dashboard-actions');for(const action of briefing.actions)actions.append(el('li','',action));briefingBody.append(actions);}
   if(Array.isArray(briefing.fresh_leads)&&briefing.fresh_leads.length){
    const fresh=el('div','sales-dashboard-fresh');
    for(const lead of briefing.fresh_leads){const row=el('p');row.append(el('strong','',lead.company));if(lead.current_site_weaknesses)row.append(el('span','sales-create-muted',' · '+lead.current_site_weaknesses));fresh.append(row);}
    const add=btn(briefing.leads_imported?'Added to pipeline':busy?'Working…':'Add to pipeline',()=>void importLeads(),'primary');add.disabled=busy||briefing.leads_imported;fresh.append(add);briefingBody.append(fresh);
   }
  }
  briefingBody.append(link('Open call queue','/call-queue'));
  ui.append(Card({children:[CardHeader({title:'Morning briefing',right:link('Ask the assistant','/assistant','sales-dashboard-link')}),briefingBody]}));
  const lower=el('div','sales-dashboard-lower'),today=el('div','sales-dashboard-body');
  if(!n.due.length)today.append(EmptyState({title:'Nothing due today',hint:'When you log a touch on a lead, the next follow-up gets scheduled three days out and shows up here.'}));
  for(const lead of n.due){
   const row=el('div','sales-dashboard-due'),left=el('div'),company=el('button','sales-call-name',lead.company);company.type='button';company.dataset.openLead=lead.id;left.append(company,el('p','sales-create-muted',lead.next_action||'No action written'));
   const overdue=lead.next_action_date.slice(0,10)<date;row.append(left,Pill({label:overdue?'Overdue':'Due today',tone:overdue?'danger':'warn'}));today.append(row);
  }
  lower.append(Card({children:[CardHeader({title:'Today',right:link('Open pipeline','/pipeline','sales-dashboard-link')}),today]}));
  const routineBody=el('div','sales-dashboard-body'),done=new Set(routine?.done??[]);
  for(const item of ROUTINE_ITEMS){const label=el('label','sales-dashboard-routine'),check=el('input');check.type='checkbox';check.checked=done.has(item.id);check.disabled=busy;check.addEventListener('change',()=>void toggle(item.id,check.checked));label.append(check,el('span',check.checked?'is-done':'',item.label));routineBody.append(label);}
  routineBody.append(el('p','sales-create-muted','This list resets on its own each day.'));
  lower.append(Card({children:[CardHeader({title:'Daily routine',right:el('span','sales-create-muted',ROUTINE_ITEMS.filter(i=>done.has(i.id)).length+' of '+ROUTINE_ITEMS.length)}),routineBody]}));ui.append(lower,sampleDataPanel(api));
 }
 async function refresh(){
  if(!visible||!ui||busy)return;
  const token=epoch,request=++seq,date=todayISO();loading=true;error='';draw();
  try{
   const [leads,projects,brand,b,r]=await Promise.all([fetchDemoLeads(api),fetchProjects(api),api('/brand-profiles/me'),api('/daily-briefings?limit=1&date='+date),api('/daily-routines/today')]);
   if(!current(token)||request!==seq||!visible)return;
   if(!Array.isArray(b.briefings)||!Object.hasOwn(brand,'profile')||!Object.hasOwn(r,'routine'))throw Error('Invalid dashboard response.');
   snapshot={date,numbers:dashboardNumbers(leads,projects,date),profile:brand.profile,briefing:b.briefings[0]??null,routine:r.routine};
  }catch(e){if(current(token)&&request===seq&&visible){snapshot=null;error=e.message;}}
  finally{if(current(token)&&request===seq&&visible){loading=false;draw();}}
 }
 async function importLeads(){
  if(busy||loading||!snapshot?.briefing||snapshot.briefing.leads_imported)return;
  const token=epoch;busy=true;error='';draw();
  try{
   const result=await api('/daily-briefings/'+encodeURIComponent(snapshot.briefing.id)+'/import','POST',{});
   if(!current(token))return;
   if(!result.briefing?.leads_imported||!Array.isArray(result.leads))throw Error('Invalid import result.');
   snapshot.briefing=result.briefing;snapshot.numbers.open+=result.added;onImported(result.leads);
   notice(result.added+' leads added, '+result.skipped+' skipped.');
  }catch(e){if(current(token))error=e.message;}
  finally{if(current(token)){busy=false;draw();}}
 }
 async function toggle(item,checked){
  if(busy||loading||!snapshot)return;
  const token=epoch;busy=true;error='';draw();
  try{const row=await api('/daily-routines/today','PATCH',{item,checked,date:snapshot.date});if(!current(token))return;if(!Array.isArray(row?.done))throw Error('Invalid routine response.');snapshot.routine=row;}
  catch(e){if(current(token))error=e.message;}
  finally{if(current(token)){busy=false;draw();if(snapshot?.date!==todayISO()&&visible)void refresh();}}
 }
 function show(){
  const user=getMe();if(!user)return;if(owner!==user.id){reset();owner=user.id;}
  visible=true;container.hidden=false;if(!ui){ui=el('div','sales-dashboard-content');container.replaceChildren(ui);}
  header.replaceChildren(PageHeader({title:greeting(user),subtitle:'Everything you need to turn a prospect into a Respondo AI customer.',buttons:link('Find leads','/find-leads','primary sales-dashboard-link')}));
  if(busy)draw();else void refresh();
  clearInterval(timer);timer=setInterval(()=>{if(visible&&!busy&&snapshot?.date!==todayISO())void refresh();},30000);
 }
 return {show,hide,reset,refresh,isBusy:()=>busy};
}
