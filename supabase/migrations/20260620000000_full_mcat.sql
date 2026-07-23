-- Full MCAT Practice Test: attempts and per-question answers

CREATE TABLE mcat_attempts (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status              text NOT NULL DEFAULT 'in_progress'
    CHECK (status IN ('in_progress', 'completed', 'abandoned')),

  -- Section scores (MCAT scale 118-132 each)
  cp_score            integer,
  cars_score          integer,
  bb_score            integer,
  ps_score            integer,
  total_score         integer,

  -- Raw correct counts
  cp_correct          integer DEFAULT 0,
  cars_correct        integer DEFAULT 0,
  bb_correct          integer DEFAULT 0,
  ps_correct          integer DEFAULT 0,

  -- Current position (for resuming)
  current_section     text NOT NULL DEFAULT 'cp'
    CHECK (current_section IN ('cp', 'cars', 'bb', 'ps', 'done')),
  current_question    integer NOT NULL DEFAULT 0,

  -- Timing (seconds elapsed per section)
  cp_time_seconds     integer DEFAULT 0,
  cars_time_seconds   integer DEFAULT 0,
  bb_time_seconds     integer DEFAULT 0,
  ps_time_seconds     integer DEFAULT 0,

  started_at          timestamptz NOT NULL DEFAULT now(),
  completed_at        timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_mcat_attempts_user ON mcat_attempts(user_id);
CREATE INDEX idx_mcat_attempts_user_status ON mcat_attempts(user_id, status);

CREATE TABLE mcat_answers (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id        uuid NOT NULL REFERENCES mcat_attempts(id) ON DELETE CASCADE,
  problem_id        uuid NOT NULL REFERENCES problems(id) ON DELETE CASCADE,
  section           text NOT NULL CHECK (section IN ('cp', 'cars', 'bb', 'ps')),
  order_index       integer NOT NULL,
  selected_option   integer,
  is_correct        boolean,
  response_time_ms  integer,
  answered_at       timestamptz,
  CONSTRAINT mcat_answers_unique UNIQUE (attempt_id, section, order_index)
);

CREATE INDEX idx_mcat_answers_attempt ON mcat_answers(attempt_id);

-- RLS
ALTER TABLE mcat_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE mcat_answers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users own attempts" ON mcat_attempts FOR ALL
  USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users own answers" ON mcat_answers FOR ALL
  USING (attempt_id IN (SELECT id FROM mcat_attempts WHERE user_id::text = auth.uid()::text));
