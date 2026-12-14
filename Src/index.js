
import { neon } from "@neondatabase/serverless";

const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 20;
const CACHE_SECONDS = 60;

function getCorsHeaders(origin, env) {
  const allowedOrigins = (env.ALLOWED_ORIGINS || "")
    .split(",")
    .map(value => value.trim())
    .filter(Boolean);

  const headers = {
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };

  // Native mobile requests may not include an Origin header.
  if (origin && allowedOrigins.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

function json(data, status, corsHeaders, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders
    }
  });
}

function getIntegerParam(value, fallback, minimum, maximum) {
  if (value === null || value.trim() === "") {
    return fallback;
  }

  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed)) {
    return fallback;
  }

  return Math.min(maximum, Math.max(minimum, parsed));
}

async function fetchVideosFromNeon(env, limit, offset) {
  if (!env.DATABASE_URL) {
    throw new Error("Database configuration is missing");
  }

  const sql = neon(env.DATABASE_URL);

  const rows = await sql`
    SELECT
      video_id,
      source,
      source_url,
      title,
      published_at,
      description,
      category,
      topics,
      language,
      channel_name,
      thumbnail_url,
      duration_seconds,
      usefulness_score,
      quality_score,
      relevance_score,
      approved,
      featured,
      updated_at
    FROM public.utility_videos
    WHERE approved = TRUE
    ORDER BY
      featured DESC,
      usefulness_score DESC,
      quality_score DESC,
      updated_at DESC
    LIMIT ${limit + 1}
    OFFSET ${offset}
  `;

  if (!Array.isArray(rows)) {
    throw new Error("Invalid database response");
  }

  const hasMore = rows.length > limit;
  const videos = rows.slice(0, limit);

  return {
    videos,
    hasMore
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    const cors = getCorsHeaders(origin, env);

    // Reject unconfigured website origins.
    // Native mobile requests without Origin remain permitted.
    if (origin && !cors["Access-Control-Allow-Origin"]) {
      return json(
        {
          success: false,
          error: "Origin not allowed"
        },
        403,
        cors
      );
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: cors
      });
    }

    if (request.method !== "GET") {
      return json(
        {
          success: false,
          error: "Method not allowed"
        },
        405,
        cors,
        { Allow: "GET, OPTIONS" }
      );
    }

    if (url.pathname === "/api/health") {
      return json(
        {
          success: true,
          service: "UT-VL Edge API",
          status: "operational"
        },
        200,
        cors,
        { "Cache-Control": "no-store" }
      );
    }

    if (url.pathname !== "/api/videos") {
      return json(
        {
          success: false,
          error: "Endpoint not found"
        },
        404,
        cors
      );
    }

    const limit = getIntegerParam(
      url.searchParams.get("limit"),
      DEFAULT_LIMIT,
      1,
      MAX_LIMIT
    );

    const offset = getIntegerParam(
      url.searchParams.get("offset"),
      0,
      0,
      1000000
    );

    try {
      const result = await fetchVideosFromNeon(
        env,
        limit,
        offset
      );

      return json(
        {
          success: true,
          service: "UT-VL Edge API",
          count: result.videos.length,
          pagination: {
            limit,
            offset,
            hasMore: result.hasMore,
            nextOffset: result.hasMore
              ? offset + result.videos.length
              : null
          },
          videos: result.videos
        },
        200,
        cors,
        {
          "Cache-Control": `public, max-age=${CACHE_SECONDS}`
        }
      );

    } catch (error) {
      console.error("UT-VL Edge API database error:", error);

      return json(
        {
          success: false,
          error: "Video feed temporarily unavailable"
        },
        503,
        cors,
        { "Cache-Control": "no-store" }
      );
    }
  }
};
