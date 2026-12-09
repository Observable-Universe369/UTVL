
import { neon } from "@neondatabase/serverless";

export async function fetchVideosFromNeon(env, options = {}) {
  if (!env.DATABASE_URL) {
    throw new Error("Neon DATABASE_URL configuration is missing");
  }

  const limit = Number(options.limit ?? 20);

  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    throw new Error("Invalid video limit");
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

  return videos;
}

export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders
      });
    }

    const url = new URL(request.url);

    if (url.pathname !== "/api/videos") {
      return Response.json(
        { success: false, error: "Not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    if (request.method !== "GET") {
      return Response.json(
        { success: false, error: "Method not allowed" },
        { status: 405, headers: corsHeaders }
      );
    }

    const requestedLimit = Number.parseInt(
      url.searchParams.get("limit") || "20",
      10
    );

    const limit = Math.min(
      50,
      Math.max(1, Number.isFinite(requestedLimit) ? requestedLimit : 20)
    );

    try {
      const videos = await fetchVideosFromNeon(env, { limit });

      return Response.json(
        {
          success: true,
          service: "UT-VL Feed Worker",
          count: videos.length,
          videos
        },
        {
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
            "Cache-Control": "public, max-age=60"
          }
        }
      );
    } catch (error) {
      console.error("Neon feed error:", error);

      return Response.json(
        {
          success: false,
          error: "Unable to retrieve videos"
        },
        {
          status: 503,
          headers: corsHeaders
        }
      );
    }
  }
};

  
