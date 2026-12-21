// Optional marketing in the merchant's own widget, not email or tracking.
// The server stores only the tenant's message; browser opt-in is separate.
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const LANGS=['fi','sv','en'];
export function validateWidgetCampaign(p={}){
 if(p.confirm!==true||typeof p.enabled!=='boolean')throw new TypeError('Explicit confirmation required');
 const messages={};
 for(const l of LANGS){
  const value=typeof p.messages?.[l]==='string'?p.messages[l].trim():'';
  if(value.length>280||(p.enabled&&!value))throw new TypeError('Enter a message in all three languages (max 280 characters)');
  messages[l]=value;
 }
 return {enabled:p.enabled,messages};
}
export async function ensureWidgetCampaignSchema(db){
 await db.query(`CREATE TABLE IF NOT EXISTS public.respondo_widget_campaigns(
  tenant_id UUID PRIMARY KEY REFERENCES public.tenants(id) ON DELETE CASCADE,
  campaign_id UUID NOT NULL DEFAULT gen_random_uuid(),enabled BOOLEAN NOT NULL DEFAULT FALSE,
  messages JSONB NOT NULL DEFAULT '{}'::jsonb,
  ends_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
 await db.query('ALTER TABLE public.respondo_widget_campaigns ENABLE ROW LEVEL SECURITY');
 await db.query('REVOKE ALL PRIVILEGES ON TABLE public.respondo_widget_campaigns FROM PUBLIC');
 const r=await db.query("SELECT rolname FROM pg_roles WHERE rolname=ANY($1::text[])",[['anon','authenticated','service_role']]);
 for(const x of r.rows||[])if(['anon','authenticated','service_role'].includes(x.rolname))await db.query('REVOKE ALL PRIVILEGES ON TABLE public.respondo_widget_campaigns FROM '+x.rolname);
}
export async function widgetCampaignSettings(db,id){
 if(!UUID.test(id||''))throw new TypeError('Invalid workspace');
 const r=await db.query('SELECT campaign_id,enabled,messages,ends_at FROM respondo_widget_campaigns WHERE tenant_id=$1',[id]);
 const x=r.rows[0];
 return {enabled:x?.enabled===true,messages:Object.fromEntries(LANGS.map(l=>[l,typeof x?.messages?.[l]==='string'?x.messages[l]:''])),endsAt:x?.ends_at||null,campaignId:x?.campaign_id||null};
}
export async function saveWidgetCampaign(db,id,payload){
 if(!UUID.test(id||''))throw new TypeError('Invalid workspace');
 const x=validateWidgetCampaign(payload);
 await db.query(`INSERT INTO respondo_widget_campaigns(tenant_id,enabled,messages,ends_at)
 VALUES($1,$2,$3::jsonb,NOW()+INTERVAL '30 days')
 ON CONFLICT(tenant_id) DO UPDATE SET enabled=EXCLUDED.enabled,
 campaign_id=CASE WHEN EXCLUDED.messages IS DISTINCT FROM respondo_widget_campaigns.messages THEN gen_random_uuid() ELSE respondo_widget_campaigns.campaign_id END,
 ends_at=CASE WHEN EXCLUDED.enabled AND (NOT respondo_widget_campaigns.enabled OR EXCLUDED.messages IS DISTINCT FROM respondo_widget_campaigns.messages OR respondo_widget_campaigns.ends_at<=NOW()) THEN NOW()+INTERVAL '30 days' ELSE respondo_widget_campaigns.ends_at END,
 messages=EXCLUDED.messages,updated_at=NOW()`,[id,x.enabled,JSON.stringify(x.messages)]);
 return widgetCampaignSettings(db,id);
}
export async function publicWidgetCampaign(db,id){
 if(!UUID.test(id||''))return null;
 const r=await db.query('SELECT campaign_id,messages,ends_at FROM respondo_widget_campaigns WHERE tenant_id=$1 AND enabled=TRUE AND ends_at>NOW()',[id]);
 const x=r.rows[0];
 if(!x||!UUID.test(x.campaign_id)||!LANGS.every(l=>typeof x.messages?.[l]==='string'&&x.messages[l].length>0&&x.messages[l].length<=280))return null;
 return {id:x.campaign_id,messages:Object.fromEntries(LANGS.map(l=>[l,x.messages[l]])),endsAt:x.ends_at};
}
