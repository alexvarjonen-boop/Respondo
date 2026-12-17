// Real owner visitor trend. No external charting library or synthetic history.
export function createOwnerVisitorChart(translate,lang){
  const card=document.createElement('section');
  card.className='rs-visitor-chart';
  card.dataset.rsOwnerTraffic='1';
  const t=translate;
  const locale=lang==='fi'?'fi-FI':lang==='sv'?'sv-SE':'en-GB';
  if(!document.getElementById('rs-visitor-chart-css')){
    const style=document.createElement('style');style.id='rs-visitor-chart-css';
    style.textContent=
      '.rs-visitor-chart{box-sizing:border-box;width:100%;min-width:0;margin:0 0 16px;padding:22px;border:1px solid #34363c;border-radius:16px;background:#1b1f27;color:#f5f6f8;grid-column:1/-1}'+
      '.rs-visitor-chart *{box-sizing:border-box}.rs-vc-head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap}.rs-vc-title{margin:0 0 5px;font-size:15px;font-weight:650;color:#f5f6f8}.rs-vc-value{display:block;font-size:34px;font-weight:650;line-height:1.15;letter-spacing:-.04em;color:#fff}.rs-vc-caption,.rs-vc-note,.rs-vc-axis{font-size:12px;color:#a8afbb}.rs-vc-ranges{display:flex;gap:3px;padding:3px;border:1px solid #363943;border-radius:9px;background:#171a20}.rs-vc-ranges button{border:0;border-radius:6px;padding:7px 10px;background:transparent;color:#a8afbb;font:inherit;font-size:12px;font-weight:600;cursor:pointer;min-width:35px}.rs-vc-ranges button[aria-pressed=true]{background:#363c46;color:#fff}.rs-vc-ranges button:focus-visible,.rs-vc-svg:focus-visible{outline:2px solid #72d6aa;outline-offset:3px}.rs-vc-plot{display:flex;align-items:stretch;gap:9px;margin-top:18px}.rs-vc-y{display:flex;flex-direction:column;justify-content:space-between;align-items:flex-end;min-width:24px;padding-bottom:0;font-variant-numeric:tabular-nums}.rs-vc-svg{display:block;width:100%;height:180px;min-width:0;flex:1;touch-action:pan-y}.rs-vc-x{display:flex;justify-content:space-between;gap:5px;margin:6px 0 0 33px;font-variant-numeric:tabular-nums}.rs-vc-note{margin:12px 0 0;line-height:1.5}.rs-vc-note:empty{display:none}.rs-vc-status{min-height:180px;display:grid;place-items:center;color:#a8afbb;font-size:13px;text-align:center}.rs-vc-status[hidden],.rs-vc-plot[hidden],.rs-vc-x[hidden]{display:none!important}@media(max-width:600px){.rs-visitor-chart{padding:15px;border-radius:12px}.rs-vc-svg{height:150px}.rs-vc-value{font-size:28px}.rs-vc-ranges button{padding:7px 8px}.rs-vc-axis{font-size:10px}}';
    document.head.append(style);
  }
  const header=document.createElement('div');header.className='rs-vc-head';
  const left=document.createElement('div');
  const title=document.createElement('h2');title.className='rs-vc-title';title.textContent=t('Sivuston kävijät','Webbplatsbesökare','Website visitors');
  const value=document.createElement('strong');value.className='rs-vc-value';value.textContent='—';
  const caption=document.createElement('div');caption.className='rs-vc-caption';
  left.append(title,value,caption);
  const controls=document.createElement('div');controls.className='rs-vc-ranges';controls.setAttribute('role','group');controls.setAttribute('aria-label',t('Aikaväli','Tidsperiod','Time range'));
  const periods=[['1D',t('1 pv','1 d','1D'),t('Tänään','I dag','Today')],['1W',t('1 vk','1 v','1W'),t('Viimeiset 7 päivää','Senaste 7 dagarna','Last 7 days')],['1M',t('1 kk','1 mån','1M'),t('Viimeiset 30 päivää','Senaste 30 dagarna','Last 30 days')],['1Y',t('1 v','1 år','1Y'),t('Viimeinen vuosi','Senaste året','Last year')]];
  let range='1W',request=0,points=[],selected=-1,maximum=1;
  for(const [key,label,description] of periods){
    const button=document.createElement('button');button.type='button';button.textContent=label;button.dataset.range=key;button.setAttribute('aria-label',description);button.setAttribute('aria-pressed',String(key===range));button.addEventListener('click',()=>load(key));controls.append(button);
  }
  header.append(left,controls);card.append(header);
  const status=document.createElement('div');status.className='rs-vc-status';status.setAttribute('role','status');
  const plot=document.createElement('div');plot.className='rs-vc-plot';
  const yAxis=document.createElement('div');yAxis.className='rs-vc-y rs-vc-axis';yAxis.setAttribute('aria-hidden','true');
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');svg.classList.add('rs-vc-svg');svg.setAttribute('viewBox','0 0 800 180');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('tabindex','0');svg.setAttribute('role','img');svg.setAttribute('aria-label',t('Kävijämäärä ajan mukaan. Selaa pisteitä nuolinäppäimillä.','Besökare över tid. Använd piltangenterna.','Visitors over time. Use arrow keys to explore points.'));
  const xAxis=document.createElement('div');xAxis.className='rs-vc-x rs-vc-axis';xAxis.setAttribute('aria-hidden','true');
  const note=document.createElement('p');note.className='rs-vc-note';
  plot.append(yAxis,svg);card.append(status,plot,xAxis,note);
  const number=new Intl.NumberFormat(locale);
  const dateLabel=(bucket,short=false)=>{
    const date=new Date(bucket+'Z');
    if(!Number.isFinite(date.getTime()))return bucket;
    const options=range==='1D'?{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}:short?{day:'numeric',month:'short'}:{day:'numeric',month:'long',year:'numeric'};
    return new Intl.DateTimeFormat(locale,{...options,timeZone:'UTC'}).format(date);
  };
  const x=i=>points.length<=1?400:5+i/(points.length-1)*790;
  const y=v=>172-v/maximum*164;
  let marker=null,guide=null;
  function showPoint(i){
    if(!points.length)return;
    selected=Math.max(0,Math.min(points.length-1,i));
    const p=points[selected];
    const missing=p.visitors===null;
    value.textContent=missing?'—':number.format(p.visitors);
    caption.textContent=dateLabel(p.bucket)+' · '+(missing?t('Ei saatavilla','Inte tillgängligt','Unavailable'):range==='1D'?t('uniikkia kävijää tunnissa','unika besökare per timme','unique visitors per hour'):range==='1Y'?t('uniikkia kävijää viikossa','unika besökare per vecka','unique visitors per week'):t('uniikkia kävijää päivässä','unika besökare per dag','unique visitors per day'));
    if(guide){guide.setAttribute('x1',x(selected));guide.setAttribute('x2',x(selected));}
    if(marker){marker.setAttribute('visibility',missing?'hidden':'visible');marker.setAttribute('cx',x(selected));marker.setAttribute('cy',y(p.visitors||0));}
  }
  function draw(){
    const available=points.filter(p=>p.visitors!==null);
    const raw=Math.max(1,...available.map(p=>p.visitors));
    const step=Math.max(1,Math.ceil(raw/4));maximum=step*4;
    yAxis.replaceChildren(...[4,3,2,1,0].map(n=>{const el=document.createElement('span');el.textContent=number.format(n*step);return el;}));
    const groups=[];let segment=[];
    for(let i=0;i<points.length;i++){if(points[i].visitors===null){if(segment.length)groups.push(segment);segment=[];}else segment.push([x(i),y(points[i].visitors)]);}
    if(segment.length)groups.push(segment);
    const grid=[0,1,2,3,4].map(n=>'<line x1="5" x2="795" y1="'+y(n*step)+'" y2="'+y(n*step)+'" stroke="#343943" stroke-width="1" vector-effect="non-scaling-stroke" stroke-dasharray="3 5"/>').join('');
    const lines=groups.map(g=>{const path=g.map((p,i)=>(i?'L':'M')+p[0]+' '+p[1]).join(' ');const area=path+' L'+g[g.length-1][0]+' 172 L'+g[0][0]+' 172 Z';return '<path d="'+area+'" fill="url(#rs-vc-gradient)"/><path d="'+path+'" stroke="#72d6aa" stroke-width="2.25" fill="none" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>';}).join('');
    svg.innerHTML='<defs><linearGradient id="rs-vc-gradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#72d6aa" stop-opacity=".24"/><stop offset="100%" stop-color="#72d6aa" stop-opacity=".015"/></linearGradient></defs>'+grid+lines+'<line data-guide y1="8" y2="172" stroke="#9ca7b7" stroke-width="1" vector-effect="non-scaling-stroke" stroke-dasharray="3 4"/><circle data-marker r="4" fill="#72d6aa" stroke="#1b1f27" stroke-width="1.5" vector-effect="non-scaling-stroke"/>';
    guide=svg.querySelector('[data-guide]');marker=svg.querySelector('[data-marker]');
    const labels=[...new Set([0,Math.round((points.length-1)/3),Math.round((points.length-1)*2/3),points.length-1])].filter(i=>points[i]);
    xAxis.replaceChildren(...labels.map(i=>{const el=document.createElement('span');el.textContent=dateLabel(points[i].bucket,true);return el;}));
    showPoint(points.length-1);
  }
  function selectAt(event){const rect=svg.getBoundingClientRect();if(!rect.width||!points.length)return;const ratio=((event.clientX-rect.left)/rect.width*800-5)/790;showPoint(Math.round(ratio*(points.length-1)));}
  svg.addEventListener('pointermove',selectAt);svg.addEventListener('pointerdown',selectAt);
  svg.addEventListener('pointerleave',()=>showPoint(points.length-1));
  svg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();showPoint(selected+(e.key==='ArrowLeft'?-1:1));}});
  async function load(key){
    range=key;const id=++request;
    for(const button of controls.children)button.setAttribute('aria-pressed',String(button.dataset.range===key));
    value.textContent='—';caption.textContent='';note.textContent='';status.hidden=false;plot.hidden=true;xAxis.hidden=true;status.textContent=t('Ladataan kävijätilastoja…','Laddar besöksstatistik…','Loading visitor history…');
    try{
      const response=await fetch('/api/owner/traffic/chart?range='+encodeURIComponent(key),{credentials:'same-origin',cache:'no-store'});
      if(!response.ok)throw Error('chart unavailable');
      const data=await response.json();if(id!==request)return;
      points=(Array.isArray(data.points)?data.points:[]).filter(p=>typeof p.bucket==='string'&&(p.visitors===null||Number.isFinite(Number(p.visitors)))).map(p=>({bucket:p.bucket,visitors:p.visitors===null?null:Math.max(0,Number(p.visitors))}));
      if(!points.length){status.textContent=t('Ei kävijähistoriaa.','Ingen besökshistorik.','No visitor history.');return;}
      draw();status.hidden=true;plot.hidden=false;xAxis.hidden=false;
      if(key==='1Y')note.textContent=t('Raakadataa säilytetään 90 päivää. Vanhempi historia puuttuu; ensimmäinen näkyvä viikko voi olla vajaa.','Rådata sparas i 90 dagar. Äldre historik saknas; den första synliga veckan kan vara ofullständig.','Raw data is retained for 90 days. Older history is unavailable; the first visible week may be partial.');
    }catch(error){if(id===request)status.textContent=t('Tilastojen lataus epäonnistui. Valitse aikaväli uudelleen.','Statistiken kunde inte laddas. Välj tidsperiod igen.','Could not load history. Select a time range to retry.');}
  }
  void load(range);
  return card;
}
