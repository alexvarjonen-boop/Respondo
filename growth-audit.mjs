const checks=[
 ['Services and products',r=>['Palvelut','Tuotteet'].includes(r.category),'Publish a service or product description with the customer need it addresses.'],
 ['Contact options',r=>['Puhelinnumero','Sähköposti','Yhteydenottolomake','Yhteydenottosivu'].includes(r.title),'Make the preferred contact method easy to find.'],
 ['Quote requests',r=>r.title==='Tarjouspyyntölomake','If quotes are part of the sales process, explain what information a customer needs.'],
 ['Bookings',r=>r.title==='Ajanvarauslinkki','If appointments are available, publish where customers can check times.'],
 ['Common questions',r=>r.category==='Usein kysytyt','Publish answers to the questions customers ask before choosing a service.'],
 ['Pricing',r=>r.category==='Hinnat','Explain published prices or how an individual estimate is calculated.']
];
export function auditWebsite(bundle,rows){
 const documents=bundle.pageDocuments||[];
 const gaps=documents.filter(p=>p.unreadForm).length;
 return {website:new URL(bundle.finalUrl).origin,pages:documents.length,remaining:bundle.remainingQueuedPages||0,
   failed:bundle.crawlFailures||0,unreadForms:gaps,partial:Boolean(bundle.crawlIncomplete||gaps||bundle.mediaImport?.failed||bundle.mediaImport?.skipped),
   checks:checks.map(([name,match,suggestion])=>{
     const sources=[...new Set(rows.filter(match).map(r=>r.sourceUrl).filter(Boolean).map(value=>{try{const u=new URL(value);return u.origin+u.pathname;}catch{return '';}}).filter(Boolean))].slice(0,4);
     return {name,sources,suggestion:sources.length?'':suggestion};
   })};
}
export function auditText(report){
 return [report.website,report.pages+' pages with readable evidence. '+report.failed+' failed, '+report.remaining+' still queued, '+report.unreadForms+' unresolved forms.',
 'Coverage: '+(report.partial?'partial scan':'scanned sample')+'.',
 ...report.checks.map(c=>c.name+' — '+(c.sources.length?c.sources.join(', '):'Not found in the scanned pages. '+c.suggestion))].join('\n\n');
}
