-- Tutor character + voice preference (roaming AI tutor orb feature).
-- localStorage is the source of truth client-side; these columns mirror it
-- for cross-device sync.

ALTER TABLE user_preferences ADD COLUMN IF NOT EXISTS tutor_character_id text;
ALTER TABLE user_preferences ADD COLUMN IF NOT EXISTS tutor_voice_id text;
