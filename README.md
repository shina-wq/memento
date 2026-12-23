# Memento

A personal AI meeting assistant. Record or upload a meeting, and get a speaker-labelled transcript, a summary, decisions and action items.

> Work in progress: Phase 1 (foundation).

## Tech stack

- [Next.js](https://nextjs.org) (App Router) with TypeScript
- [Tailwind CSS](https://tailwindcss.com)
- ESLint and Prettier

## Getting started

Requirements: Node.js 24 or later.

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command                | What it does                     |
| ---------------------- | -------------------------------- |
| `npm run dev`          | Start the development server     |
| `npm run build`        | Build for production             |
| `npm start`            | Run the production build         |
| `npm run lint`         | Lint with ESLint                 |
| `npm run typecheck`    | Type-check with TypeScript       |
| `npm run format`       | Format all files with Prettier   |
| `npm run format:check` | Check formatting without writing |

## Project structure

```
src/
  app/          Routes, layouts and pages (Next.js App Router)
  components/   Reusable UI components
  lib/          Shared utilities and server-side code
```

Folders are added as they are needed.
