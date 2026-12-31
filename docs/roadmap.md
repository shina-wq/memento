# Memento roadmap

Memento is built in 8 phases. What the project is and why is in the [overview](overview.md).

- **Phases 1–4** build a working audio-to-notes pipeline on hosted APIs.
- **Phases 5–7** make it something I use every day.
- **Phase 8** makes it presentable.

Uploaded recordings come first, not live capture. Until the recorder exists, I record with OBS or any recorder and upload the file.

## Progress

| Phase                                   | Status              |
| --------------------------------------- | ------------------- |
| 1. Foundation                           | ✅ Done, 2026-12-23 |
| 2. Audio upload & management            | ✅ Done, 2026-12-31 |
| 3. Processing pipeline & speech-to-text | ⏭️ Next             |
| 4. AI meeting intelligence              | Planned             |
| 5. Meeting workspace                    | Planned             |
| 6. Desktop recorder                     | Planned             |
| 7. Local mode                           | Planned             |
| 8. Polish & portfolio                   | Planned             |

## Milestones

| Milestone        | Phases | Outcome                                                |
| ---------------- | ------ | ------------------------------------------------------ |
| MVP              | 1–4    | Upload audio → speaker-labelled transcript → AI report |
| Daily driver     | 5–6    | Meeting workspace and one-click recording              |
| Free and private | 7      | Fully local transcription and AI                       |
| Portfolio-ready  | 8      | Public demo, docs, CI and write-up                     |

The MVP is already a strong portfolio piece. Phases 6 and 7 add the most interesting engineering to talk about.

---

## Phase 1 — Foundation

**Goal:** set up the application and its core structure.

- [x] Next.js app (frontend and backend) with TypeScript, Tailwind, ESLint and Prettier.
- [x] PostgreSQL and Prisma, with migrations.
- [x] Authentication with Better Auth. Even as a single-user app, it keeps my real data apart from the public demo account (Phase 8).
- [x] Dashboard layout: sidebar, header, navigation, light and dark themes.
- [x] Data models: user, meeting, transcript segment, report, action item.
- [x] S3-compatible file storage (Garage).
- [x] Seed script with sample meetings.
- [x] `docker compose up` starts PostgreSQL and Garage.
- [x] Environment variables validated at startup, error pages and basic tests.
- [x] CI: formatting, lint, type-check, tests and build on every push.
- [x] README with setup instructions.

**Deliverable:** I can sign in and see a dashboard filled with seed data.

Notes:

- Garage replaced MinIO, whose community edition was archived in April 2026.
- There's no job table: pg-boss (Phase 3) keeps its own.

## Phase 2 — Audio upload & management

**Goal:** bring meeting recordings into Memento.

- [x] Upload straight from the browser to storage with presigned URLs, so files never pass through the Next.js server.
- [x] Validate type, size and duration in the browser and again on the server: mp3, m4a, wav, webm, ogg, flac, mp4 and mkv, up to 500 MB and 4 hours.
- [x] Store audio privately; play it only through short-lived signed URLs.
- [x] Upload page with drag and drop, progress, Cancel and clear errors.
- [x] List uploaded meetings, each with a status: `uploaded → transcribing → analyzing → ready / failed`.
- [x] Meeting page with details and an audio player.
- [x] Delete a meeting, after a confirmation, including its stored audio.
- [x] Seed sample clip: 31 seconds of a meeting read by two text-to-speech voices.
- [x] Favicon, app icons, link preview image and SEO metadata.

**Deliverable:** I can upload, store and manage meeting recordings.

Notes:

- The file's size and type are signed into the upload URL, so storage itself rejects anything else.
- The meeting is created only after the file is stored, so half-finished uploads never show up in the list.
- Known gap: an upload abandoned after the file is stored leaves a file with no meeting. Phase 8's cleanup job removes them.
- Known gap: uploads need storage the browser can reach. Once the app runs anywhere but my own machine, storage needs a public address.

## Phase 3 — Processing pipeline & speech-to-text

**Goal:** turn recordings into accurate, speaker-labelled transcripts automatically.

- [ ] Background jobs with **pg-boss**, a job queue on the existing Postgres. No Redis.
- [ ] Start a processing job automatically after each upload.
- [ ] A `TranscriptionProvider` interface, so the speech-to-text service can be swapped later.
- [ ] First provider: **Deepgram** (speaker labels built in; the $200 free credit covers hundreds of hours).
- [ ] Store the transcript as segments: speaker, start time, end time, text.
- [ ] Retry failed jobs, and show a clear error when they keep failing.
- [ ] Show transcripts on the meeting page, with timestamps and speakers.
- [ ] Decide where the worker runs: it must run all the time, so not on Vercel.

