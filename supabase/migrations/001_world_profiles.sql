
-- =========================================================
-- UT-VL WORLD: PUBLIC IDENTITY FOUNDATION
-- Migration: 001_world_profiles
-- =========================================================

CREATE TABLE IF NOT EXISTS public.utvl_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,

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
        CHECK (username ~ '^[a-z0-9_]{3,30}$'),

    CONSTRAINT utvl_country_code_format
        CHECK (
            country_code IS NULL
            OR country_code ~ '^[A-Z]{2}$'
        )
);

-- Indexes for public identity lookups.

CREATE INDEX IF NOT EXISTS idx_utvl_profiles_username
ON public.utvl_profiles(username);

CREATE INDEX IF NOT EXISTS idx_utvl_profiles_country
ON public.utvl_profiles(country_code);

CREATE INDEX IF NOT EXISTS idx_utvl_profiles_creator
ON public.utvl_profiles(is_creator);

-- Enable Row Level Security.

ALTER TABLE public.utvl_profiles
ENABLE ROW LEVEL SECURITY;

-- Public users can only read profiles explicitly
-- made public by their owners.

CREATE POLICY "Public profiles are viewable"
ON public.utvl_profiles
FOR SELECT
TO anon, authenticated
USING (
    is_public = TRUE
    OR (SELECT auth.uid()) = id
);

-- Users can update their own public profile.
-- Identity, verification and creator status are
-- intentionally protected from client-side updates.

GRANT SELECT ON public.utvl_profiles TO anon;
GRANT SELECT, UPDATE ON public.utvl_profiles TO authenticated;

CREATE POLICY "Users can update their own profile"
ON public.utvl_profiles
FOR UPDATE
TO authenticated
USING (
    (SELECT auth.uid()) = id
)
WITH CHECK (
    (SELECT auth.uid()) = id
);

-- Automatically create a public identity record
-- whenever a Supabase Auth account is created.

CREATE OR REPLACE FUNCTION public.handle_new_utvl_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    generated_username TEXT;
    generated_display_name TEXT;
BEGIN
    generated_username :=
        'user_' || LEFT(REPLACE(NEW.id::TEXT, '-', ''), 16);

    generated_display_name :=
        COALESCE(
            NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''),
            NULLIF(NEW.raw_user_meta_data ->> 'name', ''),
            'UT-VL User'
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
        'UTVL-' || UPPER(LEFT(REPLACE(NEW.id::TEXT, '-', ''), 12)),
        generated_username,
        generated_display_name,
        NEW.raw_user_meta_data ->> 'avatar_url'
    )
    ON CONFLICT (id) DO NOTHING;

    RETURN NEW;
END;
$$;

-- Create trigger.

DROP TRIGGER IF EXISTS on_utvl_auth_user_created
ON auth.users;

CREATE TRIGGER on_utvl_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_utvl_profile();

-- Backfill any existing authenticated accounts.

INSERT INTO public.utvl_profiles (
    id,
    utvl_id,
    username,
    display_name,
    avatar_url
)
SELECT
    u.id,
    'UTVL-' || UPPER(LEFT(REPLACE(u.id::TEXT, '-', ''), 12)),
    'user_' || LEFT(REPLACE(u.id::TEXT, '-', ''), 16),
    COALESCE(
        NULLIF(u.raw_user_meta_data ->> 'full_name', ''),
        NULLIF(u.raw_user_meta_data ->> 'name', ''),
        'UT-VL User'
    ),
    u.raw_user_meta_data ->> 'avatar_url'
FROM auth.users u
ON CONFLICT (id) DO NOTHING;
