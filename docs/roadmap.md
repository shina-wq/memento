# Memento

A personal AI meeting assistant: record a meeting, get a speaker-labelled transcript and a structured report. I'm building it for my own use and as a portfolio project.

## Features

1. **Meeting audio capture:** Record Google Meet, Zoom or Microsoft Teams calls from my own computer, including my microphone. No meeting bots.
2. **Speech-to-text:** Turn the recording into a transcript, with timestamps and speaker labels.
3. **AI processing:** Analyze the transcript and pull out the useful information.
4. **Meeting report:** Generate a structured summary, decisions, discussion points and action items. Each item links back to the moment in the transcript it came from.
5. **Dashboard:** Save meetings, search transcripts, revisit summaries and track my action items.
6. **Free to run:** Runs on free credits or cheap APIs, and eventually fully offline on my own machine.

---

## Project goals

Memento has two goals, and the plan is shaped by both:

1. **A tool I actually use.** It has to be cheap (ideally free) to run, private, and easy to start recording with.
2. **A portfolio piece.** Someone looking at it should see clean architecture, a real background-processing pipeline, measured AI quality, and a project they can try without installing anything.

Things that matter less because it's just me: teams, sharing, permissions, notifications and scaling. Those are cut.

---

I would build Memento in **8 phases**. Phases 1–4 produce a working audio-to-notes pipeline using hosted APIs. Phases 5–7 make it something I use every day. Phase 8 makes it presentable.

Start with uploaded recordings, not live capture. Until a meeting recorder exists, I can record with OBS or any recorder and upload the file.

## Memento development roadmap

### Phase 1 — Foundation

_Start here._

**Goal:** Set up the application and its core structure.

- Set up the Next.js app (frontend and backend).
- Configure PostgreSQL and Prisma.
- Add authentication with a library (Better Auth or Auth.js). Even as a single-user app, it needs to keep my real data separate from the public demo account (Phase 8).
- Build the dashboard layout.
- Design the data models: user, meeting, transcript segment, report, action item, job.
- Set up S3-compatible file storage (MinIO locally).
- Add a seed script with sample meetings.
- Run everything with one `docker compose up`.

**Deliverable:** A working application where I can sign in and see a dashboard filled with seed data.

### Phase 2 — Audio upload & management

**Goal:** Bring meeting recordings into Memento.

- Upload audio straight to storage with presigned URLs, so large files never pass through the Next.js server.
- Validate file types, sizes and duration.
- Store audio privately.
- List uploaded meetings.
- Track each meeting's status: `uploaded → transcribing → analyzing → ready / failed`.
- View and delete recordings. Deleting removes the stored audio too.

**Deliverable:** I can upload, store and manage meeting recordings.

### Phase 3 — Processing pipeline & speech-to-text

**Goal:** Turn recordings into accurate, speaker-labelled transcripts automatically.

- Set up background jobs with **pg-boss**, a job queue that runs on the existing Postgres. No Redis needed.
- Start a processing job automatically after each upload.
- Define a `TranscriptionProvider` interface so the speech-to-text service can be swapped later.
- Implement the first provider with **Deepgram** (speaker labels built in, and the $200 free credit covers hundreds of hours of meetings).
- Store the transcript as segments: speaker, start time, end time, text.
- Retry failed jobs and show a clear error state when they keep failing.
- Show transcripts in the dashboard, with timestamps and speakers.

**Deliverable:** I upload audio and receive a readable, speaker-labelled transcript without doing anything else.

### Phase 4 — AI meeting intelligence

**Goal:** Turn raw transcripts into useful meeting information.

- Run AI analysis as its own job after transcription, so it can be rerun without re-transcribing.
- Define an `LLMProvider` interface, like the transcription one. Start with a cheap hosted model.
- Generate a concise meeting summary.
- Extract key discussion points.
- Identify decisions.
- Extract action items, including an owner and due date when they were mentioned. Flag the ones assigned to me.
- Return the results as structured output with a fixed JSON schema.
- Link each decision and action item to the transcript segment it came from.
- Build an evaluation set: 5–10 real recordings with the expected outputs, plus a script that scores the report against them. Rerun it every time a prompt or model changes.

**Deliverable:** Every processed meeting gets a consistent AI-generated report, and each claim in it can be traced back to the transcript.

### Phase 5 — Meeting workspace

**Goal:** Make meeting information useful day to day.

- Build a detail page for each meeting.
- Show the summary, decisions, action items and transcript side by side.
- Jump from any report item to its moment in the transcript and audio.
- Rename speakers ("Speaker 1" → "Ama"), and remember voices I name often.
- Edit generated notes and action items.
- Add a "My action items" view across all meetings, with done / not done.
- Add transcript search (Postgres full-text search).
- Add meeting history and filters.
- _Stretch:_ "Ask my meetings": questions across all transcripts using pgvector, with answers that cite meetings and timestamps.

