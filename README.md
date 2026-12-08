# CineMatch

CineMatch is a static HTML/CSS/JavaScript frontend served by an Express backend. It supports Supabase Auth, Supabase PostgreSQL persistence, TMDB/OMDb discovery, and CineBuddy AI.

## Architecture

- `public/index.html`, `public/css/`, and `public/js/` provide the existing frontend.
- `server/index.js` creates the Express application.
- `server/routes/` contains authentication, watchlist, chat, and movie API routes.
- `server/middleware/auth.js` verifies Supabase access tokens and derives user identity.
- `api/index.js` exports the Express app for Vercel serverless deployment.
- `supabase/migrations/001_initial_schema.sql` creates profiles, watchlist, chats, indexes, triggers, and RLS policies.

## Installation

```powershell
npm install
copy .env.example .env
```

Fill `.env` with the credentials for local development. Never commit `.env`.

## Local development

```powershell
npm run dev
```

Open `http://localhost:8765`.

## Environment variables

- `SUPABASE_URL`: Supabase project URL.
- `SUPABASE_ANON_KEY`: Supabase publishable/anon key only. Never use the service-role key in frontend or server environment variables.
- `TMDB_API_KEY`: TMDB API key or read access token.
- `GEMINI_API_KEY`: optional Gemini API key for CineBuddy.
- `OMDB_API_KEY`: optional OMDb key.
- `APP_URL`: public application origin, including production URL.
- `PORT`: local Express port; defaults to `8765`.
- `SESSION_SECRET`: legacy SQLite-only fallback only. It is not required for Supabase Auth.

## Supabase setup

1. Create a Supabase project.
2. Add `SUPABASE_URL` and `SUPABASE_ANON_KEY` to `.env`.
3. In the Supabase SQL Editor, run `supabase/migrations/001_initial_schema.sql`.
4. Under Authentication > URL Configuration, add the local URL (`http://localhost:8765`) and production URL to allowed redirect URLs.
5. Enable email/password authentication.
6. Optional: configure Google and Facebook providers and add their provider callback URLs in Supabase.

OAuth callback behavior uses Supabase Auth directly from the browser. Provider credentials must be configured in the Supabase dashboard. The app will not claim a provider is available until Supabase is active.

## Database migration

The migration creates:

- `profiles`, keyed by `auth.users.id`
- `watchlist`, unique per `(user_id, movie_id)`
- `chats`, with per-user message JSON

RLS permits each authenticated user to read and write only their own records. SQLite remains as a local fallback only; no new SQLite writes occur in Supabase mode.

Existing SQLite records are not automatically copied to Supabase. Before production cutover, export `users`, `watchlist`, and `chats`, create matching Supabase Auth users, and transform integer IDs to UUID identities. Back up `data/cinematch.db` and do not delete it until the migration is verified.

## Testing

```powershell
npm install
npm run check
npm test
npm start
```

Tests marked mocked cover unavailable external services only. Live TMDB, Gemini, OAuth, and Supabase operations require real credentials and manual verification.

## Vercel

1. Import the GitHub repository in Vercel.
2. Add `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `TMDB_API_KEY`, `GEMINI_API_KEY`, `OMDB_API_KEY`, and `APP_URL` to every Vercel environment where you will run CineMatch (Preview and Production as needed).
3. Set `APP_URL` to the exact deployed HTTPS origin.
4. Configure Supabase redirect URLs for that origin.
5. Deploy only after SQL migration and credential checks pass.

The repository includes `api/index.js` and `vercel.json`. The Express listener is used only for local `npm start`/`npm run dev`; Vercel imports the app as a serverless function.

No production database or deployment action is performed automatically.



Live link = https://cenematch-movie-discovery.vercel.app

