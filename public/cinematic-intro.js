import {mountCinematicDemo} from "./cinematic-demo.js?v=20261215-v18-studio-no-comparison-v1-playground-v1-secret-lab-v1-universe-v1-roi-v1-status-v1";
// Respondo's homepage-only intro. No external runtime, tracking, or network dependencies except its existing logo.
export const QUESTIONS={
fi:["Milloin ootte auki?","Onnistuuko huomenna?","Mitä maksaa?","Onko vapaita aikoja?","Voiko varata ajan?","Miten teihin saa yhteyden?","Saako tästä tarjouksen?","Toimitatteko Turkuun?","Onko tuotetta varastossa?","Miten palautus toimii?","Kauanko siinä kestää?","Voiko maksaa laskulla?","Oletteko lauantaina auki?","Mitä palveluita tarjoatte?","Voisitteko soittaa?","Mistä löydän hinnaston?","Onko tänään vapaita aikoja?","Kuuluuko toimitus hintaan?","Missä te sijaitsette?","Onko teillä alennuksia?","Pystyykö varausta siirtämään?","Miten tilaan?","Voiko tulla ilman ajanvarausta?","Onnistuuko ensi viikolla?"],
sv:["När har ni öppet?","Går det i morgon?","Vad kostar det?","Har ni lediga tider?","Kan jag boka tid?","Hur kontaktar jag er?","Kan jag få en offert?","Levererar ni till Åbo?","Finns den i lager?","Hur fungerar returer?","Hur lång tid tar det?","Kan jag betala med faktura?","Har ni öppet på lördag?","Vilka tjänster erbjuder ni?","Kan ni ringa mig?","Var finns prislistan?","Har ni tid i dag?","Ingår leveransen?","Var finns ni?","Har ni rabatter?","Kan jag flytta bokningen?","Hur beställer jag?","Kan jag komma utan bokning?","Går det nästa vecka?"],
en:["When are you open?","Can you do tomorrow?","How much does it cost?","Any available times?","Can I book an appointment?","How can I contact you?","Can I get a quote?","Do you deliver to Turku?","Is it in stock?","How do returns work?","How long does it take?","Can I pay by invoice?","Are you open on Saturday?","What services do you offer?","Can you call me?","Where is your price list?","Any appointments today?","Is delivery included?","Where are you located?","Any discounts?","Can I reschedule?","How do I order?","Can I walk in?","Can you do next week?"]
};
import {christmasHat,withRenoHat,renoSeason} from './reno-season.mjs?v=20261215-v2';
export {christmasHat};
export function introRoute(path,hash=""){return path==="/"}
export function questionLayout(w,h){const cols=w<600?3:w<1050?4:5,rows=w<600?8:5;return {cols,rows,count:cols*rows,gap:w<600?7:14}}
export function introTiming(reduced=false){return reduced?{entry:1200,ask:1900,flood:1800,hold:950,gather:800,push:1000,end:1600,exit:100}:{entry:3050,ask:2500,flood:4200,hold:950,gather:1500,push:1600,end:2100,exit:680}}
const COPY={fi:["Näyttääkö tämä tutulta?","Minä hoidan nämä."],sv:["Ser det här bekant ut?","Jag tar hand om det."],en:["Does this look familiar?","I'll take care of these."]};
const FALLBACK='<svg viewBox="0 0 240 240" aria-hidden="true"><defs><linearGradient id="ri-metal" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".48" stop-color="#bfc2c8"/><stop offset="1" stop-color="#42464c"/></linearGradient></defs><ellipse cx="120" cy="214" rx="63" ry="9" fill="#25252a"/><rect x="85" y="126" width="70" height="70" rx="29" fill="url(#ri-metal)"/><rect x="62" y="130" width="24" height="53" rx="12" fill="url(#ri-metal)" transform="rotate(18 74 156)"/><rect x="154" y="130" width="24" height="53" rx="12" fill="url(#ri-metal)" transform="rotate(-18 166 156)"/><rect x="55" y="36" width="130" height="99" rx="42" fill="url(#ri-metal)"/><rect x="66" y="53" width="108" height="66" rx="29" fill="#111318"/><rect x="91" y="75" width="12" height="25" rx="6" fill="#fafafa"/><rect x="137" y="75" width="12" height="25" rx="6" fill="#fafafa"/><rect x="95" y="186" width="22" height="23" rx="10" fill="url(#ri-metal)"/><rect x="123" y="186" width="22" height="23" rx="10" fill="url(#ri-metal)"/></svg>';
function fallbackRobot(){return withRenoHat(FALLBACK)}
// Actual procedural 3D geometry. Shared rounded meshes and a small directional-light shader.
function robot3D(canvas,host,phase,reduced){
  let gl;try{gl=canvas.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:false});}catch{return ()=>{}}
  if(!gl)return ()=>{};
  let frame=0,stopped=false,program,buffers=[];
  const stop=()=>{stopped=true;cancelAnimationFrame(frame);for(const b of buffers)gl.deleteBuffer(b);if(program)gl.deleteProgram(program)};
  try{
    function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const log=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(log)}return s}
    const vs=shader(gl.VERTEX_SHADER,`attribute vec3 aP,aN;uniform vec3 uC,uS;uniform float uA,uY,uRatio;varying vec3 vN,vP;void main(){float c=cos(uA),s=sin(uA),y=cos(uY),z=sin(uY);mat3 r=mat3(c,s,0.,-s,c,0.,0.,0.,1.);mat3 turn=mat3(y,0.,-z,0.,1.,0.,z,0.,y);vec3 p=turn*(r*(aP*uS)+uC);vN=normalize(turn*r*(aN/uS));vP=p;float k=3.9/(4.7-p.z);gl_Position=vec4(p.x*k*.64/uRatio,p.y*k*.64,-p.z*.14,1.);}`);
    const fs=shader(gl.FRAGMENT_SHADER,`precision mediump float;uniform vec3 uColor;uniform float uGloss,uEmit;varying vec3 vN,vP;void main(){vec3 n=normalize(vN);vec3 l=normalize(vec3(-.6,.9,1.));vec3 l2=normalize(vec3(.8,.2,-.8));float d=max(dot(n,l),0.);float rim=pow(1.-max(n.z,0.),2.);float spec=pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),mix(14.,65.,uGloss));vec3 col=uColor*(.29+.65*d+.22*max(dot(n,l2),0.)) + vec3(.38)*spec*uGloss + vec3(.10)*rim;col=mix(col,uColor,uEmit);gl_FragColor=vec4(col,1.);}`);
    program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error("robot program");
    gl.useProgram(program);
    const attrs=["aP","aN"].map(x=>gl.getAttribLocation(program,x));
    const u=Object.fromEntries(["uC","uS","uA","uY","uRatio","uColor","uGloss","uEmit"].map(x=>[x,gl.getUniformLocation(program,x)]));
    function mesh(e){const verts=[],idx=[],N=28,M=20,pow=(v,p)=>Math.sign(v)*Math.pow(Math.abs(v),p);for(let i=0;i<=M;i++){const t=Math.PI*i/M;for(let j=0;j<=N;j++){const f=2*Math.PI*j/N,base=[Math.sin(t)*Math.cos(f),Math.cos(t),Math.sin(t)*Math.sin(f)],p=base.map(x=>pow(x,e)),n=p.map(x=>pow(x,2/e-1));verts.push(...p,...n)}}for(let i=0;i<M;i++)for(let j=0;j<N;j++){let a=i*(N+1)+j,b=a+N+1;idx.push(a,b,a+1,b,b+1,a+1)}const v=gl.createBuffer(),ind=gl.createBuffer();buffers.push(v,ind);gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ind);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);return {v,ind,count:idx.length}}
    const round=mesh(.68),sphere=mesh(1),season=renoSeason(),festive=season==='winter';
    // A continuous, bent, tapered fabric mesh. All parts use the same bob and yaw as the head.
    function hatMesh(){
      const rings=[[0,1.25,0,.70,.46],[0,1.35,0,.65,.43],[.06,1.52,0,.49,.35],[.17,1.69,0,.34,.27],[.33,1.79,0,.22,.19],[.48,1.79,0,.15,.13],[.61,1.69,.015,.10,.09],[.70,1.55,.025,.055,.05],[.73,1.47,.03,.012,.012]];
      const N=32,verts=[],idx=[];
      for(let i=0;i<rings.length;i++){const [x,y,z,rx,rz]=rings[i],a=rings[Math.max(0,i-1)],b=rings[Math.min(rings.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,ux=dy/len,uy=-dx/len,slope=(a[3]-b[3])/len;
        for(let j=0;j<=N;j++){const f=j/N*Math.PI*2,c=Math.cos(f),q=Math.sin(f);verts.push(x+ux*rx*c,y+uy*rx*c,z+rz*q,ux*c+slope*dx/len,uy*c+slope*dy/len,q)}
      }
      for(let i=0;i<rings.length-1;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;idx.push(a,b,a+1,b,b+1,a+1)}
      const v=gl.createBuffer(),ind=gl.createBuffer();buffers.push(v,ind);gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ind);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);return {v,ind,count:idx.length}
    }
    const hat=festive||season==='halloween'?hatMesh():null;
    const silver=[.87,.89,.92],dark=[.038,.047,.061],joint=[.23,.26,.30],white=[.96,.98,1];
    let lastMesh;
    function draw(m,c,s,color,angle=0,gloss=.65,emit=0){if(lastMesh!==m){gl.bindBuffer(gl.ARRAY_BUFFER,m.v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ind);attrs.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,i*12)});lastMesh=m}gl.uniform3fv(u.uC,c);gl.uniform3fv(u.uS,s);gl.uniform3fv(u.uColor,color);gl.uniform1f(u.uA,angle);gl.uniform1f(u.uGloss,gloss);gl.uniform1f(u.uEmit,emit);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0)}
    gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
    const start=performance.now();let push=0;
    function render(now){if(stopped)return;const p=phase();if(p==="start"||p==="entry"){frame=requestAnimationFrame(render);return}const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(u.uRatio,w/h);lastMesh=null;
      const t=(now-start)/1000;push+=(Number(p==="gather"||p==="push"||p==="handshake")-push)*(reduced?1:.085);const bob=reduced?0:Math.sin(t*2)*.025, yaw=push*.29+(reduced?0:Math.sin(t*.8)*.055);gl.uniform1f(u.uY,yaw);
      const put=(m,x,y,z,s,color,a=0,g=.68,e=0)=>{const scale=season!=='default'?.88:1;draw(m,[x*scale,(y+bob)*scale,z*scale],s.map(v=>v*scale),color,a,g,e)};
      put(round,0,-.52,0,[.48,.57,.34],silver);put(round,0,-.53,.28,[.27,.28,.09],dark,0,.8);put(sphere,0,-.53,.37,[.07,.07,.025],white,0,.4,1);
      put(sphere,0,.05,0,[.23,.16,.22],joint);put(round,0,.66,0,[.85,.64,.59],silver);put(round,0,.65,.49,[.72,.43,.20],dark,0,.95);
      put(sphere,-.84,.64,0,[.095,.26,.22],joint);put(sphere,.84,.64,0,[.095,.26,.22],joint);
      const blink=!reduced&&Math.sin(t*1.35)>.994?.025:.135;put(round,-.25,.67,.68,[.067,blink,.026],white,0,.2,1);put(round,.25,.67,.68,[.067,blink,.026],white,0,.2,1);
      put(sphere,-.52,-.30,0,[.16,.17,.16],joint);put(round,-.65,-.60,.025,[.14,.36,.15],silver,-.23);put(sphere,-.72,-.92,.025,[.16,.16,.16],silver);
      const shake=p==='handshake'&&!reduced?Math.sin(t*7)*.07:0;const angle=.30+push*1.14+shake;put(sphere,.52,-.30,0,[.16,.17,.16],joint);put(round,.62+push*.22,-.58+push*.20,.10,[.14,.36,.15],silver,angle);put(sphere,.74+push*.46,-.91+push*.52+shake,.10,[.16,.16,.16],silver);
      put(round,-.22,-1.08,.04,[.19,.24,.21],joint);put(round,.22,-1.08,.04,[.19,.24,.21],joint);put(round,-.23,-1.25,.13,[.22,.13,.29],silver);put(round,.23,-1.25,.13,[.22,.13,.29],silver);
      if(festive){put(hat,0,0,0,[1,1,1],[.78,.026,.065],0,.16);put(round,0,1.28,.025,[.76,.115,.50],white,0,.18);put(sphere,.74,1.45,.03,[.135,.135,.135],white,0,.15);}
      else if(season==='halloween'){put(hat,0,0,0,[1,1,1],[.12,.075,.19],0,.24);put(round,0,1.27,.025,[.94,.075,.64],[.10,.06,.15]);put(round,0,1.34,.025,[.66,.07,.45],[.83,.38,.09]);}
      else if(season==='newYear'){const gold=[.86,.64,.26];put(round,0,1.27,.02,[.72,.085,.45],gold);for(let i=-2;i<=2;i++){put(round,i*.28,1.47-.055*Math.abs(i),.21,[.065,.21,.07],gold,i*.12);put(sphere,i*.28,1.66-.055*Math.abs(i),.21,[.075,.075,.075],gold)}}
      else if(season==='may'){put(round,0,1.34,0,[.72,.17,.48],white);put(round,0,1.23,.14,[.73,.075,.48],dark);put(sphere,0,1.24,.60,[.055,.055,.025],[.85,.65,.25]);}
      else if(season==='valentine'){const pink=[.95,.11,.32];put(round,0,1.39,.31,[.15,.20,.10],pink,.78);put(round,0,1.39,.31,[.15,.20,.10],pink,-.78);put(sphere,-.12,1.54,.31,[.14,.14,.12],pink);put(sphere,.12,1.54,.31,[.14,.14,.12],pink);}
      else if(season==='summer'){put(round,0,1.25,0,[.74,.07,.50],[.29,.49,.25]);for(let i=-3;i<=3;i++){const x=i*.22,z=.48-Math.abs(i)*.07;put(sphere,x,1.34,z,[.11,.095,.075],[[.97,.94,.87],[.90,.69,.22],[.88,.43,.58]][(i+3)%3]);put(sphere,x,1.34,z+.065,[.035,.035,.025],[.96,.79,.38]);}}

      host.classList.add("ri-webgl");frame=requestAnimationFrame(render);
    }
    canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();host.classList.remove("ri-webgl");stop()},{once:true});frame=requestAnimationFrame(render);return stop;
  }catch{host.classList.remove("ri-webgl");stop();return ()=>{}}
}
function startIntro(){
  if(!introRoute(location.pathname,location.hash)||!document.body||!window.HTMLDialogElement||!HTMLDialogElement.prototype.showModal)return;
  const dialog=document.createElement("dialog");dialog.id="ri-intro";dialog.dataset.phase="entry";dialog.setAttribute("aria-label","Respondo AI");
  dialog.innerHTML='<div class="rl-intro ri-entry-scene" aria-hidden="true"><div class="rl-intro-lines"></div><div class="rl-intro-inner"><div class="rl-intro-rings"></div><div class="rl-intro-graphic"><div class="rl-intro-burst"></div><svg viewBox="0 0 256 256" aria-hidden="true" focusable="false"><path class="rl-intro-trace" pathLength="100" d="M 23 185 L 94 134 L 132 164 L 213 94 L 232 70"/><path class="rl-intro-solid" d="M 238.0 66.1 L 235.2 64.9 L 183.6 84.5 L 182.6 86.0 L 183.3 87.8 L 201.2 92.1 L 201.7 94.4 L 138.0 153.1 L 133.2 154.3 L 128.6 152.6 L 109.0 130.9 L 103.7 126.6 L 97.4 124.6 L 90.8 125.1 L 82.8 129.4 L 20.5 180.0 L 18.0 183.6 L 18.8 188.6 L 22.3 191.1 L 27.6 190.1 L 87.6 143.2 L 90.6 142.0 L 96.6 143.5 L 123.1 171.5 L 128.6 173.5 L 133.7 173.5 L 140.5 171.0 L 213.1 103.9 L 215.8 104.9 L 223.4 119.6 L 224.9 120.8 L 226.9 120.3 Z"/></svg></div><div class="rl-intro-name">RESPONDO AI</div><p class="rl-intro-caption"></p></div></div><section class="ri-language" hidden aria-labelledby="ri-language-title"><h1 id="ri-language-title">Choose your language</h1><div class="ri-language-options"></div><a class="ri-language-login" href="/kirjaudu" lang="en">Log in</a><a class="ri-language-legal" href="/yritystiedot" target="_blank" rel="noopener noreferrer">Legal · Lakiasiat · Juridik</a><a class="ri-language-legal" href="/brand">Respondo · Brand &amp; trust</a></section><div class="ri-light" aria-hidden="true"></div><div class="ri-field" aria-hidden="true"></div><div class="ri-logo" aria-hidden="true"><img src="/respondo-symbol.svg" alt="" width="128" height="128"></div><div class="ri-robot" aria-hidden="true"><div class="ri-fallback">'+fallbackRobot()+'</div><canvas></canvas></div><p class="ri-speech" role="status" aria-live="polite"></p>';
  document.body.append(dialog);try{dialog.showModal()}catch{dialog.remove();document.documentElement.classList.remove("ri-boot");return}document.getElementById("ri-home-fallback")?.setAttribute("hidden","");
  document.documentElement.classList.add("ri-locked");
  dialog.addEventListener("cancel",e=>e.preventDefault());
  const picker=dialog.querySelector(".ri-language"),field=dialog.querySelector(".ri-field"),speech=dialog.querySelector(".ri-speech"),host=dialog.querySelector(".ri-robot");
  let stored="";try{stored=localStorage.getItem("respondo_lang")||""}catch{}
  const requested=String(new URLSearchParams(location.search).get("lang")||stored||navigator.language||document.documentElement.lang).toLowerCase().split("-")[0];
  let lang=Object.hasOwn(QUESTIONS,requested)?requested:"fi";const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches,timing=introTiming(reduced);
  dialog.querySelector(".rl-intro-caption").textContent="";
  document.documentElement.classList.remove("ri-boot");
  let stop=()=>{},disposeDemo=()=>{},cards=[],closed=false,started=false,timers=new Set(),watchdog=0;
  const wait=ms=>new Promise(resolve=>{const id=setTimeout(()=>{timers.delete(id);resolve()},ms);timers.add(id)});
  function phase(p){dialog.dataset.phase=p}
  function enterDemo(){if(closed)return;closed=true;clearTimeout(watchdog);timers.forEach(clearTimeout);timers.clear();stop();window.removeEventListener("resize",layout);const mascot=host.cloneNode(true);mascot.classList.remove("ri-webgl");mascot.querySelector("canvas")?.remove();try{disposeDemo=mountCinematicDemo(dialog,{lang,mascot,renderMascot:robot3D})}catch{disposeDemo();dialog.close();dialog.remove();document.documentElement.classList.remove("ri-locked","ri-boot");document.getElementById("ri-home-fallback")?.removeAttribute("hidden")}}
  function layout(){if(!cards.length)return;const w=dialog.clientWidth,h=dialog.clientHeight,{cols,gap}=questionLayout(w,h),rows=Math.ceil(cards.length/cols);const cellW=(w-gap*(cols+1))/cols,cellH=(h-gap*(rows+1))/rows;for(let i=0;i<cards.length;i++){const el=cards[i],c=i%cols,r=Math.floor(i/cols)%rows;const x=gap+c*(cellW+gap),y=gap+r*(cellH+gap);const cx=x+cellW/2,cy=y+cellH/2;el.style.left=x+"px";el.style.top=y+"px";el.style.width=cellW+"px";el.style.height=cellH+"px";el.style.setProperty("--ri-dx",(w*.54-cx+(i%5-2)*6)+"px");el.style.setProperty("--ri-dy",(h*.46-cy+(i%7-3)*5)+"px");el.style.setProperty("--ri-px",(w*.79-cx)+"px");el.style.setProperty("--ri-py",(h*.46-cy)+"px");el.style.setProperty("--ri-turn",(i%7-3)*4+"deg");el.style.setProperty("--ri-delay",(reduced?0:(i%6)*35)+"ms")}}
  function chooseLanguage(){phase("language");picker.hidden=false;return new Promise(resolve=>{const choices=picker.querySelector(".ri-language-options");const languageChoices=[["fi","🇫🇮","Suomi"],["sv","🇸🇪","Svenska"],["en","🇬🇧","English"]];for(const [code,flag,label] of languageChoices.sort((a,b)=>Number(b[0]===lang)-Number(a[0]===lang))){const choice=document.createElement("button");choice.type="button";choice.className="ri-language-option";choice.setAttribute("lang",code);if(code===lang)choice.dataset.recommended="true";const icon=document.createElement("span");icon.textContent=flag;icon.setAttribute("aria-hidden","true");const text=document.createElement("span");text.textContent=label;choice.append(icon,text);if(code===lang){const hint=document.createElement("small");hint.textContent=code==="fi"?"Suositeltu":code==="sv"?"Rekommenderat":"Suggested";choice.append(hint);}choice.addEventListener("click",()=>{if(picker.hidden)return;lang=code;try{localStorage.setItem("respondo_lang",code);const url=new URL(location.href);url.searchParams.set("lang",code);history.replaceState(history.state,"",url)}catch{}document.documentElement.lang=code;picker.hidden=true;resolve(code)});choices.append(choice)}choices.querySelector("button")?.focus({preventScroll:true})})}
  async function run(){if(started)return;started=true;dialog.setAttribute("tabindex","-1");dialog.focus();phase("entry");await wait(timing.entry);await chooseLanguage();watchdog=setTimeout(enterDemo,25000);stop=robot3D(host.querySelector("canvas"),host,()=>dialog.dataset.phase,reduced);
    speech.textContent=COPY[lang][0];phase("ask");await wait(timing.ask);
    const {count}=questionLayout(dialog.clientWidth,dialog.clientHeight);cards=Array.from({length:count},(_,i)=>{const el=document.createElement("div");el.className="ri-question";el.textContent=QUESTIONS[lang][i%QUESTIONS[lang].length];field.append(el);return el});layout();window.addEventListener("resize",layout);phase("flood");
    // Distribute across the viewport in a deterministic, accelerating sequence.
    const order=cards.map((_,i)=>i).sort((a,b)=>((a*17)%cards.length)-((b*17)%cards.length));let previous=0;
    for(let i=0;i<order.length;i++){const at=timing.flood*(1-Math.pow(1-i/order.length,1.65));await wait(Math.max(0,at-previous));previous=at;cards[order[i]].classList.add("ri-visible")}
    await wait(Math.max(0,timing.flood-previous));phase("hold");await wait(timing.hold);
    phase("gather");await wait(timing.gather);phase("push");await wait(timing.push);field.replaceChildren();cards=[];
    speech.textContent=COPY[lang][1];phase("end");await wait(timing.end);enterDemo();
  }
  if(new URLSearchParams(location.search).get('demo')==='1'){try{localStorage.setItem('respondo_lang',lang)}catch{}document.documentElement.lang=lang;enterDemo();}else run().catch(enterDemo);
}
if(typeof document!=="undefined"){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",startIntro,{once:true});else startIntro()}
