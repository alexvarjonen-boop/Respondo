// Brand voice and motion are shared by first-party Respondo surfaces only.
export const BRAND_NAME='Respondo AI';
export const BRAND_PALETTE=Object.freeze({background:'#000000',surface:'#101012',border:'#303033',ink:'#f5f5f7',muted:'#a6a6aa'});
export const BRAND_TONE=Object.freeze({
  fi:{welcome:'Tervetuloa. Minä hoidan kysymykset.',idle:'Olet vielä siellä, eikö niin?',tap:'Olen tekoälyavustaja. En stressipallo.',missing:'Tämä sivu karkasi. Löydetään oikea.',milestone:'Ensimmäinen yhteydenotto. Tästä se alkaa.'},
  sv:{welcome:'Välkommen. Jag tar hand om frågorna.',idle:'Du är fortfarande kvar, eller hur?',tap:'Jag är en AI-assistent. Ingen stressboll.',missing:'Den här sidan kom bort. Vi hittar rätt.',milestone:'Första kontaktförfrågan. Nu börjar det.'},
  en:{welcome:"Welcome. I'll take care of the questions.",idle:"You're still there, right?",tap:"I'm an AI assistant. Not a stress ball.",missing:"That page got away. Let's find the right one.",milestone:'First contact request. This is where it starts.'}
});
export function brandTone(lang,key){return (BRAND_TONE[lang]||BRAND_TONE.en)[key]||''}
export const SIGNATURE_NOTES=Object.freeze([440,660,880]);
export function playBrandSound(ctx){
  if(!ctx)return false;
  try{const t=ctx.currentTime;SIGNATURE_NOTES.forEach((note,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),start=t+i*.075;o.type='sine';o.frequency.value=note;g.gain.setValueAtTime(.001,start);g.gain.exponentialRampToValueAtTime(.024,start+.018);g.gain.exponentialRampToValueAtTime(.001,start+.16);o.connect(g);g.connect(ctx.destination);o.start(start);o.stop(start+.17)});return true}catch{return false}
}
export function localBrandVoice(voices,lang){return Array.from(voices||[]).filter(v=>v.localService&&String(v.lang).toLowerCase().split('-')[0]===lang).sort((a,b)=>String(a.name).localeCompare(String(b.name)))[0]||null}
export function speakBrand(text,lang,win=globalThis){const speech=win.speechSynthesis;if(!speech||!win.SpeechSynthesisUtterance)return false;const voice=localBrandVoice(speech.getVoices(),lang);if(!voice)return false;try{const u=new win.SpeechSynthesisUtterance(String(text));u.voice=voice;u.lang=voice.lang;u.rate=.94;u.pitch=.96;speech.cancel();speech.speak(u);return true}catch{return false}}
