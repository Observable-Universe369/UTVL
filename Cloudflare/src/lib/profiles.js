
import { getDatabase } from "./database.js";

const USERNAME_PATTERN = /^[a-z0-9_]{3,24}$/;

function generateUsername(userId) {
  return `user_${userId.replaceAll("-", "").slice(0, 16)}`;
}

function generateUtvlId(userId) {
  return `UTVL-${userId.replaceAll("-", "").toUpperCase()}`;
}

function normalizeName(value) {
  if (typeof value !== "string") return "UT-VL User";

  const name = value.trim().slice(0, 60);

  return name || "UT-VL User";
}

/**
 * Create a profile after successful authentication.
 *
 * Identity and privileged fields are controlled by the server.
 */
export async function createOrGetProfile(env, user) {
  if (!user?.userId) {
    throw new Error("Authenticated user identity is required.");
  }

  const sql = getDatabase(env);

  const userId = user.userId;
  const username = generateUsername(userId);
  const utvlId = generateUtvlId(userId);

  const result = await sql`
    INSERT INTO public.utvl_profiles (
      id,
      utvl_id,
      username,
      display_name
    )
    VALUES (
      ${userId}::uuid,
      ${utvlId},
      ${username},
      'UT-VL User'
    )
    ON CONFLICT (id)
    DO UPDATE SET
      updated_at = NOW()
    RETURNING
      id,
      utvl_id,
      username,
      display_name,
      avatar_url,
      bio,
      country_code,
      country_name,
      is_creator,
      is_verified,
      is_public,
      account_status,
      created_at,
      updated_at
  `;

  if (!result.length) {
    throw new Error("Unable to create or retrieve UT-VL profile.");
  }

  return result[0];
}

/**
 * Retrieve the authenticated user's profile.
 */
export async function getMyProfile(env, userId) {
  const sql = getDatabase(env);

  const result = await sql`
    SELECT
      id,
      utvl_id,
      username,
      display_name,
      avatar_url,
      bio,
      country_code,
      country_name,
      is_creator,
      is_verified,
      is_public,
      account_status,
      created_at,
      updated_at
    FROM public.utvl_profiles
    WHERE id = ${userId}::uuid
    LIMIT 1
  `;

  return result[0] ?? null;
}

/**
 * Retrieve a public profile using its UT-VL ID.
 */
export async function getPublicProfile(env, utvlId) {
  const sql = getDatabase(env);

  const result = await sql`
    SELECT
      utvl_id,
      username,
      display_name,
      avatar_url,
      bio,
      country_code,
      country_name,
      is_creator,
      is_verified,
      created_at
    FROM public.utvl_profiles
    WHERE utvl_id = ${utvlId}
      AND is_public = TRUE
      AND account_status = 'active'
    LIMIT 1
  `;

  return result[0] ?? null;
}

/**
 * Update user-editable profile information.
 * Creator and verification privileges cannot be changed here.
 */
export async function updateMyProfile(env, userId, input) {
  const sql = getDatabase(env);

  const displayName =
    typeof input.display_name === "string"
      ? input.display_name.trim()
      : null;

  const username =
    typeof input.username === "string"
      ? input.username.trim().toLowerCase()
      : null;

  const bio =
    typeof input.bio === "string"
      ? input.bio.trim()
      : null;

  const countryCode =
    typeof input.country_code === "string"
      ? input.country_code.trim().toUpperCase()
      : null;

  const countryName =
    typeof input.country_name === "string"
      ? input.country_name.trim()
      : null;

  const avatarUrl =
    typeof input.avatar_url === "string"
      ? input.avatar_url.trim()
      : null;

  const isPublic =
    typeof input.is_public === "boolean"
      ? input.is_public
      : null;

  if (
    username !== null &&
    !USERNAME_PATTERN.test(username)
  ) {
    throw new Error("Username must contain 3–24 lowercase letters, numbers or underscores.");
  }

  if (
    displayName !== null &&
    (displayName.length < 1 || displayName.length > 60)
  ) {
    throw new Error("Display name must contain 1–60 characters.");
  }

  if (countryCode !== null && !/^[A-Z]{2}$/.test(countryCode)) {
    throw new Error("Invalid country code.");
  }

  if (
    avatarUrl !== null &&
    (!avatarUrl.startsWith("https://") || avatarUrl.length > 2048)
  ) {
    throw new Error("Avatar URL must be a valid HTTPS URL.");
  }

  if (bio !== null && bio.length > 300) {
    throw new Error("Bio cannot exceed 300 characters.");
  }

  if (countryName !== null && countryName.length > 100) {
    throw new Error("Country name is too long.");
  }

  const sqlClient = sql;

  const result = await sqlClient`
    UPDATE public.utvl_profiles
    SET
      display_name = COALESCE(${displayName}, display_name),
      username = COALESCE(${username}, username),
      bio = COALESCE(${bio}, bio),
      country_code = COALESCE(${countryCode}, country_code),
      country_name = COALESCE(${countryName}, country_name),
      avatar_url = COALESCE(${avatarUrl}, avatar_url),
      is_public = COALESCE(${isPublic}, is_public),
      updated_at = NOW()
    WHERE id = ${userId}::uuid
      AND account_status = 'active'
    RETURNING
      id,
      utvl_id,
      username,
      display_name,
      avatar_url,
      bio,
      country_code,
      country_name,
      is_creator,
      is_verified,
      is_public,
      account_status,
      created_at,
      updated_at
  `;

  return result[0] ?? null;
}
