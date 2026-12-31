# Memento

[![CI](https://github.com/shina-wq/memento/actions/workflows/ci.yml/badge.svg)](https://github.com/shina-wq/memento/actions/workflows/ci.yml)

A personal AI meeting assistant. Record or upload a meeting, and get a speaker-labelled transcript, a summary, decisions and action items.

> Work in progress: the foundation (Phase 1) and audio uploads (Phase 2) are done; transcription (Phase 3) is next. See the [overview](docs/overview.md) and the [roadmap](docs/roadmap.md).

## Tech stack

- [Next.js](https://nextjs.org) (App Router) with TypeScript
- [Tailwind CSS](https://tailwindcss.com) and [shadcn/ui](https://ui.shadcn.com) (Base UI), with light and dark themes via [next-themes](https://github.com/pacocoursey/next-themes)
- [PostgreSQL](https://www.postgresql.org) with [Prisma ORM](https://www.prisma.io) 7
- [Better Auth](https://www.better-auth.com) for email and password sign-in
- [Garage](https://garagehq.deuxfleurs.fr) for S3-compatible file storage in development
- ESLint, Prettier and [Vitest](https://vitest.dev), checked by GitHub Actions

## Getting started

### Requirements

- [Node.js](https://nodejs.org) 24.15 or later (`.nvmrc` pins the major version)
- [Docker](https://www.docker.com) with Docker Compose, for PostgreSQL and Garage
- Free ports 3000 (app), 5432 (PostgreSQL) and 3900 (Garage)

### Setup

1. Clone the repository and install dependencies. Installing also generates the Prisma client.

   ```bash
   git clone https://github.com/shina-wq/memento.git
   cd memento
   npm install
   ```

2. Create your `.env` from the example. Its database and storage values match `docker-compose.yml` and are only for local development.

   ```bash
   cp .env.example .env
   ```

3. Generate an auth secret and paste it into `BETTER_AUTH_SECRET` in `.env`. The app won't start without it.

   ```bash
   npx auth@latest secret
   ```

4. Start PostgreSQL and Garage, then create the database tables.

   ```bash
   docker compose up -d
   npm run db:migrate
   ```

5. Optionally, add a demo account with sample meetings. It also uploads a short sample recording to Garage, so the containers must be running. Running it again resets that account, including recordings uploaded to it.

   ```bash
   npm run db:seed
   ```

6. Start the app and open [http://localhost:3000](http://localhost:3000). Create an account, or sign in with the demo account defined in `prisma/seed.ts`.

   ```bash
   npm run dev
   ```

To check that the app can reach its services, open [http://localhost:3000/api/health](http://localhost:3000/api/health). It should show `{"database":"ok","storage":"ok"}`.

### Troubleshooting

- **"Invalid environment variables" on startup:** the message names each variable that is missing or malformed. Compare your `.env` with `.env.example`.
- **Uploads fail with a CORS error in the browser console:** the app sets the bucket's CORS rules when it starts, so storage was probably down then. Start the containers and restart `npm run dev`.
- **"Storage rejected the upload (403)":** upload URLs expire after 15 minutes. Choose the file again and retry.
- **The health check shows `"error"`:** make sure the containers are running with `docker compose ps`. The server log says why the check failed.
- **A port is already in use:** stop whatever uses it, or change the port in `docker-compose.yml` and the matching URL in `.env`.
- **Start over with empty data:** `docker compose down -v` deletes the database and stored files. Then run step 4 again.

## Scripts

| Command                | What it does                                      |
| ---------------------- | ------------------------------------------------- |
| `npm run dev`          | Start the development server                      |
| `npm run build`        | Build for production                              |
| `npm start`            | Run the production build                          |
| `npm run lint`         | Lint with ESLint                                  |
| `npm run typecheck`    | Generate Next.js route types, then type-check     |
| `npm test`             | Run the tests with Vitest (watches in a terminal) |
| `npm run format`       | Format all files with Prettier                    |
| `npm run format:check` | Check formatting without writing                  |
| `npm run db:migrate`   | Create and apply a migration after schema edits   |
| `npm run db:generate`  | Regenerate the Prisma client                      |
| `npm run db:seed`      | Reset the demo account and its sample meetings    |
| `npm run db:studio`    | Browse the database in Prisma Studio              |

## Project structure

```
docker/         Config for local services (Garage)
docs/           Project overview and roadmap
prisma/         Database schema, migrations and seed script
  seed-audio/   Sample recording uploaded by the seed
src/
  app/          Routes, layouts and pages (Next.js App Router)
  components/   App components (dashboard/ holds the sidebar and header)
    ui/         shadcn/ui components (add more with npx shadcn@latest add)
  generated/    Generated Prisma client (not committed)
  hooks/        React hooks
  lib/          Shared utilities and server-side code
```

Folders are added as they are needed.

## Authentication

- `src/lib/auth.ts` configures Better Auth (email and password, sessions stored in Postgres).
- `src/proxy.ts` redirects visitors without a session cookie away from `/dashboard`. It's only a fast first check.
- `requireUser()` in `src/lib/session.ts` is the real check: it validates the session and redirects to `/sign-in` otherwise. Call it in every page, server action and route handler that needs a user.

## Environment and services

- Environment variables are validated with Zod when the server starts (`src/lib/validation/env.ts`). A missing or malformed value fails with a message naming each variable. In server code, read them from `env` in `src/lib/env.ts`, not `process.env`.
- `src/lib/storage.ts` holds the S3 client for Garage, the bucket's CORS setup and signed playback URLs.
- `GET /api/health` reports whether the app can reach the database and storage: `{"database":"ok","storage":"ok"}`, or status 503 if either is down.

## Uploads and recordings

Recordings go straight from the browser to storage, never through the Next.js server:

1. `createUpload` (`src/app/dashboard/meetings/actions.ts`) validates the file and returns a presigned PUT URL. The URL lasts 15 minutes and has the file's size and content type signed into it, so storage rejects any other file.
2. The browser uploads the file with that URL (`src/lib/upload-client.ts`), showing progress.
3. `completeUpload` checks that the file is in storage and belongs to the user, then creates the meeting with status `UPLOADED`.

Details worth knowing:

- **Limits** (`src/lib/validation/upload.ts`): mp3, m4a, wav, webm, ogg, flac, mp4 and mkv, up to 500 MB and 4 hours. The format comes from the file extension, because browsers report some types inconsistently. Video containers are accepted because OBS records to them.
- **Keys** look like `audio/{userId}/{uuid}.{ext}`. The server always picks them, and `completeUpload` only accepts keys in the user's own prefix (`src/lib/audio-key.ts`).
- **The bucket is private.** The meeting page plays audio through a signed URL that lasts an hour.
- **CORS:** the app sets the bucket's CORS rules on startup (`src/instrumentation.ts`), allowing uploads from `BETTER_AUTH_URL` only.
- **Checksums:** the S3 client only sends checksums when an operation requires them. Otherwise presigned URLs carry the checksum of an empty body, and storage rejects the real upload.
- **Deleting a meeting** removes its stored file first, then the meeting and everything attached to it. If the file can't be deleted, the meeting stays, so the delete can be retried.

## Error handling

- `error.tsx` files catch unexpected errors. The dashboard one keeps the sidebar visible and offers a retry. Server errors show a reference that matches the server log.
- `not-found.tsx` handles unknown URLs.
- Expected errors, such as a wrong password, are returned from server actions and shown in the form instead of thrown.

## SEO and icons

- The root layout sets a title template (pages set only their own name), a description, and Open Graph and Twitter tags. `src/app/opengraph-image.tsx` generates the link preview image.
- `src/app/icon.svg` is the logo mark and follows the browser's light or dark mode. `favicon.ico` and `apple-icon.png` are the same mark as images.
- Dashboard pages are marked `noindex`. `robots.ts` blocks `/dashboard` and `/api`, and `sitemap.ts` lists the public pages. Both build absolute URLs from `BETTER_AUTH_URL`.

## Tests

Tests live next to the code they test (`*.test.ts` / `*.test.tsx`) and run with Vitest and React Testing Library. Async Server Components aren't supported by Vitest, so they'll be covered by end-to-end tests later.

## Continuous integration

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push to `main` and on every pull request. It checks formatting, then lints, type-checks, runs the tests and builds the app. CI doesn't need a database or storage: it uses the values from `.env.example` with a placeholder auth secret.
