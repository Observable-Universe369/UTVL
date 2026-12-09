

import { neon } from "@neondatabase/serverless";

function getCorsHeaders(origin, env) {
  const allowed = (env.ALLOWED_ORIGINS || "")
    .split(",")
    .map(value => value.trim())
    .filter(Boolean);

  const headers = {
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Vary": "Origin"
  };

  // Native mobile requests may not send an Origin header.
  if (origin && allowed.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

function json(data, status, corsHeaders, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
      ...extra
    }
  });
}

async function fetchVideosFromNeon(env, limit = 20) {
  if (!env.DATABASE_URL) {
    throw new Error("Neon database configuration is missing");
  }

  const sql = neon(env.DATABASE_URL);

  const videos = await sql`
    SELECT
      video_id,
      source,
      title,
      description,
      thumbnail_url,
      channel_name,
      category,
      duration_seconds
    FROM public.utility_videos
    WHERE approved = TRUE
    ORDER BY updated_at DESC
    LIMIT ${limit}
  `;

  if (!Array.isArray(videos)) {
    throw new Error("Invalid Neon video catalogue response");
  }

  return videos;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    const cors = getCorsHeaders(origin, env);

    // Enforce configured website origins.
    // Native mobile requests without Origin are permitted.
    if (origin && !cors["Access-Control-Allow-Origin"]) {
      return json(
        { success: false, error: "Origin not allowed" },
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

    if (url.pathname === "/api/health") {
      if (request.method !== "GET") {
        return json(
          { success: false, error: "Method not allowed" },
          405,
          cors
        );
      }

      return json({
        success: true,
        service: "UT-VL Feed Worker",
        status: "operational"
      }, 200, cors);
    }

    if (url.pathname !== "/api/videos") {
      return json(
        { success: false, error: "Not found" },
        404,
        cors
      );
    }

    if (request.method !== "GET") {
      return json(
        { success: false, error: "Method not allowed" },
        405,
        cors
      );
    }

    const requestedLimit = Number.parseInt(
      url.searchParams.get("limit") || "20",
      10
    );

    const limit = Math.min(
      50,
      Math.max(
        1,
        Number.isFinite(requestedLimit) ? requestedLimit : 20
      )
    );

    try {
      const videos = await fetchVideosFromNeon(env, limit);

      return json({
        success: true,
        service: "UT-VL Feed Worker",
        count: videos.length,
        videos
      }, 200, cors, {
        "Cache-Control": "public, max-age=60"
      });

    } catch (error) {
      console.error("UT-VL Neon feed error:", error);

      return json({
        success: false,
        error: "Video feed temporarily unavailable"
      }, 503, cors);
    }
  }
};
