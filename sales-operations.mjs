// Sales operations: scoped, server-side analytics and agreed next actions.
export const operationsSql = `
ALTER TABLE respondo_crm.companies ADD COLUMN IF NOT EXISTS next_action text NOT NULL DEFAULT '' CHECK(next_action IN ('','send_link','prepare_demo','review_trial','internal_review'));
ALTER TABLE respondo_crm.companies ADD COLUMN IF NOT EXISTS next_action_on date;
ALTER TABLE respondo_crm.companies ADD COLUMN IF NOT EXISTS ops_revision integer NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS sales_ops_seller_status ON respondo_crm.companies(seller_id,status,updated_at DESC,id);
CREATE INDEX IF NOT EXISTS sales_ops_contacted ON respondo_crm.companies(contacted_at);
CREATE INDEX IF NOT EXISTS sales_ops_due ON respondo_crm.companies(next_action_on,id) WHERE next_action<>'';
CREATE INDEX IF NOT EXISTS sales_ops_commission_seller ON respondo_crm.commissions(seller_id,confirmed_at);
`;
export const nextActions = Object.freeze({send_link:'Lähetä sovittu tilauslinkki',prepare_demo:'Valmistele sovittu demo',review_trial:'Tarkista kokeilu',internal_review:'Sisäinen tarkistus'});
export function validateOperation(body){
 const {kind,due,notes,revision,agreed}=body||{};
 if(typeof kind!=='string'||(kind!==''&&!Object.hasOwn(nextActions,kind))||typeof notes!=='string'||notes.length>1000||!Number.isSafeInteger(revision)||revision<0||revision>=2147483647)return null;
 if(kind===''){
  if(due!=='')return null;
 }else{
  if(typeof due!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(due)||due<'2020-01-01'||due>'2100-12-31')return null;
  const d=new Date(due+'T00:00:00Z');
  if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==due)return null;
  if(['send_link','prepare_demo'].includes(kind)&&agreed!==true)return null;
 }
 return {kind,due:due||null,notes:notes.trim(),revision};
}
export function operationsPeriod(value){return ['7','30','90'].includes(String(value))?Number(value):30;}
const limit=40;
const scope="($1::boolean OR c.seller_id=$2)";
const active="c.status IN ('reserved','callback','trial')";
const cutoff="((timezone('Europe/Helsinki',now())::date - ($3::int-1))::timestamp AT TIME ZONE 'Europe/Helsinki')";
export function mountOperations(api,{pool}){
 api.get('/operations/overview',async(req,res)=>{
  const days=operationsPeriod(req.query.days),args=[req.sales.admin,req.sales.id,days];
  const [metrics,trend,sellers]=await Promise.all([
   pool.query(`SELECT
     count(*) FILTER(WHERE c.contacted_at>=`+cutoff+`)::int AS contacts,
     count(*) FILTER(WHERE c.contacted_at>=`+cutoff+` AND p.state IN ('confirmed','paid'))::int AS cohort_paid,
     count(*) FILTER(WHERE p.confirmed_at>=`+cutoff+` AND p.state IN ('confirmed','paid'))::int AS payments,
     count(*) FILTER(WHERE c.status='trial')::int AS trials,
     count(*) FILTER(WHERE c.status='callback' AND c.call_outcome IS NULL)::int AS interested,
     count(*) FILTER(WHERE c.status='reserved')::int AS unrecorded,
     count(*) FILTER(WHERE c.status IN ('callback','trial') AND c.next_action<>'' AND c.next_action_on<=timezone('Europe/Helsinki',now())::date)::int AS due,
     coalesce(sum(p.cents) FILTER(WHERE p.state='confirmed'),0)::bigint AS pending_cents,
     count(*) FILTER(WHERE p.state='review')::int AS commission_review
     FROM respondo_crm.companies c LEFT JOIN respondo_crm.commissions p ON p.company_id=c.id WHERE `+scope,args),
   pool.query(`WITH days AS (SELECT timezone('Europe/Helsinki',now())::date-i AS day FROM generate_series(0,$3::int-1) i),
    contacted AS (SELECT timezone('Europe/Helsinki',c.contacted_at)::date AS day,count(*)::int AS n FROM respondo_crm.companies c WHERE `+scope+` AND c.contacted_at>=`+cutoff+` GROUP BY 1),
    paid AS (SELECT timezone('Europe/Helsinki',p.confirmed_at)::date AS day,count(*)::int AS n FROM respondo_crm.companies c JOIN respondo_crm.commissions p ON p.company_id=c.id WHERE `+scope+` AND p.state IN ('confirmed','paid') AND p.confirmed_at>=`+cutoff+` GROUP BY 1)
    SELECT days.day::text AS day,coalesce(contacted.n,0) AS contacts,coalesce(paid.n,0) AS payments FROM days LEFT JOIN contacted USING(day) LEFT JOIN paid USING(day) ORDER BY days.day`,args),
   req.sales.admin?pool.query(`SELECT s.id,s.name,s.active,
     count(c.id) FILTER(WHERE c.contacted_at>=`+cutoff+`)::int AS contacts,
     count(c.id) FILTER(WHERE c.contacted_at>=`+cutoff+` AND p.state IN ('confirmed','paid'))::int AS cohort_paid,
     count(c.id) FILTER(WHERE p.confirmed_at>=`+cutoff+` AND p.state IN ('confirmed','paid'))::int AS payments,
     count(c.id) FILTER(WHERE c.status='trial')::int AS trials
     FROM respondo_crm.sellers s LEFT JOIN respondo_crm.companies c ON c.seller_id=s.id LEFT JOIN respondo_crm.commissions p ON p.company_id=c.id
     WHERE $1::boolean AND $2::text='admin' GROUP BY s.id,s.name,s.active ORDER BY payments DESC,contacts DESC,s.name,s.id LIMIT 500`,args):Promise.resolve({rows:[]})
  ]);
  res.json({days,metrics:metrics.rows[0],trend:trend.rows,sellers:sellers.rows});
 });
 api.get('/operations/queue',async(req,res)=>{
  const offset=Number(req.query.offset||0);
  if(!Number.isSafeInteger(offset)||offset<0||offset>100000)return res.status(400).json({error:'Virheellinen sivu.'});
  const dueOnly=req.query.due==='1';
  const r=await pool.query(`SELECT c.id,c.name,c.city,c.status,c.call_outcome,c.contacted_at,c.next_action,c.next_action_on::text AS next_action_on,c.notes,c.ops_revision,c.seller_id,s.name AS seller,
   CASE WHEN c.seller_id=$2 AND c.status='callback' THEN c.ref_token ELSE NULL END AS ref_token
   FROM respondo_crm.companies c JOIN respondo_crm.sellers s ON s.id=c.seller_id
   WHERE `+scope+` AND `+active+` AND (NOT $3::boolean OR c.status='reserved' OR (c.next_action<>'' AND c.next_action_on<=timezone('Europe/Helsinki',now())::date))
   ORDER BY CASE WHEN c.status='reserved' THEN 0 WHEN c.next_action_on<=timezone('Europe/Helsinki',now())::date AND c.next_action<>'' THEN 1 ELSE 2 END,c.next_action_on NULLS LAST,c.updated_at DESC,c.id LIMIT $4 OFFSET $5`,[req.sales.admin,req.sales.id,dueOnly,limit+1,offset]);
  res.json({rows:r.rows.slice(0,limit),nextOffset:r.rows.length>limit?offset+limit:null});
 });
 api.patch('/operations/queue/:id',async(req,res)=>{
  const v=validateOperation(req.body);
  if(!v)return res.status(400).json({error:'Tarkista tehtävä, päivämäärä ja asiakkaan kanssa sovittu yhteydenotto.'});
  // Atomic revision check and audit event. Closed and opted-out records cannot acquire tasks.
  const r=await pool.query(`WITH changed AS (
   UPDATE respondo_crm.companies c SET next_action=$3,next_action_on=$4::date,notes=$5,ops_revision=ops_revision+1
   WHERE c.id=$6 AND `+scope+` AND c.status IN ('callback','trial') AND c.ops_revision=$7 RETURNING id,ops_revision
  ), event AS (
   INSERT INTO respondo_crm.history(company_id,actor,status,notes)
   SELECT id,$2,CASE WHEN $3='' THEN 'sales_task_cleared' ELSE 'sales_task_updated' END,'' FROM changed RETURNING id
  ) SELECT changed.ops_revision FROM changed CROSS JOIN event`,[req.sales.admin,req.sales.id,v.kind,v.due,v.notes,req.params.id,v.revision]);
  if(!r.rowCount)return res.status(409).json({error:'Yrityksen tila tai tehtävä muuttui, tai sinulla ei ole käyttöoikeutta. Päivitä tiedot.'});
  res.json({ok:true,revision:r.rows[0].ops_revision});
 });
}
