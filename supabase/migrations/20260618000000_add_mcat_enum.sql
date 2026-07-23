-- Add 'mcat' to problem_source and session_source enums
ALTER TYPE problem_source ADD VALUE IF NOT EXISTS 'mcat';
ALTER TYPE session_source ADD VALUE IF NOT EXISTS 'mcat';
