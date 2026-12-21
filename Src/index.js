import { neon } from "@neondatabase/serverless";

const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 20;
const CACHE_SECONDS = 60;
const MAX_CANDIDATES = 1000;

function getCorsHeaders(origin, env) {
  const allowedOrigins = (env.ALLOWED_ORIGINS || "")
    .split(",")
    .map(value => value.trim())
    .filter(Boolean);

  const headers = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };

  if (origin && allowedOrigins.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

function json(data, status, corsHeaders, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders
    }
  });
}

function getIntegerParam(value, fallback, minimum, maximum) {
  if (value === null || value.trim() === "") return fallback;

  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed)) return fallback;

  return Math.min(maximum, Math.max(minimum, parsed));
}

function cleanText(value, maxLength = 80) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function normalize(value) {
  return String(value ?? "").toLowerCase().trim();
}

function getVideoText(video) {
  return normalize([
    video.title,
    video.description,
    video.category,
    video.topics,
    video.language,
    video.channel_name,
    video.source
  ].join(" "));
}

function getDuration(video) {
  const value = Number(video.duration_seconds);
  return Number.isFinite(value) && value > 0 ? value : null;
}

const PREFERENCE_TERMS = {
  mood: {
    "focused": [
      "programming", "mathematics", "coding", "algorithm",
      "engineering", "computer science", "deep learning"
    ],
    "curious": [
      "discovery", "astronomy", "research", "universe",
      "exploration", "science", "theory"
    ],
    "relaxed": [
      "nature", "documentary", "creativity", "design",
      "explained", "history"
    ],
    "low energy": [
      "beginner", "basics", "introduction", "simple",
      "fundamentals", "explained"
    ]
  },

  goal: {
    "learn something": [
      "lesson", "lecture", "explained", "introduction",
      "education", "fundamentals"
    ],
    "build a skill": [
      "tutorial", "project", "programming", "coding",
      "practical", "build", "implementation"
    ],
    "solve problems": [
      "problem", "challenge", "algorithm", "mathematics",
      "solution", "puzzle"
    ],
    "explore ideas": [
      "discovery", "research", "theory", "ideas",
      "future", "universe", "innovation"
    ]
  }
};

function getPreferenceTerms(type, value) {
  const key = normalize(value);
  return PREFERENCE_TERMS[type]?.[key] || key
    .split(/[\s,]+/)
    .filter(word => word.length > 2);
}

function scoreVideo(video, session) {
  const content = getVideoText(video);
  let score = 0;

  const moodTerms = getPreferenceTerms("mood", session.mood);
  const goalTerms = getPreferenceTerms("goal", session.goal);

  for (const term of moodTerms) {
    if (content.includes(term)) score += 3;
  }

  for (const term of goalTerms) {
    if (content.includes(term)) score += 4;
  }

  const situationTerms = normalize(session.situation)
    .split(/[\s,]+/)
    .filter(word => word.length > 2);

  for (const term of situationTerms) {
    if (content.includes(term)) score += 1;
  }

  const difficulty = normalize(session.difficulty);

  if (
    difficulty &&
    content.includes(difficulty)
  ) {
    score += 5;
  }

  const duration = getDuration(video);
  const availableSeconds = session.available_time_minutes * 60;

  if (duration !== null) {
    if (duration <= availableSeconds) {
      score += 5;
      score += Math.max(
        0,
        2 - Math.abs(availableSeconds - duration) / availableSeconds
      );
    } else {
      score -= Math.min(
        8,
        (duration - availableSeconds) / availableSeconds * 4
      );
    }
  }

  score += Number(video.usefulness_score || 0) * 5;
  score += Number(video.quality_score || 0) * 3;
  score += Number(video.relevance_score || 0) * 2;

  if (video.featured === true) score += 1;

  return score;
}

