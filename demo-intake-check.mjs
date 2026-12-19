import {completeWebsiteForms,importedFormTurn,isWebsiteFormRow,readWebsiteFormField} from './website-forms.mjs';

function example(field,revision=false){
 if(field.options.length)return field.requiredOptions?.length?field.requiredOptions.join('; '):field.options[revision&&field.options.length>1?1:0];
 const numbers=revision?50:30;
 switch(field.type){
  case 'email':return revision?'updated@example.test':'preview@example.test';
  case 'tel':return revision?'0400000002':'0400000001';
  case 'number':return String(Math.min(Number(field.max??numbers),Math.max(Number(field.min??numbers),numbers)));
  case 'date':return field.min||field.max||'2030-06-15';
  case 'time':return field.min||field.max||'12:30';
  case 'checkbox':return 'kyllä';
  default:return (revision?'Korjattu testitieto':'Testitieto').padEnd(Number(field.minlength)||0,'x').slice(0,Number(field.maxlength)||1200);
 }
}

// Exercise the same preview state machine without creating a lead or a conversation.
export function checkDemoIntake(candidates,website){
 const host=new URL(website).hostname.replace(/^www\./,'');
 const rows=candidates.filter(r=>{
  if(!isWebsiteFormRow(r))return false;
  try{return new URL(r.sourceUrl||r.source_url).hostname.replace(/^www\./,'')===host;}catch{return false;}
 });
 const forms=completeWebsiteForms(rows);
 if(!forms.length)return {ok:false,detail:'No complete forms were found.',forms:[]};
 const reports=forms.map(schema=>{
  const id=schema[0].id,formRows=rows.filter(r=>readWebsiteFormField(r)?.id===id);
  const result=testPath(formRows,schema[0].kind);
  return {...result,kind:schema[0].kind,url:formRows[0].sourceUrl||formRows[0].source_url,firstField:schema[0].label};
 });
 const passed=reports.filter(r=>r.ok).length;
 return {ok:passed===reports.length,detail:passed+' / '+reports.length+' form paths passed.',forms:reports};
}
function testPath(rows,kind){
 let state;
 const send=message=>{const result=importedFormTurn({state,message,rows,newId:'demo-check',preview:true});state=result?.state;return result;};
 const fail=detail=>({ok:false,detail});
 send({quote:'Haluan tarjouksen',contact:'Ottakaa yhteyttä',booking:'Haluan varata ajan'}[kind]);
 if(!state)return fail('The request could not select a single matching form.');
 const expected=new Map();
 let grouped=false,interrupted=false;
 for(let turns=0;state.phase==='collect'&&turns<82;turns++){
  const index=state.index,f=state.schema[index];
  if(!interrupted){
   const side=send('Miten voin ottaa yhteyttä?');
   if(!side?.sideQuestion||state.index!==index||Object.hasOwn(state.values,index))return fail('A follow-up question advanced the field “'+f.label+'”.');
   interrupted=true;
  }
  const next=state.schema.slice(index+1).find(x=>(!x.when||x.when===state.values[0])&&!Object.hasOwn(state.values,x.index));
  const unique=field=>state.schema.filter(x=>(!x.when||x.when===state.values[0])&&x.label===field.label).length===1;
  const pair=!grouped&&next&&unique(f)&&unique(next)&&(!state.schema.some(x=>x.when)||index>0)&&!f.label.includes(':')&&!next.label.includes(':');
  const batch=pair?[f,next]:[f];
  const message=batch.map(field=>(pair?field.label+': ':'')+example(field)).join('\n');
  send(message);
  for(const field of batch){
   if(state?.values[field.index]!==example(field))return fail('The sample answer for “'+field.label+'” did not reach the draft.');
   expected.set(field.index,example(field));
  }
  if(pair)grouped=true;
 }
 if(state.phase!=='confirm')return fail('The test did not reach the summary.');
 const visible=[...expected.keys()];
 const editable=visible.find(i=>example(state.schema[i],true)!==expected.get(i)&&state.schema[i].type!=='radio');
 if(editable===undefined)return fail('Summary reached. No distinct correction could be tested.');
 const field=state.schema[editable],replacement=example(field,true);
 send('korjaa '+(visible.indexOf(editable)+1));
 const review=send(replacement);
 expected.set(editable,replacement);
 for(const [i,value] of expected){
  if(!review?.answer.includes(state.schema[i].label+': '+value)||state.values[i]!==value)
   return fail('Expected “'+state.schema[i].label+': '+value+'” in the corrected summary.');
 }
 if(state.phase!=='confirm')return fail('The corrected request did not return to review.');
 return {ok:true,detail:'Tested one '+kind+' form path: '+visible.length+' fields, a follow-up question, a correction and the final summary.'+(grouped?' Multiple answers in one message verified.':' Multiple answers in one message were not checked.')};
}
