// Respondo's homepage-only intro. No external runtime, tracking, or network dependencies except its existing logo.
export const QUESTIONS={
fi:["Milloin ootte auki?","Onnistuuko huomenna?","Mitä maksaa?","Onko vapaita aikoja?","Voiko varata ajan?","Miten teihin saa yhteyden?","Saako tästä tarjouksen?","Toimitatteko Turkuun?","Onko tuotetta varastossa?","Miten palautus toimii?","Kauanko siinä kestää?","Voiko maksaa laskulla?","Oletteko lauantaina auki?","Mitä palveluita tarjoatte?","Voisitteko soittaa?","Mistä löydän hinnaston?","Onko tänään vapaita aikoja?","Kuuluuko toimitus hintaan?","Missä te sijaitsette?","Onko teillä alennuksia?","Pystyykö varausta siirtämään?","Miten tilaan?","Voiko tulla ilman ajanvarausta?","Onnistuuko ensi viikolla?"],
sv:["När har ni öppet?","Går det i morgon?","Vad kostar det?","Har ni lediga tider?","Kan jag boka tid?","Hur kontaktar jag er?","Kan jag få en offert?","Levererar ni till Åbo?","Finns den i lager?","Hur fungerar returer?","Hur lång tid tar det?","Kan jag betala med faktura?","Har ni öppet på lördag?","Vilka tjänster erbjuder ni?","Kan ni ringa mig?","Var finns prislistan?","Har ni tid i dag?","Ingår leveransen?","Var finns ni?","Har ni rabatter?","Kan jag flytta bokningen?","Hur beställer jag?","Kan jag komma utan bokning?","Går det nästa vecka?"],
en:["When are you open?","Can you do tomorrow?","How much does it cost?","Any available times?","Can I book an appointment?","How can I contact you?","Can I get a quote?","Do you deliver to Turku?","Is it in stock?","How do returns work?","How long does it take?","Can I pay by invoice?","Are you open on Saturday?","What services do you offer?","Can you call me?","Where is your price list?","Any appointments today?","Is delivery included?","Where are you located?","Any discounts?","Can I reschedule?","How do I order?","Can I walk in?","Can you do next week?"]
};
export function introRoute(path,hash=""){return path==="/"&&!hash}
export function questionLayout(w,h){const cols=w<600?3:w<1050?4:5,rows=w<600?8:5;return {cols,rows,count:cols*rows,gap:w<600?7:14}}
export function introTiming(reduced=false){return reduced?{entry:1200,ask:1900,flood:1800,hold:950,gather:800,push:1000,end:1600,exit:100}:{entry:2400,ask:2500,flood:4200,hold:950,gather:1500,push:1600,end:2100,exit:680}}
const COPY={fi:["Näyttääkö tämä tutulta?","Minä hoidan nämä."],sv:["Ser det här bekant ut?","Jag tar hand om det."],en:["Does this look familiar?","I'll take care of these."]};
export const FALLBACK='<svg viewBox="0 0 240 240" aria-hidden="true"><defs><linearGradient id="ri-metal" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".48" stop-color="#bfc2c8"/><stop offset="1" stop-color="#42464c"/></linearGradient></defs><ellipse cx="120" cy="214" rx="63" ry="9" fill="#25252a"/><rect x="85" y="126" width="70" height="70" rx="29" fill="url(#ri-metal)"/><rect x="62" y="130" width="24" height="53" rx="12" fill="url(#ri-metal)" transform="rotate(18 74 156)"/><rect x="154" y="130" width="24" height="53" rx="12" fill="url(#ri-metal)" transform="rotate(-18 166 156)"/><rect x="55" y="36" width="130" height="99" rx="42" fill="url(#ri-metal)"/><rect x="66" y="53" width="108" height="66" rx="29" fill="#111318"/><rect x="91" y="75" width="12" height="25" rx="6" fill="#fafafa"/><rect x="137" y="75" width="12" height="25" rx="6" fill="#fafafa"/><rect x="95" y="186" width="22" height="23" rx="10" fill="url(#ri-metal)"/><rect x="123" y="186" width="22" height="23" rx="10" fill="url(#ri-metal)"/></svg>';
// Actual procedural 3D geometry. Shared rounded meshes and a small directional-light shader.
export function robot3D(canvas,host,phase,reduced){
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
    const round=mesh(.68),sphere=mesh(1);
    const silver=[.87,.89,.92],dark=[.038,.047,.061],joint=[.23,.26,.30],white=[.96,.98,1];
    let lastMesh;
    function draw(m,c,s,color,angle=0,gloss=.65,emit=0){if(lastMesh!==m){gl.bindBuffer(gl.ARRAY_BUFFER,m.v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ind);attrs.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,i*12)});lastMesh=m}gl.uniform3fv(u.uC,c);gl.uniform3fv(u.uS,s);gl.uniform3fv(u.uColor,color);gl.uniform1f(u.uA,angle);gl.uniform1f(u.uGloss,gloss);gl.uniform1f(u.uEmit,emit);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0)}
    gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
    const start=performance.now();let push=0;
    function render(now){if(stopped)return;const p=phase();if(p==="start"||p==="entry"){frame=requestAnimationFrame(render);return}const rect=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(u.uRatio,w/h);lastMesh=null;
      const t=(now-start)/1000;push+=(Number(p==="gather"||p==="push")-push)*(reduced?1:.085);const bob=reduced?0:Math.sin(t*2)*.025, yaw=push*.29+(reduced?0:Math.sin(t*.8)*.055);gl.uniform1f(u.uY,yaw);
      const put=(m,x,y,z,s,color,a=0,g=.68,e=0)=>draw(m,[x,y+bob,z],s,color,a,g,e);
      put(round,0,-.52,0,[.48,.57,.34],silver);put(round,0,-.53,.28,[.27,.28,.09],dark,0,.8);put(sphere,0,-.53,.37,[.07,.07,.025],white,0,.4,1);
      put(sphere,0,.05,0,[.23,.16,.22],joint);put(round,0,.66,0,[.85,.64,.59],silver);put(round,0,.65,.49,[.72,.43,.20],dark,0,.95);
      put(sphere,-.84,.64,0,[.095,.26,.22],joint);put(sphere,.84,.64,0,[.095,.26,.22],joint);
      const blink=!reduced&&Math.sin(t*1.35)>.994?.025:.135;put(round,-.25,.67,.68,[.067,blink,.026],white,0,.2,1);put(round,.25,.67,.68,[.067,blink,.026],white,0,.2,1);
      put(sphere,-.52,-.30,0,[.16,.17,.16],joint);put(round,-.65,-.60,.025,[.14,.36,.15],silver,-.23);put(sphere,-.72,-.92,.025,[.16,.16,.16],silver);
      const angle=.30+push*1.14;put(sphere,.52,-.30,0,[.16,.17,.16],joint);put(round,.62+push*.22,-.58+push*.20,.10,[.14,.36,.15],silver,angle);put(sphere,.74+push*.46,-.91+push*.52,.10,[.16,.16,.16],silver);
      put(round,-.22,-1.08,.04,[.19,.24,.21],joint);put(round,.22,-1.08,.04,[.19,.24,.21],joint);put(round,-.23,-1.25,.13,[.22,.13,.29],silver);put(round,.23,-1.25,.13,[.22,.13,.29],silver);
      host.classList.add("ri-webgl");frame=requestAnimationFrame(render);
    }
    canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();host.classList.remove("ri-webgl");stop()},{once:true});frame=requestAnimationFrame(render);return stop;
  }catch{host.classList.remove("ri-webgl");stop();return ()=>{}}
}
function startIntro(){
  if(!introRoute(location.pathname,location.hash)||!document.body||!window.HTMLDialogElement||!HTMLDialogElement.prototype.showModal)return;
  const dialog=document.createElement("dialog");dialog.id="ri-intro";dialog.dataset.phase="start";dialog.setAttribute("aria-label","Respondo AI");
  dialog.innerHTML='<div class="ri-start"><h1 class="ri-title">Respondo AI</h1><button class="ri-button" type="button">Start</button></div><div class="ri-light" aria-hidden="true"></div><div class="ri-field" aria-hidden="true"></div><div class="ri-logo" aria-hidden="true"><img src="/respondo-symbol.svg" alt="" width="128" height="128"></div><div class="ri-robot" aria-hidden="true"><div class="ri-fallback">'+FALLBACK+'</div><canvas></canvas></div><p class="ri-speech" role="status" aria-live="polite"></p>';
  document.body.append(dialog);try{dialog.showModal()}catch{dialog.remove();return}
  document.documentElement.classList.add("ri-locked");
  dialog.addEventListener("cancel",e=>e.preventDefault());
  const button=dialog.querySelector("button"),field=dialog.querySelector(".ri-field"),speech=dialog.querySelector(".ri-speech"),host=dialog.querySelector(".ri-robot");
  let stored="";try{stored=localStorage.getItem("respondo_lang")||""}catch{}
  const requested=new URLSearchParams(location.search).get("lang")||stored||document.documentElement.lang;
  const lang=Object.hasOwn(QUESTIONS,requested)?requested:"fi",reduced=matchMedia("(prefers-reduced-motion: reduce)").matches,timing=introTiming(reduced);
  let stop=()=>{},cards=[],closed=false,started=false,timers=new Set();
  let idleTimer,clicks=0,sound=false,audio; const tone=()=>{if(!sound)return;try{audio ||= new (window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.type="sine";o.frequency.setValueAtTime(660,audio.currentTime);o.frequency.exponentialRampToValueAtTime(330,audio.currentTime+.12);g.gain.setValueAtTime(.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.16);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.17)}catch{}};
  const soundButton=document.createElement("button");soundButton.type="button";soundButton.textContent="Sound off";soundButton.setAttribute("aria-pressed","false");soundButton.style.cssText="position:absolute;right:20px;top:20px;z-index:30;background:#151515;color:white;border:1px solid #444;border-radius:20px;padding:10px 16px";dialog.append(soundButton);soundButton.addEventListener("click",()=>{sound=!sound;soundButton.textContent=sound?"Sound on":"Sound off";soundButton.setAttribute("aria-pressed",String(sound));tone()});
  const idleMessage=document.createElement("p");idleMessage.setAttribute("role","status");idleMessage.style.cssText="position:absolute;z-index:25;bottom:10%;left:10%;right:10%;text-align:center;color:#fff;font-size:clamp(18px,3vw,30px);pointer-events:none";dialog.append(idleMessage);
  function idle(){clearTimeout(idleTimer);if(closed)return;idleTimer=setTimeout(()=>{if(closed)return;idleMessage.textContent="You’re still there, right?";if(!reduced)host.animate([{transform:"translateX(-4px)"},{transform:"translateX(4px)"},{transform:"translateX(0)"}],{duration:350,iterations:3});tone()},20000)}
  dialog.addEventListener("pointerdown",idle);dialog.addEventListener("keydown",idle);idle();host.removeAttribute("aria-hidden");host.style.pointerEvents="auto";host.setAttribute("role","button");host.tabIndex=0;host.setAttribute("aria-label","Respondo mascot");const tap=()=>{if(++clicks===5){idleMessage.textContent="I’m an AI assistant. Not a stress ball.";tone();clicks=0}};host.addEventListener("click",tap);host.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();tap()}});
  const wait=ms=>new Promise(resolve=>{const id=setTimeout(()=>{timers.delete(id);resolve()},ms);timers.add(id)});
  function phase(p){dialog.dataset.phase=p;tone()}
  function cleanup(){if(closed)return;closed=true;clearTimeout(idleTimer);audio?.close().catch(()=>{});timers.forEach(clearTimeout);timers.clear();stop();window.removeEventListener("resize",layout);document.documentElement.classList.remove("ri-locked");dialog.close();dialog.remove();const target=document.querySelector("#app h1");if(target){if(!target.hasAttribute("tabindex"))target.setAttribute("tabindex","-1");target.focus({preventScroll:true})}}
  function layout(){if(!cards.length)return;const w=dialog.clientWidth,h=dialog.clientHeight,{cols,rows,gap}=questionLayout(w,h);const cellW=(w-gap*(cols+1))/cols,cellH=(h-gap*(rows+1))/rows;for(let i=0;i<cards.length;i++){const el=cards[i],c=i%cols,r=Math.floor(i/cols)%rows;const x=gap+c*(cellW+gap),y=gap+r*(cellH+gap);const cx=x+cellW/2,cy=y+cellH/2;el.style.left=x+"px";el.style.top=y+"px";el.style.width=cellW+"px";el.style.height=cellH+"px";el.style.setProperty("--ri-dx",(w*.54-cx+(i%5-2)*6)+"px");el.style.setProperty("--ri-dy",(h*.46-cy+(i%7-3)*5)+"px");el.style.setProperty("--ri-px",(w*.79-cx)+"px");el.style.setProperty("--ri-py",(h*.46-cy)+"px");el.style.setProperty("--ri-turn",(i%7-3)*4+"deg");el.style.setProperty("--ri-delay",(reduced?0:(i%6)*35)+"ms")}}
  async function run(){if(started)return;started=true;button.disabled=true;dialog.setAttribute("tabindex","-1");dialog.focus();stop=robot3D(host.querySelector("canvas"),host,()=>dialog.dataset.phase,reduced);phase("entry");await wait(timing.entry);
    speech.textContent=COPY[lang][0];phase("ask");await wait(timing.ask);
    const {count}=questionLayout(dialog.clientWidth,dialog.clientHeight);cards=Array.from({length:count},(_,i)=>{const el=document.createElement("div");el.className="ri-question";el.textContent=QUESTIONS[lang][i%QUESTIONS[lang].length];field.append(el);return el});layout();window.addEventListener("resize",layout);phase("flood");
    // Distribute across the viewport in a deterministic, accelerating sequence.
    const order=cards.map((_,i)=>i).sort((a,b)=>((a*17)%cards.length)-((b*17)%cards.length));let previous=0;
    for(let i=0;i<order.length;i++){const at=timing.flood*(1-Math.pow(1-i/order.length,1.65));await wait(Math.max(0,at-previous));previous=at;cards[order[i]].classList.add("ri-visible")}
    await wait(Math.max(0,timing.flood-previous));phase("hold");await wait(timing.hold);
    phase("gather");await wait(timing.gather);phase("push");await wait(timing.push);field.replaceChildren();cards=[];
    speech.textContent=COPY[lang][1];phase("end");await wait(timing.end);dialog.classList.add("ri-exit");await wait(timing.exit);cleanup();
  }
  button.addEventListener("click",()=>run().catch(cleanup),{once:true});
}
if(typeof document!=="undefined"){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",startIntro,{once:true});else startIntro()}
