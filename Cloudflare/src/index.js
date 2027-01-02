import { handleRecommendations } from "./recommendations.js";
import { neon } from "@neondatabase/serverless";

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const GROUP_CATEGORIES = [
  "learning", "project", "creator", "research", "technology", "other",
];

const PROJECT_STATUSES = [
  "idea", "planning", "in_progress", "completed", "on_hold", "cancelled",
];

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

function validId(id) {
  return UUID_RE.test(id || "");
}

function cleanText(value, max, nullable = false) {
  if (value == null && nullable) return null;
  if (typeof value !== "string") return undefined;

  const result = value.trim();
  if (result.length > max) return undefined;

  return result || (nullable ? null : undefined);
}

function cleanArray(value, maxItems = 30) {
  if (value === undefined) return undefined;
  if (!Array.isArray(value) || value.length > maxItems) return null;

  const result = value
    .filter((item) => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);

  if (result.length !== value.length || result.some((item) => item.length > 80)) {
    return null;
  }

  return [...new Set(result)];
}

function validUrl(value) {
  if (value == null || value === "") return null;
  if (typeof value !== "string" || value.length > 2000) return undefined;

  try {
    const parsed = new URL(value);
    return ["https:", "http:"].includes(parsed.protocol) ? value : undefined;
  } catch {
    return undefined;
  }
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

async function requireProfile(db, user) {
  const profiles = await db`
    SELECT id, username, display_name, account_status
    FROM utvl_profiles
    WHERE id = ${user.id}
    LIMIT 1
  `;

  return profiles[0]?.account_status === "active"
    ? profiles[0]
    : null;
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

async function handleCommunity(request, env, url, db, user) {
  const method = request.method;
  const path = url.pathname;

  if (path === "/api/community/posts" && method === "GET") {
    const posts = await db`
      SELECT
        p.post_id, p.author_id, p.content, p.post_type,
        p.visibility, p.created_at, p.updated_at,
        COALESCE(profiles.username, 'UT-VL User') AS username,
        COALESCE(profiles.display_name, 'UT-VL User') AS display_name
      FROM community_posts p
      LEFT JOIN utvl_profiles profiles ON profiles.id = p.author_id
      WHERE p.visibility = 'public'
      ORDER BY p.created_at DESC
      LIMIT 100
    `;
    return response({ posts });
  }

  if (path === "/api/community/posts" && method === "POST") {
    const body = await readBody(request);
    if (!body) return response({ error: "Invalid JSON body." }, 400);

    const content = cleanText(body.content, 10000);
    const postType = body.post_type || "discussion";

    if (!content || !["discussion", "project", "question", "research"].includes(postType)) {
      return response({ error: "Invalid post content or type." }, 400);
    }

    const posts = await db`
      INSERT INTO community_posts (author_id, content, post_type, visibility)
      VALUES (${user.id}, ${content}, ${postType}, 'public')
      RETURNING *
    `;
    return response({ post: posts[0] }, 201);
  }

  const match = path.match(/^\/api\/community\/posts\/([^/]+)$/);

  if (!match || !validId(match[1])) {
    return response({ error: "Community route not found." }, 404);
  }

  if (method === "PATCH") {
    const body = await readBody(request);
    if (!body) return response({ error: "Invalid JSON body." }, 400);

    const content = cleanText(body.content, 10000);
    if (!content) return response({ error: "Invalid post content." }, 400);

    const posts = await db`
      UPDATE community_posts
      SET content = ${content}, updated_at = NOW()
      WHERE post_id = ${match[1]} AND author_id = ${user.id}
      RETURNING *
    `;

    return posts.length
      ? response({ post: posts[0] })
      : response({ error: "Post not found." }, 404);
  }

  if (method === "DELETE") {
    const posts = await db`
      DELETE FROM community_posts
      WHERE post_id = ${match[1]} AND author_id = ${user.id}
      RETURNING post_id
    `;

    return posts.length
      ? response({ success: true })
      : response({ error: "Post not found." }, 404);
  }

  return response({ error: "Method not allowed." }, 405);
}

// ======================================================
// GROUPS
// ======================================================

async function handleGroups(request, url, db, user) {
  const path = url.pathname;
  const method = request.method;

  if (path === "/api/groups" && method === "GET") {
    const category = url.searchParams.get("category") || "";
    const groups = await db`
      SELECT
        g.*,
        p.username AS owner_username,
        p.display_name AS owner_display_name,
        (SELECT COUNT(*) FROM utvl_group_members gm
          WHERE gm.group_id = g.id AND gm.status = 'active') AS member_count
      FROM utvl_groups g
      JOIN utvl_profiles p ON p.id = g.owner_id
      WHERE g.status = 'active'
        AND g.visibility = 'public'
        AND p.is_public = TRUE
        AND (${category} = '' OR g.category = ${category})
      ORDER BY g.created_at DESC
      LIMIT 100
    `;
    return response({ groups });
  }

  if (path === "/api/groups" && method === "POST") {
    const body = await readBody(request);
    if (!body) return response({ error: "Invalid JSON body." }, 400);

    const name = cleanText(body.name, 100);
    const description = cleanText(body.description, 3000, true);
    const category = body.category || "learning";
    const visibility = body.visibility || "public";
    const joinPolicy = body.join_policy || "open";
    const cover = body.cover_image_url === undefined
      ? null : validUrl(body.cover_image_url);

    if (!name || description === undefined || cover === undefined ||
        !GROUP_CATEGORIES.includes(category) ||
        !["public", "private"].includes(visibility) ||
        !["open", "approval", "invite_only"].includes(joinPolicy)) {
      return response({ error: "Invalid group details." }, 400);
    }

    const groups = await db`
      INSERT INTO utvl_groups (owner_id, name, description, category,
        visibility, join_policy, cover_image_url)
      VALUES (${user.id}, ${name}, ${description}, ${category},
        ${visibility}, ${joinPolicy}, ${cover})
      RETURNING *
    `;

    const group = groups[0];

    await db`
      INSERT INTO utvl_group_members (group_id, user_id, role, status)
      VALUES (${group.id}, ${user.id}, 'owner', 'active')
    `;

    return response({ group }, 201);
  }

  const joinMatch = path.match(/^\/api\/groups\/([^/]+)\/join$/);
  if (joinMatch) {
    const id = joinMatch[1];
    if (!validId(id)) return response({ error: "Invalid group ID." }, 400);

    if (method === "POST") {
      const groups = await db`
        SELECT id, visibility, join_policy, status
        FROM utvl_groups WHERE id = ${id}
      `;
      const group = groups[0];

      if (!group || group.status !== "active" || group.visibility !== "public") {
        return response({ error: "Group not found." }, 404);
      }

      if (group.join_policy === "invite_only") {
        return response({ error: "This group requires an invitation." }, 403);
      }

      const membershipStatus = group.join_policy === "approval"
        ? "pending" : "active";

      const members = await db`
        INSERT INTO utvl_group_members (group_id, user_id, status)
        VALUES (${id}, ${user.id}, ${membershipStatus})
        ON CONFLICT (group_id, user_id)
        DO UPDATE SET status = EXCLUDED.status
        WHERE utvl_group_members.status <> 'banned'
        RETURNING *
      `;

      if (!members.length) {
        return response({ error: "Membership is banned or unavailable." }, 403);
      }

      return response({ membership: members[0] }, 201);
    }

    if (method === "DELETE") {
      const members = await db`
        DELETE FROM utvl_group_members
        WHERE group_id = ${id}
          AND user_id = ${user.id}
          AND role <> 'owner'
        RETURNING id
      `;
      return response({ success: true, removed: members.length > 0 });
    }
  }

  const membersMatch = path.match(/^\/api\/groups\/([^/]+)\/members$/);
  if (membersMatch) {
    const id = membersMatch[1];
    if (!validId(id)) return response({ error: "Invalid group ID." }, 400);

    if (method === "GET") {
      const members = await db`
        SELECT gm.id, gm.user_id, gm.role, gm.status, gm.joined_at,
          p.username, p.display_name, p.avatar_url
        FROM utvl_group_members gm
        JOIN utvl_profiles p ON p.id = gm.user_id
        WHERE gm.group_id = ${id}
          AND gm.status = 'active'
          AND p.is_public = TRUE
        ORDER BY gm.joined_at ASC
      `;
      return response({ members });
    }

    if (method === "PATCH") {
      const body = await readBody(request);
      if (!body || !validId(body.user_id)) {
        return response({ error: "Invalid member details." }, 400);
      }

      const result = await db`
        UPDATE utvl_group_members target
        SET role = ${body.role || "member"},
            status = ${body.status || "active"}
        WHERE target.group_id = ${id}
          AND target.user_id = ${body.user_id}
          AND target.role <> 'owner'
          AND (target.status <> 'banned' OR ${body.status || ""} = 'active')
          AND EXISTS (
            SELECT 1 FROM utvl_group_members actor
            WHERE actor.group_id = ${id}
              AND actor.user_id = ${user.id}
              AND actor.role IN ('owner', 'moderator')
              AND actor.status = 'active'
          )
          AND ${["member", "moderator"].includes(body.role || "member")}
          AND ${["active", "pending", "banned"].includes(body.status || "active")}
        RETURNING target.*
      `;

      return result.length
        ? response({ membership: result[0] })
        : response({ error: "Member not found or permission denied." }, 403);
    }
  }

  const groupMatch = path.match(/^\/api\/groups\/([^/]+)$/);
  if (groupMatch) {
    const id = groupMatch[1];
    if (!validId(id)) return response({ error: "Invalid group ID." }, 400);

    if (method === "GET") {
      const groups = await db`
        SELECT g.*,
          (SELECT COUNT(*) FROM utvl_group_members gm
            WHERE gm.group_id = g.id AND gm.status = 'active') AS member_count
        FROM utvl_groups g
        WHERE g.id = ${id}
          AND (g.visibility = 'public' OR g.owner_id = ${user.id}
            OR EXISTS (
              SELECT 1 FROM utvl_group_members gm
              WHERE gm.group_id = g.id AND gm.user_id = ${user.id}
                AND gm.status = 'active'
            ))
      `;
      return groups.length ? response({ group: groups[0] })
        : response({ error: "Group not found." }, 404);
    }

    if (method === "PATCH") {
      const body = await readBody(request);
      if (!body) return response({ error: "Invalid JSON body." }, 400);

      const name = body.name === undefined ? null : cleanText(body.name, 100);
      const description = body.description === undefined
        ? null : cleanText(body.description, 3000, true);
      const category = body.category;
      const visibility = body.visibility;
      const joinPolicy = body.join_policy;

      if ((body.name !== undefined && !name) ||
          (body.description !== undefined && description === undefined) ||
          (category !== undefined && !GROUP_CATEGORIES.includes(category)) ||
          (visibility !== undefined && !["public", "private"].includes(visibility)) ||
          (joinPolicy !== undefined && !["open", "approval", "invite_only"].includes(joinPolicy))) {
        return response({ error: "Invalid group details." }, 400);
      }

      const groups = await db`
        UPDATE utvl_groups
        SET name = COALESCE(${name}, name),
          description = CASE WHEN ${body.description !== undefined}
            THEN ${description} ELSE description END,
          category = COALESCE(${category || null}, category),
          visibility = COALESCE(${visibility || null}, visibility),
          join_policy = COALESCE(${joinPolicy || null}, join_policy),
          updated_at = NOW()
        WHERE id = ${id} AND owner_id = ${user.id}
        RETURNING *
      `;

      return groups.length ? response({ group: groups[0] })
        : response({ error: "Group not found or not owner." }, 403);
    }

    if (method === "DELETE") {
      const groups = await db`
        DELETE FROM utvl_groups
        WHERE id = ${id} AND owner_id = ${user.id}
        RETURNING id
      `;
      return groups.length ? response({ success: true })
        : response({ error: "Group not found or not owner." }, 403);
    }
  }

  return response({ error: "Group route not found." }, 404);
}

// ======================================================
// TEAMS
// ======================================================

async function handleTeams(request, url, db, user) {
  const path = url.pathname;
  const method = request.method;

  if (path === "/api/teams" && method === "GET") {
    const teams = await db`
      SELECT t.*,
        p.username AS owner_username,
        (SELECT COUNT(*) FROM utvl_team_members tm
          WHERE tm.team_id = t.id) AS member_count
      FROM utvl_teams t
      JOIN utvl_profiles p ON p.id = t.owner_id
      WHERE t.status = 'active'
        AND (t.visibility = 'public' OR t.owner_id = ${user.id}
          OR EXISTS (
            SELECT 1 FROM utvl_team_members tm
            WHERE tm.team_id = t.id AND tm.user_id = ${user.id}
          ))
      ORDER BY t.created_at DESC
      LIMIT 100
    `;
    return response({ teams });
  }

  if (path === "/api/teams" && method === "POST") {
    const body = await readBody(request);
    if (!body) return response({ error: "Invalid JSON body." }, 400);

    const name = cleanText(body.name, 100);
    const description = cleanText(body.description, 3000, true);
    const logo = body.logo_url === undefined ? null : validUrl(body.logo_url);
    const website = body.website_url === undefined ? null : validUrl(body.website_url);
    const visibility = body.visibility || "public";

    if (!name || description === undefined || logo === undefined ||
        website === undefined || !["public", "private"].includes(visibility)) {
      return response({ error: "Invalid team details." }, 400);
    }

    const teams = await db`
      INSERT INTO utvl_teams
        (owner_id, name, description, logo_url, website_url, category, visibility)
      VALUES
        (${user.id}, ${name}, ${description}, ${logo}, ${website},
         ${cleanText(body.category, 80, true) ?? null}, ${visibility})
      RETURNING *
    `;

    await db`
      INSERT INTO utvl_team_members (team_id, user_id, role)
      VALUES (${teams[0].id}, ${user.id}, 'owner')
    `;

    return response({ team: teams[0] }, 201);
  }

  const membersMatch = path.match(/^\/api\/teams\/([^/]+)\/members$/);
  if (membersMatch) {
    const id = membersMatch[1];
    if (!validId(id)) return response({ error: "Invalid team ID." }, 400);

    if (method === "GET") {
      const members = await db`
        SELECT tm.id, tm.user_id, tm.role, tm.joined_at,
          p.username, p.display_name, p.avatar_url
        FROM utvl_team_members tm
        JOIN utvl_profiles p ON p.id = tm.user_id
        WHERE tm.team_id = ${id} AND p.is_public = TRUE
        ORDER BY tm.joined_at ASC
      `;
      return response({ members });
    }

    if (method === "POST") {
      const body = await readBody(request);
      if (!body || !validId(body.user_id)) {
        return response({ error: "A valid user_id is required." }, 400);
      }

      const result = await db`
        INSERT INTO utvl_team_members (team_id, user_id, role)
        SELECT ${id}, ${body.user_id}, 'member'
        WHERE EXISTS (
          SELECT 1 FROM utvl_team_members
          WHERE team_id = ${id}
            AND user_id = ${user.id}
            AND role IN ('owner', 'admin')
        )
        ON CONFLICT (team_id, user_id) DO NOTHING
        RETURNING *
      `;

      return result.length ? response({ membership: result[0] }, 201)
        : response({ error: "Permission denied or member already exists." }, 403);
    }

    if (method === "PATCH") {
      const body = await readBody(request);
      if (!body || !validId(body.user_id) ||
          !["admin", "member"].includes(body.role)) {
        return response({ error: "Invalid membership details." }, 400);
      }

      const result = await db`
        UPDATE utvl_team_members target
        SET role = ${body.role}
        WHERE target.team_id = ${id}
          AND target.user_id = ${body.user_id}
          AND target.role <> 'owner'
          AND EXISTS (
            SELECT 1 FROM utvl_team_members actor
            WHERE actor.team_id = ${id}
              AND actor.user_id = ${user.id}
              AND actor.role = 'owner'
          )
        RETURNING target.*
      `;

      return result.length ? response({ membership: result[0] })
        : response({ error: "Permission denied or member not found." }, 403);
    }

    if (method === "DELETE") {
      const body = await readBody(request);
      if (!body || !validId(body.user_id)) {
        return response({ error: "A valid user_id is required." }, 400);
      }

      const result = await db`
        DELETE FROM utvl_team_members target
        WHERE target.team_id = ${id}
          AND target.user_id = ${body.user_id}
          AND target.role <> 'owner'
          AND EXISTS (
            SELECT 1 FROM utvl_team_members actor
            WHERE actor.team_id = ${id}
              AND actor.user_id = ${user.id}
              AND actor.role IN ('owner', 'admin')
          )
        RETURNING id
      `;

      return response({ success: result.length > 0 });
    }
  }

  const teamMatch = path.match(/^\/api\/teams\/([^/]+)$/);
  if (teamMatch) {
    const id = teamMatch[1];
    if (!validId(id)) return response({ error: "Invalid team ID." }, 400);

    if (method === "GET") {
      const teams = await db`
        SELECT * FROM utvl_teams
        WHERE id = ${id}
          AND (visibility = 'public' OR owner_id = ${user.id}
            OR EXISTS (SELECT 1 FROM utvl_team_members
              WHERE team_id = ${id} AND user_id = ${user.id}))
      `;
      return teams.length ? response({ team: teams[0] })
        : response({ error: "Team not found." }, 404);
    }

    if (method === "PATCH") {
      const body = await readBody(request);
      if (!body) return response({ error: "Invalid JSON body." }, 400);

      const name = body.name === undefined ? null : cleanText(body.name, 100);
      const description = body.description === undefined
        ? null : cleanText(body.description, 3000, true);
      const logo = body.logo_url === undefined ? null : validUrl(body.logo_url);
      const website = body.website_url === undefined ? null : validUrl(body.website_url);

      if ((body.name !== undefined && !name) ||
          (body.description !== undefined && description === undefined) ||
          logo === undefined || website === undefined ||
          (body.visibility !== undefined && !["public", "private"].includes(body.visibility))) {
        return response({ error: "Invalid team details." }, 400);
      }

      const teams = await db`
        UPDATE utvl_teams
        SET name = COALESCE(${name}, name),
          description = CASE WHEN ${body.description !== undefined}
            THEN ${description} ELSE description END,
          logo_url = CASE WHEN ${body.logo_url !== undefined}
            THEN ${logo} ELSE logo_url END,
          website_url = CASE WHEN ${body.website_url !== undefined}
            THEN ${website} ELSE website_url END,
          visibility = COALESCE(${body.visibility || null}, visibility),
          updated_at = NOW()
        WHERE id = ${id} AND owner_id = ${user.id}
        RETURNING *
      `;

      return teams.length ? response({ team: teams[0] })
        : response({ error: "Team not found or not owner." }, 403);
    }

    if (method === "DELETE") {
      const teams = await db`
        DELETE FROM utvl_teams
        WHERE id = ${id} AND owner_id = ${user.id}
        RETURNING id
      `;
      return teams.length ? response({ success: true })
        : response({ error: "Team not found or not owner." }, 403);
    }
  }

  return response({ error: "Team route not found." }, 404);
}

// ======================================================
// PROJECTS
// ======================================================

async function handleProjects(request, url, db, user) {
  const path = url.pathname;
  const method = request.method;

  if (path === "/api/projects" && method === "GET") {
    const category = url.searchParams.get("category") || "";
    const projects = await db`
      SELECT pr.*,
        p.username AS owner_username,
        p.display_name AS owner_display_name,
        t.name AS team_name
      FROM utvl_projects pr
      JOIN utvl_profiles p ON p.id = pr.owner_id
      LEFT JOIN utvl_teams t ON t.id = pr.team_id
      WHERE (
        (pr.visibility = 'public' AND p.is_public = TRUE)
        OR pr.owner_id = ${user.id}
        OR EXISTS (
          SELECT 1 FROM utvl_project_members pm
          WHERE pm.project_id = pr.id
            AND pm.user_id = ${user.id}
            AND pm.status = 'active'
        )
        OR EXISTS (
          SELECT 1 FROM utvl_team_members tm
          WHERE tm.team_id = pr.team_id AND tm.user_id = ${user.id}
        )
      )
      AND (${category} = '' OR pr.category = ${category})
      ORDER BY pr.created_at DESC
      LIMIT 100
    `;
    return response({ projects });
  }

  if (path === "/api/projects" && method === "POST") {
    const body = await readBody(request);
    if (!body) return response({ error: "Invalid JSON body." }, 400);

    const title = cleanText(body.title, 150);
    const description = cleanText(body.description, 10000, true);
    const technologies = cleanArray(body.technologies || []);
    const tags = cleanArray(body.tags || []);
    const cover = body.cover_image_url === undefined ? null : validUrl(body.cover_image_url);
    const repository = body.repository_url === undefined ? null : validUrl(body.repository_url);
    const demo = body.live_demo_url === undefined ? null : validUrl(body.live_demo_url);
    const docs = body.documentation_url === undefined ? null : validUrl(body.documentation_url);
    const visibility = body.visibility || "public";
    const status = body.status || "idea";

    if (!title || description === undefined || !technologies || !tags ||
        cover === undefined || repository === undefined || demo === undefined ||
        docs === undefined ||
        !["public", "private", "unlisted"].includes(visibility) ||
        !PROJECT_STATUSES.includes(status) ||
        (body.team_id != null && !validId(body.team_id))) {
      return response({ error: "Invalid project details." }, 400);
    }

    if (body.team_id) {
      const membership = await db`
        SELECT 1 FROM utvl_team_members
        WHERE team_id = ${body.team_id} AND user_id = ${user.id}
      `;
      if (!membership.length) {
        return response({ error: "You must belong to the selected team." }, 403);
      }
    }

    const projects = await db`
      INSERT INTO utvl_projects (
        owner_id, team_id, title, description, category, status,
        visibility, cover_image_url, repository_url, live_demo_url,
        documentation_url, technologies, tags, started_at, completed_at
      )
      VALUES (
        ${user.id}, ${body.team_id || null}, ${title}, ${description},
        ${cleanText(body.category, 80, true) ?? null}, ${status},
        ${visibility}, ${cover}, ${repository}, ${demo}, ${docs},
        ${technologies}, ${tags}, ${body.started_at || null},
        ${body.completed_at || null}
      )
      RETURNING *
    `;

    return response({ project: projects[0] }, 201);
  }

  const membersMatch = path.match(/^\/api\/projects\/([^/]+)\/members$/);
  if (membersMatch) {
    const id = membersMatch[1];
    if (!validId(id)) return response({ error: "Invalid project ID." }, 400);

    if (method === "GET") {
      const members = await db`
        SELECT pm.id, pm.user_id, pm.role, pm.status, pm.created_at,
          p.username, p.display_name, p.avatar_url
        FROM utvl_project_members pm
        JOIN utvl_profiles p ON p.id = pm.user_id
        WHERE pm.project_id = ${id}
          AND (pm.status = 'active' OR EXISTS (
            SELECT 1 FROM utvl_projects pr
            WHERE pr.id = ${id} AND pr.owner_id = ${user.id}
          ))
          AND p.is_public = TRUE
        ORDER BY pm.created_at ASC
      `;
      return response({ members });
    }

    if (method === "POST") {
      const body = await readBody(request);
      if (!body || !validId(body.user_id) ||
          !["editor", "viewer"].includes(body.role || "editor")) {
        return response({ error: "Invalid invitation details." }, 400);
      }

      const result = await db`
        INSERT INTO utvl_project_members
          (project_id, user_id, invited_by, role, status)
        SELECT ${id}, ${body.user_id}, ${user.id},
          ${body.role || "editor"}, 'pending'
        WHERE EXISTS (
          SELECT 1 FROM utvl_projects
          WHERE id = ${id} AND owner_id = ${user.id}
        )
        ON CONFLICT (project_id, user_id) DO NOTHING
        RETURNING *
      `;

      return result.length ? response({ invitation: result[0] }, 201)
        : response({ error: "Project not found, not owner, or invitation already exists." }, 403);
    }

    if (method === "PATCH") {
      const body = await readBody(request);
      if (!body || !validId(body.user_id)) {
        return response({ error: "Invalid member details." }, 400);
      }

      if (body.action === "accept") {
        const result = await db`
          UPDATE utvl_project_members
          SET status = 'active', updated_at = NOW()
          WHERE project_id = ${id} AND user_id = ${user.id}
            AND status = 'pending'
          RETURNING *
        `;
        return result.length ? response({ membership: result[0] })
          : response({ error: "Invitation not found." }, 404);
      }

      if (!["editor", "viewer"].includes(body.role)) {
        return response({ error: "Invalid project role." }, 400);
      }

      const result = await db`
        UPDATE utvl_project_members pm
        SET role = ${body.role}, updated_at = NOW()
        WHERE pm.project_id = ${id}
          AND pm.user_id = ${body.user_id}
          AND EXISTS (
            SELECT 1 FROM utvl_projects
            WHERE id = ${id} AND owner_id = ${user.id}
          )
        RETURNING pm.*
      `;

      return result.length ? response({ membership: result[0] })
        : response({ error: "Member not found or permission denied." }, 403);
    }

    if (method === "DELETE") {
      const body = await readBody(request);
      if (!body || !validId(body.user_id)) {
        return response({ error: "A valid user_id is required." }, 400);
      }

      const result = await db`
        DELETE FROM utvl_project_members pm
        WHERE pm.project_id = ${id}
          AND pm.user_id = ${body.user_id}
          AND (
            pm.user_id = ${user.id}
            OR EXISTS (
              SELECT 1 FROM utvl_projects
              WHERE id = ${id} AND owner_id = ${user.id}
            )
          )
        RETURNING id
      `;

      return response({ success: result.length > 0 });
    }
  }

  const projectMatch = path.match(/^\/api\/projects\/([^/]+)$/);
  if (projectMatch) {
    const id = projectMatch[1];
    if (!validId(id)) return response({ error: "Invalid project ID." }, 400);

    if (method === "GET") {
      const projects = await db`
        SELECT pr.*, p.username AS owner_username,
          p.display_name AS owner_display_name
        FROM utvl_projects pr
        JOIN utvl_profiles p ON p.id = pr.owner_id
        WHERE pr.id = ${id}
          AND (
            (pr.visibility = 'public' AND p.is_public = TRUE)
            OR pr.owner_id = ${user.id}
            OR EXISTS (
              SELECT 1 FROM utvl_project_members pm
              WHERE pm.project_id = pr.id AND pm.user_id = ${user.id}
                AND pm.status = 'active'
            )
            OR EXISTS (
              SELECT 1 FROM utvl_team_members tm
              WHERE tm.team_id = pr.team_id AND tm.user_id = ${user.id}
            )
          )
      `;
      return projects.length ? response({ project: projects[0] })
        : response({ error: "Project not found." }, 404);
    }

    if (method === "PATCH") {
      const body = await readBody(request);
      if (!body) return response({ error: "Invalid JSON body." }, 400);

      const title = body.title === undefined ? null : cleanText(body.title, 150);
      const description = body.description === undefined
        ? null : cleanText(body.description, 10000, true);
      const technologies = cleanArray(body.technologies);
      const tags = cleanArray(body.tags);
      const status = body.status;
      const visibility = body.visibility;

      if ((body.title !== undefined && !title) ||
          (body.description !== undefined && description === undefined) ||
          technologies === null || tags === null ||
          (status !== undefined && !PROJECT_STATUSES.includes(status)) ||
          (visibility !== undefined && !["public", "private", "unlisted"].includes(visibility))) {
        return response({ error: "Invalid project details." }, 400);
      }

      const result = await db`
        UPDATE utvl_projects
        SET title = COALESCE(${title}, title),
          description = CASE WHEN ${body.description !== undefined}
            THEN ${description} ELSE description END,
          status = COALESCE(${status || null}, status),
          visibility = COALESCE(${visibility || null}, visibility),
          technologies = COALESCE(${technologies}, technologies),
          tags = COALESCE(${tags}, tags),
          updated_at = NOW()
        WHERE id = ${id} AND owner_id = ${user.id}
        RETURNING *
      `;

      return result.length ? response({ project: result[0] })
        : response({ error: "Project not found or not owner." }, 403);
    }

    if (method === "DELETE") {
      const result = await db`
        DELETE FROM utvl_projects
        WHERE id = ${id} AND owner_id = ${user.id}
        RETURNING id
      `;
      return result.length ? response({ success: true })
        : response({ error: "Project not found or not owner." }, 403);
    }
  }

  return response({ error: "Project route not found." }, 404);
}

// ======================================================
// PORTFOLIOS
// ======================================================

async function handlePortfolios(request, url, db, user) {
  const path = url.pathname;
  const method = request.method;

  if (path === "/api/portfolios" && method === "GET") {
    const portfolios = await db`
      SELECT pf.*, p.username, p.display_name, p.avatar_url,
        p.utvl_id, p.country_code, p.country_name
      FROM utvl_portfolios pf
      JOIN utvl_profiles p ON p.id = pf.user_id
      WHERE pf.user_id = ${user.id}
      LIMIT 1
    `;
    return response({ portfolio: portfolios[0] || null });
  }

  if (path === "/api/portfolios" && method === "PUT") {
    const body = await readBody(request);
    if (!body) return response({ error: "Invalid JSON body." }, 400);

    const headline = cleanText(body.headline, 150, true);
    const bio = cleanText(body.bio, 5000, true);
    const location = cleanText(body.location, 150, true);
    const website = body.website_url === undefined ? null : validUrl(body.website_url);
    const github = body.github_url === undefined ? null : validUrl(body.github_url);
    const linkedin = body.linkedin_url === undefined ? null : validUrl(body.linkedin_url);
    const visibility = body.visibility || "public";

    if (headline === undefined || bio === undefined || location === undefined ||
        website === undefined || github === undefined || linkedin === undefined ||
        !["public", "private", "unlisted"].includes(visibility)) {
      return response({ error: "Invalid portfolio details." }, 400);
    }

    const portfolios = await db`
      INSERT INTO utvl_portfolios (
        user_id, headline, bio, location, website_url,
        github_url, linkedin_url, visibility
      )
      VALUES (
        ${user.id}, ${headline}, ${bio}, ${location}, ${website},
        ${github}, ${linkedin}, ${visibility}
      )
      ON CONFLICT (user_id) DO UPDATE SET
        headline = EXCLUDED.headline,
        bio = EXCLUDED.bio,
        location = EXCLUDED.location,
        website_url = EXCLUDED.website_url,
        github_url = EXCLUDED.github_url,
        linkedin_url = EXCLUDED.linkedin_url,
        visibility = EXCLUDED.visibility,
        updated_at = NOW()
      RETURNING *
    `;

    return response({ portfolio: portfolios[0] });
  }

  const publicMatch = path.match(/^\/api\/portfolios\/([^/]+)$/);
  if (publicMatch && method === "GET") {
    const identifier = publicMatch[1];

    const portfolios = await db`
      SELECT pf.*, p.username, p.display_name, p.avatar_url,
        p.utvl_id, p.country_code, p.country_name
      FROM utvl_portfolios pf
      JOIN utvl_profiles p ON p.id = pf.user_id
      WHERE (p.username = ${identifier} OR p.utvl_id = ${identifier})
        AND p.is_public = TRUE
        AND pf.visibility = 'public'
        AND p.account_status = 'active'
      LIMIT 1
    `;

    return portfolios.length ? response({ portfolio: portfolios[0] })
      : response({ error: "Public portfolio not found." }, 404);
  }

  return response({ error: "Portfolio route not found." }, 404);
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
      
      if (url.pathname.startsWith("/api/recommendations/")) {
        const db = getDatabase(env);
        return await handleRecommendations(request, env, url, db);
      }

      if (url.pathname.startsWith("/api/community/") ||
          url.pathname.startsWith("/api/groups") ||
          url.pathname.startsWith("/api/teams") ||
          url.pathname.startsWith("/api/projects") ||
          url.pathname.startsWith("/api/portfolios")) {

        const user = await authenticate(request, env);
        if (!user) {
          return response({ error: "Authentication required." }, 401);
        }

        const db = getDatabase(env);
        const profile = await requireProfile(db, user);

        if (!profile) {
          return response({
            error: "An active UT-VL profile is required.",
          }, 403);
        }

        if (url.pathname.startsWith("/api/community/")) {
          return await handleCommunity(request, env, url, db, user);
        }

        if (url.pathname.startsWith("/api/groups")) {
          return await handleGroups(request, url, db, user);
        }

        if (url.pathname.startsWith("/api/teams")) {
          return await handleTeams(request, url, db, user);
        }

        if (url.pathname.startsWith("/api/projects")) {
          return await handleProjects(request, url, db, user);
        }

        if (url.pathname.startsWith("/api/portfolios")) {
          return await handlePortfolios(request, url, db, user);
        }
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
