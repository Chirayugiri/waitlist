-- Migration: 001_create_waitlist.sql
-- Target: Supabase PostgreSQL
--
-- Run this script in your Supabase SQL Editor.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS waitlist (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(255) NOT NULL,
    instagram_handle VARCHAR(64) NOT NULL,
    whatsapp_number VARCHAR(32) NOT NULL,
    waist_size_inches INTEGER,
    desired_items JSONB NOT NULL,
    drop_consent BOOLEAN NOT NULL DEFAULT TRUE,
    status VARCHAR(32) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT uq_waitlist_email UNIQUE (email),
    CONSTRAINT ck_waitlist_status CHECK (status IN ('pending', 'invited', 'joined', 'unsubscribed')),
    CONSTRAINT ck_waitlist_full_name_nonempty CHECK (char_length(btrim(full_name)) >= 2),
    CONSTRAINT ck_waitlist_email_lowercase CHECK (email = lower(email)),
    CONSTRAINT ck_waitlist_waist_size_range CHECK (waist_size_inches IS NULL OR waist_size_inches IN (26, 28, 30, 32, 34, 36)),
    CONSTRAINT ck_waitlist_desired_items_array CHECK (jsonb_typeof(desired_items) = 'array' AND jsonb_array_length(desired_items) >= 1)
);

-- Fast lookups and case-insensitive uniqueness protection under concurrent writes
CREATE UNIQUE INDEX IF NOT EXISTS uq_waitlist_email_lower ON waitlist (lower(email));
CREATE INDEX IF NOT EXISTS ix_waitlist_email ON waitlist (email);
CREATE INDEX IF NOT EXISTS ix_waitlist_created_at ON waitlist (created_at DESC);

-- Supabase Security Best Practice:
-- Enable Row Level Security (RLS) so the anon/public PostgREST API cannot read or mutate
-- waitlist entries directly. The FastAPI backend connects via the privileged database role.
ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;
