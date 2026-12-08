import {withLeadActor} from './sales-leads.mjs';
import {todayISO} from './public/sales-logic.js';
const priority="CASE l.priority WHEN 'hot' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 ELSE 4 END";
const blocked="EXISTS (SELECT 1 FROM respondo_crm.contact_exclusions x WHERE (x.kind='name' AND x.key=respondo_crm.contact_name_key(l.company)) OR (x.kind='business' AND x.key=l.source_business_id))";
const open="(l.created_by=$1 OR $2::boolean) AND l.pipeline_stage NOT IN ('closed_won','closed_lost')";
const columns="l.id,l.company,l.phone,l.website,l.niche,l.pipeline_stage,l.priority,l.touch_count,l.next_action,l.next_action_date,l.last_contacted,l.current_site_weaknesses";
export async function getCallQueue(pool,sales,now=new Date()){
 const today=todayISO(now);
 return withLeadActor(pool,sales,async(c,who)=>{
  const args=[who.id,who.admin,today];
  const due=await c.query('SELECT '+columns+', '+blocked+' AS contact_blocked FROM respondo_crm.leads l WHERE '+open+' AND l.next_action_date <= $3::date ORDER BY l.next_action_date ASC,'+priority+',l.id',args);
  const fresh=await c.query('SELECT '+columns+', false AS contact_blocked FROM respondo_crm.leads l WHERE '+open+" AND l.next_action_date IS NULL AND l.last_contacted IS NULL AND nullif(btrim(l.phone),'') IS NOT NULL AND NOT "+blocked+' ORDER BY '+priority+',l.id LIMIT 20',args.slice(0,2));
  const count=await c.query('SELECT count(*)::int AS count FROM respondo_crm.call_logs WHERE (created_by=$1 OR $2::boolean) AND called_date=$3::date',args);
  return {date:today,due:due.rows,fresh:fresh.rows,calls_today:Number(count.rows[0]?.count??0)};
 });
}
export function mountCallQueueRoutes(api,pool){
 api.get('/call-queue',async(req,res,next)=>{
  try{res.json(await getCallQueue(pool,req.sales));}catch(e){next(e);}
 });
}
