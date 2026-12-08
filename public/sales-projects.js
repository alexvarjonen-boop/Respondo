import {Card,PageHeader,Pill,EmptyState,LoadingSpinner} from './sales-ui.js';
import {PROJECT_PHASES,BRIEF_STATUSES,SUBSCRIPTION_PLANS,projectBlockers,labelOf,todayISO,monthlyQuoteLabel,quotedMonthlyAmount,exportCsv} from './sales-logic.js';
import {salesHref} from './sales-routes.js';

export const PROJECT_EXPORT_FIELDS=Object.freeze(['client_name','contact_name','contact_email','niche','project_phase','subscription_plan','quoted_monthly_price','unclassified_quote','assigned_developer','deadline','site_url','completed_date']);
export const NEW_PROJECT=Object.freeze({client_name:'New client',project_phase:'onboarding',brief_status:'not_started',deal_value:0,developer_share:0});
export const PROJECT_EDIT_FIELDS=Object.freeze([
 ['client_name','Client name','text',300],['contact_name','Contact name','text',200],['contact_email','Contact email','email',320],['contact_phone','Contact phone','tel',80],['niche','Niche','text',300],['assigned_developer','Setup contact (optional)','text',300],['project_phase','Phase','select',PROJECT_PHASES],['brief_status','Assistant configuration','select',BRIEF_STATUSES],['subscription_plan','Subscription plan','select',SUBSCRIPTION_PLANS],['deal_value','Agreed quote (EUR/mo if plan selected)','money'],['deadline','Deadline','date'],['site_url','Existing customer website','text',2048],['onboarding_form_sent','Intake sent','checkbox'],['testimonial_captured','Testimonial captured','checkbox'],['referral_requested','Referral requested','checkbox'],['onboarding_answers','Onboarding answers','textarea',100000],['developer_brief','Assistant setup instructions','textarea',100000],['revision_requests','Open assistant fixes','textarea',100000],['notes','Notes','textarea',100000]
].map(Object.freeze));
export function groupProjects(rows){return {active:rows.filter(r=>r.project_phase!=='complete'),completed:rows.filter(r=>r.project_phase==='complete')};}
export const projectPastDeadline=(p,date=todayISO())=>p.project_phase!=='complete'&&!!p.deadline&&String(p.deadline).slice(0,10)<date;
export const projectSubtitle=p=>[p.niche,p.assigned_developer?'Setup: '+p.assigned_developer:null,p.deadline?'Due '+String(p.deadline).slice(0,10):null].filter(Boolean).join(' · ');
export const hasProjectBlocker=p=>!['Nothing blocking','Complete'].includes(projectBlockers(p));
export function projectExportRows(rows){
 return rows.map(p=>({...p,quoted_monthly_price:quotedMonthlyAmount(p,'deal_value'),unclassified_quote:quotedMonthlyAmount(p,'deal_value')===null&&p.deal_value!=null?Number(p.deal_value):null,deadline:p.deadline?String(p.deadline).slice(0,10):'',completed_date:p.completed_date?String(p.completed_date).slice(0,10):''}));
}
export async function fetchProjects(api){
 const all=[];
 for(let offset=0;offset<=100000;offset+=200){
  const r=await api('/projects?limit=200&offset='+offset);
  if(!Array.isArray(r.projects))throw Error('Invalid projects response.');
  all.push(...r.projects);
  if(r.projects.length<200)return [...new Map(all.map(p=>[p.id,p])).values()];
 }
 throw Error('Too many projects to load completely.');
}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(text,handler,cls='sales-agency-quiet')=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',handler);return b;};
function icon(kind){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
 p.setAttribute('d',kind==='plus'?'M12 5v14M5 12h14':'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5');svg.append(p);return svg;
}
function qaLink(){const a=el('a','sales-agency-quiet sales-demo-link','Run QA');a.href=salesHref('/qa');return a;}
function makeField(spec,p){
 const [key,label,type,arg]=spec,wrap=el('label','sales-lead-field'),input=el(type==='select'?'select':type==='textarea'?'textarea':'input');
 input.name=key;
 if(type==='select'){if(key==='subscription_plan'){const none=el('option','','Not specified');none.value='';input.append(none);}for(const item of arg){const o=el('option','',item.label);o.value=item.id;input.append(o);}}
 else if(type==='textarea'){input.rows=4;input.maxLength=arg;wrap.classList.add('wide');}
 else{input.type=type==='money'?'number':type;if(type==='money'){input.min='0';input.max='9999999999.99';input.step='0.01';}else if(type!=='checkbox'&&type!=='date')input.maxLength=arg;}
 if(type==='checkbox'){input.checked=!!p[key];wrap.classList.add('sales-lead-check');wrap.append(input,el('span','',label));}
 else{input.value=type==='date'?String(p[key]??'').slice(0,10):String(p[key]??'');wrap.append(el('span','',label),input);}
 if(key==='client_name')input.required=true;
 return {wrap,input};
}
function inputValue(input,type){return type==='checkbox'?input.checked:type==='money'?input.value===''?null:Number(input.value):input.value.trim()||null;}
export function createProjectsPage({container,header,api,getMe,notice,onChanged=()=>{}}){
 let owner=null,epoch=0,request=0,visible=false,loading=false,loaded=false,busy=false,records=[],ui=null,dialog=null;
 const current=t=>epoch===t&&owner!==null&&getMe()?.id===owner;
 function reset(){epoch++;request++;owner=null;visible=false;loading=false;loaded=false;busy=false;records=[];if(dialog?.open)dialog.close();dialog=null;ui=null;container.replaceChildren();container.hidden=true;}
 function hide(){if(dialog?.open&&!busy)dialog.close();visible=false;request++;loading=false;container.hidden=true;}
 function error(message){if(ui){ui.error.textContent=message;ui.error.hidden=!message;}if(message)notice(message,true);}
 function sync(){if(ui){ui.add.disabled=busy||loading;ui.export.disabled=busy||loading||!loaded||!records.length;}}
 function renderProject(p){
  const body=el('div','sales-project-card-body'),top=el('div','sales-project-card-top'),left=el('div','sales-project-info'),right=el('div','sales-project-meta');
  const name=btn(p.client_name,()=>openEditor(p),'sales-call-name');name.disabled=busy||loading;name.setAttribute('aria-label','Edit '+p.client_name);left.append(name);
  const subtitle=projectSubtitle(p);if(subtitle)left.append(el('p','sales-create-muted',subtitle));
  if(projectPastDeadline(p))right.append(Pill({label:'Past deadline',tone:'danger'}));
  right.append(Pill({label:labelOf(PROJECT_PHASES,p.project_phase),tone:p.project_phase==='complete'?'good':'accent'}),el('span','sales-create-muted',monthlyQuoteLabel(p,'deal_value')));
  top.append(left,right);body.append(top,el('p',hasProjectBlocker(p)?'sales-project-blocker is-blocked':'sales-project-blocker',projectBlockers(p)));
  const card=Card({children:body,className:'sales-project-card'});
  card.addEventListener('click',e=>{if(!e.target.closest('button,a,input')&&!busy&&!loading)openEditor(p);});return card;
 }
 function draw(){
  if(!ui)return;sync();ui.list.replaceChildren();
  if(loading&&!loaded){ui.list.append(LoadingSpinner({label:'Loading projects'}));return;}
  if(!loaded&&!records.length)return;
  if(!records.length){ui.list.append(EmptyState({title:'No projects yet',hint:'Mark an agreed subscription Closed won in the pipeline. Its assistant setup appears here automatically. Payment is tracked separately.'}));return;}
  const {active,completed}=groupProjects(records);
  for(const p of active)ui.list.append(renderProject(p));
  if(completed.length){ui.list.append(el('h2','sales-project-completed','Completed'));for(const p of completed)ui.list.append(renderProject(p));}
 }
 async function refresh(){
  if(!visible||!ui||busy||dialog?.open)return;
  const token=epoch,seq=++request;loading=true;error('');draw();
  try{const rows=await fetchProjects(api);if(!current(token)||seq!==request||!visible)return;records=rows;loaded=true;}
  catch(e){if(current(token)&&seq===request&&visible){loaded=false;error(e.message);}}
  finally{if(current(token)&&seq===request&&visible){loading=false;draw();if(!loaded)ui.list.append(EmptyState({title:'Could not load projects',hint:'Try loading the project list again.',button:btn('Retry',()=>void refresh())}));}}
 }
 function remember(p){records=[p,...records.filter(r=>r.id!==p.id)];onChanged(p);}
 async function newProject(){
  if(!visible||busy||loading||dialog?.open||!getMe())return;
  const token=epoch;busy=true;error('');draw();let created=null;
  try{
   const p=await api('/projects','POST',{...NEW_PROJECT});
   if(!current(token))return;if(!p?.id)throw Error('Invalid project response.');
   remember(p);created=p;notice('Project created.');
  }catch(e){if(current(token))error(e.message);}
  finally{if(current(token)){busy=false;draw();if(created&&visible)openEditor(created);}}
 }
 function openEditor(p){
  if(!visible||loading||busy||dialog?.open||!getMe())return;
  const token=epoch;
  if(!dialog){dialog=el('dialog','sales-add-lead-dialog sales-project-dialog');container.append(dialog);dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault();});}
  const title=el('h2','',p.client_name);title.id='salesProjectTitle';dialog.setAttribute('aria-labelledby',title.id);
  const form=el('form','sales-add-lead-form'),grid=el('div','sales-project-edit-grid'),controls=new Map();
  for(const spec of PROJECT_EDIT_FIELDS){const f=makeField(spec,p);controls.set(spec[0],{input:f.input,type:spec[2],initial:inputValue(f.input,spec[2])});grid.append(f.wrap);}
  const margin=el('p','sales-create-muted'),qa=el('p','sales-create-muted','All assistant QA checks must pass before marking setup complete. ');qa.append(qaLink());
  const err=el('p','sales-pipeline-error');err.hidden=true;err.setAttribute('role','alert');
  const save=el('button','primary','Save changes');save.type='submit';const cancel=btn('Cancel',()=>{if(!busy)dialog.close();});
  const actions=el('div','sales-add-lead-actions');actions.append(cancel,save);form.append(grid,margin,qa,err,actions);
  const val=k=>{const c=controls.get(k);return inputValue(c.input,c.type);};
  function syncForm(){
   save.disabled=busy||!val('client_name');save.textContent=busy?'Saving…':'Save changes';cancel.disabled=busy;
   for(const c of controls.values())c.input.disabled=busy;
   margin.textContent=monthlyQuoteLabel({subscription_plan:val('subscription_plan'),deal_value:val('deal_value')},'deal_value')+' · Payment status is not verified here.';dialog.setAttribute('aria-busy',String(busy));
  }
  form.addEventListener('input',syncForm);form.addEventListener('change',syncForm);
  form.addEventListener('submit',async e=>{
   e.preventDefault();if(!current(token)||busy||!val('client_name')||!form.reportValidity())return;
   const patch={};
   for(const [key,c] of controls){const value=inputValue(c.input,c.type);if(value!==c.initial)patch[key]=value;}
   if(!Object.keys(patch).length){dialog.close();return;}
   busy=true;err.hidden=true;syncForm();draw();
   try{
    const updated=await api('/projects/'+encodeURIComponent(p.id),'PATCH',patch);
    if(!current(token))return;if(updated?.id!==p.id)throw Error('Invalid project response.');
    remember(updated);dialog.close();notice('Project saved.');
   }catch(e){if(current(token)){err.textContent=e.message;err.hidden=false;}}
   finally{if(current(token)){busy=false;syncForm();draw();if(!dialog.open)void refresh();}}
  });
  dialog.replaceChildren(title,form);syncForm();dialog.showModal();controls.get('client_name').input.focus();
 }
 function build(){
  const add=btn('New project',()=>void newProject(),'primary sales-project-action');add.prepend(icon('plus'));
  const exportButton=btn('Export',()=>{if(loaded&&!loading&&!busy&&records.length)exportCsv('respondo-projects.csv',projectExportRows(records),PROJECT_EXPORT_FIELDS);},'sales-agency-quiet sales-project-action');exportButton.prepend(icon('download'));
  const list=el('div','sales-project-list'),err=el('p','sales-pipeline-error');err.hidden=true;err.setAttribute('role','alert');
  container.replaceChildren(err,list);ui={add,export:exportButton,list,error:err};
 }
 function show(){
  const user=getMe();if(!user)return;
  if(owner!==user.id){reset();owner=user.id;}
  visible=true;container.hidden=false;if(!ui)build();
  header.replaceChildren(PageHeader({title:'Customer setup',subtitle:'Configure and install Respondo AI on existing customer websites. Setup completion requires assistant QA.',buttons:[ui.export,qaLink(),ui.add]}));
  if(busy||dialog?.open)draw();else void refresh();
 }
 return {show,hide,reset,refresh,isBusy:()=>busy,openEditor};
}
