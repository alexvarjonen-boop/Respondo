import {mascotSrc} from './respondo-brand-experience.mjs?v=20261215-v1';
import {withRenoHat} from './reno-season.mjs?v=20261215-v2';
const lines=[
 ['curious','Niin?','Ja?','Yes?'],
 ['happy','Olen täällä.','Jag är här.','I’m right here.'],
 ['confused','Kolmas kerta jo.','Tredje gången redan.','That’s three times now.'],
 ['focused','Minulla on töitäkin.','Jag har faktiskt jobb.','You know I’m working, right?'],
 ['determined','Oletko testaamassa kärsivällisyyttäni?','Testar du mitt tålamod?','Are you testing my patience?'],
 ['confused','Alan epäillä, että tämä on harrastus.','Är det här din hobby?','I’m starting to think this is your hobby.'],
 ['wink','Hyvä on. Saat yhden ylimääräisen klikkauksen.','Okej. Ett extra klick.','Fine. One extra click.'],
 ['surprised','Löysit salaisen tilan.','Du hittade hemliga läget.','You found secret mode.'],
 ['celebrating','Reno 1 – tylsyys 0.','Reno 1 – tristess 0.','Reno 1 – boredom 0.']
];
export function renoReaction(taps,lang='en'){const x=lines[Math.min(lines.length-1,Math.max(0,Math.floor(taps)-1))]||lines[0];return {mood:x[0],text:x[lang==='fi'?1:lang==='sv'?2:3],secret:taps>=8};}
export function localGreeting(lang='en',hour=new Date().getHours()){return hour<6||hour>=22?({fi:'Yövuoro? Minäkin olen hereillä.',sv:'Nattskift? Jag är också vaken.',en:'Night shift? I’m awake too.'}[lang]||'Night shift? I’m awake too.'):null;}
export const SECRET_KEYS=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
export function secretKeyIndex(index,key){return key===SECRET_KEYS[index]?index+1:key===SECRET_KEYS[0]?1:0;}
const sprites=new Map();
export function setRenoMood(img,mood){
 const src=mascotSrc(mood);img.dataset.renoMood=mood;img.src=src;
 if(!sprites.has(src))sprites.set(src,fetch(src,{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error();return r.text()}).then(svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(withRenoHat(svg))).catch(()=>src));
 void sprites.get(src).then(uri=>{if(img.isConnected&&img.dataset.renoMood===mood)img.src=uri});
}
export function attachRenoPlay({art,visual,speech,lang,idle,onSecret}){
 let taps=0,drag=null,suppress=false,raf=0;const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
 function reset(){art.style.removeProperty('--reno-x');art.style.removeProperty('--reno-y');art.classList.remove('ri-reno-dragging');drag=null;}
 art.addEventListener('pointerdown',e=>{if(e.button!==0||!motion())return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};try{art.setPointerCapture(e.pointerId)}catch{}});
 art.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const x=e.clientX-drag.x,y=e.clientY-drag.y;if(Math.hypot(x,y)>9)drag.moved=true;if(!drag.moved)return;art.classList.add('ri-reno-dragging');art.style.setProperty('--reno-x',Math.max(-55,Math.min(55,x))+'px');art.style.setProperty('--reno-y',Math.max(-30,Math.min(50,y))+'px');});
 const release=e=>{if(!drag||drag.id!==e.pointerId)return;suppress=drag.moved;reset();if(suppress){if(motion())visual.animate([{transform:'translateY(16px)'},{transform:'translateY(-5px)'},{transform:'translateY(0)'}],{duration:380});setTimeout(()=>suppress=false,250);}};
 art.addEventListener('pointerup',release);art.addEventListener('pointercancel',()=>{reset();suppress=false;});
 art.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(suppress)return;idle();const x=renoReaction(++taps,lang);setRenoMood(visual,x.mood);speech.textContent=x.text;if(x.secret&&taps===8)onSecret();if(motion())visual.animate([{scale:'1'},{scale:'1.06'},{scale:'1'}],{duration:220});});
 art.addEventListener('pointermove',e=>{if(drag||!motion()||e.pointerType!=='mouse'||raf)return;const x=e.clientX,y=e.clientY;raf=requestAnimationFrame(()=>{raf=0;const b=art.getBoundingClientRect();visual.style.setProperty('--reno-look-x',Math.max(-5,Math.min(5,(x-b.left-b.width/2)/10))+'px');visual.style.setProperty('--reno-look-y',Math.max(-4,Math.min(4,(y-b.top-b.height/2)/10))+'px');});});
 art.addEventListener('pointerleave',()=>{visual.style.removeProperty('--reno-look-x');visual.style.removeProperty('--reno-look-y');});
}
export function addNeuralArt(stage){const n=document.createElement('div');n.className='ri-reno-neural';n.setAttribute('aria-hidden','true');for(let j=0;j<20;j++){const dot=document.createElement('i');dot.style.setProperty('--n',String(j));n.append(dot);}stage.append(n);}
