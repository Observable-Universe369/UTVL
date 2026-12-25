
import { createRemoteJWKSet, jwtVerify } from "jose";

/**
 * UT-VL Authentication
 *
 * Verifies Supabase access tokens using Supabase's public JWKS.
 * The authenticated user's UUID comes from the verified JWT `sub` claim.
 */

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const jwksCache = new Map();

function getJwks(supabaseUrl) {
  let jwks = jwksCache.get(supabaseUrl);

  if (!jwks) {
    const jwksUrl = new URL(
      "/auth/v1/.well-known/jwks.json",
      supabaseUrl
    );

    jwks = createRemoteJWKSet(jwksUrl);
    jwksCache.set(supabaseUrl, jwks);
  }

  return jwks;
}

export async function authenticateRequest(request, env) {
  if (!env.SUPABASE_URL) {
    throw new Error("Supabase authentication configuration is missing.");
  }

  const authorization = request.headers.get("Authorization");

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return null;
  }

  const token = authorization.slice(7).trim();

  if (!token) {
    return null;
  }

  try {
    const supabaseUrl = env.SUPABASE_URL.replace(/\/+$/, "");

    const { payload } = await jwtVerify(
      token,
      getJwks(supabaseUrl),
      {
        issuer: `${supabaseUrl}/auth/v1`,
        audience: "authenticated",
      }
    );

    if (
      typeof payload.sub !== "string" ||
      !UUID_PATTERN.test(payload.sub) ||
      payload.role !== "authenticated"
    ) {
      return null;
    }

    return {
      userId: payload.sub,
      email:
        typeof payload.email === "string"
          ? payload.email
          : null,
    };
  } catch {
    return null;
  }
}
