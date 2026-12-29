import {AsyncLocalStorage} from 'node:async_hooks';

// One event per successful public reply. No tenant, text, URL, session,
// source identifiers or credentials. A model request is not a model answer.
const routing=new AsyncLocalStorage();
export function noteGeneration(){
  const state=routing.getStore();
  if(state)state.attempted=true;
}
export function noteAccepted(answer){
  const state=routing.getStore();
  if(state)state.accepted=answer;
}
export function noteCached(answer){
  const state=routing.getStore();
  if(state)state.cached=answer;
}
export function markPreview(){
  const state=routing.getStore();
  if(state)state.channel='preview';
}
export function observeReplies(req,res,next){
  if(req.method!=='POST'||!/^\/api\/public\/(?:demo-chat|[^/]+\/chat)\/?$/.test(req.path))return next();
  const channel=req.path.endsWith('/demo-chat')?'demo':req.path.startsWith('/api/public/respondo-assistant/')?'site':'widget';
  const state={channel,attempted:false,accepted:null};
  const json=res.json;
  res.json=function(body){
    if(res.statusCode===200&&typeof body?.answer==='string'&&body.answer.trim()){
      const accepted=state.accepted===body.answer;
      const engine=accepted?'ollama':state.cached===body.answer?'cached':state.attempted?'fallback':'bypass';
      res.once('finish',()=>{
        if(res.statusCode===200&&process.env.NODE_ENV==='production')
          console.info('RESPONDO_REPLY channel='+state.channel+' engine='+engine);
      });
    }
    return json.call(this,body);
  };
  return routing.run(state,next);
}
