import {crawlPageLinks,crawlUrlKey} from '../website-crawl-discovery.mjs';
import {extractWebsiteForms,websiteFormRows,importedFormTurn} from '../website-forms.mjs';
import {groundedBudgetProductAnswer} from '../product-budget.mjs';
import assert from 'node:assert/strict';
import {extractBusinessDocument,essentialWebsiteCandidates} from '../website-knowledge.mjs';
import {sitemapEntries,selectSitemapPages} from '../website-crawl-discovery.mjs';
import {classifyRequestPriority} from '../lead-priority.mjs';
import test from 'node:test';
const url='https://example.test';
test('navigation dropdowns and cyclic pagination',()=>{
 const links=crawlPageLinks(Array.from({length:12},(_,i)=>'<select onchange="location=this.value"><option value="/c'+i+'">Service</option><option value="/cart">Cart</option></select>').join(''),url);
 assert.equal(links.length,12);
 const seen=new Set(),pending=[url+'/p/1'];
 while(pending.length){
  const page=pending.pop();
  const key=crawlUrlKey(page);
  if(seen.has(key))continue;
  seen.add(key);
  const n=Number(page.split('/').pop());
  for(const e of crawlPageLinks('<link rel=next href="/p/'+(n%20+1)+'"><link rel="prev" href="/p/'+(n===1?20:n-1)+'">',page))pending.push(e.url);
 }
 assert.equal(seen.size,20);
});
test('ordered form collection and multilingual selection',()=>{
 for(let i=0;i<100;i++){
  const fields='<label>Name<input required></label><label>Guests<input required type="number" min="1" max="9" aria-describedby="help"></label><p id="help">Travel group '+i+'</p>';
  const make=body=>websiteFormRows({url,websiteForms:extractWebsiteForms('<form id="contact"><label>Question<textarea></textarea></label></form><form id="quote">'+body+'</form>',url)});
  const rows=make(fields);
  const turn=(state,message,rowsOverride=rows)=>importedFormTurn({state,message,rows:rowsOverride,lang:'en',newId:'test'+i});
  const start=turn(null,'I want a quote');
  assert.equal(start.state.schema[0].label,'Name');
  assert.equal(turn(null,'contact me').state.schema[0].label,'Question');
  const next=turn(start.state,'Test '+i);
  assert.match(next.answer,new RegExp('Travel group '+i));
  const changed=make(fields.replace('max="9"','max="8"'));
  assert.equal(turn(next.state,'4',changed).state,null);
  const invalid=turn(start.state,'Name: Test '+i+'; Guests: 10');
  assert.deepEqual(invalid.state.values,{});
  const review=turn(start.state,'Guests: 4; Name: Test '+i);
  assert.equal(review.state.phase,'confirm');
  assert.equal(turn(review.state,'no').lead,undefined);
  const edit=turn(review.state,'edit 2');
  const fixed=turn(edit.state,'3');
  assert.deepEqual(fixed.state.values,{0:'Test '+i,1:'3'});
  const sent=turn(fixed.state,'yes');
  assert.equal(sent.lead.message,'1. Name: Test '+i+'\n2. Guests: 3');
  assert.equal(turn(sent.state,'yes'),null);
  const size=i%2?'43':'42.5';
  const wanted={name:'Green shoes',sizes:[size],price:50+i,maxPrice:51+i,currency:'EUR',row:{id:'yes'}};
  const bad=[{availability:'sold out'},{currency:'USD'},{maxPrice:52+i},{sizes:['42']},{name:'Red shoes'}].map((p,k)=>({...wanted,row:{id:'wrong'+k},...p}));
  for(const msg of ['Vihreät kengät koko '+size+' alle ','Green shoes size '+size+' under ','Gröna skor storlek '+size+' under ']){
    const answer=groundedBudgetProductAnswer([wanted,...bad],msg+(52+i)+'€');
    assert.deepEqual(answer.sourceIds,['yes']);
  }
 }
 
});
test('thirty eighty-field flows across serialized states',()=>{
 for(let round=0;round<30;round++){
  const html='<form id="quote">'+Array.from({length:80},(_,i)=>'<label>Item '+i+'<input required></label>').join('')+'</form>';
  const rows=websiteFormRows({url,websiteForms:extractWebsiteForms(html,url)});
  assert.equal(rows.length,80);
  const turn=(state,message)=>importedFormTurn({state,message,rows,lang:'en',newId:'long'+round});
  let state=turn(null,'I want a quote').state;
  for(let i=0;i<80;i++){
   assert.equal(state.index,i);
   assert.equal(state.schema[i].label,'Item '+i);
   state=JSON.parse(JSON.stringify(state));
   state.schema=state.schema.map(f=>Object.fromEntries(Object.entries(f).reverse()));
   state=turn(state,'Value '+round+'-'+i).state;
  }
  assert.equal(state.phase,'confirm');
  assert.equal(turn({...state,expires:0},'yes'),null);
  const result=turn(state,'yes');
  assert.equal(result.lead.message.split('\n').length,80);
  for(let i=0;i<80;i++)assert.equal(result.lead.message.split('\n')[i],(i+1)+'. Item '+i+': Value '+round+'-'+i);
 }
});
test('200 prices stay bound to the correct rows and source',()=>{
 for(let i=0;i<100;i++){
  const page=url+'/hinnasto/'+i;
  const price=100+i;
  const doc=extractBusinessDocument('<table><tr><th>Palvelu</th><th>Kesto (min)</th><th>Hinta (€)</th></tr>'+
  '<tr><td>Ikkunanpesu</td><td>45</td><td>'+price+'</td></tr>'+
  '<tr><td>Toimistosiivous</td><td>60</td><td>'+(price+200)+'</td></tr></table>',page);
  const rows=essentialWebsiteCandidates({finalUrl:page,pageDocuments:[doc]}).filter(r=>r.category==='Hinnat');
  for(const [service,minutes,cost] of [['Ikkunanpesu',45,price],['Toimistosiivous',60,price+200]]){
   assert.ok(rows.some(row=>row.answer.includes(service+': Kesto (min): '+minutes+'; Hinta (€): '+cost+' €')&&row.sourceUrl===page));
   assert.ok(!rows.some(row=>row.answer.includes(service)&&row.answer.includes((cost===price?price+200:price)+' €')));
  }
 }
});
test('nested sitemap entries deduplicate',()=>{
 const maps=sitemapEntries('<sitemapindex><sitemap><loc>/one.xml</loc></sitemap><sitemap><loc>/two.xml</loc></sitemap></sitemapindex>',url);
 assert.equal(maps.length,2);
 const entries=maps.flatMap((m,i)=>sitemapEntries('<urlset>'+Array.from({length:50},(_,j)=>'<url><loc>/store/'+(i*50+j)+'</loc></url>').join('')+'</urlset>',m.url));
 assert.equal(selectSitemapPages([...entries,...entries],100).length,100);
});
test('3000 multilingual budget questions and 60 urgency cases',()=>{
 const corpus=new Set();
 for(const [lang,prefixes,unit,products,when,later] of [
  ['fi',['Löytyykö','Onko teillä','Etsin','Näytä','Haluaisin nähdä'],'alle',['kenkiä','tuotteita','vaatteita','mailoja'],'heti','ei heti'],
  ['sv',['Har ni','Finns det','Jag söker','Visa','Jag vill se'],'under',['skor','produkter','kläder','klubbor'],'idag','inte idag'],
  ['en',['Do you have','Are there','I need','Show me','I am searching for'],'under',['shoes','products','clothing','clubs'],'today','not today']
 ]){
  for(const prefix of prefixes)for(const [j,category] of products.entries())for(let n=0;n<50;n++){
   const limit=80+n;
   const question=[prefix,category,unit,limit+'€?'].join(' ');
   corpus.add(question);
   const name=['Walking shoes','Travel bag','Cotton shirt','Golf clubs'][j];
   const offers=[limit-1,limit,limit+1].map(price=>({name,price,currency:'EUR',row:{id:String(price)}}));
   assert.deepEqual(groundedBudgetProductAnswer(offers,question,lang)?.sourceIds,[String(limit-1)],question);
  }
  for(let n=0;n<10;n++){
   assert.equal(classifyRequestPriority({type:'quote',message:when+', '+(n+50)+' €'}).tier,'urgent');
   assert.equal(classifyRequestPriority({type:'quote',message:later+', '+(n+50)+' €'}).tier,'normal');
  }
 }
 assert.equal(corpus.size,3000);
});
