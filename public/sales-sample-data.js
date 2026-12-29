import {Card,CardHeader,StatTile} from './sales-ui.js';
import {fmtDate} from './sales-logic.js';
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n;};
export function sampleDataPanel(api){
 const body=el('div',undefined,'sales-dashboard-body'), status=el('p','Loading sample data…','sales-create-muted');
 const controls=el('div',undefined,'sales-actions'),add=el('button','Load sample data','sales-agency-quiet'),remove=el('button','Remove sample data','sales-agency-quiet');
 add.type=remove.type='button';controls.append(add,remove);body.append(status,controls);
 const records=el('div');body.append(records);
 let current=null,busy=false;
 function render(r){
  current=r;records.replaceChildren();status.textContent=r.payload?'Sample mode · '+r.count+' fictional records. Separate from real business records, messages, Stripe and commissions.':'No sample data. Load fictional records to inspect the workflow.';
  add.disabled=busy||!!r.payload;remove.disabled=busy||!r.payload;
  if(!r.payload)return;
  const p=r.payload,tiles=el('div',undefined,'sales-dashboard-tiles');
  for(const [label,value] of [['Open sample leads',p.leads.filter(l=>!l.pipeline_stage.startsWith('closed_')).length],['Sample setups',p.projects.length],['Sample demos owed',p.leads.filter(l=>l.demo_status==='demo_promised').length]])tiles.append(StatTile({label,value}));
  records.append(tiles);
  for(const [key,label] of [['leads','Pipeline'],['projects','Customer setup'],['qa','Assistant QA'],['call_logs','Call history'],['objections','Objections'],['testimonials','Internal testimonial'],['offers','Offer']]){
   const section=el('details');section.append(el('summary',label+' ('+p[key].length+')'));
   for(const row of p[key]){const item=el('div',undefined,'sales-card');for(const [field,value] of Object.entries(row)){if(value===null||field==='is_sample'||field==='id')continue;const line=el('p');line.append(el('strong',field.replaceAll('_',' ')+': '),document.createTextNode(Array.isArray(value)?value.join(' · '):/date$|deadline$/.test(field)?fmtDate(value):String(value)));item.append(line);}section.append(item);}
   records.append(section);
  }
 }
 async function request(method='GET'){
  if(busy)return;busy=true;add.disabled=remove.disabled=true;
  try{const r=await api('/sample-data',method,method==='GET'?undefined:method==='DELETE'?{confirmed:true}:{});busy=false;render(r);}
  catch{busy=false;status.textContent='Sample data could not be updated. Try again.';add.disabled=!!current?.payload;remove.disabled=!current?.payload;}
 }
 add.onclick=()=>void request('POST');remove.onclick=()=>{if(current?.count&&window.confirm('Remove all '+current.count+' sample records? Real records will not change.'))void request('DELETE');};
 void request();return Card({children:[CardHeader({title:'Data management'}),body]});
}
