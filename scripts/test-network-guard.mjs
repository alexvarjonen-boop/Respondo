// Tests use fixture responses or loopback servers. Never send test prompts or
// knowledge to an external provider. Explicit mocks can still replace fetch.
const request=globalThis.fetch;
globalThis.fetch=(input,options)=>{
 const url=new URL(input instanceof Request ? input.url : input);
 if(!['127.0.0.1','localhost','[::1]'].includes(url.hostname)){
  return Promise.reject(new Error('External fetch is disabled in tests'));
 }
 return request(input,options);
};
