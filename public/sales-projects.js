import {Card,PageHeader,Pill,EmptyState,LoadingSpinner} from './sales-ui.js';
import {PROJECT_PHASES,BRIEF_STATUSES,SUBSCRIPTION_PLANS,projectBlockers,labelOf,todayISO,monthlyQuoteLabel,quotedMonthlyAmount,exportCsv} from './sales-logic.js';
import {salesHref} from './sales-routes.js';

export const PROJECT_EXPORT_FIELDS=Object.freeze(['client_name','contact_name','contact_email','niche','project_phase','subscription_plan','quoted_monthly_price','unclassified_quote','assigned_developer','deadline','site_url','completed_date']);
export const NEW_PROJECT=Object.freeze({client_name:'New client',project_phase:'onboarding',brief_status:'not_started',deal_value:0,developer_share:0});
// Database identifiers remain compatible with older CRM records. No developer cost or margin editor.
export const PROJECT_EDITOR_GROUPS=Object.freeze({
 basic:Object.freeze([
  ['client_name','Client','text',300],['contact_name','Contact','text',200],['contact_email','Email','email',320],['contact_phone','Phone','tel',80],
  ['project_phase','Setup phase','select',PROJECT_PHASES],['deadline','Deadline','date'],['subscription_plan','Subscription plan','select',SUBSCRIPTION_PLANS],['deal_value','Agreed monthly price (EUR incl. VAT)','money'],['niche','Industry','text',300]
 ].map(Object.freeze)),
 onboarding:Object.freeze([
  ['onboarding_form_sent','Onboarding form sent to client','checkbox'],['onboarding_answers','Client answers (services, prices, hours, common questions, tone and lead intake)','textarea',100000,4]
 ].map(Object.freeze)),
 configuration:Object.freeze([
  ['assigned_developer','Setup contact (optional)','text',300],['brief_status','Configuration status','select',BRIEF_STATUSES],
  ['developer_brief','Assistant setup instructions','textarea',100000,6],['site_url','Existing customer website','text',2048]
 ].map(Object.freeze)),
 followUp:Object.freeze([
  ['revision_requests','Open assistant fixes','textarea',100000,3],['testimonial_captured','Testimonial captured','checkbox'],['referral_requested','Referral requested','checkbox'],['notes','Notes','textarea',100000,4]
 ].map(Object.freeze))
});
export const PROJECT_EDIT_FIELDS=Object.freeze(Object.values(PROJECT_EDITOR_GROUPS).flat());
export function projectEditorPatch(original,initial,values){
 const patch={};
 for(const [key] of PROJECT_EDIT_FIELDS)if(Object.hasOwn(values,key)&&values[key]!==initial[key])patch[key]=values[key];
 // The server sets the actual Helsinki completion date and verifies assistant QA.
 if(values.project_phase==='complete'&&!original.completed_date)patch.project_phase='complete';
 return patch;
}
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
 p.setAttribute('d',kind==='plus'?'M12 5v14M5 12h14':kind==='trash'?'M3 6h18M8 6V3h8v3M5 6l1 15h12l1-15M10 10v7m4-7v7':'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5');svg.append(p);return svg;
}
function qaLink(){const a=el('a','sales-agency-quiet sales-demo-link','Run QA');a.href=salesHref('/qa');return a;}
function makeField(spec,p){
 const [key,label,type,arg,rows]=spec,wrap=el('label','sales-lead-field'),input=el(type==='select'?'select':type==='textarea'?'textarea':'input');
 input.name=key;
 if(type==='select'){if(key==='subscription_plan'){const none=el('option','','Not specified');none.value='';input.append(none);}for(const item of arg){const o=el('option','',item.label);o.value=item.id;input.append(o);}}
 else if(type==='textarea'){input.rows=rows??4;input.maxLength=arg;wrap.classList.add('wide');if(key==='developer_brief')input.placeholder='Website knowledge sources, assistant languages and tone, verified prices and services, lead fields, handoff destination, embed location, acceptance checks.';}
 else{input.type=type==='money'?'number':type;if(type==='money'){input.min='0';input.max='9999999999.99';input.step='0.01';}else if(type!=='checkbox'&&type!=='date')input.maxLength=arg;}
 if(type==='checkbox'){input.checked=!!p[key];wrap.classList.add('sales-lead-check');wrap.append(input,el('span','',label));}
 else{input.value=type==='date'?String(p[key]??'').slice(0,10):String(p[key]??'');wrap.append(el('span','',label),input);}
 if(key==='client_name')input.required=true;
 return {wrap,input};
}
function onboardingPanel(project){
 const panel=el('div','sales-project-onboarding-panel');panel.dataset.onboardingFormPanel=project.id;
 const saved=project.onboarding_form;
 if(!saved||!Array.isArray(saved.sections)){panel.append(el('p','sales-create-muted','No onboarding questionnaire saved yet. Record the customer’s requirements below.'));return panel;}
 const details=el('details','sales-project-onboarding-preview');details.append(el('summary','','View saved onboarding questionnaire'));
 if(saved.intro)details.append(el('p','sales-project-onboarding-text',saved.intro));
 for(const section of saved.sections){details.append(el('h4','',section.title??''));if(section.why)details.append(el('p','sales-create-muted',section.why));const list=el('ul');for(const q of Array.isArray(section.questions)?section.questions:[])list.append(el('li','',q));details.append(list);}
 if(Array.isArray(saved.assets_needed)&&saved.assets_needed.length){details.append(el('h4','','Requested information and assets'));const list=el('ul');for(const asset of saved.assets_needed)list.append(el('li','',asset));details.append(list);}
 panel.append(details);return panel;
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
  if(!dialog){dialog=el('dialog','sales-lead-drawer sales-project-drawer');container.append(dialog);}
  const title=el('h2','',p.client_name);title.id='salesProjectTitle';dialog.setAttribute('aria-labelledby',title.id);
  const head=el('div','sales-lead-drawer-head'),close=btn('Close',()=>requestClose());head.append(title,close);
  const form=el('form','sales-lead-editor-form sales-project-editor-form'),controls=new Map();
  function addFields(target,specs){
   for(const spec of specs){const f=makeField(spec,p);controls.set(spec[0],{input:f.input,type:spec[2],initial:inputValue(f.input,spec[2])});target.append(f.wrap);}
  }
  const grid=el('div','sales-project-edit-grid');addFields(grid,PROJECT_EDITOR_GROUPS.basic);
  const quote=el('p','sales-project-quote-summary');quote.setAttribute('aria-live','polite');
  const billing=el('p','sales-create-muted','Record the agreed monthly equivalent, not a payment or invoice. An annual plan can have different billing terms.');
  const qa=el('p','sales-create-muted','All assistant QA checks must pass before marking setup complete. ');qa.append(qaLink());
  const setupDate=el('p','sales-create-muted');setupDate.hidden=true;
  const onboarding=el('section','sales-project-editor-block');onboarding.append(el('h3','','Onboarding'),onboardingPanel(p));
  addFields(onboarding,PROJECT_EDITOR_GROUPS.onboarding);
  const configuration=el('section','sales-project-editor-block');configuration.append(el('h3','','Assistant configuration'));
  const configGrid=el('div','sales-project-edit-grid');addFields(configGrid,PROJECT_EDITOR_GROUPS.configuration);configGrid.lastElementChild.classList.add('wide');configuration.append(configGrid);
  const follow=el('div','sales-lead-full');addFields(follow,PROJECT_EDITOR_GROUPS.followUp);
  const err=el('p','sales-pipeline-error');err.hidden=true;err.setAttribute('role','alert');
  const save=el('button','primary','Save');save.type='submit';
  const remove=btn('Delete',()=>void mutate('delete'),'sales-agency-quiet sales-agency-danger sales-lead-delete');remove.prepend(icon('trash'));
  const actions=el('div','sales-lead-footer');actions.append(save,remove);
  form.append(grid,quote,billing,qa,setupDate,onboarding,configuration,follow,err,actions);
  const val=k=>{const c=controls.get(k);return inputValue(c.input,c.type);};
  const initial=Object.fromEntries([...controls].map(([k,c])=>[k,c.initial]));
  const values=()=>Object.fromEntries([...controls].map(([k,c])=>[k,inputValue(c.input,c.type)]));
  const changed=()=>Object.entries(values()).some(([k,v])=>v!==initial[k]);
  function requestClose(){
   if(busy)return;
   if(changed()&&!confirm('Discard unsaved setup changes?'))return;
   dialog.close();void refresh();
  }
  dialog.oncancel=e=>{e.preventDefault();requestClose();};
  function syncForm(){
   save.disabled=busy||!val('client_name')||!!(val('subscription_plan')&&val('deal_value')===null);save.textContent=busy?'Saving…':'Save';close.disabled=remove.disabled=busy;
   for(const c of controls.values())c.input.disabled=busy;
   const terms={subscription_plan:val('subscription_plan'),deal_value:val('deal_value')};
   quote.replaceChildren(el('span','','Agreed monthly value: '),el('strong','',monthlyQuoteLabel(terms,'deal_value')));
   const complete=val('project_phase')==='complete';setupDate.hidden=!complete;
   if(complete)setupDate.textContent=p.completed_date?'Setup completed '+String(p.completed_date).slice(0,10):'The completion date is recorded automatically after QA passes.';
   dialog.setAttribute('aria-busy',String(busy));
  }
  form.addEventListener('input',syncForm);form.addEventListener('change',syncForm);
  async function mutate(kind){
   if(!current(token)||busy||!dialog?.open)return;
   if(kind==='delete'){
    if(!confirm('Delete the setup record for '+p.client_name+'? This does not cancel the customer’s subscription. Linked QA or testimonials may prevent deletion.'))return;
   }else if(!val('client_name')||!form.reportValidity()||(val('subscription_plan')&&val('deal_value')===null))return;
   const patch=kind==='save'?projectEditorPatch(p,initial,values()):null;
   if(kind==='save'&&!Object.keys(patch).length){dialog.close();return;}
   busy=true;err.hidden=true;syncForm();draw();
   try{
    if(kind==='delete'){
     await api('/projects/'+encodeURIComponent(p.id),'DELETE',{});
     if(!current(token))return;
     records=records.filter(r=>r.id!==p.id);onChanged({id:p.id,deleted:true});dialog.close();notice('Setup record deleted.');
    }else{
     const updated=await api('/projects/'+encodeURIComponent(p.id),'PATCH',patch);
     if(!current(token))return;if(updated?.id!==p.id)throw Error('Invalid project response.');
     remember(updated);dialog.close();notice('Setup saved.');
    }
   }catch(e){if(current(token)){err.textContent=e.message;err.hidden=false;}}
   finally{if(current(token)){busy=false;syncForm();draw();if(!dialog.open)void refresh();}}
  }
  form.addEventListener('submit',e=>{e.preventDefault();void mutate('save');});
  dialog.replaceChildren(head,form);syncForm();dialog.showModal();dialog.scrollTop=0;controls.get('client_name').input.focus({preventScroll:true});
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
