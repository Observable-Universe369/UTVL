
export async function fetchVideosFromSupabase(env, options = {}) {
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
    throw new Error("Supabase configuration is missing");
  }

  const baseUrl = env.SUPABASE_URL.replace(/\/+$/, "");

  const endpoint = new URL(
    `${baseUrl}/rest/v1/utility_videos`
  );

  endpoint.searchParams.set(
    "select",
    options.select || "id,title,description"
  );

  endpoint.searchParams.set(
    "limit",
    String(options.limit || 20)
  );

  if (options.order) {
    endpoint.searchParams.set("order", options.order);
  }

  const response = await fetch(endpoint.toString(), {
    method: "GET",
    headers: {
      "apikey": env.SUPABASE_ANON_KEY,
      "Authorization": `Bearer ${env.SUPABASE_ANON_KEY}`,
      "Accept": "application/json"
    },
    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    throw new Error(
      `Supabase request failed: HTTP ${response.status}`
    );
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("Invalid Supabase response");
  }

  return data;
}

