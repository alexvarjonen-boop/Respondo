const icons={
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 6 6"/>',
 scan:'<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3"/>',
 message:'<path d="M21 15a3 3 0 0 1-3 3H8l-5 4V5a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3z"/>',
 mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 6 9 7 9-7"/>',
 video:'<rect x="2" y="5" width="13" height="14" rx="3"/><path d="m15 10 6-4v12l-6-4"/>',
 handshake:'<path d="m2 6 5-2 5 2 4-2 6 2-2 10-3-1-5-5-3 3c-2 1-4-1-3-3l4-4M2 6l1 10 7 5c1 1 3 0 3-1m-2-3 3 3 3-2m-3-4 4 3 2-2"/>',
 chart:'<path d="M3 20v-3m5 3v-6m5 6v-8m5 8v-5M2 13l6-6 4 4 9-9"/>',
 target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>'};
export const modules=[
 ['prospects','Find prospects','Discover potential customers','search'],
 ['audit','Website audit','Customer service analysis','scan'],
 ['demos','Demo studio','Personalized demos','message'],
 ['outreach','Outreach','Email marketing','mail'],
 ['content','Content studio','Social media content','video'],
 ['partners','Partners','Reseller network','handshake'],
 ['analytics','Analytics','Marketing performance','chart'],
 ['conversion','Conversion','Trials and subscriptions','target']
];
export const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
export function page(title,body,back='/owner/growth'){
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><link rel="stylesheet" href="/owner-growth.css"><title>'+escapeHtml(title)+'</title></head><body><main>'+(back?'<a class="back" aria-label="Back to Growth" href="'+back+'">←</a>':'')+'<h1>'+escapeHtml(title)+'</h1>'+body+'</main></body></html>';
}
export function home(){
 return page('Respondo Growth','<nav>'+modules.map(([slug,title,caption,icon])=>'<a class="card" href="/owner/growth/'+slug+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+icons[icon]+'</svg><strong>'+title+'</strong><span>'+caption+'</span></a>').join('')+'</nav>',null);
}
export function table(head,rows,empty){
 if(!rows.length)return '<p>'+escapeHtml(empty)+'</p>';
 return '<div class="scroll"><table><thead><tr>'+head.map(h=>'<th scope="col">'+escapeHtml(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+escapeHtml(v??'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
