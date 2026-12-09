# Automatic outreach CRM

Extend existing leads; preserve detailed pipeline via outreachPipelineStage. Bulk jobs, bulk leads, emails and owner-specific settings use forced RLS and immutable creators. Composite foreign keys prevent cross-owner links. Settings are initialized idempotently on first authenticated read. If the owner account has no verified email in its session, leave sender_email blank until explicitly configured. Existing website is required for Respondo qualification; website_missing defaults false. No mail sending or discovery worker is enabled by this migration.
