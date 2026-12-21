import {Card,CardHeader} from './sales-ui.js';
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
export function bulkPanel(api){
 const body=el('div'),form=el('form'),n=el('textarea'),c=el('textarea'),submit=el('button','Start bulk search'),refresh=el('button','Refresh jobs and drafts'),status=el('p'),jobs=el('div'),leads=el('div'),drafts=el('div');
 for(const [label,input] of [['Niches (one per line)',n],['Cities (one per line)',c]]){const l=el('label',label);input.required=true;input.rows=3;l.append(input);form.append(l);}
 submit.type='submit';submit.className='primary';refresh.type='button';form.append(submit);body.append(form,refresh,status,jobs,leads,drafts);
 const btn=(label,fn)=>{const b=el('button',label);b.type='button';b.className='sales-agency-quiet';b.onclick=()=>void act(fn);return b;};
 let busy=false;
 async function act(fn){if(busy)return;busy=true;try{await fn();await load();}catch(e){status.textContent=e.message;}finally{busy=false;}}
 async function load(){const [data,mail]=await Promise.all([api('/automatic-outreach/jobs'),api('/automatic-outreach/drafts')]);jobs.replaceChildren();leads.replaceChildren();drafts.replaceChildren();status.textContent='Refresh to see current progress.';
 for(const j of data.jobs){const row=el('section');row.append(el('h3',j.name+' · '+j.status),el('p',j.completed_queries+j.failed_queries+' / '+j.total_queries+' queries · '+j.raw_count+' found · '+j.unique_count+' unique · '+j.qualified_count+' qualified'));for(const q of j.queries.items)row.append(el('p',q.niche+' / '+q.city+' · '+q.status+' · '+q.raw_found));for(const [label,state,allowed] of [['Pause','paused',['running','queued']],['Resume','queued',['paused']],['Cancel','cancelled',['running','queued','paused']]])if(allowed.includes(j.status))row.append(btn(label,()=>api('/automatic-outreach/jobs/'+j.id,'PATCH',{status:state})));jobs.append(row);}
 const selected=new Set();leads.append(el('h3','Qualified businesses'),btn('Add selected to pipeline',async()=>{if(selected.size)await api('/automatic-outreach/import','POST',{ids:[...selected]});}));for(const l of data.leads.filter(l=>l.is_qualified)){const label=el('label'),check=el('input');check.type='checkbox';check.onchange=()=>check.checked?selected.add(l.id):selected.delete(l.id);label.append(check,document.createTextNode(l.business_name+' · '+l.city+' · '+l.phone+' · '+l.website));leads.append(label,el('br'));}
 drafts.append(el('h3','Email drafts (not sent)'));for(const d of mail.drafts){const row=el('details'),a=el('a',d.demo_url),text=el('textarea');a.href=d.demo_url;a.target='_blank';a.rel='noopener noreferrer';text.value=d.body;text.readOnly=true;text.rows=10;row.append(el('summary',d.company+' · '+d.to_email),el('p',d.subject),a,text,btn('Copy draft',()=>navigator.clipboard.writeText(d.body)));drafts.append(row);}
 }
 form.onsubmit=e=>{e.preventDefault();void act(()=>api('/automatic-outreach/jobs','POST',{niches:n.value.split('\n'),cities:c.value.split('\n')}));};refresh.onclick=()=>void act(async()=>{});return Card({children:[CardHeader({title:'Bulk Lead Finder and outreach drafts'}),body]});
}
