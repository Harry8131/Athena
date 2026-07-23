-- Score history: tracks MCAT section scores after every daily quest

CREATE TABLE IF NOT EXISTS score_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  quest_date date NOT NULL,
  cp_score integer,
  cars_score integer,
  bb_score integer,
  ps_score integer,
  composite integer NOT NULL,
  correct_count integer NOT NULL DEFAULT 0,
  total_questions integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now() NOT NULL,
  CONSTRAINT score_history_user_date_unique UNIQUE(user_id, quest_date)
);

CREATE INDEX IF NOT EXISTS idx_score_history_user ON score_history(user_id);
CREATE INDEX IF NOT EXISTS idx_score_history_user_date ON score_history(user_id, quest_date DESC);

-- Update users table: change rw/math columns to 4 MCAT sections
ALTER TABLE users ADD COLUMN IF NOT EXISTS current_cp integer;
ALTER TABLE users ADD COLUMN IF NOT EXISTS current_cars integer;
ALTER TABLE users ADD COLUMN IF NOT EXISTS current_bb integer;
ALTER TABLE users ADD COLUMN IF NOT EXISTS current_ps integer;
