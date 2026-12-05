
import { fetchVideosFromSupabase } from "./supabase.js";

import {
  createCacheKey,
  getCached,
  storeCached
} from "./cache.js";

import { jsonResponse } from "./security.js";

export async function getVideoFeed(request, env, ctx) {
  const url = new URL(request.url);

  const requestedLimit = Number.parseInt(
    url.searchParams.get("limit") || "20",
    10
  );

  const limit = Number.isInteger(requestedLimit)
    ? Math.min(50, Math.max(1, requestedLimit))
    : 20;

  const cache = caches.default;
  const cacheKey = createCacheKey(request, limit);

  try {
    const cached = await getCached(cache, cacheKey);

    if (cached) {
      const headers = new Headers(cached.headers);
      headers.set("X-UTVL-Cache", "HIT");

      return new Response(cached.body, {
        status: cached.status,
        headers
      });
    }

    const videos = await fetchVideosFromSupabase(env, {
      limit
    });

    const response = jsonResponse({
      success: true,
      source: "supabase",
      count: videos.length,
      videos
    }, 200);

    const cacheResponse = new Response(response.body, {
      status: response.status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=60"
      }
    });

    ctx.waitUntil(
      storeCached(cache, cacheKey, cacheResponse, {
        waitUntil: promise => promise
      })
    );

    const headers = new Headers(response.headers);
    headers.set("X-UTVL-Cache", "MISS");

    return new Response(response.body, {
      status: response.status,
      headers
    });

  } catch (error) {
    console.error("UT-VL video feed error:", error);

    return jsonResponse({
      success: false,
      error: "Unable to retrieve video feed"
    }, 503);
  }
}

