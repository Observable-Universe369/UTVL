
import { getDatabase } from "../lib/database.js";

const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: HEADERS,
  });
}

function countryFlag(code) {
  if (!code || !/^[A-Z]{2}$/.test(code)) {
    return "🌐";
  }

  return String.fromCodePoint(
    ...[...code].map(
      (character) => 127397 + character.charCodeAt(0)
    )
  );
}

export async function handleCountryRoutes(request, env, url) {
  if (url.pathname !== "/api/v1/world/countries") {
    return json({ error: "Country route not found." }, 404);
  }

  if (request.method !== "GET") {
    return json({ error: "Method not allowed." }, 405);
  }

  try {
    const sql = getDatabase(env);

    const countries = await sql`
      SELECT
        country_code,
        country_name,
        total_members,
        total_creators,
        total_builders,
        verified_members,
        active_members_30d,
        total_video_events,
        total_watch_seconds,
        total_posts,
        total_comments,
        total_reactions,
        total_bookmarks
      FROM public.world_country_metrics
      ORDER BY
        total_members DESC,
        country_name ASC
    `;

    const totals = await sql`
      SELECT
        COUNT(*)::BIGINT AS registered_members,
        COUNT(*) FILTER (
          WHERE is_public = TRUE
        )::BIGINT AS public_members,
        COUNT(*) FILTER (
          WHERE is_creator = TRUE
        )::BIGINT AS creators,
        COUNT(*) FILTER (
          WHERE is_builder = TRUE
        )::BIGINT AS builders,
        COUNT(*) FILTER (
          WHERE is_verified = TRUE
        )::BIGINT AS verified_members
      FROM public.utvl_profiles
      WHERE account_status = 'active'
    `;

    const countryData = countries.map((country, index) => {
      const watchSeconds = Number(country.total_watch_seconds || 0);

      const impactActions =
        Number(country.total_video_events || 0) +
        Number(country.total_posts || 0) +
        Number(country.total_comments || 0) +
        Number(country.total_reactions || 0) +
        Number(country.total_bookmarks || 0);

      return {
        rank: index + 1,
        country_code: country.country_code,
        country_name: country.country_name,
        flag: countryFlag(country.country_code),

        members: Number(country.total_members),
        creators: Number(country.total_creators),
        builders: Number(country.total_builders),
        verified_members: Number(country.verified_members),
        active_members_30d: Number(country.active_members_30d),

        impact: {
          video_events: Number(country.total_video_events),
          watch_seconds: watchSeconds,
          watch_hours: Number((watchSeconds / 3600).toFixed(2)),
          posts: Number(country.total_posts),
          comments: Number(country.total_comments),
          reactions: Number(country.total_reactions),
          bookmarks: Number(country.total_bookmarks),
          recorded_actions: impactActions,
        },
      };
    });

    const global = totals[0];

    return json({
      success: true,

      dashboard: {
        name: "UT-VL Global Impact Dashboard",
        generated_at: new Date().toISOString(),
        data_status: "database_snapshot",
      },

      global: {
        registered_members: Number(global.registered_members),
        public_members: Number(global.public_members),
        creators: Number(global.creators),
        builders: Number(global.builders),
        verified_members: Number(global.verified_members),
        represented_countries: countryData.length,
      },

      countries: countryData,

      metadata: {
        active_period: "30 days",
        ranking: "total_members_descending",
        country_source: "ISO 3166-1 alpha-2",
        impact_definition:
          "Recorded video events, posts, comments, reactions and bookmarks.",
        flags: "Generated from ISO country codes.",
      },
    });
  } catch (error) {
    console.error("World country dashboard error:", error);

    return json({
      success: false,
      error: "Unable to retrieve country dashboard data.",
    }, 500);
  }
}
