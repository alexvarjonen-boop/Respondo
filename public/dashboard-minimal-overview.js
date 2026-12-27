// Compact, authenticated overview. Full reports remain in Statistics.
export function activitySeries(rows,period,now=new Date()){
 const end=new Date(now);end.setUTCHours(0,0,0,0);const start=new Date(end);
 const count={day:1,week:7,month:30,year:365}[period]||7;start.setUTCDate(start.getUTCDate()-count+1);
 const byDay=new Map();for(const row of Array.isArray(rows)?rows:[]){const d=new Date(row.day);const n=Number(row.total);if(!Number.isFinite(+d)||!Number.isFinite(n)||n<0)continue;d.setUTCHours(0,0,0,0);if(d>=start&&d<=end)byDay.set(d.toISOString().slice(0,10),n);}
 return [...byDay].sort((a,b)=>a[0].localeCompare(b[0])).map(([day,total])=>({day,total}));
}
export function createMinimalOverview({workspace,translate:t,navigate}){
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
 const root=el('section','rs-minimal-overview');root.hidden=true;
 const css=el('style');css.textContent='#respondoWorkspace .rs-minimal-overview{max-width:980px;width:100%;margin:0 auto 32px;color:#f5f5f7;display:grid;gap:22px;font-family:-apple-system,BlinkMacSystemFont,Arial,sans-serif}#respondoWorkspace .rs-minimal-overview[hidden]{display:none!important}#respondoWorkspace .rs-mo-brand{display:flex;align-items:center;gap:8px;font-size:10px;letter-spacing:.18em;color:#a1a1aa;margin-bottom:14px}#respondoWorkspace .rs-mo-brand img{width:22px;height:22px;object-fit:contain}#respondoWorkspace .rs-mo-heading{font-size:clamp(28px,4vw,48px);font-weight:600;letter-spacing:-.045em;margin:0;color:#f5f5f7}#respondoWorkspace .rs-mo-caption{color:#a1a1aa;margin:5px 0 0;font-size:14px}#respondoWorkspace .rs-mo-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}#respondoWorkspace .rs-mo-card,#respondoWorkspace .rs-mo-chart{background:#121214;border:1px solid #303034;border-radius:20px;padding:20px;min-width:0}#respondoWorkspace .rs-mo-card small{display:block;color:#a1a1aa;font-size:13px;font-weight:500;line-height:1.4}#respondoWorkspace .rs-mo-card b{display:block;font-size:clamp(26px,4vw,38px);font-weight:550;letter-spacing:-.04em;margin-top:12px;color:#f5f5f7}#respondoWorkspace .rs-mo-chart svg{width:100%;height:auto;display:block;margin:18px 0 8px}#respondoWorkspace .rs-mo-chart-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}#respondoWorkspace .rs-mo-chart-head h2{font-size:17px;font-weight:600;margin:0;color:#f5f5f7}#respondoWorkspace .rs-mo-periods{display:flex;gap:4px;flex-wrap:wrap}#respondoWorkspace .rs-mo-periods button{font:inherit;font-size:12px;border:0!important;border-radius:9px!important;padding:7px 10px!important;background:transparent!important;color:#aaa!important;cursor:pointer}#respondoWorkspace .rs-mo-periods button[aria-pressed=true]{background:#333337!important;color:#fff!important}#respondoWorkspace .rs-mo-chart-note{font-size:12px;color:#aaa;margin:0}#respondoWorkspace .rs-mo-card small span{display:block;font-size:11px}@media(max-width:850px){#respondoWorkspace .rs-mo-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:480px){#respondoWorkspace .rs-mo-card,#respondoWorkspace .rs-mo-chart{padding:14px;border-radius:15px}#respondoWorkspace .rs-minimal-overview{gap:14px}}';root.append(css);
 const head=el('header');const brand=el('div','rs-mo-brand');const logo=el('img');logo.src='/respondo-approved-arrow-20261012.png';logo.alt='';brand.append(logo,el('span','','RESPONDO OS · PULSE'));head.append(brand);const heading=el('h2','rs-mo-heading',t('Tervetuloa takaisin.','Välkommen tillbaka.','Welcome back.'));head.append(heading,el('p','rs-mo-caption',t('Yrityksesi tilanne yhdellä silmäyksellä.','Ditt företag i korthet.','Your business at a glance.')));root.append(head);
 const grid=el('div','rs-mo-grid');const cards=[t('Keskustelut · 30 pv','Konversationer · 30 dagar','Conversations · 30 days'),t('Liidit · 30 pv','Leads · 30 dagar','Leads · 30 days'),t('Varaustoiminnot · 30 pv','Bokningsåtgärder · 30 dagar','Booking actions · 30 days'),t('Arvioitu ajansäästö','Uppskattad tidsbesparing','Estimated time saved')].map(label=>{const c=el('article','rs-mo-card'),v=el('b','','—');c.append(el('small','',label),v);grid.append(c);return v;});root.append(grid);
 const chart=el('section','rs-mo-chart');const top=el('div','rs-mo-chart-head');top.append(el('h2','',t('Aktiivisuus','Aktivitet','Activity')));const controls=el('div','rs-mo-periods');top.append(controls);chart.append(top);const graph=el('div');const note=el('p','rs-mo-chart-note');chart.append(graph,note);root.append(chart);

 const weekly=el('details','rs-mo-chart'),summary=el('summary','',t('Renon viikkoraportti','Renos veckorapport','Reno weekly report')),weeklyBody=el('div');
 weekly.append(summary,weeklyBody);root.append(weekly);
 let loadingWeekly=false;
 weekly.addEventListener('toggle',async()=>{
   if(!weekly.open||loadingWeekly)return;
   loadingWeekly=true;weeklyBody.textContent=t('Ladataan…','Laddar…','Loading…');
   try{
     const response=await fetch('/api/app/native/growth/weekly-report',{credentials:'same-origin',cache:'no-store'});
     if(!response.ok)throw Error();
     const report=await response.json();
     const stats=report.data;
     if(!Number.isFinite(stats.messages))throw Error();
     weeklyBody.replaceChildren();
     const metrics=[
       [t('Asiakasviestit','Kundmeddelanden','Customer messages'),stats.messages],
       [t('Liidit','Leads','Leads'),stats.leads],
       [t('Tarjouspyynnöt','Offertförfrågningar','Quote requests'),stats.quoteRequests],
       [t('Varauspyynnöt','Bokningsförfrågningar','Booking requests'),stats.bookingRequests],
       [t('Asiakas vahvisti ratkaisun','Kunden bekräftade en lösning','Customer confirmed resolution'),stats.reportedResolution?.yes],
       [t('Asiakas tarvitsi vielä apua','Kunden behövde mer hjälp','Customer still needed help'),stats.reportedResolution?.no]
     ];
     if(!metrics.some(([,n])=>n>0))weeklyBody.append(el('p','',t('Ei kirjattua toimintaa viimeisen seitsemän päivän aikana.','Ingen registrerad aktivitet under de senaste sju dagarna.','No activity recorded in the last seven days.')));
     else for(const [label,n] of metrics)weeklyBody.append(el('p','',label+' · '+(Number.isFinite(n)?n:'—')));
     const feedback=stats.responseFeedback;
     if(feedback && (feedback.helpful||feedback.unhelpful))weeklyBody.append(el('p','',t('Hyödyllisiä vastauksia','Hjälpsamma svar','Answers marked helpful')+' · '+feedback.helpful+' / '+(feedback.helpful+feedback.unhelpful)));
     for(const topic of stats.topics||[])weeklyBody.append(el('p','',topic.subject+' · '+topic.messages+' '+t('viestiä','meddelanden','messages')+(topic.needs_review?' · '+t('Tarkista sivuston ohje','Granska anvisningen på webbplatsen','Review website guidance')+' ('+topic.needs_review+')':'')));
     if(stats.reportedResolution?.yes>0){
       const calc=el('details'),label=el('summary','',t('Arvioi viikon taloudellinen hyöty','Uppskatta veckans ekonomiska nytta','Estimate weekly financial benefit'));calc.append(label);
       const fields=[t('Minuuttia vahvistettua ratkaisua kohti','Minuter per bekräftad lösning','Minutes per confirmed resolution'),t('Työtunnin kustannus (€)','Arbetskostnad per timme (€)','Hourly labour cost (€)'),t('Respondon kustannus samalta viikolta (€)','Respondos kostnad för samma vecka (€)','Respondo cost for the same week (€)')].map(caption=>{
         const wrap=el('label','',caption),input=el('input');input.type='number';input.min='0';input.step='any';wrap.append(input);calc.append(wrap);return input;
       });
       const output=el('p');output.setAttribute('aria-live','polite');calc.append(output);
       const update=()=>{const [m,h,c]=fields.map(f=>f.valueAsNumber);if(![m,h,c].every(n=>Number.isFinite(n)&&n>=0)||!c){output.textContent='';return;}
         const hours=stats.reportedResolution.yes*m/60,net=hours*h-c;
         output.textContent=t('Arvio syöttämilläsi oletuksilla','Uppskattning enligt dina antaganden','Estimate using your assumptions')+' · '+hours.toFixed(1)+' h · '+net.toFixed(2)+' € · ROI '+(100*net/c).toFixed(1)+'%';};
       fields.forEach(f=>f.addEventListener('input',update));weeklyBody.append(calc);
     }
   }catch{weeklyBody.textContent=t('Raporttia ei saatu ladattua. Sulje ja avaa uudelleen.','Rapporten kunde inte hämtas. Stäng och öppna igen.','Report unavailable. Close and reopen to retry.');}
   finally{loadingWeekly=false;}
 });
 let rows=[],period='week';const options=[['day',t('Päivä','Dag','Day')],['week',t('Viikko','Vecka','Week')],['month',t('Kuukausi','Månad','Month')],['year',t('Vuosi','År','Year')]];
 const draw=()=>{for(const b of controls.children)b.setAttribute('aria-pressed',String(b.dataset.period===period));graph.replaceChildren();const data=activitySeries(rows,period);if(!data.length){note.textContent=t('Ei kirjattua aktiivisuutta valitulla ajanjaksolla.','Ingen registrerad aktivitet under perioden.','No recorded activity in this period.');return;}
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 600 155');svg.setAttribute('role','img');svg.setAttribute('aria-label',data.map(x=>x.day+': '+x.total).join(', '));const add=(tag,attrs)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));svg.append(n);return n;};
 for(const y of [15,55,95,135])add('line',{x1:12,x2:588,y1:y,y2:y,stroke:'#303034','stroke-width':1});
 const max=Math.max(1,...data.map(d=>d.total));const pts=data.map((d,i)=>[data.length===1?300:12+i*576/(data.length-1),135-d.total/max*120]);if(pts.length>1)add('polyline',{points:pts.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#e8e8ed','stroke-width':2.5,'stroke-linecap':'round','stroke-linejoin':'round'});for(const [x,y] of pts)add('circle',{cx:x,cy:y,r:3,fill:'#e8e8ed'});graph.append(svg);
 const total=data.reduce((a,b)=>a+b.total,0);note.textContent=t('Kirjatut keskustelut: ','Registrerade konversationer: ','Recorded conversations: ')+total+' · '+data[0].day+' – '+data.at(-1).day+(period==='month'||period==='year'?' · '+t('Saatavilla oleva historia','Tillgänglig historik','Available history'):'');};
 for(const [key,label] of options){const b=el('button','',label);b.type='button';b.dataset.period=key;b.onclick=()=>{period=key;draw();};controls.append(b);}draw();
 const value=(n)=>n!==null&&n!==undefined&&Number.isFinite(Number(n))?String(Number(n)):'—';
 let request=null;
 const refresh=()=>{if(request)return;request=fetch('/api/app/dashboard',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(d=>{if(!root.isConnected)return;const s=d.stats||{};cards[0].textContent=value(s.last30);cards[1].textContent=value(s.leads30);cards[2].textContent=Array.isArray(d.actionStats)?value(d.actionStats.filter(x=>x.action_type==='booking').reduce((n,x)=>n+Math.max(0,Number(x.total)||0),0)):'—';const report=workspace.querySelector('#customerValueReport');const saved=report?.querySelector('[data-value-metric="estimated_hours_saved"]');if(saved?.textContent?.trim())cards[3].textContent=saved.textContent.trim();rows=d.daily||[];draw();}).catch(()=>{note.textContent=t('Tilastoja ei saatu haettua.','Statistiken kunde inte hämtas.','Statistics could not be loaded.');request=null;});
 fetch('/api/auth/me',{credentials:'same-origin'}).then(r=>r.ok?r.json():null).then(me=>{const uid=me?.id??me?.user_id??me?.email;if(!uid)return;try{const p=JSON.parse(localStorage.getItem('respondo.reno.v1.'+encodeURIComponent(String(uid)))||'{}');if(p.name)heading.textContent=t('Tervetuloa takaisin','Välkommen tillbaka','Welcome back')+', '+String(p.name).slice(0,60)+'.';}catch{}}).catch(()=>{});
 };
 return {root,refresh};
}
