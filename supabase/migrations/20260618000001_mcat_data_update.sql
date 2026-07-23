-- Unique index for mcat problems
CREATE UNIQUE INDEX IF NOT EXISTS idx_problems_mcat_subtopic_order
ON problems(subtopic_id, order_index) WHERE source = 'mcat';

-- Update existing sat problems to mcat
UPDATE problems SET source = 'mcat'::problem_source WHERE source = 'sat';

-- Fix difficulty distribution: order_index < 10 should be easy
UPDATE problems
SET difficulty = 'easy', difficulty_level = 3
WHERE source = 'mcat' AND order_index < 10;
