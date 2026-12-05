
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "application/json",
      ...extra
    }
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: CORS_HEADERS
      });
    }

    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({
        service: "UT-VL Feed API",
        status: "operational"
      });
    }

    if (url.pathname !== "/api/videos" || request.method !== "GET") {
      return json({ error: "Not found" }, 404);
    }

    if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
      return json({ error: "Server configuration incomplete" }, 500);
    }

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(url.searchParams.get("limit") || "20", 10) || 20)
    );

    const cacheUrl = new URL(request.url);
    cacheUrl.search = `?limit=${limit}`;

    const cacheKey = new Request(cacheUrl.toString(), {
      method: "GET"
    });

    const cache = caches.default;

    try {
      const cached = await cache.match(cacheKey);

      if (cached) {
        return cached;
      }

      const supabaseUrl = env.SUPABASE_URL.replace(/\/+$/, "");

      const endpoint = new URL(
        `${supabaseUrl}/rest/v1/utility_videos`
      );

      endpoint.searchParams.set("select", "*");
      endpoint.searchParams.set("limit", String(limit));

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
          error: "Video catalogue request failed",
          status: upstream.status
        }, 502);
      }

      const videos = await upstream.json();

      const response = json({
        success: true,
        count: Array.isArray(videos) ? videos.length : 0,
        videos
      }, 200, {
        "Cache-Control": "public, max-age=60"
      });

      ctx.waitUntil(cache.put(cacheKey, response.clone()));

      return response;

    } catch (error) {
      return json({
        error: "Video feed temporarily unavailable"
      }, 503);
    }
  }
};
