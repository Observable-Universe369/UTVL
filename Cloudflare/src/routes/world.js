
import { getDatabase } from "../lib/database.js";
import { authenticateRequest } from "../lib/auth.js";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: JSON_HEADERS,
  });
}

const VALID_TYPES = new Set(["users", "creators"]);
const VALID_PERIODS = new Set(["all-time", "monthly"]);

export async function handleWorldRoutes(request, env, url) {
  if (url.pathname !== "/api/v1/world/rankings") {
    return jsonResponse({ error: "World route not found." }, 404);
  }

  if (request.method !== "GET") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  try {
    const type = url.searchParams.get("type") || "users";
    const period = url.searchParams.get("period") || "all-time";
    const country = url.searchParams.get("country");

    const rawLimit = Number(url.searchParams.get("limit") || 20);
    const rawOffset = Number(url.searchParams.get("offset") || 0);

    if (!VALID_TYPES.has(type)) {
      return jsonResponse({ error: "Invalid ranking type." }, 400);
    }

    if (!VALID_PERIODS.has(period)) {
      return jsonResponse({ error: "Invalid ranking period." }, 400);
    }

    if (
      !Number.isInteger(rawLimit) ||
      rawLimit < 1 ||
      rawLimit > 100 ||
      !Number.isInteger(rawOffset) ||
      rawOffset < 0
    ) {
      return jsonResponse({ error: "Invalid pagination parameters." }, 400);
    }

    if (country && !/^[A-Z]{2}$/.test(country)) {
      return jsonResponse({ error: "Country must be a two-letter ISO code." }, 400);
    }

    const sql = getDatabase(env);

    // Ranking scores are intentionally zero until the verified
    // activity-scoring engine is implemented.
    const result = await sql`
      SELECT
        p.utvl_id,
        p.username,
        p.display_name,
        p.avatar_url,
        p.country_code,
        p.country_name,
        p.is_creator,
        p.is_verified,
        0::bigint AS ranking_score,
        ROW_NUMBER() OVER (
          ORDER BY p.created_at ASC, p.utvl_id ASC
        ) AS rank
      FROM public.utvl_profiles p
      WHERE
        p.is_public = TRUE
        AND p.account_status = 'active'
        AND (
          ${type === "creators"}
          AND p.is_creator = TRUE
          OR
          ${type === "users"}
        )
        AND (
          ${country === null}
          OR p.country_code = ${country}
        )
      ORDER BY p.created_at ASC, p.utvl_id ASC
      LIMIT ${rawLimit}
      OFFSET ${rawOffset}
    `;

    return jsonResponse({
      success: true,
      rankings: result,
      pagination: {
        limit: rawLimit,
        offset: rawOffset,
        returned: result.length,
      },
      filters: {
        type,
        period,
        country,
      },
      ranking_status: "activity_scoring_not_yet_enabled",
    });
  } catch {
    return jsonResponse(
      { error: "Unable to retrieve World Dashboard rankings." },
      500
    );
  }
}
