
import { neon } from "@neondatabase/serverless";

/**
 * UT-VL Neon Database Client
 *
 * DATABASE_URL must be configured as a Cloudflare
 * Worker secret. Never hardcode database credentials.
 */

let databaseClient = null;

export function getDatabase(env) {
  if (!env.DATABASE_URL) {
    throw new Error("Neon database configuration is missing.");
  }

  if (!databaseClient || databaseClient.url !== env.DATABASE_URL) {
    databaseClient = {
      url: env.DATABASE_URL,
      sql: neon(env.DATABASE_URL),
    };
  }

  return databaseClient.sql;
}

/**
 * Check Neon database connectivity.
 */
export async function checkDatabase(env) {
  const sql = getDatabase(env);

  const result = await sql`
    SELECT
      current_database() AS database_name,
      NOW() AS server_time
  `;

  return result[0];
}
