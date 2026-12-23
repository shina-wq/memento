# Memento

[![CI](https://github.com/shina-wq/memento/actions/workflows/ci.yml/badge.svg)](https://github.com/shina-wq/memento/actions/workflows/ci.yml)

A personal AI meeting assistant. Record or upload a meeting, and get a speaker-labelled transcript, a summary, decisions and action items.

> Work in progress: the foundation (Phase 1) is done; uploads (Phase 2) are next. See the [roadmap](docs/roadmap.md).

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

5. Optionally, add a demo account with sample meetings. Running it again resets that account.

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
docs/           Roadmap and design notes
prisma/         Database schema and migrations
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
- `src/lib/storage.ts` holds the S3 client for Garage.
- `GET /api/health` reports whether the app can reach the database and storage: `{"database":"ok","storage":"ok"}`, or status 503 if either is down.

## Error handling

- `error.tsx` files catch unexpected errors. The dashboard one keeps the sidebar visible and offers a retry. Server errors show a reference that matches the server log.
- `not-found.tsx` handles unknown URLs.
- Expected errors, such as a wrong password, are returned from server actions and shown in the form instead of thrown.

## Tests

Tests live next to the code they test (`*.test.ts` / `*.test.tsx`) and run with Vitest and React Testing Library. Async Server Components aren't supported by Vitest, so they'll be covered by end-to-end tests later.

## Continuous integration

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push to `main` and on every pull request. It checks formatting, then lints, type-checks, runs the tests and builds the app. CI doesn't need a database or storage: it uses the values from `.env.example` with a placeholder auth secret.
