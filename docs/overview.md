# Memento

A personal AI meeting assistant. Record a meeting, and get a speaker-labelled transcript and a structured report. I'm building it for my own use and as a portfolio project.

The build plan is in the [roadmap](roadmap.md).

## Goals

- **A tool I actually use:** cheap (ideally free) to run, private, and easy to start recording with.
- **A portfolio piece:** clean architecture, a real background-processing pipeline, measured AI quality, and a demo anyone can try without installing anything.

## Features

- **Meeting audio capture:** record Google Meet, Zoom or Microsoft Teams calls from my own computer, including my microphone. No meeting bots.
- **Speech-to-text:** turn the recording into a transcript with timestamps and speaker labels.
- **AI processing:** analyze the transcript and pull out what matters.
- **Meeting report:** a summary, decisions, discussion points and action items. Each item links back to the moment in the transcript it came from.
- **Dashboard:** save meetings, search transcripts, revisit summaries and track my action items.
- **Free to run:** free credits or cheap APIs first, and eventually fully offline on my own machine.

## Not in scope

It's a single-user tool, so these are cut:

- Teams, sharing and permissions.
- Notifications.
- Scaling beyond one person's meetings.
- Bots that join calls.

## Principles

1. **Audio upload comes first.** Don't build the recorder before the transcription and AI pipeline works.
2. **Processing runs in the background from day one.** Uploads start jobs. Nothing slow runs inside a web request.
3. **Providers are swappable.** Transcription and AI sit behind interfaces, so hosted and local options are a configuration change, not a rewrite.
4. **AI outputs are editable and traceable.** Every decision and action item can be corrected, and links back to the part of the transcript it came from.
5. **AI quality is measured, not guessed.** An evaluation set runs on every prompt or model change, and its results go in the write-up.

## MVP milestone

Upload a 30-minute meeting recording and, without doing anything else, get a speaker-labelled transcript and a structured report within a few minutes, for less than a few cents.

## Tech stack

| Layer                   | Technology                                                       |
| ----------------------- | ---------------------------------------------------------------- |
| Frontend                | Next.js (App Router), TypeScript, Tailwind, shadcn/ui            |
| Backend                 | Next.js server actions and route handlers                        |
| Database                | PostgreSQL + Prisma                                              |
| Authentication          | Better Auth (email and password)                                 |
| File storage            | S3-compatible storage (Garage locally), with presigned uploads   |
| Background jobs         | pg-boss (a job queue inside Postgres, no Redis)                  |
| Speech-to-text (hosted) | Deepgram: built-in speaker labels and $200 free credit           |
| Speech-to-text (local)  | WhisperX in a Python/FastAPI worker                              |
| AI processing           | A cheap hosted LLM with structured outputs; Ollama in local mode |
| Search                  | Postgres full-text search; pgvector for "ask my meetings"        |
| Desktop recorder        | Tauri (Rust) with WASAPI microphone + loopback capture           |
| Deployment              | Docker Compose locally; a free or cheap host for the demo        |

Notes:

- **Keep the main app in TypeScript.** The Python worker exists only because the local models are Python libraries, and it sits behind the same interface as the hosted APIs.
- **Groq** is a cheap hosted alternative (about $0.04 per hour of audio), but it doesn't label speakers and its free tier caps files at 25 MB. Fine for testing, not as the main provider.
- **WhisperX** needs a free Hugging Face token for speaker labels. It's fast on an NVIDIA GPU and much slower on CPU, so check my machine before planning around it.

## Prior art

Two open-source local meeting-note apps already exist. I use them as references and a benchmark, not as a base to fork.

| Project                                                            | License                                                 | Role in Memento                                                                  |
| ------------------------------------------------------------------ | ------------------------------------------------------- | -------------------------------------------------------------------------------- |
| [Meetily](https://github.com/Zackriya-Solutions/meetily)           | MIT (Community Edition; PRO is a separate paid product) | Main reference for the recorder and local models; my stopgap tool now; benchmark |
| [anarlog](https://github.com/fastrepl/anarlog) (formerly Hyprnote) | MIT, except `enterprise/`, which is commercial          | Second reference, mainly for speaker labelling                                   |

How I use them:

- **Now:** use Meetily for real meetings until Memento's recorder exists. Its recordings and transcripts seed my evaluation set.
- **Phase 6:** read Meetily's Rust code for recording the microphone and system audio together. If I copy a module, I keep its MIT notice, list it in `THIRD_PARTY_NOTICES.md`, and check the licenses of anything it borrowed (Meetily credits Screenpipe and `transcribe-rs`).
- **Phase 7:** compare how both handle local Whisper models and speaker labelling.
- **Phase 8:** run my evaluation recordings through both apps and compare the reports. Speaker labels are a paid PRO feature in Meetily, so that's a fair difference to measure.
- **Never:** copy anything from anarlog's `enterprise/` folder, or fork either project and rebrand it as Memento.
