
import { neon } from "@neondatabase/serverless";

const SERVICE_NAME = "UT-VL Feed Worker";
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;
const CACHE_TTL = 60;

export function parseLimit(value) {
  if (value === null) return DEFAULT_LIMIT;

  if (!/^\d+$/.test(value)) return null;

  const limit = Number(value);

  return Number.isSafeInteger(limit) &&
    limit >= 1 &&
    limit <= MAX_LIMIT
    ? limit
    : null;
}
function parseOptionalDuration(value) {
  if (value === null || value.trim() === "") {
    return null;
  }

  if (!/^\d+$/.test(value)) {
    return undefined;
  }

  const duration = Number(value);

  return Number.isSafeInteger(duration) &&
    duration >= 0 &&
    duration <= 86400
    ? duration
    : undefined;
}

function getAllowedOrigins(env) {
  return (env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      ...headers
    }
  });
}

function responseHeaders(origin, env) {
  const headers = {
    "Cache-Control": "no-store",
    "Vary": "Origin"
  };

  if (origin && getAllowedOrigins(env).includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

async function health(env, origin) {
  if (!env.DATABASE_URL) {
    return json({
      success: false,
      service: SERVICE_NAME,
      database: "not_configured"
    }, 503, responseHeaders(origin, env));
  }

  try {
    const sql = neon(env.DATABASE_URL);
    await sql`SELECT 1`;

    return json({
      success: true,
      service: SERVICE_NAME,
      status: "operational",
      database: "connected"
    }, 200, responseHeaders(origin, env));
  } catch {
    return json({
      success: false,
      service: SERVICE_NAME,
      database: "unavailable"
    }, 503, responseHeaders(origin, env));
  }
}

function createCacheKey(request, origin) {
  const url = new URL(request.url);

  url.searchParams.set(
    "__utvl_origin",
    origin || "native"
  );

  return new Request(url.toString());
}

async function getVideos(request, env, ctx, origin) {
  const url = new URL(request.url);
  const limit = parseLimit(url.searchParams.get("limit"));

  if (limit === null) {
    return json({
      success: false,
      error: "Invalid limit. Use a number between 1 and 50."
    }, 400, responseHeaders(origin, env));
  }

  if (!env.DATABASE_URL) {
    return json({
      success: false,
      error: "Service configuration error."
    }, 503, responseHeaders(origin, env));
  }

  const cache = globalThis.caches?.default;
  const cacheKey = cache
    ? createCacheKey(request, origin)
    : null;

  if (cache && cacheKey) {
    try {
      const cached = await cache.match(cacheKey);

      if (cached) {
        return cached;
      }
    } catch {
      // Cache failure must not interrupt feed delivery.
    }
  }

  try {
    const sql = neon(env.DATABASE_URL);

    const videos = await sql`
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
        save_count,
        useful_count,
        not_useful_count,
        discovered_at,
        updated_at
      FROM utility_videos
      WHERE approved = TRUE
      ORDER BY
        featured DESC,
        usefulness_score DESC,
        relevance_score DESC,
        quality_score DESC,
        published_at DESC
      LIMIT ${limit}
    `;

    const headers = {
      ...responseHeaders(origin, env),
      "Cache-Control": `public, max-age=${CACHE_TTL}`
    };

    const response = json({
      success: true,
      service: SERVICE_NAME,
      count: videos.length,
      videos
    }, 200, headers);

    if (cache && cacheKey) {
      ctx.waitUntil(
        cache.put(cacheKey, response.clone()).catch(() => {})
      );
    }

    return response;
  } catch {
    return json({
      success: false,
      error: "Unable to retrieve the video feed."
    }, 500, responseHeaders(origin, env));
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";

    const allowedOrigins = getAllowedOrigins(env);

    if (
      origin &&
      allowedOrigins.length > 0 &&
      !allowedOrigins.includes(origin)
    ) {
      return json({
        success: false,
        error: "Origin not allowed."
      }, 403);
    }

    const cors = responseHeaders(origin, env);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          ...cors,
          "Access-Control-Allow-Methods": "GET, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
          "Access-Control-Max-Age": "86400"
        }
      });
    }

    if (request.method !== "GET") {
      return json({
        success: false,
        error: "Method not allowed."
      }, 405, cors);
    }

    if (url.pathname === "/api/health") {
      return health(env, origin);
    }

    if (url.pathname === "/api/videos") {
      return getVideos(request, env, ctx, origin);
    }

    return json({
      success: false,
      error: "Route not found."
    }, 404, cors);
  }
};
