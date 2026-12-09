// Automatic outreach persistence. All actor identifiers are server-derived.
const actor="nullif(current_setting('respondo.lead_actor',true),'')";
const scope="(created_by="+actor+" OR ("+actor+" IS NOT NULL AND current_setting('respondo.lead_admin',true)='true'))";
const tables=['bulk_jobs','bulk_leads','outreach_emails','outreach_settings'];
const policies=tables.map(t=>`
ALTER TABLE respondo_crm.${t} ENABLE ROW LEVEL SECURITY;
ALTER TABLE respondo_crm.${t} FORCE ROW LEVEL SECURITY;
REVOKE ALL ON respondo_crm.${t} FROM PUBLIC;
DROP POLICY IF EXISTS outreach_read ON respondo_crm.${t};
DROP POLICY IF EXISTS outreach_insert ON respondo_crm.${t};
DROP POLICY IF EXISTS outreach_update ON respondo_crm.${t};
DROP POLICY IF EXISTS outreach_delete ON respondo_crm.${t};
CREATE POLICY outreach_read ON respondo_crm.${t} FOR SELECT USING (${scope});
CREATE POLICY outreach_insert ON respondo_crm.${t} FOR INSERT WITH CHECK (created_by=${actor});
CREATE POLICY outreach_update ON respondo_crm.${t} FOR UPDATE USING (${scope}) WITH CHECK (${scope});
CREATE POLICY outreach_delete ON respondo_crm.${t} FOR DELETE USING (${scope});
DROP TRIGGER IF EXISTS outreach_owner_guard ON respondo_crm.${t};
CREATE TRIGGER outreach_owner_guard BEFORE UPDATE ON respondo_crm.${t}
 FOR EACH ROW EXECUTE FUNCTION respondo_crm.lead_update_guard();
`).join('\n');
export const automaticOutreachSql=`
ALTER TABLE respondo_crm.leads ADD COLUMN IF NOT EXISTS email_status text NOT NULL DEFAULT 'none' CHECK(email_status IN ('none','found','not_found'));
ALTER TABLE respondo_crm.leads ADD COLUMN IF NOT EXISTS reviews jsonb NOT NULL DEFAULT '[]'::jsonb CHECK(jsonb_typeof(reviews)='array');
ALTER TABLE respondo_crm.leads ADD COLUMN IF NOT EXISTS lead_score integer CHECK(lead_score BETWEEN 0 AND 100);
ALTER TABLE respondo_crm.leads ADD COLUMN IF NOT EXISTS demo_slug text CHECK(demo_slug ~ '^[a-z0-9][a-z0-9-]{0,99}$');
ALTER TABLE respondo_crm.leads ADD COLUMN IF NOT EXISTS sequence_status text NOT NULL DEFAULT 'not_enrolled' CHECK(sequence_status IN ('not_enrolled','drafted','sent','replied'));
ALTER TABLE respondo_crm.leads ADD COLUMN IF NOT EXISTS sequence_step integer NOT NULL DEFAULT 0 CHECK(sequence_step>=0);
CREATE UNIQUE INDEX IF NOT EXISTS sales_demo_slug_unique ON respondo_crm.leads(demo_slug) WHERE demo_slug IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS sales_lead_owner_id_unique ON respondo_crm.leads(created_by,id);
CREATE TABLE IF NOT EXISTS respondo_crm.bulk_jobs (
 id uuid PRIMARY KEY, created_by text NOT NULL CHECK(btrim(created_by)<>''), name text NOT NULL CHECK(btrim(name)<>''),
 niches text[] NOT NULL DEFAULT '{}', cities text[] NOT NULL DEFAULT '{}',
 queries jsonb NOT NULL DEFAULT '{"items":[]}'::jsonb CHECK(jsonb_typeof(queries)='object' AND queries ? 'items' AND jsonb_typeof(queries->'items')='array'),
 total_queries integer NOT NULL DEFAULT 0 CHECK(total_queries>=0),
 completed_queries integer NOT NULL DEFAULT 0 CHECK(completed_queries>=0),
 failed_queries integer NOT NULL DEFAULT 0 CHECK(failed_queries>=0),
 status text NOT NULL DEFAULT 'queued' CHECK(status IN ('queued','running','paused','completed','cancelled')),
 raw_count integer NOT NULL DEFAULT 0 CHECK(raw_count>=0),
 unique_count integer NOT NULL DEFAULT 0 CHECK(unique_count>=0),
 qualified_count integer NOT NULL DEFAULT 0 CHECK(qualified_count>=0),
 filters jsonb NOT NULL DEFAULT '{"website_missing":false,"phone_exists":true,"min_reviews":0,"min_rating":0,"max_reviews":null}'::jsonb CHECK(jsonb_typeof(filters)='object'),
 last_error text, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(created_by,id), CHECK(completed_queries+failed_queries<=total_queries), CHECK(qualified_count<=unique_count AND unique_count<=raw_count)
);
CREATE TABLE IF NOT EXISTS respondo_crm.bulk_leads (
 id uuid PRIMARY KEY, created_by text NOT NULL CHECK(btrim(created_by)<>''), job_id uuid,
 business_name text NOT NULL CHECK(btrim(business_name)<>''), category text, niche text, city text, address text, phone text, website text,
 rating numeric(3,2) CHECK(rating BETWEEN 0 AND 5), review_count integer CHECK(review_count>=0),
 business_status text, is_qualified boolean NOT NULL DEFAULT false, search_query text, lead_score integer CHECK(lead_score BETWEEN 0 AND 100),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(created_by,job_id) REFERENCES respondo_crm.bulk_jobs(created_by,id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS respondo_crm.outreach_emails (
 id uuid PRIMARY KEY, created_by text NOT NULL CHECK(btrim(created_by)<>''), lead_id uuid NOT NULL,
 company text NOT NULL, to_email text NOT NULL, subject text NOT NULL, body text NOT NULL, html_body text,
 gmail_message_id text, status text NOT NULL DEFAULT 'draft_ready' CHECK(status IN ('draft_ready','sent','replied','error')),
 demo_url text, error text, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(created_by,lead_id) REFERENCES respondo_crm.leads(created_by,id) ON DELETE RESTRICT
);
CREATE TABLE IF NOT EXISTS respondo_crm.outreach_settings (
 created_by text PRIMARY KEY CHECK(btrim(created_by)<>''), sender_name text NOT NULL DEFAULT '',
 sender_email text NOT NULL DEFAULT '', agency_name text NOT NULL DEFAULT 'Respondo AI',
 signature text NOT NULL DEFAULT '', business_details text NOT NULL DEFAULT '',
 language text NOT NULL DEFAULT 'fi' CHECK(language IN ('fi','sv','en')),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bulk_jobs_owner_status ON respondo_crm.bulk_jobs(created_by,status,updated_at);
CREATE INDEX IF NOT EXISTS bulk_leads_owner_job ON respondo_crm.bulk_leads(created_by,job_id,is_qualified);
CREATE INDEX IF NOT EXISTS outreach_emails_owner_lead ON respondo_crm.outreach_emails(created_by,lead_id,created_at);
${policies}
`;
export function outreachPipelineStage(lead){
 if(lead.pipeline_stage==='closed_won')return 'won';
 if(lead.pipeline_stage==='closed_lost')return 'lost';
 if(lead.sequence_status==='replied'||['qualified','proposal_sent','negotiation'].includes(lead.pipeline_stage))return 'replied';
 return lead.pipeline_stage==='contacted'||lead.sequence_status==='sent'?'contacted':'new';
}
