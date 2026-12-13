
import { neon } from "@neondatabase/serverless";

const SERVICE_NAME = "UT-VL Feed Worker";
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;
const CACHE_TTL = 60;

const VIDEO_COLUMNS = `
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
`;

export function parseLimit(value) {
  if (value === null) return DEFAULT_LIMIT;

  if (!/^\d+$/.test(value)) return null;

  const limit = Number(value);

  if (!Number.isSafeInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    return null;
  }

  return limit;
}

function allowedOrigins(env) {
  return (env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function isOriginAllowed(origin, env) {
  if (!origin) return true;

  return allowedOrigins(env).includes(origin);
}

function jsonResponse(data, status, origin, env) {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Vary": "Origin"
  };

  if (origin && isOriginAllowed(origin, env)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return new Response(JSON.stringify(data), {
    status,
    headers
  });
}

function cacheKeyFor(request, origin) {
  const url = new URL(request.url);

  // Keep cached responses separate for different browser origins.
  url.searchParams.set("__utvl_origin", origin || "native");

  return new Request(url.toString(), {
    method: "GET"
  });
}

async function getVideoFeed(request, env, ctx, origin) {
  const url = new URL(request.url);
  const limit = parseLimit(url.searchParams.get("limit"));

  if (limit === null) {
    return jsonResponse(
      {
        success: false,
        error: "Invalid limit. Use a number between 1 and 50."
      },
      400,
      origin,
      env
    );
  }

  if (!env.DATABASE_URL) {
    return jsonResponse(
      { success: false, error: "Service configuration error." },
      503,
      origin,
      env
    );
  }

  const cache = globalThis.caches?.default;
  const cacheKey = cache ? cacheKeyFor(request, origin) : null;

  if (cache && cacheKey) {
    try {
      const cached = await cache.match(cacheKey);

      if (cached) {
        return cached;
      }
    } catch {
      // Continue to Neon if cache lookup fails.
    }
  }

  try {
    const sql = neon(env.DATABASE_URL);

    const videos = await sql`
      SELECT ${sql.unsafe(VIDEO_COLUMNS)}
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

    const response = jsonResponse(
      {
        success: true,
        service: SERVICE_NAME,
        count: videos.length,
        videos
      },
      200,
      origin,
      env
    );

    if (cache && cacheKey) {
      const cacheableResponse = new Response(response.clone().body, {
        status: response.status,
        headers: {
          ...Object.fromEntries(response.headers),
          "Cache-Control": `public, max-age=${CACHE_TTL}`
        }
      });

      ctx.waitUntil(
        cache.put(cacheKey, cacheableResponse).catch(() => {})
      );
    }

    return response;
  } catch {
    return jsonResponse(
      {
        success: false,
        error: "Unable to retrieve the video feed."
      },
      500,
      origin,
      env
    );
  }
}

async function checkHealth(env, origin) {
  if (!env.DATABASE_URL) {
    return jsonResponse(
      {
        success: false,
        service: SERVICE_NAME,
        database: "not_configured"
      },
      503,
      origin,
      env
    );
  }

  try {
    const sql = neon(env.DATABASE_URL);
    await sql`SELECT 1`;

    return jsonResponse(
      {
        success: true,
        service: SERVICE_NAME,
        database: "connected"
      },
      200,
      origin,
      env
    );
  } catch {
    return jsonResponse(
      {
        success: false,
        service: SERVICE_NAME,
        database: "unavailable"
      },
      503,
      origin,
      env
    );
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";

    if (!isOriginAllowed(origin, env)) {
      return jsonResponse(
        { success: false, error: "Origin not allowed." },
        403,
        "",
        env
      );
    }

    if (request.method === "OPTIONS") {
      const headers = {
        "Access-Control-Allow-Methods": "GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
        "Access-Control-Max-Age": "86400",
        "Vary": "Origin"
      };

      if (origin) {
        headers["Access-Control-Allow-Origin"] = origin;
      }

      return new Response(null, { status: 204, headers });
    }

    if (request.method !== "GET") {
      return jsonResponse(
        { success: false, error: "Method not allowed." },
        405,
        origin,
        env
      );
    }

    if (url.pathname === "/api/health") {
      return checkHealth(env, origin);
    }

    if (url.pathname === "/api/videos") {
      return getVideoFeed(request, env, ctx, origin);
    }

    return jsonResponse(
      { success: false, error: "Route not found." },
      404,
      origin,
      env
    );
  }
};
