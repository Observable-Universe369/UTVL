
BEGIN;

-- Add builder classification to public profiles.
ALTER TABLE public.utvl_profiles
ADD COLUMN IF NOT EXISTS is_builder BOOLEAN
NOT NULL DEFAULT FALSE;

-- Indexes for dashboard queries.
CREATE INDEX IF NOT EXISTS utvl_profiles_country_dashboard_idx
ON public.utvl_profiles (country_code)
WHERE account_status = 'active';

CREATE INDEX IF NOT EXISTS utvl_profiles_builder_dashboard_idx
ON public.utvl_profiles (country_code)
WHERE is_builder = TRUE
AND account_status = 'active';

-- Aggregate video activity per authenticated user.
CREATE OR REPLACE VIEW public.world_user_video_metrics AS
SELECT
    user_id,
    COUNT(*) AS video_events,
    COALESCE(SUM(watch_seconds), 0) AS watch_seconds,
    MAX(occurred_at) AS last_video_activity
FROM public.user_video_events
GROUP BY user_id;

-- Aggregate community activity per user.
CREATE OR REPLACE VIEW public.world_user_community_metrics AS
SELECT
    user_id,
    SUM(post_count)::BIGINT AS posts,
    SUM(comment_count)::BIGINT AS comments,
    SUM(reaction_count)::BIGINT AS reactions,
    SUM(bookmark_count)::BIGINT AS bookmarks,
    MAX(last_activity) AS last_community_activity
FROM (
    SELECT
        author_id AS user_id,
        COUNT(*) AS post_count,
        0::BIGINT AS comment_count,
        0::BIGINT AS reaction_count,
        0::BIGINT AS bookmark_count,
        MAX(created_at) AS last_activity
    FROM public.community_posts
    GROUP BY author_id

    UNION ALL

    SELECT
        author_id,
        0::BIGINT,
        COUNT(*),
        0::BIGINT,
        0::BIGINT,
        MAX(created_at)
    FROM public.community_comments
    GROUP BY author_id

    UNION ALL

    SELECT
        user_id,
        0::BIGINT,
        0::BIGINT,
        COUNT(*),
        0::BIGINT,
        MAX(created_at)
    FROM public.community_reactions
    GROUP BY user_id

    UNION ALL

    SELECT
        user_id,
        0::BIGINT,
        0::BIGINT,
        0::BIGINT,
        COUNT(*),
        MAX(created_at)
    FROM public.community_bookmarks
    GROUP BY user_id
) activity
GROUP BY user_id;

-- Country-level public dashboard metrics.
CREATE OR REPLACE VIEW public.world_country_metrics AS
SELECT
    COALESCE(country_code, 'UN') AS country_code,
    COALESCE(country_name, 'Unknown') AS country_name,

    COUNT(*)::BIGINT AS total_members,

    COUNT(*) FILTER (
        WHERE is_creator = TRUE
    )::BIGINT AS total_creators,

    COUNT(*) FILTER (
        WHERE is_builder = TRUE
    )::BIGINT AS total_builders,

    COUNT(*) FILTER (
        WHERE is_verified = TRUE
    )::BIGINT AS verified_members,

    COUNT(*) FILTER (
        WHERE GREATEST(
            COALESCE(v.last_video_activity, '-infinity'::timestamptz),
            COALESCE(c.last_community_activity, '-infinity'::timestamptz)
        ) >= NOW() - INTERVAL '30 days'
    )::BIGINT AS active_members_30d,

    COALESCE(SUM(v.video_events), 0)::BIGINT
        AS total_video_events,

    COALESCE(SUM(v.watch_seconds), 0)::DOUBLE PRECISION
        AS total_watch_seconds,

    COALESCE(SUM(c.posts), 0)::BIGINT
        AS total_posts,

    COALESCE(SUM(c.comments), 0)::BIGINT
        AS total_comments,

    COALESCE(SUM(c.reactions), 0)::BIGINT
        AS total_reactions,

    COALESCE(SUM(c.bookmarks), 0)::BIGINT
        AS total_bookmarks

FROM public.utvl_profiles p

LEFT JOIN public.world_user_video_metrics v
    ON v.user_id = p.id::text

LEFT JOIN public.world_user_community_metrics c
    ON c.user_id = p.id

WHERE
    p.account_status = 'active'
    AND p.is_public = TRUE
    AND p.country_code IS NOT NULL

GROUP BY
    p.country_code,
    p.country_name;

COMMIT;
