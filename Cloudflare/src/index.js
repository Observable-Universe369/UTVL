
import { neon } from "@neondatabase/serverless";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function response(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: JSON_HEADERS,
  });
}

function getDatabase(env) {
  if (!env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured.");
  }
  return neon(env.DATABASE_URL);
}

async function authenticate(request, env) {
  const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");

  if (!token || !env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
    return null;
  }

  const result = await fetch(
    `${env.SUPABASE_URL}/auth/v1/user`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: env.SUPABASE_ANON_KEY,
      },
    }
  );

  if (!result.ok) return null;

  const user = await result.json();
  return user?.id ? user : null;
}

async function handleCommunity(request, env, url) {
  const db = getDatabase(env);
  const method = request.method;
  const user = await authenticate(request, env);

  if (!user) {
    return response({ error: "Authentication required." }, 401);
  }

  if (url.pathname === "/api/community/posts" && method === "GET") {
    const posts = await db`
      SELECT
        p.id,
        p.user_id,
        p.content,
        p.created_at,
        p.updated_at,
        COALESCE(profiles.username, 'UT-VL User') AS username,
        COALESCE(profiles.display_name, 'UT-VL User') AS display_name
      FROM community_posts p
      LEFT JOIN world_profiles profiles
        ON profiles.id = p.user_id
      ORDER BY p.created_at DESC
      LIMIT 100
    `;

    return response({ posts });
  }

  if (url.pathname === "/api/community/posts" && method === "POST") {
    const body = await request.json();
    const content = String(body.content || "").trim();

    if (!content || content.length > 10000) {
      return response({ error: "Invalid post content." }, 400);
    }

    const posts = await db`
      INSERT INTO community_posts (user_id, content)
      VALUES (${user.id}, ${content})
      RETURNING *
    `;

    return response({ post: posts[0] }, 201);
  }

  const match = url.pathname.match(
    /^\/api\/community\/posts\/([^/]+)$/
  );

  if (match && method === "PATCH") {
    const body = await request.json();
    const content = String(body.content || "").trim();

    if (!content || content.length > 10000) {
      return response({ error: "Invalid post content." }, 400);
    }

    const posts = await db`
      UPDATE community_posts
      SET content = ${content}
      WHERE id = ${match[1]}
        AND user_id = ${user.id}
      RETURNING *
    `;

    return posts.length
      ? response({ post: posts[0] })
      : response({ error: "Post not found." }, 404);
  }

  if (match && method === "DELETE") {
    const posts = await db`
      DELETE FROM community_posts
      WHERE id = ${match[1]}
        AND user_id = ${user.id}
      RETURNING id
    `;

    return posts.length
      ? response({ success: true })
      : response({ error: "Post not found." }, 404);
  }

  return response({ error: "Community route not found." }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: JSON_HEADERS,
      });
    }

    try {
      if (url.pathname === "/api/health" && request.method === "GET") {
        return response({
          service: "UT-VL API",
          status: "online",
        });
      }

      if (url.pathname.startsWith("/api/community/")) {
        return await handleCommunity(request, env, url);
      }

      return response({ error: "Route not found." }, 404);
    } catch (error) {
      console.error("UT-VL API error:", error);
      return response({ error: "Internal server error." }, 500);
    }
  },
};
