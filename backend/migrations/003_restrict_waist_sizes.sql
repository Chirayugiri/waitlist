-- Restrict waist sizes to the options offered by the waitlist form.
-- Run after 002_add_waist_size.sql on existing Supabase projects.

ALTER TABLE waitlist
    DROP CONSTRAINT IF EXISTS ck_waitlist_waist_size_range;

ALTER TABLE waitlist
    ADD CONSTRAINT ck_waitlist_waist_size_range
    CHECK (waist_size_inches IS NULL OR waist_size_inches IN (26, 28, 30, 32, 34, 36));
