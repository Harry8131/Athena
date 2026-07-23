-- Drop orphaned SAT-era full-length test tables.
-- Superseded by mcat_attempts/mcat_answers (20260620000000_full_mcat.sql).
-- Verified zero references in src/ outside the auto-generated supabase.ts types.

DROP TABLE IF EXISTS full_sat_answers;
DROP TABLE IF EXISTS full_sat_attempts;
DROP TABLE IF EXISTS full_sat_test_problems;
DROP TABLE IF EXISTS full_sat_tests;
