
BEGIN;

CREATE TABLE IF NOT EXISTS public.utvl_profiles (
    -- Supabase Auth user UUID; supplied by the verified backend.
    id UUID PRIMARY KEY,

    -- Public UT-VL identity.
    utvl_id TEXT NOT NULL,
    username TEXT NOT NULL,
    display_name TEXT NOT NULL,

    -- Public profile information.
    avatar_url TEXT,
    bio TEXT,
    country_code VARCHAR(2),
    country_name TEXT,

    -- Account classification and trust.
    is_creator BOOLEAN NOT NULL DEFAULT FALSE,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    is_public BOOLEAN NOT NULL DEFAULT FALSE,

    -- Account lifecycle.
    account_status TEXT NOT NULL DEFAULT 'active',

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT utvl_profiles_username_format
        CHECK (
            username = LOWER(username)
            AND username ~ '^[a-z0-9_]{3,24}$'
        ),

    CONSTRAINT utvl_profiles_display_name_length
        CHECK (CHAR_LENGTH(display_name) BETWEEN 1 AND 60),

    CONSTRAINT utvl_profiles_country_code_format
        CHECK (
            country_code IS NULL
            OR country_code ~ '^[A-Z]{2}$'
        ),

    CONSTRAINT utvl_profiles_account_status
        CHECK (
            account_status IN ('active', 'suspended', 'deactivated')
        )
);

-- Every public UT-VL ID must be unique.
CREATE UNIQUE INDEX IF NOT EXISTS
    utvl_profiles_utvl_id_unique
ON public.utvl_profiles (utvl_id);

-- Usernames are unique regardless of letter case.
CREATE UNIQUE INDEX IF NOT EXISTS
    utvl_profiles_username_unique
ON public.utvl_profiles (LOWER(username));

-- Efficiently retrieve public profiles by country.
CREATE INDEX IF NOT EXISTS
    utvl_profiles_public_country_idx
ON public.utvl_profiles (country_code)
WHERE is_public = TRUE
  AND account_status = 'active';

-- Efficiently retrieve public creator profiles.
CREATE INDEX IF NOT EXISTS
    utvl_profiles_public_creators_idx
ON public.utvl_profiles (created_at DESC)
WHERE is_public = TRUE
  AND is_creator = TRUE
  AND account_status = 'active';

COMMENT ON TABLE public.utvl_profiles IS
    'UT-VL public profile records. Identity originates from verified Supabase Auth tokens; profile data is managed by the backend.';

COMMENT ON COLUMN public.utvl_profiles.id IS
    'Supabase Auth UUID. No foreign key to Supabase because this table lives in Neon.';

COMMENT ON COLUMN public.utvl_profiles.is_verified IS
    'Backend-controlled verification status. Never accept this value directly from a client.';

COMMENT ON COLUMN public.utvl_profiles.is_public IS
    'Controls whether the profile may appear on public UT-VL surfaces and leaderboards.';

COMMIT;
