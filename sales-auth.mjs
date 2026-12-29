import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import {fileURLToPath} from 'node:url';
export const salesAuthSql="CREATE TABLE IF NOT EXISTS respondo_crm.seller_password_resets (token_hash text PRIMARY KEY, seller_id text NOT NULL REFERENCES respondo_crm.sellers(id) ON DELETE CASCADE, expires_at timestamptz NOT NULL); CREATE INDEX IF NOT EXISTS sales_reset_seller ON respondo_crm.seller_password_resets(seller_id); ALTER TABLE respondo_crm.seller_password_resets ENABLE ROW LEVEL SECURITY; REVOKE ALL ON respondo_crm.seller_password_resets FROM PUBLIC;";
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const validToken=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
export const validSellerPassword=s=>typeof s==='string'&&s.length>=12&&Buffer.byteLength(s)<=72;
export function isPrivateSalesAsset(path){
 try{const p=decodeURIComponent(path).replace(/\\/g,'/');return /(?:^|\/)sales(?:[-.][^/]+)?\.(?:html|js|css|mjs|map)$/i.test(p)||/(?:^|\/)sales\.html$/i.test(p);}
 catch{return true;}
}
export function pageAccess(authenticate){
 return (req,res,next)=>{
  const json=res.json;
  res.set({'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer'});
  res.json=function(body){
   res.json=json;
   if(res.statusCode===401)return res.redirect(303,'/sales/sign-in');
   if(res.statusCode===403)return res.redirect(303,'/sales/no-access');
   return json.call(res,body);
  };
  return authenticate(req,res,e=>{res.json=json;next(e);});
 };
}
export function mountSellerReset(api,{pool,limiter,transaction,sendReset,clearSession}){
 api.post('/password-reset/request',limiter,async(req,res,next)=>{
  const generic={ok:true,message:'If an eligible account exists, we will send a reset link.'};
  const raw=req.body?.identifier??req.body?.email??req.body?.username;
  const identifier=typeof raw==='string'?raw.trim().toLowerCase():'';
  const isEmail=/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(identifier);
  const isUsername=/^[a-z0-9._-]{3,32}$/.test(identifier);
  if(identifier.length>254||(!isEmail&&!isUsername))return res.json(generic);
  try{
   if(typeof sendReset!=='function'||!String(process.env.RESEND_API_KEY||'').trim())return res.status(503).json({error:'Password reset email is unavailable. Contact Respondo support.'});
   const token=crypto.randomBytes(32).toString('hex'),digest=hash(token);
   const seller=await transaction(pool,async c=>{
    const found=await c.query("SELECT id,email FROM respondo_crm.sellers WHERE (lower(trim(email))=$1 OR lower(trim(username))=$1) AND active AND role='user' AND password_hash IS NOT NULL FOR UPDATE",[identifier]);
    // Never choose between ambiguous identities or send to an address supplied by the requester.
    if(found.rows.length!==1)return null;
    const row=found.rows[0];
    if(!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(String(row.email||'').trim()))return null;
    await c.query('DELETE FROM respondo_crm.seller_password_resets WHERE seller_id=$1 OR expires_at<=now()',[row.id]);
    await c.query("INSERT INTO respondo_crm.seller_password_resets(token_hash,seller_id,expires_at) VALUES($1,$2,now()+interval '30 minutes')",[digest,row.id]);return row;
   });
   if(seller){
    try{
     const result=await sendReset({email:seller.email,token,language:'en',sales:true});
     if(!result?.sent)throw Error('delivery');
     console.info('Sales password reset: provider accepted message');
    }catch{
     console.error('Sales password reset: delivery failed; invalidating unused token');
     await pool.query('DELETE FROM respondo_crm.seller_password_resets WHERE token_hash=$1',[digest]);
    }
   }else{
    console.info('Sales password reset: no eligible seller account');
   }
   return res.json(generic);
  }catch(e){next(e);}
 });
 api.post('/password-reset/confirm',limiter,async(req,res,next)=>{
  const {token,newPassword}=req.body??{};
  if(!validToken(token)||!validSellerPassword(newPassword))return res.status(400).json({error:'Use a valid reset link and a password of at least 12 characters (maximum 72 bytes).'});
  try{
   const password=await bcrypt.hash(newPassword,12);
   const changed=await transaction(pool,async c=>{
    const row=(await c.query("SELECT s.id FROM respondo_crm.sellers s JOIN respondo_crm.seller_password_resets r ON r.seller_id=s.id WHERE r.token_hash=$1 AND r.expires_at>now() AND s.active AND s.role='user' AND s.password_hash IS NOT NULL FOR UPDATE OF s",[hash(token)])).rows[0];
    if(!row)return false;
    const consumed=await c.query('DELETE FROM respondo_crm.seller_password_resets WHERE token_hash=$1 AND expires_at>now() RETURNING seller_id',[hash(token)]);if(!consumed.rowCount)return false;
    await c.query('UPDATE respondo_crm.sellers SET password_hash=$1 WHERE id=$2',[password,row.id]);
    await c.query('DELETE FROM respondo_crm.seller_password_resets WHERE seller_id=$1',[row.id]);
    await c.query('DELETE FROM respondo_crm.sessions WHERE seller_id=$1',[row.id]);return true;
   });
   if(!changed)return res.status(400).json({error:'This reset link has expired or has already been used.'});
   clearSession(res);res.json({ok:true});
  }catch(e){next(e);}
 });
}
