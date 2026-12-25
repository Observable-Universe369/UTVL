
-- ============================================================
-- UT-VL WORLD RANKINGS
-- Migration: 001_world_profiles.sql
-- Purpose: Secure public identity and profile infrastructure
-- ============================================================

BEGIN;

-- 1. PUBLIC PROFILE TABLE

CREATE TABLE IF NOT EXISTS public.utvl_profiles (
    id UUID PRIMARY KEY
        REFERENCES auth.users(id) ON DELETE CASCADE,

    utvl_id TEXT NOT NULL UNIQUE,
    username TEXT NOT NULL UNIQUE,

    display_name TEXT NOT NULL,
    avatar_url TEXT,

    country_code TEXT,
    country_name TEXT,

    is_creator BOOLEAN NOT NULL DEFAULT FALSE,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,

    is_public BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT utvl_username_format
        CHECK (username ~ '^[a-z0-9_]{3,40}$'),

    CONSTRAINT utvl_display_name_length
        CHECK (
            char_length(trim(display_name))
            BETWEEN 1 AND 80
        ),

    CONSTRAINT utvl_country_code_format
        CHECK (
            country_code IS NULL
            OR country_code ~ '^[A-Z]{2}$'
        ),

    CONSTRAINT utvl_avatar_https
        CHECK (
            avatar_url IS NULL
            OR avatar_url ~ '^https://'
        )
);

-- 2. PERFORMANCE INDEXES

CREATE INDEX IF NOT EXISTS idx_utvl_profiles_country
ON public.utvl_profiles(country_code);

CREATE INDEX IF NOT EXISTS idx_utvl_profiles_creator
ON public.utvl_profiles(is_creator)
WHERE is_creator = TRUE;

CREATE INDEX IF NOT EXISTS idx_utvl_profiles_public
ON public.utvl_profiles(is_public)
WHERE is_public = TRUE;

-- 3. ROW LEVEL SECURITY

ALTER TABLE public.utvl_profiles
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.utvl_profiles
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.utvl_profiles
TO anon, authenticated;

-- Users may update only editable profile columns.
GRANT UPDATE (
    username,
    display_name,
    avatar_url,
    country_code,
    country_name,
    is_public
)
ON public.utvl_profiles
TO authenticated;

-- 4. PUBLIC PROFILE ACCESS POLICY

DROP POLICY IF EXISTS
"utvl_public_profile_read"
ON public.utvl_profiles;

CREATE POLICY "utvl_public_profile_read"
ON public.utvl_profiles
FOR SELECT
TO anon, authenticated
USING (
    is_public = TRUE
    OR id = (SELECT auth.uid())
);

-- 5. OWN PROFILE UPDATE POLICY

DROP POLICY IF EXISTS
"utvl_own_profile_update"
ON public.utvl_profiles;

CREATE POLICY "utvl_own_profile_update"
ON public.utvl_profiles
FOR UPDATE
TO authenticated
USING (
    id = (SELECT auth.uid())
)
WITH CHECK (
    id = (SELECT auth.uid())
);

-- 6. AUTOMATIC PROFILE CREATION

CREATE OR REPLACE FUNCTION
public.handle_new_utvl_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    generated_username TEXT;
    generated_utvl_id TEXT;
    generated_display_name TEXT;
    generated_avatar TEXT;
BEGIN

    generated_username :=
        'user_' ||
        REPLACE(NEW.id::TEXT, '-', '');

    generated_utvl_id :=
        'UTVL-' ||
        UPPER(REPLACE(NEW.id::TEXT, '-', ''));

    generated_display_name :=
        LEFT(
            COALESCE(
                NULLIF(
                    TRIM(NEW.raw_user_meta_data ->> 'full_name'),
                    ''
                ),
                NULLIF(
                    TRIM(NEW.raw_user_meta_data ->> 'name'),
                    ''
                ),
                'UT-VL User'
            ),
            80
        );

    generated_avatar :=
        COALESCE(
            NEW.raw_user_meta_data ->> 'avatar_url',
            NEW.raw_user_meta_data ->> 'picture'
        );

    INSERT INTO public.utvl_profiles (
        id,
        utvl_id,
        username,
        display_name,
        avatar_url
    )
    VALUES (
        NEW.id,
        generated_utvl_id,
        generated_username,
        generated_display_name,
        generated_avatar
    )
    ON CONFLICT (id) DO NOTHING;

    RETURN NEW;

END;
$$;

-- Prevent direct invocation by application clients.
REVOKE ALL ON FUNCTION
public.handle_new_utvl_profile()
FROM PUBLIC, anon, authenticated;

-- 7. AUTH REGISTRATION TRIGGER

DROP TRIGGER IF EXISTS
on_utvl_auth_user_created
ON auth.users;

CREATE TRIGGER on_utvl_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_utvl_profile();

-- 8. AUTOMATIC UPDATED_AT MANAGEMENT

CREATE OR REPLACE FUNCTION
public.update_utvl_profile_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at := pg_catalog.now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS
on_utvl_profile_updated
ON public.utvl_profiles;

CREATE TRIGGER on_utvl_profile_updated
BEFORE UPDATE ON public.utvl_profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_utvl_profile_timestamp();

-- 9. BACKFILL EXISTING AUTH USERS

INSERT INTO public.utvl_profiles (
    id,
    utvl_id,
    username,
    display_name,
    avatar_url
)
SELECT
    u.id,
    'UTVL-' || UPPER(REPLACE(u.id::TEXT, '-', '')),
    'user_' || REPLACE(u.id::TEXT, '-', ''),
    LEFT(
        COALESCE(
            NULLIF(TRIM(u.raw_user_meta_data ->> 'full_name'), ''),
            NULLIF(TRIM(u.raw_user_meta_data ->> 'name'), ''),
            'UT-VL User'
        ),
        80
    ),
    COALESCE(
        u.raw_user_meta_data ->> 'avatar_url',
        u.raw_user_meta_data ->> 'picture'
    )
FROM auth.users AS u
ON CONFLICT (id) DO NOTHING;

COMMIT;

-- ============================================================
-- END OF MIGRATION 001
-- ============================================================
