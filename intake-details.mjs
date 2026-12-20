import {measuredArea} from './intake-measurements.mjs';
const fold=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export function customerNotes(text){
 const raw=String(text||'').trim();
 const notes={};
 const contact=raw.match(/(?:laittakaa|lähetä|lähettäkää|ota yhteyttä|soittakaa|soita|text me|call me|mejla|ring mig)[^.!?\n]{0,120}/i);
 if(contact&&/tekstar|tekstiviest|sähköpost|soit|text me|call me|mejla|ring mig/i.test(contact[0]))notes.contact=contact[0].trim();
 const role=raw.match(/(?:meillä (?:on (?:jo |omat? )?|on jo käytössä )[^,.!?\n]{1,65}|(?:öljy[nä]?|maalin|materiaalit|laatikot) (?:ostan|hankin|tuon) itse|(?:ostan|hankin|tuon) (?:itse )?(?:öljyn|maalin|materiaalit|laatikot)(?: itse)?)/i);
 if(role&&/laatik|öljy|maali|materiaali|kantoapu/i.test(role[0]))notes.supplied=role[0].trim();
 return notes;
}
export function scopedMove(text){
 const result={};let side;
 for(const clause of fold(text).replace(/(\d)\.\s*(?=kerro)/g,'$1 ').split(/[,;.]|\s+(?=(?:uudessa|uudelle|lahto|nykyisessa|kohteessa|perilla))/)){
  if(/\b(?:lahto\w*|nykyisessa|vanhassa)/.test(clause))side='mista';
  else if(/\b(?:uudessa|uudelle|kohteessa|perilla)/.test(clause))side='mihin';
  if(!side)continue;
  const floor=clause.match(/\b(\d{1,2}|ensimmaisessa|toisessa|kolmannessa|neljannessa|viidennessa)\s*\.?\s*(?:kerroksessa|kerros)/);
  if(floor)result[side+' floor']=({ensimmaisessa:'1',toisessa:'2',kolmannessa:'3',neljannessa:'4',viidennessa:'5'})[floor[1]]||floor[1];
  if(/ilman hissia|ei (?:ole )?hissia|hissiton/.test(clause))result[side+' lift']='Ei';
  else if(/on hissi|hissi loytyy/.test(clause))result[side+' lift']='Kyllä';
 }
 return result;
}
export function conflictingArea(message,current){
 const dims=String(message).match(/\b\d{1,4}(?:[.,]\d+)?\s*m?\s*[x×*]\s*\d{1,4}(?:[.,]\d+)?\s*m?\b/i);
 const declared=String(current||'').match(/^\s*(\d+(?:[.,]\d+)?)(?:\s*m[²2])?\s*$/);
 if(!dims||!declared)return null;
 const measured=measuredArea(dims[0]),prior=Number(declared[1].replace(',','.'));
 return measured&&Number(measured)!==prior?[String(prior),measured]:null;
}
export function noteLines(state,lang='fi'){
 const labels=lang==='en'?['Preferred contact','Customer supplies']:lang==='sv'?['Önskad kontakt','Kunden ordnar']:['Yhteydenottotoive','Asiakas järjestää'];
 return [state?.notes?.contact&&labels[0]+': '+state.notes.contact,state?.notes?.supplied&&labels[1]+': '+state.notes.supplied,state?.ruleAnswer&&state.ruleAnswer.question+' '+state.ruleAnswer.value].filter(Boolean);
}
export function ruleFor(rule,state,text){
 if(!rule?.service||!rule.question)return null;
 const details=[text,state?.initial,state?.opening,state?.domain==='moving'?'muutto moving flytt':'',...Object.values(state?.values||{})].join(' ');
 if(!fold(details).includes(fold(rule.service)))return null;
 const known=/kanto|kantomatka|muuttoauto|pysäköi/i.test(rule.question)&&details.match(/(?:kanto(?:matka)?|muuttoauto|pysäköi)[^.!?\n]{0,55}?\b\d+(?:[.,]\d+)?\s*(?:metri\w*|m\b)/i);
 return {question:rule.question,value:known?.[0]||''};
}
