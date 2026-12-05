
const CACHE_TTL = 60;

export function createCacheKey(request, limit) {
  const url = new URL(request.url);

  url.search = `?limit=${limit}`;

  return new Request(url.toString(), {
    method: "GET"
  });
}

export async function getCached(cache, key) {
  return await cache.match(key);
}

export async function storeCached(cache, key, response, ctx) {
  const cachedResponse = new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: {
      ...Object.fromEntries(response.headers),
      "Cache-Control": `public, max-age=${CACHE_TTL}`
    }
  });

  ctx.waitUntil(
    cache.put(key, cachedResponse)
  );
}

export function invalidateCacheKey(cache, key) {
  return cache.delete(key);
}

