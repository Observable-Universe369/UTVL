
export function getAllowedOrigins(env) {
  return (env.ALLOWED_ORIGINS || "")
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean);
}

export function isOriginAllowed(request, env) {
  const origin = request.headers.get("Origin");

  // Permit non-browser requests without an Origin header.
  if (!origin) return true;

  return getAllowedOrigins(env).includes(origin);
}

export function corsHeaders(request, env) {
  const origin = request.headers.get("Origin");
  const allowedOrigins = getAllowedOrigins(env);

  const headers = {
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Vary": "Origin"
  };

  if (origin && allowedOrigins.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

export function jsonResponse(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
      ...headers
    }
  });
}

export function handleOptions(request, env) {
  if (!isOriginAllowed(request, env)) {
    return jsonResponse(
      { success: false, error: "Origin not allowed" },
      403
    );
  }

  return new Response(null, {
    status: 204,
    headers: corsHeaders(request, env)
  });
}

