import {mascotSrc} from './respondo-brand-experience.mjs?v=20261215-v1';
const frames={
 keynote:[['neutral',['Yrityksesi.','Ditt företag.','Your business.']],['curious',['Tiedot omalta verkkosivultasi.','Information från din egen webbplats.','Knowledge from your own website.']],['focused',['Vastaa kysymyksiin ja kerää yhteydenottoja.','Svara på frågor och samla förfrågningar.','Answer questions and collect enquiries.']],['proud',['Mittaa hyöty, älä arvaa.','Mät nyttan, gissa inte.','Measure value, do not guess.']],['celebrating',['Your business. Your AI. Your rules.','Your business. Your AI. Your rules.','Your business. Your AI. Your rules.']]],
 originals:[['sleepy',['Maanantai. Sama kysymys taas.','Måndag. Samma fråga igen.','Monday. The same question again.']],['thinking',['Neljäs kerta tänään?','Fjärde gången idag?','Fourth time today?']],['wink',['Minä hoidan tämän.','Jag tar den här.','Let me take this one.']],['happy',['Reno · Respondo Originals','Reno · Respondo Originals','Reno · Respondo Originals']]],
 academy:[['curious',['1. Tuo verkkosivusi.','1. Importera din webbplats.','1. Import your website.']],['focused',['2. Tarkista tiedot.','2. Granska uppgifterna.','2. Review the facts.']],['thinking',['3. Testaa kysymykset ja yhteydenotot.','3. Testa frågor och kontaktförfrågningar.','3. Test questions and enquiries.']],['happy',['4. Mittaa vahvistetut tulokset.','4. Mät bekräftade resultat.','4. Measure confirmed outcomes.']]]
};
export function mountBrandPlayers(root=document,lang='en'){
 const i=lang==='fi'?0:lang==='sv'?1:2;const tr=(fi,sv,en)=>[fi,sv,en][i];
 for(const host of root.querySelectorAll('[data-brand-player]')){
  const scenes=frames[host.dataset.brandPlayer];if(!scenes||host.dataset.ready)continue;host.dataset.ready='1';
  const create=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
  const image=create('img','rb-player-robot');image.alt='';const line=create('p','rb-player-line');line.setAttribute('aria-live','polite');const stage=create('div','rb-player-stage');stage.append(image,line);const nav=create('div','rb-actions');
  const prev=create('button','rb-btn secondary','←'),next=create('button','rb-btn secondary','→'),play=create('button','rb-btn',tr('Toista','Spela','Play'));prev.setAttribute('aria-label',tr('Edellinen','Föregående','Previous'));next.setAttribute('aria-label',tr('Seuraava','Nästa','Next'));for(const b of [prev,next,play])b.type='button';const count=create('span','rb-player-count');let at=0,timer=null;
  const stop=()=>{clearInterval(timer);timer=null;play.textContent=tr('Toista','Spela','Play')};
  function render(){image.src=mascotSrc(scenes[at][0]);line.textContent=scenes[at][1][i];count.textContent=(at+1)+' / '+scenes.length;prev.disabled=at===0;next.disabled=at===scenes.length-1}
  prev.addEventListener('click',()=>{stop();at=Math.max(0,at-1);render()});next.addEventListener('click',()=>{stop();at=Math.min(scenes.length-1,at+1);render()});
  play.addEventListener('click',()=>{if(timer){stop();return}if(at===scenes.length-1)at=0;render();if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){at=(at+1)%scenes.length;render();return}play.textContent=tr('Pysäytä','Pausa','Pause');timer=setInterval(()=>{if(!host.isConnected||at===scenes.length-1){stop();return}at++;render()},3500)});
  nav.append(prev,play,next,count);host.append(stage,nav);render();
 }
}
export async function downloadWallpaper(svgPath,name){
 const res=await fetch(svgPath,{credentials:'same-origin'});if(!res.ok)throw Error('wallpaper');const blob=await res.blob(),url=URL.createObjectURL(blob);
 try{const img=new Image();img.src=url;await img.decode();const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;canvas.getContext('2d').drawImage(img,0,0);const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!png)throw Error('png');const output=URL.createObjectURL(png),a=document.createElement('a');a.href=output;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(output),1000)}finally{URL.revokeObjectURL(url)}
}
