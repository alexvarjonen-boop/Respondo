import {normalizeDemoWebsite} from './marketing-lead.mjs';
import {showPortal} from './respondo-universe.mjs?v=20261215-v2-signature';

import {withRenoHat} from './reno-season.mjs';
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const button=(text,fn,cls='sf-button')=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b};
const encouragement=['One call at a time. Make the first one count.','Good things happen when you keep showing up.','Focus on the next conversation, not the last one.','Make every conversation useful. The results will follow.','You have a plan. Now give it a chance.','Stay curious, listen well, and keep moving.','A great day starts with a single good call.','Progress is built call by call. You’ve got this.'];
export async function playSalesLoginPortal(me){
 // Same portal animation as the authenticated customer dashboard. Replay on a new sign-in or first Sales entry in this tab, not on ordinary reloads.
 let play=true;try{const at=Number(sessionStorage.getItem('respondo-sales-portal'));const key='respondo-sales-portal-seen:'+me.id;const recent=at>0&&Date.now()-at>=0&&Date.now()-at<600000;play=recent||!sessionStorage.getItem(key);sessionStorage.removeItem('respondo-sales-portal');sessionStorage.setItem(key,'1');}catch{}
 if(!play||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 try{showPortal('Welcome to your workspace.');if(document.getElementById('ruPortal'))await new Promise(resolve=>setTimeout(resolve,1250));}catch{}
}
export async function dailySalesIntro(api,me){
 if(me?.admin)return;
 const dialog=el('dialog','sf-intro');document.body.append(dialog);dialog.addEventListener('cancel',e=>e.preventDefault());dialog.showModal();
 const mascot=el('img','sf-reno');mascot.src='/respondo-mascot.svg';mascot.alt='Reno';
 fetch('/respondo-mascot.svg',{credentials:'same-origin'}).then(r=>r.ok?r.text():null).then(s=>{if(s)mascot.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(withRenoHat(s));}).catch(()=>{});
 const box=el('div','sf-intro-content');dialog.append(box);
 const finish=()=>{dialog.close();dialog.remove();};
 return new Promise(resolve=>{
  const load=async()=>{box.replaceChildren(mascot,el('p','sf-muted','Loading…'));try{
   const data=await api('/focus/goal');if(data.goal!==null&&data.goal!==undefined){finish();resolve();return;}
   const name=String(me.name||'').trim().split(/\s+/)[0]||'';
   const form=el('form','sf-goal-form'),input=el('input');input.type='number';input.min='0';input.max='10000';input.step='1';input.required=true;input.placeholder='0';input.setAttribute('aria-label','Estimated sales today');
   const submit=el('button','sf-button sf-primary','Continue');submit.type='submit';const error=el('p','sf-error');error.setAttribute('role','alert');form.append(input,submit,error);
   box.replaceChildren(mascot,el('h1','',name?'Good to see you, '+name+'.':'Good to see you.'),el('p','sf-muted','How many sales are you aiming for today?'),form);
   input.focus();
   form.onsubmit=async e=>{e.preventDefault();if(!form.reportValidity()||submit.disabled)return;submit.disabled=true;error.textContent='';try{const result=await api('/focus/goal','POST',{goal:Number(input.value)});if(!Number.isInteger(result.goal))throw Error('Goal was not saved.');box.replaceChildren(mascot,el('h1','',encouragement[result.encouragement]||encouragement[0]),button('Start selling',()=>{finish();resolve();},'sf-button sf-primary'));}catch(e){error.textContent=e.message;submit.disabled=false;}};
  }catch(e){box.replaceChildren(mascot,el('p','sf-error',e.message),button('Try again',()=>void load()));}};
  void load();
 });
}
const periods=[['day','Today'],['month','Month'],['3m','3 months'],['6m','6 months'],['year','Year']];
const formatMoney=n=>new Intl.NumberFormat('fi-FI',{style:'currency',currency:'EUR'}).format(Number(n)/100);
export function createFocusDashboard({container,header,api}){
 let seq=0,period='day',snapshot=null;
 const hide=()=>{seq++;container.hidden=true};
 const show=async()=>{const token=++seq;container.hidden=false;header.replaceChildren(el('h1','sf-page-title','Dashboard'));
 const body=el('div','sf-dashboard'),tabs=el('div','sf-periods'),tiles=el('div','sf-tiles'),error=el('p','sf-error');body.append(tabs,tiles,error);container.replaceChildren(body);
 const forecast=el('details','sf-stat');forecast.append(el('summary','','Commission estimator'));
 const inputs=[];
 for(const [label,rate] of [['Expected additional monthly subscriptions',50],['Expected additional annual subscriptions',100]]){
   const wrap=el('label','sf-muted',label+' · €'+rate);const input=el('input');input.type='number';input.min='0';input.max='10000';input.step='1';input.value='0';wrap.append(input);forecast.append(wrap);inputs.push(input);
 }
 const estimate=el('output');estimate.setAttribute('aria-live','polite');
 const calc=()=>{const count=input=>Math.max(0,Math.min(10000,Math.floor(Number(input.value)||0)));estimate.textContent=formatMoney((count(inputs[0])*50+count(inputs[1])*100)*100);};
 inputs.forEach(i=>i.addEventListener('input',calc));calc();forecast.append(estimate,el('p','sf-muted','Illustrative additional base commission only. No earnings before eligible payment, no commission for cancelled trials. Bonuses and reversals excluded.'));body.append(forecast);
 const draw=()=>{const row=snapshot?.periods?.find(x=>x.period===period);for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.period===period));tiles.replaceChildren();for(const [label,value] of [['Calls made',row?.calls??'—'],['Deals closed',row?.deals??'—'],['Commission earned',row?formatMoney(row.commission_cents):'—']]){const card=el('article','sf-stat');card.append(el('span','sf-muted',label),el('strong','',String(value)));tiles.append(card);}};
 for(const [key,label] of periods){const b=button(label,()=>{period=key;draw()});b.dataset.period=key;tabs.append(b);}snapshot=null;draw();
 try{const data=await api('/focus/metrics');if(token!==seq)return;snapshot=data;draw();}catch(e){if(token===seq){error.textContent=e.message;error.append(button('Retry',()=>void show()));}}};
 return {show,hide,reset:hide,isBusy:()=>false};
}
export function parseCompanyRows(raw){
 return String(raw).replace(/^\uFEFF/,'').split(/\r?\n/).filter(s=>s.trim()).map((line,i)=>{
  const delimiter=line.includes('\t')?'\t':line.includes(';')?';':',';
  const fields=[];let value='',quoted=false;
  for(let j=0;j<line.length;j++){const ch=line[j];if(ch==='"'){if(quoted&&line[j+1]==='"'){value+='"';j++;}else quoted=!quoted;}else if(ch===delimiter&&!quoted){fields.push(value.trim());value='';}else value+=ch;}
  if(quoted)throw Error('Unclosed quote on row '+(i+1));fields.push(value.trim());if(fields.length<2||fields.length>3)throw Error('Use company, phone and optional business ID on row '+(i+1));return {company:fields[0],phone:fields[1],businessId:fields[2]||''};
 }).filter((row,i)=>!(i===0&&/^(company|company name|yritys|yrityksen nimi)$/i.test(row.company)&&/^(phone|phone number|puhelin|puhelinnumero)$/i.test(row.phone)));
}
export function companyDemoPreviewLink(value,origin){
 const website=normalizeDemoWebsite(value);if(!website)return '';
 const link=new URL('/',origin);
 link.searchParams.set('demo','1');
 link.searchParams.set('sales_preview','1');
 link.searchParams.set('website',new URL(website).origin);
 return link.href;
}
export function createFocusCompanies({container,header,api,notice,getMe}){
 let seq=0,busy=false,dialog=null;
 const hide=()=>{seq++;container.hidden=true;if(dialog?.open&&!busy)dialog.close();};
 async function show(){const token=++seq;container.hidden=false;header.replaceChildren(el('h1','sf-page-title','Companies'));const area=el('div','sf-companies'),toolbar=el('div','sf-company-toolbar'),list=el('div','sf-company-list'),msg=el('p','sf-muted');area.append(toolbar,msg,list);container.replaceChildren(area);
 const upload=button('Import companies',()=>openImport(),'sf-button sf-primary');const find=el('a','sf-button sf-primary','Find companies');find.href='/sales/find-leads';toolbar.append(find,upload);
 const open=()=>{if(dialog?.open)return null;dialog?.remove();dialog=el('dialog','sf-dialog');document.body.append(dialog);dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault()});return dialog};
 const close=()=>{dialog?.close();dialog?.remove();dialog=null;};
 const openImport=()=>{const d=open();if(!d)return;const form=el('form','sf-import-form'),text=el('textarea');text.required=true;text.rows=9;text.placeholder='Company; Phone; Business ID (optional)';text.setAttribute('aria-label','Company list');const file=el('input');file.type='file';file.accept='.csv,.tsv,.txt';file.setAttribute('aria-label','Upload company CSV');file.onchange=async()=>{if(file.files[0]){if(file.files[0].size>100000){error.textContent='File too large.';return;}try{text.value=await file.files[0].text();}catch(e){error.textContent=e.message;}}};
 const save=el('button','sf-button sf-primary','Import');save.type='submit';const error=el('p','sf-error');error.setAttribute('role','alert');form.append(text,file,error,save,button('Cancel',()=>{if(!busy)close()}));d.append(el('h2','','Import up to 50 companies'),form);d.showModal();form.onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;save.disabled=true;try{const rows=parseCompanyRows(text.value);if(rows.length<1||rows.length>50)throw Error('Import 1–50 companies at a time.');const result=await api('/focus/companies/import','POST',{rows});close();notice(result.added+' added · '+result.skipped+' already known or excluded');await show();}catch(e){error.textContent=e.message;}finally{busy=false;save.disabled=false;}};};
 const openCompany=c=>{
 const d=open();if(!d)return;
 const title=el('h2','',c.company),raw=String(c.phone||'').trim(),digits=raw.replace(/\D/g,'');
 const valid=/^[+0-9 ().-]+$/.test(raw)&&digits.length>=5&&digits.length<=15;
 const actions=el('div','sf-outcomes'),error=el('p','sf-error');error.setAttribute('role','alert');
 const request=crypto.randomUUID();let selected=null;
 const controls=[];const lock=value=>{for(const b of controls)b.disabled=value;};
 const refresh=async(message)=>{close();notice(message);await show();};
 d.append(title);
 const primary=el('div','sf-outcomes'),call=valid?el('a','sf-button sf-primary','Call'):el('button','sf-button','Call');
 if(valid){call.href='tel:'+(raw.startsWith('+')?'+':'')+digits;call.setAttribute('aria-label','Call '+raw);}else{call.type='button';call.disabled=true;}
 const build=button('Build demo',()=>{if(!detailsDemo.isConnected)primary.after(detailsDemo);websiteInput.focus();},'sf-button sf-primary');controls.push(build);
 primary.append(call,build);d.append(primary);
 const detailsDemo=el('form','sf-import-form');
 const websiteLabel=el('label','','Company website'),websiteInput=el('input');websiteInput.type='text';websiteInput.required=true;websiteInput.inputMode='url';websiteInput.autocomplete='url';websiteInput.maxLength=255;websiteInput.placeholder='example.com';websiteInput.value=c.website||'';websiteLabel.append(websiteInput);
 const generate=el('button','sf-button sf-primary','Build preview');generate.type='submit';controls.push(generate);
 const demoError=el('p','sf-error');demoError.setAttribute('role','alert');detailsDemo.append(websiteLabel,generate,demoError);
 detailsDemo.onsubmit=e=>{e.preventDefault();if(busy)return;const link=companyDemoPreviewLink(websiteInput.value,location.origin);if(!link){demoError.textContent='Enter a public company website, like example.com.';return;}demoError.textContent='';const a=el('a');a.href=link;a.target='_blank';a.rel='noopener noreferrer';d.append(a);a.click();a.remove();};
 if(!valid){
  d.append(el('p','sf-muted','No phone number found'));
  const details=el('details','sf-phone-edit'),summary=el('summary','sf-button','Add phone number'),input=el('input');input.type='tel';input.placeholder='Phone number';input.setAttribute('aria-label','Phone number');
  const savePhone=button('Save phone number',async()=>{if(busy)return;if(!input.value.trim()){error.textContent='Enter a valid phone number.';return;}busy=true;lock(true);error.textContent='';try{const result=await api('/focus/companies/'+encodeURIComponent(c.id)+'/phone','PATCH',{phone:input.value});if(!result.ok)throw Error('Phone not saved.');await refresh('Phone number saved.');}catch(e){error.textContent=e.message;}finally{busy=false;lock(false);}},'sf-button');
  controls.push(savePhone);details.append(summary,input,savePhone);
  try{const website=new URL(c.website);if(['https:','http:'].includes(website.protocol)&&!website.username&&!website.password){const link=el('a','sf-button','Company website');link.href=website.href;link.target='_blank';link.rel='noopener noreferrer';details.append(link);}}catch{}
  d.append(details);
 }
 const save=async(outcome)=>{if(busy)return;if(selected&&selected!==outcome){error.textContent='Retry the same outcome to avoid duplicate calls.';return;}selected=outcome;busy=true;lock(true);error.textContent='';
 try{const result=await api('/focus/companies/'+encodeURIComponent(c.id)+'/outcome','POST',{outcome,request_id:request});if(!result.ok)throw Error('Call not saved.');
 if(result.ref_token){const link=location.origin+'/sales/ref/'+result.ref_token;d.replaceChildren(title,el('p','sf-muted','Sale recorded'),button('Copy subscription link',async()=>{try{await navigator.clipboard.writeText(link);notice('Subscription link copied.');}catch{const a=el('a','sf-button',link);a.href=link;d.append(a);}}),button('Done',()=>{close();void show();},'sf-button sf-primary'));}
 else await refresh('Call recorded.');
 }catch(e){error.textContent=e.message;}finally{busy=false;lock(false);if(selected)for(const b of actions.children)b.disabled=b.dataset.outcome!==selected;}};
 for(const [key,label] of [['monthly','Closed monthly'],['yearly','Closed annually'],['lost','Lost'],['no_answer','No answer']]){const b=button(label,()=>void save(key),'sf-button'+(key==='monthly'||key==='yearly'?' sf-primary':''));b.dataset.outcome=key;controls.push(b);actions.append(b);}
 const remove=button('Delete',async()=>{if(busy||!confirm('Delete '+c.company+' from your call list?'))return;busy=true;lock(true);error.textContent='';try{const result=await api('/focus/companies/'+encodeURIComponent(c.id),'DELETE',{});if(!result.ok)throw Error('Company not deleted.');await refresh('Company deleted.');}catch(e){error.textContent=e.message;}finally{busy=false;lock(false);}},'sf-button sf-delete');
 controls.push(remove);d.append(el('h3','','Call outcome'),actions,remove,error,button('Close',()=>{if(!busy)close();}));d.showModal();};
 try{const data=await api('/focus/companies');if(token!==seq)return;msg.textContent=data.companies.length+' companies';for(const c of data.companies){const b=button('',()=>openCompany(c),'sf-company-row');b.append(el('strong','',c.company),el('span','sf-muted',c.phone||'No phone number'));list.append(b);}if(!data.companies.length)list.append(el('p','sf-empty','No companies yet.'));
 if(data.subscriptionLinks?.length){const details=el('details','sf-subscriptions');details.append(el('summary','','Subscription links'));for(const c of data.subscriptionLinks){details.append(button(c.company,async()=>{const link=location.origin+'/sales/ref/'+c.ref_token;try{await navigator.clipboard.writeText(link);notice('Subscription link copied.');}catch{notice(link);}}));}area.append(details);}
 }catch(e){if(token===seq){msg.textContent=e.message;toolbar.append(button('Retry',()=>void show()));}}
 }
 return {show,hide,reset:hide,isBusy:()=>busy};
}
