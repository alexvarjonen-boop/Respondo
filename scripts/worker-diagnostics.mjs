// Real-device diagnostics. Only synthetic questions/facts are used. Secrets,
// raw request headers, environment variables and process arguments are not printed.
import {performance} from 'node:perf_hooks';
import {totalmem,freemem,arch,cpus} from 'node:os';
import {execFileSync} from 'node:child_process';
const base='http://127.0.0.1:11434';
const origin='https://respondoai.fi';
const token=process.env.RESPONDO_LOCAL_AI_TOKEN||'';
const report={method:'real Mac measurement; synthetic requests only',hardware:{arch:arch(),cpuThreads:cpus().length,totalRamMiB:Math.round(totalmem()/1048576),freeRamMiB:Math.round(freemem()/1048576)},local:[],bridge:[],embedding:null};
async function call(url,body,headers={},ms=30000){
  const start=performance.now();
  try{
    const r=await fetch(url,{...(body===undefined?{}:{method:'POST',body:JSON.stringify(body),headers:{'Content-Type':'application/json',...headers}}),redirect:'error',signal:AbortSignal.timeout(ms)});
    let data=null;try{data=await r.json();}catch{}
    return {status:r.status,ms:Math.round(performance.now()-start),data};
  }catch(e){return {status:0,ms:Math.round(performance.now()-start),error:e.name};}
}
try{
  const pids=execFileSync('pgrep',['-f','local-ai-worker'],{encoding:'utf8'}).trim().split(/\s+/).filter(x=>/^\d+$/.test(x));
  report.workerProcesses=pids.map(pid=>({pid:Number(pid),rssMiB:Math.round(Number(execFileSync('ps',['-o','rss=','-p',pid],{encoding:'utf8'}).trim())/1024)}));
}catch{report.workerProcesses=[];}
const models=await call(base+'/api/tags');
report.installedModels=(models.data?.models||[]).map(x=>({model:x.name,sizeMiB:Math.round(x.size/1048576)}));
const initial=await call(base+'/api/ps');
report.loadedBefore=(initial.data?.models||[]).map(x=>({model:x.name,sizeMiB:Math.round(x.size/1048576),vramMiB:Math.round((x.size_vram||0)/1048576)}));
for(const [lang,question] of [['fi','Miten voin pyytää muuttotarjouksen?'],['sv','Hur kan jag be om en flyttoffert?'],['en','How can I request a moving quote?']]){
  const r=await call(base+'/api/chat',{model:'qwen3:1.7b',stream:false,think:false,
    messages:[{role:'system',content:'You are a moving company customer service classifier. Request the four missing fields: pickup, destination, date and home_size. Return JSON with fields and a short answer in '+lang+'. Use only these synthetic facts.'},{role:'user',content:question}],
    format:{type:'object',properties:{fields:{type:'array',items:{type:'string',enum:['pickup','destination','date','home_size']}},answer:{type:'string'}},required:['fields','answer']},
    options:{temperature:0,num_predict:128,num_ctx:2048,num_thread:4},keep_alive:-1}, {},25000);
  let parsed=null;try{parsed=JSON.parse(r.data?.message?.content||'');}catch{}
  const fields=Array.isArray(parsed?.fields)?parsed.fields:[];
  report.local.push({lang,status:r.status,elapsedMs:r.ms,allFields:['pickup','destination','date','home_size'].every(x=>fields.includes(x)),answer:typeof parsed?.answer==='string'?parsed.answer.slice(0,350):'',tokens:r.data?.eval_count||0,tokensPerSecond:r.data?.eval_duration?Math.round(r.data.eval_count/(r.data.eval_duration/1e9)*10)/10:null});
}
const bridge=async(mode,label)=>{
  const r=await call(origin+'/api/internal/local-ai/test',{mode},{authorization:'Bearer '+token},25000);
  return {label,status:r.status,elapsedMs:r.ms,connected:r.data?.connected===true,modelTestPassed:r.data?.modelTestPassed===true};
};
if(token.length>=32){
  report.bridge.push(await bridge('conversation','actual authenticated generation job'));
  report.bridge.push(await bridge('choice','actual authenticated ranking job'));
  report.bridge.push(...await Promise.all([bridge('conversation','concurrent A'),bridge('conversation','concurrent B')]));
}else report.bridge.push({label:'authenticated bridge test not run: token absent'});
if(report.installedModels.some(x=>x.model==='bge-m3'||x.model.startsWith('bge-m3:'))){
  const r=await call(base+'/api/embed',{model:'bge-m3',input:['moving service','muuttopalvelu','flytthjälp','roof repair'],truncate:true,keep_alive:'5m',options:{num_ctx:1024,num_thread:4}}, {},30000);
  const vectors=r.data?.embeddings;
  const valid=Array.isArray(vectors)&&vectors.length===4&&vectors.every(v=>Array.isArray(v)&&v.length===1024&&v.every(Number.isFinite));
  const cosine=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)/(Math.hypot(...a)*Math.hypot(...b)||1);
  report.embedding={status:r.status,elapsedMs:r.ms,valid,similarity:valid?{fi:cosine(vectors[0],vectors[1]),sv:cosine(vectors[0],vectors[2]),unrelated:cosine(vectors[0],vectors[3])}:null};
}else report.embedding={tested:false,reason:'BGE-M3 is not installed; no automatic download'};
const final=await call(base+'/api/ps');
report.loadedAfter=(final.data?.models||[]).map(x=>({model:x.name,sizeMiB:Math.round(x.size/1048576),vramMiB:Math.round((x.size_vram||0)/1048576)}));
report.hardware.freeRamAfterMiB=Math.round(freemem()/1048576);
console.log(JSON.stringify(report,null,2));
