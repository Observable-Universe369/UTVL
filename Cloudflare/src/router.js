
import { handleProfileRoutes } from "./routes/profile.js";
import { handleWorldRoutes } from "./routes/world.js";

export async function handleNewApiRoutes(request, env, url) {
  const path = url.pathname;

  if (
    path === "/api/v1/profile/sync" ||
    path === "/api/v1/profile/me" ||
    path.startsWith("/api/v1/profiles/")
  ) {
    return handleProfileRoutes(request, env, url);
  }

  if (path === "/api/v1/world/rankings") {
    return handleWorldRoutes(request, env, url);
  }

  return null;
}
