// Optional, local-only synthesized audio and accessible cinematic gestures.
export const IDLE_MS=20000;
export function shouldNudge(stage,visible,editing,already){return ['website','name','face'].includes(stage)&&visible&&!editing&&!already}
export function createSceneAudio(){
  let ctx=null,enabled=false;
  async function toggle(){if(enabled){enabled=false;return false}try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return false;ctx ||= new Audio();await ctx.resume();enabled=ctx.state==='running';if(enabled)play('tap');return enabled}catch{return false}}
  function play(kind='tap'){if(!enabled||!ctx||ctx.state!=='running')return;try{const notes=kind==='success'?[440,660,880]:kind==='knock'?[140,180]:kind==='goodbye'?[440,220]:[520,680];const start=ctx.currentTime;notes.forEach((hz,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),at=start+i*.09;o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.035,at+.012);g.gain.exponentialRampToValueAtTime(.0001,at+.12);o.connect(g);g.connect(ctx.destination);o.start(at);o.stop(at+.13)})}catch{}}
  return {toggle,play,get enabled(){return enabled},dispose(){enabled=false;ctx?.close().catch(()=>{})}};
}
export function mascotSvg(){return '<svg viewBox="0 0 240 240" aria-hidden="true"><ellipse cx="120" cy="214" rx="63" ry="9" fill="#25252a"/><rect x="85" y="126" width="70" height="70" rx="29" fill="#d0d2d6"/><rect class="rs-arm-left" x="62" y="130" width="24" height="53" rx="12" fill="#b4b8bf"/><rect class="rs-arm-right" x="154" y="130" width="24" height="53" rx="12" fill="#d8dbe0"/><rect x="55" y="36" width="130" height="99" rx="42" fill="#e1e3e7"/><rect x="66" y="53" width="108" height="66" rx="29" fill="#111318"/><rect class="rs-eye" x="91" y="75" width="12" height="25" rx="6" fill="#fafafa"/><rect class="rs-eye" x="137" y="75" width="12" height="25" rx="6" fill="#fafafa"/><rect class="rs-foot-left" x="95" y="186" width="22" height="23" rx="10" fill="#b4b8bf"/><rect class="rs-foot-right" x="123" y="186" width="22" height="23" rx="10" fill="#d8dbe0"/></svg>'}
export function mountCheckoutCelebration({lang='fi',welcomeCard}){
  if(!welcomeCard||!window.HTMLDialogElement||!HTMLDialogElement.prototype.showModal||document.getElementById('respondo-welcome-scene'))return;
  const tr=(fi,sv,en)=>lang==='sv'?sv:lang==='en'?en:fi;
  const d=document.createElement('dialog');d.id='respondo-welcome-scene';d.className='rs-welcome';d.setAttribute('aria-labelledby','rs-welcome-title');
  const art=document.createElement('div');art.className='rs-welcome-art';art.innerHTML=mascotSvg()+'<svg class="rs-key" viewBox="0 0 100 100" aria-hidden="true"><path d="M37 50a20 20 0 1 1 20-20l35 35-10 10-9-9-8 8-12-12-8 8Z" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></svg>';
  const title=document.createElement('h1');title.id='rs-welcome-title';title.textContent=tr('Yrityksesi. Tekoälysi. Sääntösi.','Ditt företag. Din AI. Dina regler.','Your business. Your AI. Your rules.');
  const desc=document.createElement('p');desc.textContent=tr('Tervetuloa Respondoon.','Välkommen till Respondo.','Welcome to Respondo.');
  const b=document.createElement('button');b.type='button';b.textContent=tr('Avaa hallintapaneeli','Öppna kontrollpanelen','Open dashboard');
  function close(){d.remove();try{const url=new URL(location.href);url.searchParams.delete('welcome');history.replaceState(history.state,'',url)}catch{}welcomeCard.querySelector('button')?.focus({preventScroll:true})}
  b.addEventListener('click',close);d.addEventListener('cancel',e=>{e.preventDefault();close()});d.append(art,title,desc,b);document.body.append(d);try{d.showModal();b.focus()}catch{d.remove()}
}
