-- passages table: stores MCAT-style passages shared across multiple questions
CREATE TABLE IF NOT EXISTS passages (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    passage_text TEXT NOT NULL,
    figures_json JSONB,                  -- optional markdown table data for Recharts rendering
    section      TEXT NOT NULL CHECK (section IN ('cp', 'cars', 'bb', 'ps')),
    subtopic_id  UUID REFERENCES subtopics(id) ON DELETE CASCADE,
    created_at   TIMESTAMPTZ DEFAULT now()
);

-- Link problems to their passage (NULL = standalone/discrete question)
ALTER TABLE problems
    ADD COLUMN IF NOT EXISTS passage_id UUID REFERENCES passages(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_passages_subtopic_id ON passages(subtopic_id);
CREATE INDEX IF NOT EXISTS idx_problems_passage_id  ON problems(passage_id);
