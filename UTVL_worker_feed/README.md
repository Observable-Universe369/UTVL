
# UT-VL Feed Worker

Cloudflare Worker serving video-feed data for the UT-VL Android application.

## Architecture

- Cloudflare Workers: API execution
- Neon PostgreSQL: video metadata storage
- Cloudflare Cache API: feed response caching
- Expo / React Native: application frontend

## API Endpoints

### Health
GET /api/health

Checks Worker availability and Neon database connectivity.

### Video Feed
GET /api/videos?limit=20

Returns approved video records from `utility_videos`.

The limit must be between 1 and 50. Default: 20.

## Database

The Worker connects to Neon PostgreSQL using the Cloudflare secret:

- `DATABASE_URL`

Never commit database credentials to GitHub.

## Optional Configuration

- `ALLOWED_ORIGINS`: comma-separated trusted browser origins.

Native Android requests without an Origin header are supported.

## Local Development

Install dependencies:

```bash
npm install
```

Run locally:

```bash
npm run dev
```

Run tests:

```bash
npm test
```

## Deployment

Deploy through the configured Cloudflare Git integration after tests pass.

## Security

- Keep `DATABASE_URL` private.
- Return only approved video records from the public feed.
- Validate API inputs.
- Do not expose database errors or credentials.
- Keep user-specific activity endpoints separately authenticated.
