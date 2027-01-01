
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
  const authorization = request.headers.get("Authorization");
  const token = authorization?.replace(/^Bearer\s+/i, "");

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

// ======================================================
// VIDEO FEED
// ======================================================

async function handleVideos(request, env, url) {
  if (request.method !== "GET") {
    return response({ error: "Method not allowed." }, 405);
  }

  const db = getDatabase(env);

  const limit = Math.min(
    Math.max(Number(url.searchParams.get("limit")) || 20, 1),
    50
  );

  const offset = Math.max(
    Number(url.searchParams.get("offset")) || 0,
    0
  );

  const query = (url.searchParams.get("q") || "").trim();
  const category = (url.searchParams.get("category") || "").trim();

  if (query.length > 200 || category.length > 100) {
    return response({ error: "Search parameters are too long." }, 400);
  }

  const videos = await db`
    SELECT
      video_id,
      source,
      source_url,
      title,
      published_at,
      description,
      category,
      topics,
      language,
      channel_name,
      thumbnail_url,
      duration_seconds,
      usefulness_score,
      quality_score,
      relevance_score,
      featured,
      save_count,
      useful_count,
      not_useful_count,
      discovered_at
    FROM utility_videos
    WHERE approved = TRUE
      AND (
        ${query} = ''
        OR title ILIKE ${'%' + query + '%'}
        OR description ILIKE ${'%' + query + '%'}
        OR channel_name ILIKE ${'%' + query + '%'}
      )
      AND (
        ${category} = ''
        OR category = ${category}
      )
    ORDER BY
      featured DESC,
      published_at DESC,
      discovered_at DESC,
      video_id ASC
    LIMIT ${limit}
    OFFSET ${offset}
  `;

  return response({
    videos,
    pagination: {
      limit,
      offset,
      returned: videos.length,
      has_more: videos.length === limit,
      next_offset: offset + videos.length,
    },
  });
}

// ======================================================
// COMMUNITY
// ======================================================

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
        p.post_id,
        p.author_id,
        p.content,
        p.post_type,
        p.visibility,
        p.created_at,
        p.updated_at,
        COALESCE(profiles.username, 'UT-VL User') AS username,
        COALESCE(profiles.display_name, 'UT-VL User') AS display_name
      FROM community_posts p
      LEFT JOIN world_profiles profiles
        ON profiles.id = p.author_id
      WHERE p.visibility = 'public'
      ORDER BY p.created_at DESC
      LIMIT 100
    `;

    return response({ posts });
  }

  if (url.pathname === "/api/community/posts" && method === "POST") {
    let body;

    try {
      body = await request.json();
    } catch {
      return response({ error: "Invalid JSON body." }, 400);
    }

    const content = String(body.content || "").trim();
    const postType = String(body.post_type || "discussion").trim();

    if (!content || content.length > 10000) {
      return response({ error: "Invalid post content." }, 400);
    }

    const allowedTypes = [
      "discussion",
      "project",
      "question",
      "research",
    ];

    if (!allowedTypes.includes(postType)) {
      return response({ error: "Invalid post type." }, 400);
    }

    const posts = await db`
      INSERT INTO community_posts (
        author_id,
        content,
        post_type,
        visibility
      )
      VALUES (
        ${user.id},
        ${content},
        ${postType},
        'public'
      )
      RETURNING *
    `;

    return response({ post: posts[0] }, 201);
  }

  const match = url.pathname.match(
    /^\/api\/community\/posts\/([^/]+)$/
  );

  if (match && method === "PATCH") {
    let body;

    try {
      body = await request.json();
    } catch {
      return response({ error: "Invalid JSON body." }, 400);
    }

    const content = String(body.content || "").trim();

    if (!content || content.length > 10000) {
      return response({ error: "Invalid post content." }, 400);
    }

    const posts = await db`
      UPDATE community_posts
      SET content = ${content},
          updated_at = NOW()
      WHERE post_id = ${match[1]}
        AND author_id = ${user.id}
      RETURNING *
    `;

    return posts.length
      ? response({ post: posts[0] })
      : response({ error: "Post not found." }, 404);
  }

  if (match && method === "DELETE") {
    const posts = await db`
      DELETE FROM community_posts
      WHERE post_id = ${match[1]}
        AND author_id = ${user.id}
      RETURNING post_id
    `;

    return posts.length
      ? response({ success: true })
      : response({ error: "Post not found." }, 404);
  }

  return response({ error: "Community route not found." }, 404);
}

// ======================================================
// MAIN ROUTER
// ======================================================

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

      if (url.pathname === "/api/videos") {
        return await handleVideos(request, env, url);
      }

      if (url.pathname.startsWith("/api/community/")) {
        return await handleCommunity(request, env, url);
      }

      return response({ error: "Route not found." }, 404);
    } catch (error) {
      console.error("UT-VL API error:", error);

      return response({
        error: "Internal server error.",
      }, 500);
    }
  },
};
