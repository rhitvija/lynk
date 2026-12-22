# LYNK

A real link shortener built with Next.js, PostgreSQL, Drizzle ORM, and Google authentication.

- **Public short links:** `/:code` redirects anyone (no sign-in required), increments the click count, records the last click time, and responds with `302` + `Cache-Control: no-store`. `/r/:code` is kept as a backwards-compatible alias.
- **Private dashboard:** signed-in users create links with optional custom endings, copy real short URLs, track clicks, delete individual links, or clear their collection. Links are scoped to the owning user. The dashboard is available at `/dashboard` and in the landing page's dashboard section.
- **Google sign-in:** powered by [Better Auth](https://www.better-auth.com/) with sessions and auth tables stored in PostgreSQL through its Drizzle adapter.

## Tech Stack

- [Next.js 16](https://nextjs.org/) (App Router, Cache Components)
- [PostgreSQL](https://www.postgresql.org/)
- [Drizzle ORM](https://orm.drizzle.team/) + `drizzle-kit` migrations
- [Better Auth](https://www.better-auth.com/) with Google OAuth
- TypeScript, React 19

## Prerequisites

- Node.js 20.12+ (or 22+)
- A running PostgreSQL database (local or hosted)

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a PostgreSQL database, for example:

   ```sql
   CREATE DATABASE lynk;
   ```

3. Copy the environment template and fill it in:

   ```bash
   cp .env.example .env.local
   ```

   Generate a long random secret for `BETTER_AUTH_SECRET`:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

   Set `DATABASE_URL` to your PostgreSQL connection string and `BETTER_AUTH_URL` to your app origin (`http://localhost:3000` locally).

4. Apply the committed Drizzle migration:

   ```bash
   npm run db:migrate
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string, e.g. `postgresql://postgres:postgres@localhost:5432/lynk` |
| `BETTER_AUTH_URL` | Yes | Public app origin used for auth callbacks and cookies, e.g. `http://localhost:3000` |
| `BETTER_AUTH_SECRET` | Yes | Long random secret used to sign session cookies |
| `GOOGLE_CLIENT_ID` | Yes for Google login | OAuth 2.0 Web client ID from Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | Yes for Google login | Matching OAuth 2.0 client secret |

The Google provider is only registered when **both** `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set. Without them the app still runs, public redirects work, and clicking sign-in shows an error toast instead of redirecting to Google.

## Google OAuth Setup

1. Open the [Google Cloud Console](https://console.cloud.google.com/) and select or create a project.
2. Configure the OAuth consent screen (External is fine for testing; add your own Google account as a test user while the app is in testing mode).
3. Go to **APIs & Services → Credentials → Create credentials → OAuth client ID** and choose **Web application**.
4. Add the authorized origins and redirect URI:

   - **Authorized JavaScript origins:** `http://localhost:3000`
   - **Authorized redirect URIs:** `http://localhost:3000/api/auth/callback/google`

   For a deployed app, use your production origin and `https://your-domain.com/api/auth/callback/google` instead, and set `BETTER_AUTH_URL` to that origin.
5. Put the generated client ID and secret into `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env.local`, then restart the dev server.

## Database & Drizzle

The schema lives in `db/schema.ts` and defines the Better Auth tables (`user`, `session`, `account`, `verification`) plus `links`. Migrations are generated into `drizzle/` and committed to the repository.

| Command | Purpose |
| --- | --- |
| `npm run db:generate` | Generate a new SQL migration from changes to `db/schema.ts` |
| `npm run db:migrate` | Apply pending migrations to `DATABASE_URL` (use this for setup/deploys) |
| `npm run db:push` | Push schema changes directly without a migration file (prototyping only) |
| `npm run db:studio` | Open Drizzle Studio against the configured database |

`drizzle.config.ts` loads `.env.local` and then `.env` before reading `DATABASE_URL`, because `drizzle-kit` runs outside Next.js. Do not edit previously applied migration files; change `db/schema.ts` and generate a new migration.

### Schema Notes

- `links` columns: `id` (identity primary key), `original_url`, `short_code`, `user_id`, `clicks`, `created_at`, and `last_clicked`.
- `short_code` has a case-insensitive unique index on `lower(short_code)`, so `MyLink` and `mylink` cannot both exist.
- Check constraints enforce short code format (`^[A-Za-z0-9_-]{1,24}$`), non-negative clicks, and `http(s)` URLs up to 4,096 characters.
- Links belong to a user via `user_id` with `ON DELETE CASCADE`. Deleting a user removes their links and sessions.
- Auto-generated codes are 7 characters from an unambiguous alphabet and retry on collision.

## Routes

| Route | Auth | Behavior |
| --- | --- | --- |
| `/` | Public | Landing page. The dashboard section shows a Google sign-in gate when logged out and the link manager when signed in. |
| `/dashboard` | Public page | Dedicated dashboard page with the same sign-in gate and link manager. |
| `/:code` | Public | Atomically increments clicks, updates `last_clicked`, and `302` redirects to the saved URL. Missing/invalid codes redirect to `/?link=missing`; database failures redirect to `/?link=error`. |
| `/r/:code` | Public | Backwards-compatible alias for `/:code`. |
| `/api/links` `GET` | Required | List the signed-in user's links, newest first. |
| `/api/links` `POST` | Required | Create a link from `{ url, customCode? }`. Returns `400` with a `field` on validation errors and `409` if a custom code is taken. |
| `/api/links` `DELETE` | Required | Delete all links owned by the signed-in user. |
| `/api/links/:code` `GET` | Required | Fetch analytics for one owned link (original URL, clicks, created/last-clicked timestamps). |
| `/api/links/:code` `DELETE` | Required | Delete one link owned by the signed-in user (case-insensitive code lookup). |
| `/api/auth/[...all]` | Public | Better Auth handlers (Google sign-in, callback, session, sign-out). |

The UI displays short links as `lynk.to/{code}`, while the actual working path is `/{code}`; copy actions use the full current origin + `/{code}` URL.

## Project Structure

```text
app/
  api/auth/[...all]/route.ts   Better Auth route handler
  api/links/route.ts           List / create / clear links
  api/links/[code]/route.ts    Analytics / delete one link
  [code]/route.ts              Public redirect + click tracking
  r/[code]/route.ts            Backwards-compatible redirect alias
  dashboard/page.tsx           Dedicated dashboard page
  page.tsx                     Landing page
components/                    Navbar, auth gate, dashboard, links table, toasts
db/schema.ts                   Drizzle schema
drizzle/                       Generated SQL migrations + metadata
hooks/                         Google sign-in and clipboard hooks
lib/
  auth.ts                      Better Auth + Drizzle adapter config
  auth-client.ts               Browser auth client
  api-auth.ts                  Session lookup for route handlers
  db.ts                        Singleton pg Pool + Drizzle instance
  links.ts                     Shared validation/formatting/URL helpers
  links-repository.ts          Drizzle queries for links
  redirect.ts                  Shared public redirect handler
```

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Deploying

1. Provision a PostgreSQL database and set `DATABASE_URL`.
2. Set `BETTER_AUTH_URL` to your HTTPS production origin, plus `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`.
3. Update the Google OAuth client's authorized origin and redirect URI to the production domain.
4. Run `npm run db:migrate` against the production database before starting the app (`npm run build && npm run start`).
