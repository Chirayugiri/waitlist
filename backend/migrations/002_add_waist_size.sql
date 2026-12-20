-- Add optional waist sizing for existing waitlist records.
-- New API submissions require an integer from 24 to 44 inches; existing rows
-- remain NULL because their measurements were never collected.

ALTER TABLE waitlist
    ADD COLUMN IF NOT EXISTS waist_size_inches INTEGER;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'ck_waitlist_waist_size_range'
          AND conrelid = 'waitlist'::regclass
    ) THEN
        ALTER TABLE waitlist
            ADD CONSTRAINT ck_waitlist_waist_size_range
            CHECK (waist_size_inches IS NULL OR waist_size_inches BETWEEN 24 AND 44);
    END IF;
END
$$;
