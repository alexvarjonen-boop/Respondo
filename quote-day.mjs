const months=['tammi','helmi','maalis','huhti','touko','kesä','heinä','elo','syys','loka','marras','joulu'];
export function clarifyQuoteDay(raw,pending,now){
 const partial=raw.trim().match(/^(\d{1,2})\s*\.?\s*(?:päivä(?:nä)?)?\.?$/i);
 if(partial&&Number(partial[1])>=1&&Number(partial[1])<=31)return {day:Number(partial[1]),question:'Minkä kuun '+Number(partial[1])+'. päivä?'};
 if(!pending)return null;
 const match=raw.toLowerCase().trim().match(/^([a-zäö]+)(?:\s+(\d{4}))?[.!]?$/);
 const month=match?months.findIndex(m=>[m+'kuu',m+'kuuta',m+'kuussa',m+'kuun'].includes(match[1]))+1:0;
 if(!month)return null;
 const today=new Date(now),year=match[2]?Number(match[2]):today.getUTCFullYear()+Number(month<today.getUTCMonth()+1||(month===today.getUTCMonth()+1&&pending<today.getUTCDate()));
 const date=new Date(Date.UTC(year,month-1,pending));
 if(date.getUTCMonth()!==month-1)return {day:pending,question:'Tässä kuussa ei ole '+pending+'. päivää. Mikä päivämäärä sopisi?'};
 return {value:pending+'.'+month+'.'+year};
}
