
# UT-VL Feed Worker

Cloudflare Worker responsible for serving UT-VL video-feed data.

## Architecture

- Cloudflare Workers: API execution
- Supabase PostgreSQL: video metadata source
- Cloudflare Cache API: feed response caching
- UT-VL application: consumes the API

## API Endpoints

### Health
GET /api/health

Checks whether the Worker is responding.

### Video Feed
GET /api/videos?limit=20

Retrieves video records from Supabase.

The limit parameter is restricted to 1–50.

## Local Development

Install dependencies:

```bash
npm install
```

Start the local Worker:

```bash
npm run dev
```

Run tests:

```bash
npm test
```

## Environment Configuration

Configure these values through Cloudflare:

- SUPABASE_URL
- SUPABASE_ANON_KEY
- ALLOWED_ORIGINS

Never commit credentials or secret keys to GitHub.

## Deployment

After configuration and successful tests:

```bash
npm run deploy
```

## Security Requirements

- Use Supabase Row Level Security.
- Never expose the Supabase service-role key.
- Restrict allowed origins to trusted UT-VL application domains.
- Validate API inputs.
- Do not expose database errors or credentials in public responses.

## Important

Before production deployment, verify that the selected columns in
the `utility_videos` table match the actual Supabase schema.

The Worker must pass its tests before deployment.