**Deliverable:** A workspace I use to review meetings and keep track of what I owe people.

### Phase 6 — Desktop recorder

**Goal:** Remove the manual record-then-upload step.

- Build a small **Tauri** tray app for Windows.
- Record the microphone and system audio together (WASAPI loopback). This captures any meeting app, with no bot joining the call.
- Cancel echo so my voice isn't recorded twice when I'm not using headphones.
- Start and stop recording from the tray, with a visible "recording" indicator.
- Upload the finished recording to Memento automatically, into the Phase 3 pipeline.
- Tell other participants I'm recording, and follow the local rules on recording consent.
- _Stretch:_ detect when a meeting starts and offer to record.

**Deliverable:** I click Record at the start of a meeting, and the report shows up in Memento after it ends.

### Phase 7 — Local mode

**Goal:** Run Memento for free, with audio that never leaves my machine.

- Add a Python worker (FastAPI) that runs **WhisperX**: transcription, word-level timestamps and speaker labels, all local.
- Plug it in as a second `TranscriptionProvider`. The pipeline stays the same.
- Add **Ollama** as a second `LLMProvider` for local summaries.
- Add a settings toggle: hosted (fast) or local (free, private).
- Run the evaluation set on both modes and compare quality and speed.

**Deliverable:** Memento runs fully offline, and I have numbers comparing local and hosted quality.

### Phase 8 — Polish & portfolio

**Goal:** Make Memento reliable and easy for others to evaluate.

- **Public demo:** a read-only demo account with pre-processed sample meetings, so visitors can explore without spending my API credits.
- **README:** a short demo video or GIF, an architecture diagram, setup steps and design decisions.
- **Write-up:** what I learned, including the local-vs-hosted evaluation results.
- **CI:** lint, type-check, tests and the evaluation script on every push (GitHub Actions).
- **Tests:** unit tests for the pipeline, plus a few end-to-end tests of upload to report.
- **Reliability:** basic error tracking (e.g. Sentry free tier) and job-failure logs.
- **Data:** a retention setting, for example deleting audio after transcription.
- **Deployment:** host the demo on a free or cheap tier, and keep my own data on my own machine.

**Deliverable:** A portfolio-ready project that people can try in the browser, understand from the README, and run locally with one command.

## Recommended development order

| Milestone        | Phases | Outcome                                                |
| ---------------- | ------ | ------------------------------------------------------ |
| MVP              | 1–4    | Upload audio → speaker-labelled transcript → AI report |
| Daily driver     | 5–6    | Meeting workspace and one-click recording              |
| Free and private | 7      | Fully local transcription and AI                       |
| Portfolio-ready  | 8      | Public demo, docs, CI and write-up                     |

The MVP is already a strong portfolio piece. Phases 6 and 7 add the most interesting engineering to talk about.

## Tech stack

| Layer                   | Technology                                                        |
| ----------------------- | ----------------------------------------------------------------- |
| Frontend                | Next.js (App Router), TypeScript, Tailwind                        |
| Backend                 | Next.js route handlers and server actions                         |
| Database                | PostgreSQL + Prisma                                               |
| File storage            | S3-compatible storage (MinIO locally), with presigned uploads     |
| Background jobs         | pg-boss (job queue inside Postgres)                               |
| Speech-to-text (hosted) | Deepgram, with built-in speaker labels and $200 free credit       |
| Speech-to-text (local)  | WhisperX in a Python/FastAPI worker                               |
| AI processing           | A cheap hosted LLM with structured outputs; Ollama for local mode |
| Search                  | Postgres full-text search; pgvector for "ask my meetings"         |
| Authentication          | Better Auth or Auth.js                                            |
| Desktop recorder        | Tauri (Rust) with WASAPI mic + loopback capture                   |
| Deployment              | Docker Compose locally; a free or cheap host for the demo         |

Notes on the choices:

- **Groq** is a cheap alternative for hosted transcription (about $0.04 per hour of audio for whisper-large-v3-turbo), but it doesn't label speakers, and its free tier caps files at 25 MB. It's fine for testing, not as the main provider.
- **WhisperX** needs a free Hugging Face token for its speaker-labelling models. It's fast on an NVIDIA GPU and much slower on CPU, so check what my machine can do before planning around it.
- **Keep the main app in TypeScript.** The Python worker only exists because the local models are Python libraries, and it sits behind the same provider interface as the hosted APIs.

## Five principles

Settle these before you start building:

