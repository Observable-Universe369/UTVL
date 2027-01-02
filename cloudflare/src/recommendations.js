
const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function response(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: JSON_HEADERS,
  });
}

async function readBody(request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" && !Array.isArray(body)
      ? body
      : null;
  } catch {
    return null;
  }
}

function normalizePreference(value) {
  if (typeof value !== "string") return null;
  const result = value.trim().toLowerCase();
  return result && result.length <= 80 ? result : null;
}

function tokenize(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2);
}

function overlapScore(preference, videoText) {
  const words = [...new Set(tokenize(preference))];
  if (!words.length) return 0;

  const videoWords = new Set(tokenize(videoText));
  const matches = words.filter((word) => videoWords.has(word));

  return Math.min(100, (matches.length / words.length) * 100);
}

function scoreVideo(video, context) {
  const videoText = [
    video.title,
    video.description,
    video.category,
    ...(Array.isArray(video.topics) ? video.topics : []),
  ].join(" ");

  const goal = overlapScore(context.goal, videoText);
  const situation = overlapScore(context.situation, videoText);

  const quality = Math.max(
    0,
    Math.min(
      100,
      (
        Number(video.usefulness_score || 0) +
        Number(video.quality_score || 0) +
        Number(video.relevance_score || 0)
      ) / 3
    )
  );

  const availableSeconds = context.available_time * 60;
  const duration = Number(video.duration_seconds || 0);

  let time = 50;

  if (duration > 0) {
    time = duration <= availableSeconds
      ? 100 - Math.min(
          30,
          ((availableSeconds - duration) / availableSeconds) * 30
        )
      : Math.max(
          0,
          100 - ((duration - availableSeconds) / availableSeconds) * 100
        );
  }

  const difficultyTerms = {
    beginner: ["beginner", "introduction", "intro", "basics", "fundamentals"],
    intermediate: ["intermediate", "practical", "implementation", "applied"],
    advanced: ["advanced", "expert", "research", "deep dive", "technical"],
  };

  const normalizedText = videoText.toLowerCase();
  const expected = difficultyTerms[context.difficulty] || [];

  const otherTerms = Object.entries(difficultyTerms)
    .filter(([level]) => level !== context.difficulty)
    .flatMap(([, terms]) => terms);

  let difficulty = 50;

  if (expected.some((term) => normalizedText.includes(term))) {
    difficulty = 100;
  } else if (otherTerms.some((term) => normalizedText.includes(term))) {
    difficulty = 25;
  }

  const mood = overlapScore(context.mood, videoText);

  return Math.round(
    goal * 0.30 +
    situation * 0.20 +
    quality * 0.20 +
    time * 0.15 +
    difficulty * 0.10 +
    mood * 0.05
  );
}

async function authenticate(request, env) {
  const authorization = request.headers.get("Authorization");
  const token = authorization?.replace(/^Bearer\s+/i, "");

  if (!token || !env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
    return null;
  }

  const result = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: env.SUPABASE_ANON_KEY,
    },
  });

  if (!result.ok) return null;

  const user = await result.json();
  return user?.id ? user : null;
}

async function requireProfile(db, user) {
  const profiles = await db`
    SELECT id, account_status
    FROM utvl_profiles
    WHERE id = ${user.id}
    LIMIT 1
  `;

  return profiles[0]?.account_status === "active";
}

async function createSession(request, env, db, user) {
  if (request.method !== "POST") {
    return response({ error: "Method not allowed." }, 405);
  }

  const body = await readBody(request);

  if (!body) {
    return response({ error: "Invalid JSON body." }, 400);
  }

  const context = {
    mood: normalizePreference(body.mood),
    situation: normalizePreference(body.situation),
    goal: normalizePreference(body.goal),
    difficulty: normalizePreference(body.difficulty),
    available_time: Number(body.available_time),
  };

  if (
    !context.mood ||
    !context.situation ||
    !context.goal ||
    !context.difficulty ||
    !Number.isInteger(context.available_time) ||
    context.available_time < 1 ||
    context.available_time > 240
  ) {
    return response({
      error: "Valid mood, situation, goal, difficulty and available_time are required.",
    }, 400);
  }

  const sessions = await db`
    INSERT INTO user_video_sessions (user_id, context)
    VALUES (${user.id}, ${JSON.stringify(context)}::jsonb)
    RETURNING session_id, started_at, context
  `;

  return response({ session: sessions[0] }, 201);
}

async function getRecommendations(request, env, db, user, url) {
  if (request.method !== "GET") {
    return response({ error: "Method not allowed." }, 405);
  }

  const sessionId = url.searchParams.get("session_id");

  if (!sessionId || !/^[0-9a-f-]{36}$/i.test(sessionId)) {
    return response({ error: "A valid session_id is required." }, 400);
  }

  const sessions = await db`
    SELECT context
    FROM user_video_sessions
    WHERE session_id = ${sessionId}
      AND user_id = ${user.id}
    LIMIT 1
  `;

  if (!sessions.length) {
    return response({ error: "Recommendation session not found." }, 404);
  }

  const context = sessions[0].context;

  if (
    !context ||
    !Number.isInteger(Number(context.available_time)) ||
    !context.goal ||
    !context.situation ||
    !context.mood ||
    !context.difficulty
  ) {
    return response({ error: "Invalid recommendation session context." }, 422);
  }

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

  const candidates = await db`
    SELECT
      video_id, source, source_url, title, published_at,
      description, category, topics, language, channel_name,
      thumbnail_url, duration_seconds, usefulness_score,
      quality_score, relevance_score, featured, save_count,
      useful_count, not_useful_count, discovered_at
    FROM utility_videos
    WHERE approved = TRUE
      AND (
        ${query} = ''
        OR title ILIKE ${'%' + query + '%'}
        OR description ILIKE ${'%' + query + '%'}
        OR channel_name ILIKE ${'%' + query + '%'}
      )
      AND (${category} = '' OR category = ${category})
    ORDER BY featured DESC, published_at DESC,
      discovered_at DESC, video_id ASC
    LIMIT 1000
  `;

  const ranked = candidates
    .map((video) => ({
      ...video,
      recommendation_score: scoreVideo(video, context),
    }))
    .sort((a, b) =>
      b.recommendation_score - a.recommendation_score ||
      Number(b.featured) - Number(a.featured) ||
      new Date(b.published_at).getTime() -
        new Date(a.published_at).getTime()
    );

  const videos = ranked.slice(offset, offset + limit);

  return response({
    videos,
    personalization: {
      enabled: true,
      session_id: sessionId,
      candidates_evaluated: candidates.length,
      ranking_method: "metadata_weighted_v1",
    },
    pagination: {
      limit,
      offset,
      returned: videos.length,
      has_more: offset + videos.length < ranked.length,
      next_offset: offset + videos.length,
    },
  });
}

export async function handleRecommendations(request, env, url, db) {
  try {
    const user = await authenticate(request, env);

    if (!user) {
      return response({ error: "Authentication required." }, 401);
    }

    if (!(await requireProfile(db, user))) {
      return response({
        error: "An active UT-VL profile is required.",
      }, 403);
    }

    if (url.pathname === "/api/recommendations/sessions") {
      return await createSession(request, env, db, user);
    }

    if (url.pathname === "/api/recommendations/videos") {
      return await getRecommendations(request, env, db, user, url);
    }

    return response({ error: "Recommendation route not found." }, 404);
  } catch (error) {
    console.error("UT-VL recommendation error:", error);
    return response({ error: "Recommendation service error." }, 500);
  }
}
