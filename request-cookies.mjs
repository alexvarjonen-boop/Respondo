// Treat malformed or ambiguous cookies as absent. Preserve valid unrelated
// cookies and the entire value, including any unescaped '=' characters.
export function parseRequestCookies(header) {
  const values=Object.create(null), seen=new Set();
  for(const segment of String(header||'').split(';')){
    const i=segment.indexOf('=');
    if(i<=0)continue;
    let key,value;
    try{
      key=decodeURIComponent(segment.slice(0,i).trim());
      if(!/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(key))continue;
    }catch{continue}
    // Ambiguous duplicates are not safe credentials, even when one value
    // has invalid percent encoding. A fresh request can re-establish login.
    if(seen.has(key)){delete values[key];continue}
    seen.add(key);
    try{value=decodeURIComponent(segment.slice(i+1).trim())}catch{continue}
    if(/[\u0000-\u001f\u007f]/.test(value))continue;
    values[key]=value;
  }
  return values;
}