1. **Audio upload comes first.** Don't build the recorder before the transcription and AI pipeline works.
2. **Processing runs in the background from day one.** Uploads start jobs. Nothing slow runs inside a web request.
3. **Providers are swappable.** Transcription and AI sit behind interfaces, so hosted and local options are a configuration change, not a rewrite.
4. **AI outputs are editable and traceable.** Every decision and action item can be corrected, and links back to the part of the transcript it came from.
5. **AI quality is measured, not guessed.** The evaluation set runs on every prompt or model change, and its results go in the write-up.

## Prior art

Two open-source local meeting-note apps already exist. Memento is for learning and for my portfolio, so I use them as references and a benchmark, not as a base to fork.

| Project                                                            | License                                                 | Stack                                                                            | Windows | Role in Memento                                                                               |
| ------------------------------------------------------------------ | ------------------------------------------------------- | -------------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------- |
| [Meetily](https://github.com/Zackriya-Solutions/meetily)           | MIT (Community Edition; PRO is a separate paid product) | Tauri + Rust, Next.js frontend, whisper.cpp / Parakeet, Ollama or cloud LLMs     | Yes     | Main reference for the Phase 6 recorder and Phase 7 local models; stopgap tool now; benchmark |
| [anarlog](https://github.com/fastrepl/anarlog) (formerly Hyprnote) | MIT, except `enterprise/`, which is commercial          | Native Rust (GPUI), Rust crates for audio capture, transcription and diarization | Beta    | Second reference, mainly for diarization                                                      |

How I use them:

1. **Now:** install Meetily and use it for my real meetings until Memento's recorder exists. Its recordings and transcripts become starting material for my evaluation set.
2. **Phase 6:** read Meetily's Rust code for recording mic and system audio together before writing my own. If I copy a module, I keep its MIT copyright notice in the file and list it in `THIRD_PARTY_NOTICES.md`, and I check the licenses of anything that module itself borrowed (Meetily credits Screenpipe and `transcribe-rs`).
3. **Phase 7:** compare how both handle local Whisper models and diarization before building the WhisperX worker.
4. **Phase 8:** run my evaluation recordings through Meetily and Memento and compare the reports in the write-up. Speaker labels are a paid PRO feature in Meetily, so that's a fair point of difference to measure.
5. **Never:** copy anything from anarlog's `enterprise/` folder, or fork either project and rebrand it as Memento.

## My recommendation

The first MVP needs six capabilities:

- Authentication.
- Audio upload.
- Automatic background processing.
- Speaker-labelled transcription.
- AI-generated meeting summaries.
- Extracted decisions and action items, linked to the transcript.

**Milestone to aim for:** Upload a 30-minute meeting recording and, without doing anything else, receive a speaker-labelled transcript and a structured meeting report within a few minutes, for less than a few cents.

Once that works reliably, Memento has a solid foundation.

---

## Phase 1: Foundation timeline

| Day   | Tasks                                                                                                                                                | Expected outcome                                  |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Day 1 | Set up Next.js, TypeScript, Tailwind, ESLint/Prettier, the GitHub repository and the project structure.                                              | The application runs locally.                     |
| Day 2 | Set up Docker Compose with PostgreSQL and MinIO. Configure Prisma and the first schema: user, meeting, transcript segment, report, action item, job. | Database connection and migrations work.          |
| Day 3 | Add authentication with Better Auth or Auth.js. Protect the dashboard routes.                                                                        | I can register, log in and log out.               |
| Day 4 | Build the dashboard layout: sidebar, header and navigation.                                                                                          | The main application shell is ready.              |
| Day 5 | Write a seed script and the meeting list and meeting card components.                                                                                | The dashboard shows (seeded) meeting data.        |
| Day 6 | Connect to MinIO from the app, validate environment variables at startup (e.g. Zod), and add error handling and basic tests.                         | The foundation is reliable and ready for uploads. |
| Day 7 | Review, fix issues, write the setup instructions and set up CI (lint and type-check).                                                                | Phase 1 is complete.                              |

## Definition of done

Check every item before moving to Phase 2.

Phase 1 was completed on 2026-12-23.

- [x] Next.js application set up and running.
- [x] Clean, organized project structure, with linting and formatting.
- [x] `docker compose up` starts PostgreSQL and MinIO. _Garage replaced MinIO, whose community edition was archived in April 2026._
- [x] Prisma configured, with migrations.
- [x] First schema created: user, meeting, transcript segment, report, action item, job. _No job table: pg-boss (Phase 3) keeps its own._
- [x] Seed script fills the database with sample meetings.
- [x] Registration, login and logout working through an auth library.
- [x] Dashboard routes protected.
- [x] Dashboard layout built.
- [x] App can read from and write to MinIO (Garage).
- [x] Environment variables validated at startup.
- [x] Basic validation and error handling.
- [x] CI runs lint and type-check on every push. _It also checks formatting, runs the tests and builds the app._
- [x] README with setup instructions.
