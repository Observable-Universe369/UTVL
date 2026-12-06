
export async function fetchVideosFromSupabase(env, options = {}) {
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
    throw new Error("Supabase configuration is missing");
  }

  const endpoint = new URL(
    `${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/utility_videos`
  );

  endpoint.searchParams.set(
    "select",
    options.select ||
      "video_id,source,title,description,thumbnail_url,channel_name,category,duration_seconds"
  );

  endpoint.searchParams.set("approved", "eq.true");

  const limit = Number(options.limit ?? 20);

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new Error("Invalid video limit");
  }

  endpoint.searchParams.set("limit", String(limit));
  endpoint.searchParams.set(
    "order",
    options.order || "updated_at.desc"
  );

  const response = await fetch(endpoint.toString(), {
    method: "GET",
    headers: {
      apikey: env.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${env.SUPABASE_ANON_KEY}`,
      Accept: "application/json"
    },
    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(
      `Supabase HTTP ${response.status}: ${error}`
    );
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("Invalid Supabase response");
  }

  return data;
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

    if (url.pathname !== "/api/videos" || request.method !== "GET") {
      return Response.json(
        { error: "Not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    try {
      const videos = await fetchVideosFromSupabase(env);

      return Response.json(
        {
          success: true,
          count: videos.length,
          videos
        },
        {
          headers: {
            ...corsHeaders,
            "Cache-Control": "public, max-age=60"
          }
        }
      );
    } catch (error) {
      return Response.json(
        {
          success: false,
          error: "Unable to retrieve videos"
        },
        {
          status: 500,
          headers: corsHeaders
        }
      );
    }
  }
};
 
  
