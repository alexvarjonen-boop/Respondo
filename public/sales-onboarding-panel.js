import {AiNotice} from './sales-ui.js';

export const ONBOARDING_ASSETS_LABEL='Files and access needed';
export const ONBOARDING_SEND_HINT='Send this once the customer is ready for setup. Confirm the answers before configuring their AI assistant.';
export function hasOnboardingForm(form){
 return !!form&&typeof form.intro==='string'&&Array.isArray(form.sections)&&Array.isArray(form.assets_needed)&&form.sections.length>0;
}
export function onboardingPlainText(form){
 if(!hasOnboardingForm(form))return '';
 const sections=form.sections.map(s=>[
  s.title,s.why,...(Array.isArray(s.questions)?s.questions:[]).map((q,i)=>(i+1)+'. '+q)
 ].filter(Boolean).join('\n'));
 return [form.intro,...sections,ONBOARDING_ASSETS_LABEL+'\n'+form.assets_needed.map(a=>'- [ ] '+a).join('\n')].filter(Boolean).join('\n\n');
}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(text,handler,cls='sales-agency-quiet')=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',handler);return b;};
export function createOnboardingPanel({project,api,isCurrent,isEditorBusy,isEditorDirty,onBusyChange,onSaved,notice=()=>{}}){
 const root=el('div','sales-project-onboarding-panel');root.dataset.onboardingFormPanel=project.id;
 let saved=project.onboarding_form??null,running=false,err=null,action=null,copyButton=null,dirtyHint=null;
 const alive=()=>isCurrent();
 function sync(){
  if(action){
   action.disabled=running||isEditorBusy()||isEditorDirty();
   action.setAttribute('aria-busy',String(running));
  }
  if(copyButton)copyButton.disabled=running||isEditorBusy();
  if(dirtyHint)dirtyHint.hidden=!isEditorDirty();
  root.setAttribute('aria-busy',String(running));
 }
 async function generate(){
  if(!alive()||running||isEditorBusy()||isEditorDirty())return;
  if(hasOnboardingForm(saved)&&!confirm('Replace the saved onboarding form? Copy the current version first if you need to keep it.'))return;
  running=true;err=null;onBusyChange(true);render();
  try{
   const result=await api('/onboarding-form','POST',{project_id:project.id});
   if(!alive())return;
   if(!hasOnboardingForm(result)||result.sections.length!==6||result.assets_needed.length<5||result.assets_needed.length>8)throw Error('Invalid onboarding form response.');
   saved=result;onSaved(result);notice('Onboarding form saved.');
  }catch(e){if(alive())err=e;}
  finally{if(alive()){running=false;onBusyChange(false);render();}}
 }
 async function copy(){
  if(!alive()||running||!hasOnboardingForm(saved))return;
  const text=onboardingPlainText(saved);
  try{
   await navigator.clipboard.writeText(text);
   if(alive()&&copyButton?.isConnected){const button=copyButton;button.textContent='Copied';setTimeout(()=>{if(alive()&&button.isConnected)button.textContent='Copy form';},1800);}
  }catch{if(alive()){err=Error('Clipboard unavailable. Select and copy the form manually.');render();}}
 }
 function render(){
  const exists=hasOnboardingForm(saved),actions=el('div','sales-onboarding-actions');
  action=btn(exists?'Regenerate':'Generate onboarding form',()=>void generate(),exists?'sales-agency-quiet sales-builder-write':'primary sales-builder-write');
  if(running){const spinner=el('span','sales-find-spinner');spinner.setAttribute('aria-hidden','true');action.replaceChildren(spinner,document.createTextNode('Generating…'));}
  copyButton=exists?btn('Copy form',()=>void copy()):null;
  if(copyButton)actions.append(copyButton);actions.append(action);
  dirtyHint=el('p','sales-create-muted','Save changed project details before generating so the form uses the latest information.');
  const nodes=[];
  if(!exists)nodes.push(el('p','sales-create-muted',"No form yet. Generate one tailored to this client's niche."));
  nodes.push(actions,dirtyHint);
  if(exists){
   nodes.push(el('p','sales-create-muted',ONBOARDING_SEND_HINT));
   nodes.push(el('p','sales-create-muted','Review the questions before sharing. Do not send passwords or private customer records. Generating a form does not send it to the client.'));
   const content=el('div','sales-onboarding-content');content.append(el('p','sales-onboarding-intro',saved.intro));
   for(const section of saved.sections){
    const block=el('section','sales-onboarding-section'),questions=el('ol');
    block.append(el('h4','',section.title??''),el('p','sales-create-muted',section.why??''));
    for(const q of Array.isArray(section.questions)?section.questions:[])questions.append(el('li','',q));
    block.append(questions);content.append(block);
   }
   const assets=el('section','sales-onboarding-section'),list=el('ul','sales-onboarding-checklist');assets.append(el('h4','',ONBOARDING_ASSETS_LABEL));
   for(const item of saved.assets_needed){
    const li=el('li'),square=el('span','sales-onboarding-square');square.setAttribute('aria-hidden','true');li.append(square,el('span','',item));list.append(li);
   }
   assets.append(list);content.append(assets);nodes.push(content);
  }
  if(err)nodes.push(AiNotice({error:err,lang:'en'}));
  root.replaceChildren(...nodes);sync();
 }
 render();return {root,sync,isBusy:()=>running};
}
