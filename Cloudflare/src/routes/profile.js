
import { authenticateRequest } from "../lib/auth.js";
import {
  createOrGetProfile,
  getMyProfile,
  getPublicProfile,
  updateMyProfile,
} from "../lib/profiles.js";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: JSON_HEADERS,
  });
}

async function readJson(request) {
  const contentType = request.headers.get("Content-Type") || "";

  if (!contentType.toLowerCase().includes("application/json")) {
    throw new Error("Content-Type must be application/json.");
  }

  const body = await request.text();

  if (body.length > 16_384) {
    throw new Error("Request body is too large.");
  }

  return JSON.parse(body);
}

function getErrorResponse(error) {
  if (error instanceof SyntaxError) {
    return jsonResponse({ error: "Invalid JSON body." }, 400);
  }

  if (error.message === "Content-Type must be application/json.") {
    return jsonResponse({ error: error.message }, 415);
  }

  if (error.message === "Request body is too large.") {
    return jsonResponse({ error: error.message }, 413);
  }

  if (error.code === "23505") {
    return jsonResponse(
      { error: "That username or profile identifier is already in use." },
      409
    );
  }

  if (
    error.message?.includes("Username") ||
    error.message?.includes("Display name") ||
    error.message?.includes("Country") ||
    error.message?.includes("Bio")
  ) {
    return jsonResponse({ error: error.message }, 400);
  }

  return jsonResponse(
    { error: "The profile service could not complete this request." },
    500
  );
}

export async function handleProfileRoutes(request, env, url) {
  const path = url.pathname;
  const method = request.method;

  try {
    // Create a profile if one does not exist, or return the existing profile.
    if (path === "/api/v1/profile/sync" && method === "POST") {
      const user = await authenticateRequest(request, env);

      if (!user) {
        return jsonResponse({ error: "Authentication required." }, 401);
      }

      const profile = await createOrGetProfile(env, user);

      return jsonResponse({
        success: true,
        profile,
      });
    }

    // Retrieve the authenticated user's profile.
    if (path === "/api/v1/profile/me" && method === "GET") {
      const user = await authenticateRequest(request, env);

      if (!user) {
        return jsonResponse({ error: "Authentication required." }, 401);
      }

      const profile = await getMyProfile(env, user.userId);

      if (!profile) {
        return jsonResponse({ error: "Profile not found." }, 404);
      }

      return jsonResponse({
        success: true,
        profile,
      });
    }

    // Update only the fields allowed by the profile service.
    if (path === "/api/v1/profile/me" && method === "PATCH") {
      const user = await authenticateRequest(request, env);

      if (!user) {
        return jsonResponse({ error: "Authentication required." }, 401);
      }

      const input = await readJson(request);

      if (!input || typeof input !== "object" || Array.isArray(input)) {
        return jsonResponse({ error: "A JSON object is required." }, 400);
      }

      const profile = await updateMyProfile(env, user.userId, input);

      if (!profile) {
        return jsonResponse({ error: "Profile not found." }, 404);
      }

      return jsonResponse({
        success: true,
        profile,
      });
    }

    // Public profile lookup. Only profiles marked public are returned.
    const publicProfileMatch = path.match(
      /^\/api\/v1\/profiles\/([^/]+)$/
    );

    if (publicProfileMatch && method === "GET") {
      let utvlId;

      try {
        utvlId = decodeURIComponent(publicProfileMatch[1]);
      } catch {
        return jsonResponse({ error: "Invalid profile identifier." }, 400);
      }

      const profile = await getPublicProfile(env, utvlId);

      if (!profile) {
        return jsonResponse({ error: "Public profile not found." }, 404);
      }

      return jsonResponse({
        success: true,
        profile,
      });
    }

    return jsonResponse({ error: "Profile route not found." }, 404);
  } catch (error) {
    return getErrorResponse(error);
  }
}
