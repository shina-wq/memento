# Memento

A personal AI meeting assistant. Record or upload a meeting, and get a speaker-labelled transcript, a summary, decisions and action items.

> Work in progress: Phase 1 (foundation). See the [roadmap](docs/roadmap.md).

## Tech stack

- [Next.js](https://nextjs.org) (App Router) with TypeScript
- [Tailwind CSS](https://tailwindcss.com) and [shadcn/ui](https://ui.shadcn.com) (Base UI), with light and dark themes via [next-themes](https://github.com/pacocoursey/next-themes)
- [PostgreSQL](https://www.postgresql.org) with [Prisma ORM](https://www.prisma.io) 7
- [Better Auth](https://www.better-auth.com) for email and password sign-in
- [Garage](https://garagehq.deuxfleurs.fr) for S3-compatible file storage in development
- ESLint and Prettier

## Getting started

Requirements: Node.js 24 or later, and Docker.

```bash
cp .env.example .env    # local development settings
npx auth@latest secret  # paste the result into BETTER_AUTH_SECRET in .env
docker compose up -d    # start PostgreSQL and Garage
npm install             # also generates the Prisma client
npm run db:migrate      # apply database migrations
npm run db:seed         # optional: add a demo account with sample meetings
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). To explore with sample data, sign in with the demo account defined in `prisma/seed.ts`. Running the seed again resets that account.

## Scripts

| Command                | What it does                                      |
| ---------------------- | ------------------------------------------------- |
| `npm run dev`          | Start the development server                      |
| `npm run build`        | Build for production                              |
| `npm start`            | Run the production build                          |
| `npm run lint`         | Lint with ESLint                                  |
| `npm run typecheck`    | Type-check with TypeScript                        |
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
