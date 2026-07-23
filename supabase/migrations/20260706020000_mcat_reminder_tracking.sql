ALTER TABLE users ADD COLUMN IF NOT EXISTS mcat_reminder_90d_sent_at timestamptz;
ALTER TABLE users ADD COLUMN IF NOT EXISTS mcat_reminder_30d_sent_at timestamptz;
ALTER TABLE users ADD COLUMN IF NOT EXISTS mcat_reminder_14d_sent_at timestamptz;
ALTER TABLE users ADD COLUMN IF NOT EXISTS mcat_reminder_last_daily_sent_date date;
ALTER TABLE users ADD COLUMN IF NOT EXISTS mcat_expired_prompt_dismissed_at timestamptz;
