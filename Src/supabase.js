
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

 
  