async function fetchVideosFromNeon(env, limit, offset) {
  if (!env.DATABASE_URL) {
    throw new Error("Database configuration is missing");
  }

  const sql = neon(env.DATABASE_URL);

  const rows = await sql`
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
      approved,
      featured,
      updated_at
    FROM public.utility_videos
    WHERE approved = TRUE
    ORDER BY
      featured DESC,
      usefulness_score DESC,
      quality_score DESC,
      updated_at DESC
    LIMIT ${limit + 1}
    OFFSET ${offset}
  `;

  if (!Array.isArray(rows)) {
    throw new Error("Invalid database response");
  }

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

  const allowedTimes = [5, 10, 20, 30, 60];

  if (
    !mood ||
    !situation ||
    !goal ||
    !difficulty ||
    !allowedTimes.includes(availableTime)
  ) {
    return json({
      success: false,
      error: "All five session preferences are required."
    }, 400, cors);
  }

  if (!env.DATABASE_URL) {
    return json({
      success: false,
      error: "Database configuration is missing."
    }, 503, cors);
  }

  const sql = neon(env.DATABASE_URL);

  const rows = await sql`
    INSERT INTO public.user_video_sessions (
      mood,
      available_time_minutes,
      situation,
      goal,
      difficulty
    )
    VALUES (
      ${mood},
      ${availableTime},
      ${situation},
      ${goal},
      ${difficulty}
    )
    RETURNING
      session_id,
      mood,
      available_time_minutes,
      situation,
      goal,
      difficulty,
      created_at
  `;

  if (!rows.length) {
    throw new Error("Session creation failed");
  }

  return json({
    success: true,
    session: rows[0]
  }, 201, cors, {
    "Cache-Control": "no-store"
  });
}

async function getRecommendations(url, env, cors) {
  const sessionId = cleanText(url.searchParams.get("session_id"), 50);

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(sessionId)) {
    return json({
      success: false,
      error: "A valid session_id is required."
    }, 400, cors);
  }

  const limit = getIntegerParam(
    url.searchParams.get("limit"),
    DEFAULT_LIMIT,
    1,
    MAX_LIMIT
  );

  const offset = getIntegerParam(
    url.searchParams.get("offset"),
    0,
    0,
    1000000
  );

  const sql = neon(env.DATABASE_URL);

  const sessions = await sql`
    SELECT
      session_id,
      mood,
      available_time_minutes,
      situation,
      goal,
      difficulty
    FROM public.user_video_sessions
    WHERE session_id = ${sessionId}::uuid
    LIMIT 1
  `;

  if (!sessions.length) {
    return json({
      success: false,
      error: "Learning session not found."
    }, 404, cors);
  }

  const session = sessions[0];

  const candidates = await sql`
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
      approved,
      featured,
      updated_at
    FROM public.utility_videos
    WHERE approved = TRUE
    ORDER BY
      featured DESC,
      usefulness_score DESC,
      quality_score DESC,
      updated_at DESC
    LIMIT ${MAX_CANDIDATES}
  `;

  const search = normalize(url.searchParams.get("search"));
  const category = normalize(url.searchParams.get("category"));

  const ranked = candidates
    .filter(video => {
      const content = getVideoText(video);

      if (search && !content.includes(search)) return false;

      if (
        category &&
        category !== "for you" &&
        !normalize(video.category).includes(category) &&
        !content.includes(category)
      ) {
        return false;
      }

      return true;
    })
    .map((video, index) => ({
      video,
      score: scoreVideo(video, session),
      index
    }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.index - b.index;
    });

  const page = ranked.slice(offset, offset + limit);
  const hasMore = offset + page.length < ranked.length;

  return json({
    success: true,
    session_id: session.session_id,
    count: page.length,
    total: ranked.length,
    pagination: {
      limit,
      offset,
      hasMore,
      nextOffset: hasMore ? offset + page.length : null
    },
    videos: page.map(item => item.video)
  }, 200, cors, {
    "Cache-Control": "no-store"
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    const cors = getCorsHeaders(origin, env);

    if (origin && !cors["Access-Control-Allow-Origin"]) {
      return json({
        success: false,
        error: "Origin not allowed"
      }, 403, cors);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: cors
      });
    }

    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({
        success: true,
        service: "UT-VL Edge API",
        status: "operational"
      }, 200, cors, {
        "Cache-Control": "no-store"
      });
    }

    try {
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
        const limit = getIntegerParam(
          url.searchParams.get("limit"),
          DEFAULT_LIMIT,
          1,
          MAX_LIMIT
        );

        const offset = getIntegerParam(
          url.searchParams.get("offset"),
          0,
          0,
          1000000
        );

        const result = await fetchVideosFromNeon(env, limit, offset);

        return json({
          success: true,
          service: "UT-VL Edge API",
          count: result.videos.length,
          pagination: {
            limit,
            offset,
            hasMore: result.hasMore,
            nextOffset: result.hasMore
              ? offset + result.videos.length
              : null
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
        }, 405, cors, {
          Allow: url.pathname === "/api/recommendations/sessions"
            ? "POST, OPTIONS"
            : "GET, OPTIONS"
        });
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
