export const unknownSize=/^(?:en tiedä|ei tiedossa|vet inte|not sure|i don't know|unknown)[.! ]*$/i;
export const measurementLabel=/(?:pinta-ala|neliö|floor area|square met|^area\b|\byta\b|m²)/i;
export function measuredArea(text){
 const m=text.trim().match(/^(\d{1,4}(?:[.,]\d{1,2})?)\s*m?\s*[x×*]\s*(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:m|metriä|metres?|meters?)?$/i);
 if(!m)return null;
 const area=Number(m[1].replace(',','.'))*Number(m[2].replace(',','.'));
 return area>0?String(Number(area.toFixed(2))):null;
}
export function dimensionPrompt(tr){return tr('Tiedätkö pituuden ja leveyden metreinä, esimerkiksi 5 × 6 m?','Vet du längden och bredden i meter, till exempel 5 × 6 m?','Do you know the length and width in metres, for example 5 × 6 m?');}
