
import { neon } from "@neondatabase/serverless";

const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 20;
const CACHE_SECONDS = 60;
const MAX_CANDIDATES = 1000;

const POST_TYPES = ["discussion", "question", "idea", "announcement"];
const REACTION_TYPES = ["like", "insightful", "helpful", "celebrate"];

const COMMUNITY_POSTS_PATH = "/api/community/posts";

function getCorsHeaders(origin, env) {
  const allowedOrigins = (env.ALLOWED_ORIGINS || "")
    .split(",").map(v => v.trim()).filter(Boolean);

  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };

  if (origin && allowedOrigins.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

function json(data, status, cors, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...cors,
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      ...extra
    }
  });
}

function getIntegerParam(value, fallback, min, max) {
  if (value === null || value.trim() === "") return fallback;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

function cleanText(value, max = 80) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function normalize(value) {
  return String(value ?? "").toLowerCase().trim();
}

function isUUID(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

function getSql(env) {
  if (!env.DATABASE_URL) {
    throw new Error("Database configuration missing");
  }
  return neon(env.DATABASE_URL);
}

// --------------------------------------------------
// SUPABASE AUTHENTICATION
// --------------------------------------------------

async function authenticate(request, env) {
  const authorization = request.headers.get("Authorization") || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);

  if (!match) return null;

  const supabaseUrl = env.SUPABASE_URL;
  const apiKey = env.SUPABASE_ANON_KEY || env.SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !apiKey) {
    throw new Error("Supabase authentication configuration missing");
  }

  const response = await fetch(
    `${supabaseUrl.replace(/\/$/, "")}/auth/v1/user`,
    {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${match[1]}`,
        "apikey": apiKey
      }
    }
  );

  if (!response.ok) return null;

  const user = await response.json();

  if (!user || !isUUID(user.id)) return null;

  return { id: user.id };
}

async function requireUser(request, env, cors) {
  const user = await authenticate(request, env);

  if (!user) {
    return {
      user: null,
      response: json({
        success: false,
        error: "Authentication required. Please sign in."
      }, 401, cors)
    };
  }

  return { user, response: null };
}

// --------------------------------------------------
// COMMUNITY: FETCH POSTS
// --------------------------------------------------

async function getCommunityPosts(url, request, env, cors) {
  const sql = getSql(env);

  const limit = getIntegerParam(
    url.searchParams.get("limit"),
    DEFAULT_LIMIT, 1, MAX_LIMIT
  );

  const offset = getIntegerParam(
    url.searchParams.get("offset"),
    0, 0, 1000000
  );

  // Public posts can be viewed without signing in.
  // Authentication is optional for personalized reactions/bookmarks.
  const user = await authenticate(request, env);

  const rows = await sql`
    SELECT
      p.post_id,
      p.author_id,
      p.content,
      p.post_type,
      p.visibility,
      p.created_at,
      p.updated_at,

      (
        SELECT COUNT(*)::int
        FROM public.community_comments c
        WHERE c.post_id = p.post_id
      ) AS comment_count,

      (
        SELECT COUNT(*)::int
        FROM public.community_reactions r
        WHERE r.post_id = p.post_id
      ) AS reaction_count,

      (
        SELECT COUNT(*)::int
        FROM public.community_reactions r
        WHERE r.post_id = p.post_id
          AND r.reaction_type = 'like'
      ) AS like_count,

      EXISTS (
        SELECT 1
        FROM public.community_reactions r
        WHERE r.post_id = p.post_id
          AND r.user_id = ${user?.id ?? null}::uuid
      ) AS has_reacted,

      EXISTS (
        SELECT 1
        FROM public.community_bookmarks b
        WHERE b.post_id = p.post_id
          AND b.user_id = ${user?.id ?? null}::uuid
      ) AS is_bookmarked

    FROM public.community_posts p
    WHERE p.visibility = 'public'
    ORDER BY p.created_at DESC, p.post_id DESC
    LIMIT ${limit}
    OFFSET ${offset}
  `;

  return json({
    success: true,
    count: rows.length,
    pagination: {
      limit,
      offset,
      hasMore: rows.length === limit,
      nextOffset: offset + rows.length
    },
    posts: rows
  }, 200, cors, {
    "Cache-Control": "no-store"
  });
}

// --------------------------------------------------
// COMMUNITY: CREATE POST
// --------------------------------------------------

async function createCommunityPost(request, env, cors) {
  const auth = await requireUser(request, env, cors);
  if (auth.response) return auth.response;

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ success: false, error: "Invalid JSON" }, 400, cors);
  }

  const content = typeof body.content === "string"
    ? body.content.trim()
    : "";

  const postType = cleanText(body.post_type || "discussion", 30);

  if (!content || content.length > 10000) {
    return json({
      success: false,
      error: "Post content must contain 1–10000 characters."
    }, 400, cors);
  }

  if (!POST_TYPES.includes(postType)) {
    return json({
      success: false,
      error: "Invalid post type."
    }, 400, cors);
  }

  const sql = getSql(env);

  const rows = await sql`
    INSERT INTO public.community_posts (
      author_id,
      content,
      post_type,
      visibility
    )
    VALUES (
      ${auth.user.id}::uuid,
      ${content},
      ${postType},
      'public'
    )
    RETURNING *
  `;

  return json({
    success: true,
    post: rows[0]
  }, 201, cors, {
    "Cache-Control": "no-store"
  });
}

// --------------------------------------------------
// COMMUNITY: FETCH COMMENTS
// --------------------------------------------------

async function getCommunityComments(postId, url, env, cors) {
  const sql = getSql(env);

  const limit = getIntegerParam(
    url.searchParams.get("limit"),
    DEFAULT_LIMIT, 1, MAX_LIMIT
  );

  const offset = getIntegerParam(
    url.searchParams.get("offset"),
    0, 0, 1000000
  );

  const posts = await sql`
    SELECT post_id
    FROM public.community_posts
    WHERE post_id = ${postId}::uuid
      AND visibility = 'public'
    LIMIT 1
  `;

  if (!posts.length) {
    return json({
      success: false,
      error: "Post not found."
    }, 404, cors);
  }

  const comments = await sql`
    SELECT
      comment_id,
      post_id,
      author_id,
      parent_comment_id,
      content,
      created_at,
      updated_at
    FROM public.community_comments
    WHERE post_id = ${postId}::uuid
    ORDER BY created_at ASC
    LIMIT ${limit}
    OFFSET ${offset}
  `;

  return json({
    success: true,
    count: comments.length,
    comments
  }, 200, cors, {
    "Cache-Control": "no-store"
  });
}

// --------------------------------------------------
// COMMUNITY: CREATE COMMENT / REPLY
// --------------------------------------------------

async function createCommunityComment(postId, request, env, cors) {
  const auth = await requireUser(request, env, cors);
  if (auth.response) return auth.response;

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ success: false, error: "Invalid JSON" }, 400, cors);
  }

  const content = typeof body.content === "string"
    ? body.content.trim()
    : "";

  const parentId = body.parent_comment_id || null;

  if (!content || content.length > 5000) {
    return json({
      success: false,
      error: "Comment must contain 1–5000 characters."
    }, 400, cors);
  }

  if (parentId !== null && !isUUID(parentId)) {
    return json({
      success: false,
      error: "Invalid parent comment ID."
    }, 400, cors);
  }

  const sql = getSql(env);

  const posts = await sql`
    SELECT post_id
    FROM public.community_posts
    WHERE post_id = ${postId}::uuid
      AND visibility = 'public'
    LIMIT 1
  `;

  if (!posts.length) {
    return json({
      success: false,
      error: "Post not found."
    }, 404, cors);
  }

  const rows = await sql`
    INSERT INTO public.community_comments (
      post_id,
      author_id,
      parent_comment_id,
      content
    )
    VALUES (
      ${postId}::uuid,
      ${auth.user.id}::uuid,
      ${parentId}::uuid,
      ${content}
    )
    RETURNING *
  `;

  return json({
    success: true,
    comment: rows[0]
  }, 201, cors, {
    "Cache-Control": "no-store"
  });
}

// --------------------------------------------------
// COMMUNITY: REACTIONS
// --------------------------------------------------

async function createReaction(postId, request, env, cors) {
  const auth = await requireUser(request, env, cors);
  if (auth.response) return auth.response;

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ success: false, error: "Invalid JSON" }, 400, cors);
  }

  const reactionType = cleanText(body.reaction_type || "like", 30);

  if (!REACTION_TYPES.includes(reactionType)) {
    return json({
      success: false,
      error: "Invalid reaction type."
    }, 400, cors);
  }

  const sql = getSql(env);

  const posts = await sql`
    SELECT post_id
    FROM public.community_posts
    WHERE post_id = ${postId}::uuid
      AND visibility = 'public'
    LIMIT 1
  `;

  if (!posts.length) {
    return json({ success: false, error: "Post not found." }, 404, cors);
  }

  const rows = await sql`
    INSERT INTO public.community_reactions (
      post_id,
      user_id,
      reaction_type
    )
    VALUES (
      ${postId}::uuid,
      ${auth.user.id}::uuid,
      ${reactionType}
    )
    ON CONFLICT (post_id, user_id)
    DO UPDATE SET
      reaction_type = EXCLUDED.reaction_type,
      updated_at = NOW()
    RETURNING *
  `;

  return json({
    success: true,
    reaction: rows[0]
  }, 200, cors, {
    "Cache-Control": "no-store"
  });
}

async function deleteReaction(postId, request, env, cors) {
  const auth = await requireUser(request, env, cors);
  if (auth.response) return auth.response;

  const sql = getSql(env);

  await sql`
    DELETE FROM public.community_reactions
    WHERE post_id = ${postId}::uuid
      AND user_id = ${auth.user.id}::uuid
  `;

  return json({ success: true }, 200, cors);
}

// --------------------------------------------------
// COMMUNITY: BOOKMARKS
// --------------------------------------------------

async function createBookmark(postId, request, env, cors) {
  const auth = await requireUser(request, env, cors);
  if (auth.response) return auth.response;

  const sql = getSql(env);

  const posts = await sql`
    SELECT post_id
    FROM public.community_posts
    WHERE post_id = ${postId}::uuid
      AND visibility = 'public'
    LIMIT 1
  `;

  if (!posts.length) {
    return json({ success: false, error: "Post not found." }, 404, cors);
  }

  const rows = await sql`
    INSERT INTO public.community_bookmarks (
      post_id,
      user_id
    )
    VALUES (
      ${postId}::uuid,
      ${auth.user.id}::uuid
    )
    ON CONFLICT (post_id, user_id) DO NOTHING
    RETURNING *
  `;

  return json({
    success: true,
    bookmarked: true,
    bookmark: rows[0] || null
  }, 200, cors);
}

async function deleteBookmark(postId, request, env, cors) {
  const auth = await requireUser(request, env, cors);
  if (auth.response) return auth.response;

  const sql = getSql(env);

  await sql`
    DELETE FROM public.community_bookmarks
    WHERE post_id = ${postId}::uuid
      AND user_id = ${auth.user.id}::uuid
  `;

  return json({
    success: true,
    bookmarked: false
  }, 200, cors);
}

// --------------------------------------------------
// COMMUNITY ROUTER
// --------------------------------------------------

async function handleCommunity(request, url, env, cors) {
  const path = url.pathname;
  const method = request.method;

  if (path === COMMUNITY_POSTS_PATH) {
    if (method === "GET") {
      return getCommunityPosts(url, request, env, cors);
    }

    if (method === "POST") {
      return createCommunityPost(request, env, cors);
    }
  }

  const match = path.match(
    /^\/api\/community\/posts\/([0-9a-f-]{36})(?:\/(comments|reactions|bookmarks))?$/i
  );

  if (!match || !isUUID(match[1])) return null;

  const postId = match[1];
  const resource = match[2];

  if (!resource) return null;

  if (resource === "comments") {
    if (method === "GET") {
      return getCommunityComments(postId, url, env, cors);
    }
    if (method === "POST") {
      return createCommunityComment(postId, request, env, cors);
    }
  }

  if (resource === "reactions") {
    if (method === "POST") {
      return createReaction(postId, request, env, cors);
    }
    if (method === "DELETE") {
      return deleteReaction(postId, request, env, cors);
    }
  }

  if (resource === "bookmarks") {
    if (method === "POST") {
      return createBookmark(postId, request, env, cors);
    }
    if (method === "DELETE") {
      return deleteBookmark(postId, request, env, cors);
    }
  }

  return json({
    success: false,
    error: "Method not allowed."
  }, 405, cors);
}

// --------------------------------------------------
// EXISTING VIDEO SYSTEM
// --------------------------------------------------

function getVideoText(video) {
  return normalize([
    video.title, video.description, video.category,
    video.topics, video.language, video.channel_name, video.source
  ].join(" "));
}

function getDuration(video) {
  const value = Number(video.duration_seconds);
  return Number.isFinite(value) && value > 0 ? value : null;
}

const PREFERENCE_TERMS = {
  mood: {
    focused: ["programming", "mathematics", "coding", "algorithm", "engineering", "computer science", "deep learning"],
    curious: ["discovery", "astronomy", "research", "universe", "exploration", "science", "theory"],
    relaxed: ["nature", "documentary", "creativity", "design", "explained", "history"],
    "low energy": ["beginner", "basics", "introduction", "simple", "fundamentals", "explained"]
  },
  goal: {
    "learn something": ["lesson", "lecture", "explained", "introduction", "education", "fundamentals"],
    "build a skill": ["tutorial", "project", "programming", "coding", "practical", "build", "implementation"],
    "solve problems": ["problem", "challenge", "algorithm", "mathematics", "solution", "puzzle"],
    "explore ideas": ["discovery", "research", "theory", "ideas", "future", "universe", "innovation"]
  }
};

function getPreferenceTerms(type, value) {
  const key = normalize(value);
  return PREFERENCE_TERMS[type]?.[key] ||
    key.split(/[\s,]+/).filter(word => word.length > 2);
}

function scoreVideo(video, session) {
  const content = getVideoText(video);
  let score = 0;

  for (const term of getPreferenceTerms("mood", session.mood)) {
    if (content.includes(term)) score += 3;
  }

  for (const term of getPreferenceTerms("goal", session.goal)) {
    if (content.includes(term)) score += 4;
  }

  for (const term of normalize(session.situation).split(/[\s,]+/).filter(w => w.length > 2)) {
    if (content.includes(term)) score += 1;
  }

  const difficulty = normalize(session.difficulty);
  if (difficulty && content.includes(difficulty)) score += 5;

  const duration = getDuration(video);
  const availableSeconds = session.available_time_minutes * 60;

  if (duration !== null) {
    if (duration <= availableSeconds) {
      score += 5;
      score += Math.max(0, 2 - Math.abs(availableSeconds - duration) / availableSeconds);
    } else {
      score -= Math.min(8, (duration - availableSeconds) / availableSeconds * 4);
    }
  }

  score += Number(video.usefulness_score || 0) * 5;
  score += Number(video.quality_score || 0) * 3;
  score += Number(video.relevance_score || 0) * 2;

  if (video.featured === true) score += 1;

  return score;
}

async function fetchVideosFromNeon(env, limit, offset) {
  const sql = getSql(env);

  const rows = await sql`
    SELECT video_id, source, source_url, title, published_at,
      description, category, topics, language, channel_name,
      thumbnail_url, duration_seconds, usefulness_score,
      quality_score, relevance_score, approved, featured, updated_at
    FROM public.utility_videos
    WHERE approved = TRUE
    ORDER BY featured DESC, usefulness_score DESC,
      quality_score DESC, updated_at DESC
    LIMIT ${limit + 1}
    OFFSET ${offset}
  `;

  return {
    videos: rows.slice(0, limit),
    hasMore: rows.length > limit
  };
}

async function createSession(request, env, cors) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ success: false, error: "Invalid JSON body" }, 400, cors);
  }

  const mood = cleanText(body.mood);
  const situation = cleanText(body.situation);
  const goal = cleanText(body.goal);
  const difficulty = cleanText(body.difficulty);
  const availableTime = Number(body.available_time_minutes);

  if (
    !mood || !situation || !goal || !difficulty ||
    ![5, 10, 20, 30, 60].includes(availableTime)
  ) {
    return json({
      success: false,
      error: "All five session preferences are required."
    }, 400, cors);
  }

  const sql = getSql(env);

  const rows = await sql`
    INSERT INTO public.user_video_sessions (
      mood, available_time_minutes, situation, goal, difficulty
    )
    VALUES (
      ${mood}, ${availableTime}, ${situation}, ${goal}, ${difficulty}
    )
    RETURNING session_id, mood, available_time_minutes,
      situation, goal, difficulty, created_at
  `;

  return json({ success: true, session: rows[0] }, 201, cors, {
    "Cache-Control": "no-store"
  });
}

async function getRecommendations(url, env, cors) {
  const sessionId = cleanText(url.searchParams.get("session_id"), 50);

  if (!isUUID(sessionId)) {
    return json({ success: false, error: "A valid session_id is required." }, 400, cors);
  }

  const limit = getIntegerParam(url.searchParams.get("limit"), DEFAULT_LIMIT, 1, MAX_LIMIT);
  const offset = getIntegerParam(url.searchParams.get("offset"), 0, 0, 1000000);
  const sql = getSql(env);

  const sessions = await sql`
    SELECT session_id, mood, available_time_minutes, situation, goal, difficulty
    FROM public.user_video_sessions
    WHERE session_id = ${sessionId}::uuid
    LIMIT 1
  `;

  if (!sessions.length) {
    return json({ success: false, error: "Learning session not found." }, 404, cors);
  }

  const candidates = await sql`
    SELECT video_id, source, source_url, title, published_at,
      description, category, topics, language, channel_name,
      thumbnail_url, duration_seconds, usefulness_score,
      quality_score, relevance_score, approved, featured, updated_at
    FROM public.utility_videos
    WHERE approved = TRUE
    ORDER BY featured DESC, usefulness_score DESC,
      quality_score DESC, updated_at DESC
    LIMIT ${MAX_CANDIDATES}
  `;

  const search = normalize(url.searchParams.get("search"));
  const category = normalize(url.searchParams.get("category"));

  const ranked = candidates
    .filter(video => {
      const content = getVideoText(video);
      if (search && !content.includes(search)) return false;

      if (
        category && category !== "for you" &&
        !normalize(video.category).includes(category) &&
        !content.includes(category)
      ) return false;

      return true;
    })
    .map((video, index) => ({
      video,
      score: scoreVideo(video, sessions[0]),
      index
    }))
    .sort((a, b) => b.score - a.score || a.index - b.index);

  const page = ranked.slice(offset, offset + limit);
  const hasMore = offset + page.length < ranked.length;

  return json({
    success: true,
    session_id: sessions[0].session_id,
    count: page.length,
    total: ranked.length,
    pagination: {
      limit, offset, hasMore,
      nextOffset: hasMore ? offset + page.length : null
    },
    videos: page.map(item => item.video)
  }, 200, cors, {
    "Cache-Control": "no-store"
  });
}

// --------------------------------------------------
// MAIN WORKER
// --------------------------------------------------

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    const cors = getCorsHeaders(origin, env);

    if (origin && !cors["Access-Control-Allow-Origin"]) {
      return json({ success: false, error: "Origin not allowed" }, 403, cors);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({
        success: true,
        service: "UT-VL Edge API",
        status: "operational"
      }, 200, cors, { "Cache-Control": "no-store" });
    }

    try {
      // Community routes are isolated from video routes.
      if (url.pathname.startsWith("/api/community")) {
        const result = await handleCommunity(request, url, env, cors);
        if (result) return result;
      }

      if (
        url.pathname === "/api/recommendations/sessions" &&
        request.method === "POST"
      ) {
        return await createSession(request, env, cors);
      }

      if (
        url.pathname === "/api/recommendations" &&
        request.method === "GET"
      ) {
        return await getRecommendations(url, env, cors);
      }

      if (url.pathname === "/api/videos" && request.method === "GET") {
        const limit = getIntegerParam(url.searchParams.get("limit"), DEFAULT_LIMIT, 1, MAX_LIMIT);
        const offset = getIntegerParam(url.searchParams.get("offset"), 0, 0, 1000000);

        const result = await fetchVideosFromNeon(env, limit, offset);

        return json({
          success: true,
          service: "UT-VL Edge API",
          count: result.videos.length,
          pagination: {
            limit, offset,
            hasMore: result.hasMore,
            nextOffset: result.hasMore ? offset + result.videos.length : null
          },
          videos: result.videos
        }, 200, cors, {
          "Cache-Control": `public, max-age=${CACHE_SECONDS}`
        });
      }

      if (
        url.pathname === "/api/videos" ||
        url.pathname === "/api/recommendations" ||
        url.pathname === "/api/recommendations/sessions"
      ) {
        return json({
          success: false,
          error: "Method not allowed"
        }, 405, cors);
      }

      return json({
        success: false,
        error: "Endpoint not found"
      }, 404, cors);

    } catch (error) {
      console.error("UT-VL Edge API error:", error);

      return json({
        success: false,
        error: "The service is temporarily unavailable."
      }, 503, cors, {
        "Cache-Control": "no-store"
      });
    }
  }
};
