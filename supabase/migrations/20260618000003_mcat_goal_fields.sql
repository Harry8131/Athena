-- MCAT test date for goal setup screen
ALTER TABLE users ADD COLUMN IF NOT EXISTS mcat_test_date DATE;
