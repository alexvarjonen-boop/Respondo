// Shared seasonal identity for Respondo's first-party mascot only.
export function christmasHat(date=new Date()){return date.getUTCMonth()===11&&date.getUTCDate()<=26}
export const SANTA_SVG='<g data-reno-santa="true"><defs><linearGradient id="reno-santa-red" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f14852"/><stop offset=".48" stop-color="#c9182d"/><stop offset="1" stop-color="#870d23"/></linearGradient><linearGradient id="reno-santa-white" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#d8dce2"/></linearGradient></defs><path d="M56 40 Q62 7 87 -5 Q110 -22 142 -12 Q172 -5 186 31 L174 44 Q161 21 146 19 Q150 35 159 43 Z" fill="url(#reno-santa-red)"/><path d="M58 39 Q103 27 174 38 L178 51 Q113 40 56 52 Z" fill="url(#reno-santa-white)" stroke="#d8dce2" stroke-width="2"/><circle cx="185" cy="35" r="13" fill="url(#reno-santa-white)"/></g>';
export function withRenoHat(svg,date=new Date()){const season=renoSeason(date);if(season==='default'||svg.includes('data-reno-santa')||svg.includes('data-reno-season')||!svg.includes('viewBox="0 0 240 240"'))return svg;const art=season==='winter'?SANTA_SVG:'<g data-reno-season="'+season+'">'+accessories[season]+'</g>';return svg.replace('viewBox="0 0 240 240"','viewBox="0 -27 240 267"').replace('</svg>',art+'</svg>')}

export function renoSeason(date=new Date()){
 const m=date.getUTCMonth()+1,d=date.getUTCDate(),weekday=date.getUTCDay();
 if(christmasHat(date))return 'winter';
 if(m===12||m===1&&d<=7)return 'newYear';
 if(m===2&&d>=13&&d<=15)return 'valentine';
 if(m===4&&d===30||m===5&&d===1)return 'may';
 if(m===6&&d>=19&&d<=26&&(weekday===5||weekday===6||weekday===0))return 'summer';
 if(m===10&&d>=29)return 'halloween';
 return 'default';
}
const accessories={
 newYear:'<g fill="#e8c77d" stroke="#fff1bc" stroke-width="2"><path d="M75 41L90 0L106 28L125 -5L146 28L165 0L178 41Z"/><rect x="73" y="36" width="107" height="10" rx="5"/></g>',
 valentine:'<g fill="#ff557d"><path d="M120 43C105 28 81 13 95 1Q108 -8 120 8Q132 -8 145 1C159 13 135 28 120 43Z"/></g>',
 may:'<g><path d="M58 39Q68 0 120 0Q172 0 182 39Z" fill="#f8f8fb" stroke="#aaa"/><rect x="58" y="36" width="124" height="13" rx="5" fill="#202027"/><circle cx="120" cy="41" r="5" fill="#dfbf58"/></g>',
 summer:'<g fill="#7cac76"><path d="M55 42Q120 9 185 42L177 47Q120 28 63 47Z"/>'+[67,88,110,132,154,175].map((x,i)=>'<circle cx="'+x+'" cy="'+(32-Math.sin(i/5*Math.PI)*10)+'" r="9" fill="'+['#fff','#e6b365','#e697ae'][i%3]+'"/>').join('')+'</g>',
 halloween:'<g><path d="M70 39L133 -9L160 37Z" fill="#2d203b"/><ellipse cx="120" cy="42" rx="77" ry="10" fill="#201725"/><path d="M88 30L155 30L160 38L76 38Z" fill="#d87935"/></g>'
};
