
export const outreachFlowSql = `
ALTER TABLE respondo_crm.leads ADD COLUMN IF NOT EXISTS email_source_url text;
ALTER TABLE respondo_crm.leads ADD COLUMN IF NOT EXISTS outreach_error text;
ALTER TABLE respondo_crm.leads ADD COLUMN IF NOT EXISTS outreach_state text NOT NULL DEFAULT 'idle' CHECK(outreach_state IN ('idle','queued','running','calling','drafted','error'));
ALTER TABLE respondo_crm.leads ADD COLUMN IF NOT EXISTS outreach_lease timestamptz;
ALTER TABLE respondo_crm.bulk_leads ADD COLUMN IF NOT EXISTS business_id text;
ALTER TABLE respondo_crm.bulk_leads ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE respondo_crm.bulk_leads ADD COLUMN IF NOT EXISTS imported_at timestamptz;
ALTER TABLE respondo_crm.bulk_jobs ADD COLUMN IF NOT EXISTS lease_until timestamptz;
CREATE UNIQUE INDEX IF NOT EXISTS bulk_owner_business ON respondo_crm.bulk_leads(created_by,business_id) WHERE business_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS outreach_first_draft ON respondo_crm.outreach_emails(created_by,lead_id);
CREATE INDEX IF NOT EXISTS outreach_queue_idx ON respondo_crm.leads(created_by,outreach_state,outreach_lease);
CREATE TABLE IF NOT EXISTS respondo_crm.public_outreach_demos(
 slug text PRIMARY KEY, created_by text NOT NULL, lead_id uuid NOT NULL UNIQUE,
 html text NOT NULL CHECK(octet_length(html)<200000),
 FOREIGN KEY(created_by,lead_id) REFERENCES respondo_crm.leads(created_by,id) ON DELETE CASCADE
);
ALTER TABLE respondo_crm.public_outreach_demos ENABLE ROW LEVEL SECURITY;
ALTER TABLE respondo_crm.public_outreach_demos FORCE ROW LEVEL SECURITY;
REVOKE ALL ON respondo_crm.public_outreach_demos FROM PUBLIC;
DROP POLICY IF EXISTS demo_owner ON respondo_crm.public_outreach_demos;
CREATE POLICY demo_owner ON respondo_crm.public_outreach_demos FOR ALL USING(created_by=nullif(current_setting('respondo.lead_actor',true),'')) WITH CHECK(created_by=nullif(current_setting('respondo.lead_actor',true),''));
DROP POLICY IF EXISTS demo_public_read ON respondo_crm.public_outreach_demos;
CREATE POLICY demo_public_read ON respondo_crm.public_outreach_demos FOR SELECT USING(slug=nullif(current_setting('respondo.public_demo_slug',true),''));
CREATE OR REPLACE FUNCTION respondo_crm.queue_automatic_outreach() RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, pg_temp AS $queue$
BEGIN
 IF TG_OP='INSERT' THEN
  IF NEW.website IS NOT NULL AND btrim(NEW.website)<>'' AND NEW.pipeline_stage='new' AND coalesce(NEW.touch_count,0)=0 THEN NEW.outreach_state='queued'; END IF;
 ELSE
  IF NEW.website IS DISTINCT FROM OLD.website AND NEW.website IS NOT NULL AND btrim(NEW.website)<>'' AND NEW.pipeline_stage='new' AND coalesce(NEW.touch_count,0)=0 AND OLD.sequence_status='not_enrolled' THEN NEW.outreach_state='queued'; NEW.outreach_lease=NULL; END IF;
 END IF;
 RETURN NEW;
END;
$queue$;
DROP TRIGGER IF EXISTS queue_automatic_outreach ON respondo_crm.leads;
CREATE TRIGGER queue_automatic_outreach BEFORE INSERT OR UPDATE OF website ON respondo_crm.leads FOR EACH ROW EXECUTE FUNCTION respondo_crm.queue_automatic_outreach();
`;
