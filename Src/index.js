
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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    const cors = getCorsHeaders(origin, env);

    // Enforce the configured website origin allowlist.
    // Requests without Origin are permitted for native mobile clients.
    if (
      origin &&
      !cors["Access-Control-Allow-Origin"]
    ) {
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

    if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
      return json(
        { success: false, error: "Server configuration incomplete" },
        503,
        cors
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
      const supabaseUrl = env.SUPABASE_URL.replace(/\/+$/, "");

      const endpoint = new URL(
        `${supabaseUrl}/rest/v1/utility_videos`
      );

      endpoint.searchParams.set("select", "*");
      endpoint.searchParams.set("approved", "eq.true");
      endpoint.searchParams.set("limit", String(limit));
      endpoint.searchParams.set("order", "updated_at.desc");

      const upstream = await fetch(endpoint.toString(), {
        method: "GET",
        headers: {
          "apikey": env.SUPABASE_ANON_KEY,
          "Authorization": `Bearer ${env.SUPABASE_ANON_KEY}`,
          "Accept": "application/json"
        },
        signal: AbortSignal.timeout(10000)
      });

      if (!upstream.ok) {
        return json({
          success: false,
          error: "Video catalogue request failed",
          upstream_status: upstream.status
        }, 502, cors);
      }

      const videos = await upstream.json();

      if (!Array.isArray(videos)) {
        return json({
          success: false,
          error: "Invalid video catalogue response"
        }, 502, cors);
      }

      return json({
        success: true,
        service: "UT-VL Feed Worker",
        count: videos.length,
        videos
      }, 200, cors, {
        "Cache-Control": "public, max-age=60"
      });

    } catch (error) {
      return json({
        success: false,
        error: "Video feed temporarily unavailable"
      }, 503, cors);
    }
  }
};
