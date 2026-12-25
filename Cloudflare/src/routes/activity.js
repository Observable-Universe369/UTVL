
import { getDatabase } from "../lib/database.js";
import { authenticateRequest } from "../lib/auth.js";

const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: HEADERS,
  });
}

export async function handleActivityRoutes(request, env, url) {
  if (url.pathname !== "/api/v1/activity/video") {
    return json({ error: "Activity route not found." }, 404);
  }

  if (request.method !== "POST") {
    return json({ error: "Method not allowed." }, 405);
  }

  try {
    const user = await authenticateRequest(request, env);

    if (!user) {
      return json({ error: "Authentication required." }, 401);
    }

    const body = await request.json();

    const {
      idempotency_key,
      session_id,
      video_source,
      video_id,
      event_type,
      watch_seconds = 0,
      position_seconds = 0,
      completion_percentage = 0,
    } = body;

    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (
      !uuidPattern.test(idempotency_key || "") ||
      !uuidPattern.test(session_id || "")
    ) {
      return json({ error: "Valid event and session UUIDs are required." }, 400);
    }

    if (
      typeof video_source !== "string" ||
      typeof video_id !== "string" ||
      !video_source.trim() ||
      !video_id.trim() ||
      video_source.length > 50 ||
      video_id.length > 255
    ) {
      return json({ error: "Invalid video identification." }, 400);
    }

    const allowedEvents = [
      "video_started",
      "video_progress",
      "video_completed",
      "video_paused",
    ];

    if (!allowedEvents.includes(event_type)) {
      return json({ error: "Unsupported activity event." }, 400);
    }

    const watch = Number(watch_seconds);
    const position = Number(position_seconds);
    const completion = Number(completion_percentage);

    if (
      !Number.isFinite(watch) ||
      !Number.isFinite(position) ||
      !Number.isFinite(completion) ||
      watch < 0 ||
      position < 0 ||
      completion < 0 ||
      completion > 100 ||
      watch > 86400 ||
      position > 86400
    ) {
      return json({ error: "Invalid activity measurements." }, 400);
    }

    const sql = getDatabase(env);

    const result = await sql`
      INSERT INTO public.user_video_events (
        idempotency_key,
        user_id,
        session_id,
        video_source,
        video_id,
        event_type,
        occurred_at,
        watch_seconds,
        position_seconds,
        completion_percentage,
        metadata
      )
      SELECT
        ${idempotency_key}::uuid,
        ${user.userId},
        ${session_id}::uuid,
        ${video_source.trim()},
        ${video_id.trim()},
        ${event_type},
        NOW(),
        ${watch},
        ${position},
        ${completion},
        '{}'::jsonb
      WHERE EXISTS (
        SELECT 1
        FROM public.user_video_sessions
        WHERE session_id = ${session_id}::uuid
          AND user_id = ${user.userId}
      )
      ON CONFLICT (idempotency_key) DO NOTHING
      RETURNING event_id
    `;

    if (result.length === 0) {
      return json({
        success: true,
        recorded: false,
        message: "Event already recorded or session not found.",
      });
    }

    return json({
      success: true,
      recorded: true,
      event_id: result[0].event_id,
    }, 201);

  } catch (error) {
    console.error("Video activity error:", error);
    return json({
      success: false,
      error: "Unable to record video activity.",
    }, 500);
  }
}