**Deliverable:** I upload audio and get a readable, speaker-labelled transcript without doing anything else.

## Phase 4 — AI meeting intelligence

**Goal:** turn raw transcripts into useful meeting information.

- [ ] Run AI analysis as its own job after transcription, so it can be rerun without re-transcribing.
- [ ] An `LLMProvider` interface, like the transcription one. Start with a cheap hosted model.
- [ ] Generate a concise summary.
- [ ] Extract key discussion points.
- [ ] Identify decisions.
- [ ] Extract action items, with an owner and due date when mentioned. Flag the ones assigned to me.
- [ ] Return results as structured output with a fixed JSON schema.
- [ ] Link each decision and action item to the transcript segment it came from.
- [ ] Evaluation set: 5–10 real recordings with expected outputs, plus a script that scores reports against them. Rerun it on every prompt or model change.

**Deliverable:** every processed meeting gets a consistent report, and each claim in it traces back to the transcript.

## Phase 5 — Meeting workspace

**Goal:** make meeting information useful day to day.

- [ ] Show the summary, decisions, action items and transcript side by side on the meeting page.
- [ ] Jump from any report item to its moment in the transcript and audio.
- [ ] Rename speakers ("Speaker 1" → "Ama"), and remember voices I name often.
- [ ] Edit the meeting's title and date, and the generated notes and action items.
- [ ] A "My action items" view across all meetings, with done / not done.
- [ ] Transcript search (Postgres full-text search).
- [ ] Meeting history and filters.
- [ ] _Stretch:_ "Ask my meetings": questions across all transcripts with pgvector, with answers that cite meetings and timestamps.

**Deliverable:** a workspace I use to review meetings and keep track of what I owe people.

## Phase 6 — Desktop recorder

**Goal:** remove the manual record-then-upload step.

- [ ] A small **Tauri** tray app for Windows.
- [ ] Record the microphone and system audio together (WASAPI loopback). This captures any meeting app, with no bot joining the call.
- [ ] Cancel echo, so my voice isn't recorded twice without headphones.
- [ ] Start and stop from the tray, with a visible "recording" indicator.
- [ ] Upload the finished recording automatically, into the Phase 3 pipeline.
- [ ] Tell other participants I'm recording, and follow local rules on recording consent.
- [ ] _Stretch:_ detect when a meeting starts and offer to record.

**Deliverable:** I click Record at the start of a meeting, and the report shows up in Memento after it ends.

## Phase 7 — Local mode

**Goal:** run Memento for free, with audio that never leaves my machine.

- [ ] A Python worker (FastAPI) running **WhisperX**: transcription, word-level timestamps and speaker labels, all local.
- [ ] Plug it in as a second `TranscriptionProvider`. The pipeline stays the same.
- [ ] **Ollama** as a second `LLMProvider` for local summaries.
- [ ] A settings toggle: hosted (fast) or local (free, private).
- [ ] Run the evaluation set on both modes and compare quality and speed.

**Deliverable:** Memento runs fully offline, and I have numbers comparing local and hosted quality.

## Phase 8 — Polish & portfolio

**Goal:** make Memento reliable and easy for others to evaluate.

- [ ] **Public demo:** a read-only demo account with pre-processed meetings, so visitors can explore without spending my API credits. Sign-up turned off.
- [ ] **README:** a short demo video or GIF, an architecture diagram, setup steps and design decisions.
- [ ] **Write-up:** what I learned, including the local-vs-hosted evaluation results.
- [ ] **CI:** add the evaluation script to the existing checks.
- [ ] **Tests:** unit tests for the pipeline, plus a few end-to-end tests of upload to report.
- [ ] **Reliability:** basic error tracking (e.g. Sentry free tier) and job-failure logs.
- [ ] **Data:** a retention setting (for example, delete audio after transcription), and a cleanup job that deletes stored recordings no meeting points to.
- [ ] **Deployment:** host the demo on a free or cheap tier, with hosted Postgres and storage. Keep my own data on my own machine.

**Deliverable:** a portfolio-ready project people can try in the browser, understand from the README, and run locally with one command.
