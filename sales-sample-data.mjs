import {withLeadActor} from './sales-leads.mjs';
import {todayISO,datePlusDays} from './public/sales-logic.js';

// Deliberately isolated from operational leads, projects, payouts and communications.
export const sampleSql=`
CREATE TABLE IF NOT EXISTS respondo_crm.sample_workspaces (
 created_by text PRIMARY KEY, payload jsonb NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK(jsonb_typeof(payload)='object')
);
ALTER TABLE respondo_crm.sample_workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE respondo_crm.sample_workspaces FORCE ROW LEVEL SECURITY;
REVOKE ALL ON respondo_crm.sample_workspaces FROM PUBLIC;
DROP POLICY IF EXISTS own_sample ON respondo_crm.sample_workspaces;
CREATE POLICY own_sample ON respondo_crm.sample_workspaces FOR ALL
 USING(created_by=nullif(current_setting('respondo.lead_actor',true),''))
 WITH CHECK(created_by=nullif(current_setting('respondo.lead_actor',true),''));
`;
export function makeSample(now=new Date()){
 const date=n=>datePlusDays(n,now), mark=r=>({...r,is_sample:true});
 const names=['Saarisilta','Aurinkolaatikko','Jokivarren Kanto','Turun Muuttomajakka','Kaarinan Kuljetuskupla','Pakkauspolku','Sataman Muuttopilvi','Muuttokipinä'];
 const stages=['new','new','contacted','contacted','qualified','proposal_sent','closed_won','closed_lost'];
 const weaknesses=['No online intake form','No clear price guidance','No after-hours answers','No multilingual FAQ','Quote requests lack addresses and floor details','No photo intake','Manual quote requests','Existing provider contract'];
 const leads=names.map((name,i)=>mark({id:'sample-lead-'+i,company:'SAMPLE – '+name+' (fictional)',location:'Turku',niche:'Moving services',pipeline_stage:stages[i],email:'contact@sample-'+i+'.example',website:'https://sample-'+i+'.example',phone:'+358 00 000 000'+i,current_site_weaknesses:weaknesses[i],next_action_date:[date(1),date(2),date(-2),date(2),date(-1),date(1),null,null][i],next_action:['First contact','First contact','Follow up','Follow up','Build promised demo','Review proposal','Start setup','None'][i],demo_status:i===4?'demo_promised':i===5?'demo_built':i===6?'demo_presented':'not_offered',demo_promised_date:i===4?date(-3):null,demo_url:i===5?'https://demo.sample-5.example':null,quoted_price:i===5?250:i===6?200:null,loss_reason:i===7?'Existing vendor contract':null,notes:'SAMPLE – fictional data. Potential time savings are estimates, not guarantees.'}));
 const projects=[mark({id:'sample-project-0',client_name:leads[5].company,project_phase:'onboarding',subscription_plan:'monthly',deal_value:250,trial_days:7,price_includes_vat:true,estimated_net_ex_vat:199.20,estimated_setup_cost:30,estimated_commission:50,estimated_margin_ex_vat:119.20,deadline:date(3),notes:'SAMPLE – estimate; indexing pending, setup instructions not sent.'}),mark({id:'sample-project-1',client_name:leads[6].company,project_phase:'qa',subscription_plan:'annual',deal_value:200,trial_days:7,price_includes_vat:true,assigned_developer:'Sample specialist',site_url:'https://preview.sample-6.example',deadline:date(-1),notes:'SAMPLE – indexed and branded; preview ready.'})];
 return {date:todayISO(now),leads,projects,qa:[mark({project_id:projects[1].id,client_name:projects[1].client_name,items_passed:8,items_failed:4,qa_status:'in_progress',fixes_required:['Verify mobile attachment intake and lead delivery','Confirm human handoff and client acceptance'],checked_date:date(-1)})],call_logs:[2,4,5].map((i,n)=>mark({company:leads[i].company,called_date:date(-n-1),outcome:['call_back','interested','meeting_booked'][n],notes:'SAMPLE – fictional call'})),objections:[mark({objection:'Too expensive',answer:'Compare current manual intake time and actual cost before deciding.'}),mark({objection:'We already have a contact form',answer:'Test whether structured conversational intake saves time without replacing the form.'})],testimonials:[mark({client_name:'SAMPLE – fictional customer',quote:'The example summary was easier to review.',notes:'Internal training only. Never publish as a genuine testimonial.'})],offers:[mark({name:'SAMPLE – Respondo AI subscription',price:250,annual_monthly_price:200,included:['Demo included','7-day trial €0','Indexing','Customization','FI/SV/EN'],optional_setup:199})]};
}
export const sampleCount=p=>p?['leads','projects','qa','call_logs','objections','testimonials','offers'].reduce((n,k)=>n+(p[k]?.length??0),0):0;
export function mountSampleRoutes(api,pool){
 const run=fn=>async(req,res,next)=>{try{await fn(req,res);}catch(e){next(e);}};
 api.get('/sample-data',run(async(req,res)=>{const payload=await withLeadActor(pool,req.sales,async(c,who)=>(await c.query('SELECT payload FROM respondo_crm.sample_workspaces WHERE created_by=$1',[who.id])).rows[0]?.payload??null);res.json({payload,count:sampleCount(payload)});}));
 api.post('/sample-data',run(async(req,res)=>{const payload=await withLeadActor(pool,req.sales,async(c,who)=>{await c.query('INSERT INTO respondo_crm.sample_workspaces(created_by,payload) VALUES($1,$2::jsonb) ON CONFLICT(created_by) DO NOTHING',[who.id,JSON.stringify(makeSample())]);return (await c.query('SELECT payload FROM respondo_crm.sample_workspaces WHERE created_by=$1',[who.id])).rows[0].payload;});res.json({payload,count:sampleCount(payload)});}));
 api.delete('/sample-data',run(async(req,res)=>{if(req.body?.confirmed!==true)return res.status(400).json({error:'Confirm removal of sample data.'});const payload=await withLeadActor(pool,req.sales,async(c,who)=>(await c.query('DELETE FROM respondo_crm.sample_workspaces WHERE created_by=$1 RETURNING payload',[who.id])).rows[0]?.payload??null);res.json({payload:null,count:0,deleted:sampleCount(payload)});}));
}
