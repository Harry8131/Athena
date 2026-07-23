-- MISSED/RESET flow: track whether user needs to acknowledge a missed session

ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_required boolean DEFAULT false NOT NULL;

-- Add proper status constraint to sessions (planned → completed or missed)
ALTER TABLE sessions DROP CONSTRAINT IF EXISTS sessions_status_check;
ALTER TABLE sessions ADD CONSTRAINT sessions_status_check
  CHECK (status IN ('planned', 'completed', 'missed'));
