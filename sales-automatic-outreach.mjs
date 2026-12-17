import {withLeadActor} from './sales-leads.mjs';
export async function getOutreachSettings(pool,sales){
 return withLeadActor(pool,sales,async(c,who)=>{
  const name=typeof sales.name==='string'?sales.name.slice(0,200):'';
  const email=typeof sales.email==='string'&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sales.email)?sales.email.slice(0,320):'';
  await c.query("INSERT INTO respondo_crm.outreach_settings(created_by,sender_name,sender_email,agency_name,language) VALUES($1,$2,$3,'Respondo AI','fi') ON CONFLICT(created_by) DO NOTHING",[who.id,name,email]);
  return (await c.query('SELECT * FROM respondo_crm.outreach_settings WHERE created_by=$1',[who.id])).rows[0];
 });
}
export function mountAutomaticOutreachRoutes(api,pool){
 api.get('/automatic-outreach/settings',async(req,res,next)=>{try{res.json(await getOutreachSettings(pool,req.sales));}catch(e){next(e);}});
}
