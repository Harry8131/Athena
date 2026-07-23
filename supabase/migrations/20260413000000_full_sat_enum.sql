-- Full SAT practice test module: extend enums.
-- Split into its own migration because a newly added enum value cannot be
-- used (e.g. in a CHECK constraint) within the same transaction it was added in.

ALTER TYPE problem_source ADD VALUE IF NOT EXISTS 'full_sat';
ALTER TYPE session_source ADD VALUE IF NOT EXISTS 'full_sat';
