
import { describe, it, expect, vi } from "vitest";
import worker from "../src/index.js";

function createEnv(overrides = {}) {
  return {
    ALLOWED_ORIGINS: "https://utvl.net",
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_ANON_KEY: "test-anon-key",
    ...overrides
  };
}

function createRequest(path, options = {}) {
  return new Request(`https://worker.test${path}`, {
    method: options.method || "GET",
    headers: options.headers || {}
  });
}

describe("UT-VL Cloudflare Worker", () => {
  it("returns a healthy status", async () => {
    const response = await worker.fetch(
      createRequest("/api/health"),
      createEnv(),
      { waitUntil: vi.fn() }
    );

    expect(response.status).toBe(200);

    const data = await response.json();

    expect(data.success).toBe(true);
    expect(data.service).toBe("UT-VL Feed Worker");
  });

  it("returns 404 for unknown routes", async () => {
    const response = await worker.fetch(
      createRequest("/unknown"),
      createEnv(),
      { waitUntil: vi.fn() }
    );

    expect(response.status).toBe(404);
  });

  it("rejects unsupported methods on health", async () => {
    const response = await worker.fetch(
      createRequest("/api/health", {
        method: "POST"
      }),
      createEnv(),
      { waitUntil: vi.fn() }
    );

    expect(response.status).toBe(405);
  });

  it("rejects unapproved origins", async () => {
    const response = await worker.fetch(
      createRequest("/api/health", {
        headers: {
          Origin: "https://malicious.example"
        }
      }),
      createEnv(),
      { waitUntil: vi.fn() }
    );

    expect(response.status).toBe(403);
  });

  it("handles OPTIONS requests", async () => {
    const response = await worker.fetch(
      createRequest("/api/videos", {
        method: "OPTIONS",
        headers: {
          Origin: "https://utvl.net"
        }
      }),
      createEnv(),
      { waitUntil: vi.fn() }
    );

    expect(response.status).toBe(204);
  });

  it("rejects video requests without Supabase configuration", async () => {
    const response = await worker.fetch(
      createRequest("/api/videos"),
      createEnv({
        SUPABASE_URL: "",
        SUPABASE_ANON_KEY: ""
      }),
      { waitUntil: vi.fn() }
    );

    expect(response.status).toBe(503);
  });
});

