const columns=[
 ['Business ID','business_id'],['Company','company'],['Website','website'],['Industry','niche'],
 ['Address','address'],['Business email','email'],['Business phone','phone'],
 ['Published contact','contact_name'],['Role','contact_role'],['Contact source','phone_source'],
 ['Score','lead_score'],['Evidence','current_site_weaknesses']
];
function csvCell(value){
 let text=String(value??'');
 if(/^[\s\u0000-\u001f]*[=+@-]/.test(text))text="'"+text;
 return '"'+text.replaceAll('"','""')+'"';
}
export function prospectCsv(leads){
 return '\ufeff'+[columns.map(([label])=>label),...leads.map(row=>columns.map(([,key])=>row[key]))].map(row=>row.map(csvCell).join(',')).join('\r\n')+'\r\n';
}
