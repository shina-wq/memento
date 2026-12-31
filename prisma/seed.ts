// Fills the local database with a demo account and sample meetings, and
// uploads a sample recording to storage.
// Run with `npm run db:seed`. Safe to re-run: it replaces the demo user's
// data, including any recordings uploaded to the account.
import "dotenv/config";

import { readFile } from "node:fs/promises";

import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";

import {
  PrismaClient,
  type MeetingStatus,
} from "../src/generated/prisma/client";

// Local development only.
const DEMO_USER = {
  name: "Demo User",
  email: "demo@memento.test",
  password: "memento-demo-1",
};

type SeedMeeting = {
  title: string;
  status: MeetingStatus;
  daysAgo: number;
  minutes: number;
  // A recording in prisma/seed-audio to upload. Meetings without one show
  // that their audio is missing.
  audio?: { file: string; contentType: string; seconds: number };
  error?: string;
  // [speaker, text], spaced 20 seconds apart.
  segments?: [string, string][];
  report?: { summary: string; keyPoints: string[]; decisions: string[] };
  // `segment` is the index of the transcript segment the item came from.
  actionItems?: {
    text: string;
    owner?: string;
    dueInDays?: number;
    done?: boolean;
    segment?: number;
  }[];
};

const meetings: SeedMeeting[] = [
  {
    title: "Weekly team sync",
    status: "TRANSCRIBING",
    daysAgo: 0,
    minutes: 31,
  },
  {
    title: "Client check-in: onboarding plan",
    status: "ANALYZING",
    daysAgo: 0,
    minutes: 48,
    segments: [
      [
        "Speaker 1",
        "Thanks for making time. Let's go through the onboarding plan.",
      ],
      [
        "Speaker 2",
        "We'd like the pilot to start with the support team first.",
      ],
      ["Speaker 1", "That works. We can have accounts ready by Monday."],
    ],
  },
  {
    title: "Sprint planning",
    status: "READY",
    daysAgo: 2,
    minutes: 42,
    // The transcript below, read by two text-to-speech voices.
    audio: {
      file: "sprint-planning.wav",
      contentType: "audio/wav",
      seconds: 31,
    },
    segments: [
      ["Speaker 1", "Let's start with what carried over from last sprint."],
      [
        "Speaker 2",
        "The upload flow is mostly done. Validation still needs work.",
      ],
      ["Speaker 1", "Okay, Ama, can you finish validation by Thursday?"],
      ["Speaker 3", "Yes, I'll take it. I'll also add tests for large files."],
      [
        "Speaker 2",
        "We agreed to use presigned uploads, so the server never handles the file.",
      ],
      ["Speaker 1", "Kwame, please write up the storage costs before Friday."],
    ],
    report: {
      summary:
        "The team reviewed carry-over work and planned the sprint around finishing the upload flow. Validation and large-file tests are the main open tasks.",
      keyPoints: [
        "The upload flow is mostly complete; validation is still open.",
        "Large-file uploads need dedicated tests.",
        "Storage costs need a short write-up for budgeting.",
      ],
      decisions: [
        "Use presigned uploads so the server never handles audio files.",
        "Finish validation before starting transcription work.",
      ],
    },
    actionItems: [
      {
        text: "Finish upload validation",
        owner: "Ama",
        dueInDays: 1,
        segment: 2,
      },
      {
        text: "Add tests for large file uploads",
        owner: "Ama",
        dueInDays: 3,
        segment: 3,
      },
      {
        text: "Write up storage costs",
        owner: "Kwame",
        dueInDays: 2,
        segment: 5,
      },
    ],
  },
  {
    title: "1:1 with Kwame",
    status: "READY",
    daysAgo: 4,
    minutes: 27,
    segments: [
      ["Speaker 1", "How are you finding the new project so far?"],
      ["Speaker 2", "Good, but I'd like more time on backend work."],
      ["Speaker 1", "Let's move you onto the processing pipeline next sprint."],
      ["Speaker 2", "Great. I'll read up on job queues before then."],
    ],
    report: {
      summary:
        "Kwame is settling in well and wants more backend experience. He'll move to the processing pipeline next sprint.",
      keyPoints: [
        "Kwame wants more backend work.",
        "The processing pipeline is a good fit for him.",
      ],
      decisions: ["Kwame joins the processing pipeline work next sprint."],
    },
    actionItems: [
      {
        text: "Read up on Postgres-based job queues",
        owner: "Kwame",
        dueInDays: 5,
        segment: 3,
      },
      {
        text: "Share pipeline design notes with Kwame",
        owner: "Me",
        done: true,
        segment: 2,
      },
    ],
  },
  {
    title: "Design review: meeting workspace",
    status: "READY",
    daysAgo: 7,
    minutes: 36,
    segments: [
      ["Speaker 1", "Here's the first pass at the meeting detail page."],
      [
        "Speaker 2",
        "I like the transcript next to the summary. It makes checking easy.",
      ],
      ["Speaker 3", "Can action items link back to where they were said?"],
      ["Speaker 1", "Yes, each one will jump to its moment in the transcript."],
    ],
    report: {
      summary:
        "The team reviewed the first design of the meeting detail page and agreed on a side-by-side layout with linked action items.",
      keyPoints: [
        "Transcript and summary are shown side by side.",
        "Action items link back to the transcript.",
      ],
      decisions: [
        "Keep the side-by-side layout.",
        "Every action item links to its source in the transcript.",
      ],
    },
    actionItems: [
      {
        text: "Prototype transcript linking",
        owner: "Me",
        dueInDays: -1,
        segment: 3,
      },
      {
        text: "Collect feedback from two more people",
        owner: "Efua",
        done: true,
      },
    ],
  },
  {
    title: "Interview debrief",
    status: "FAILED",
    daysAgo: 10,
    minutes: 22,
    error: "The audio file could not be decoded. Try uploading it again.",
  },
];

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const bucket = process.env.S3_BUCKET;
const storage = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "",
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "",
  },
});

function daysFromNow(days: number) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

async function main() {
  // Start fresh: delete the demo user's stored recordings, then the user,
  // which cascades to all of its data.
  const oldMeetings = await prisma.meeting.findMany({
    where: { user: { email: DEMO_USER.email } },
    select: { audioKey: true },
  });
  for (const { audioKey } of oldMeetings) {
    await storage.send(
      new DeleteObjectCommand({ Bucket: bucket, Key: audioKey }),
    );
  }
  await prisma.user.deleteMany({ where: { email: DEMO_USER.email } });

  const userId = crypto.randomUUID();
  await prisma.user.create({
    data: {
      id: userId,
      name: DEMO_USER.name,
      email: DEMO_USER.email,
      emailVerified: true,
      // Better Auth keeps email/password logins in the account table.
      accounts: {
        create: {
          id: crypto.randomUUID(),
          accountId: userId,
          providerId: "credential",
          password: await hashPassword(DEMO_USER.password),
        },
      },
    },
  });

  for (const [index, meeting] of meetings.entries()) {
    const audio = meeting.audio
      ? await uploadSeedAudio(meeting.audio)
      : {
          // No file is stored; the size is what a 128 kbps MP3 would be.
          audioKey: `seed/meeting-${index + 1}.mp3`,
          audioSizeBytes: meeting.minutes * 60 * 16_000,
          audioContentType: "audio/mpeg",
          durationSeconds: meeting.minutes * 60,
        };

    const created = await prisma.meeting.create({
      data: {
        userId,
        title: meeting.title,
        status: meeting.status,
        ...audio,
        error: meeting.error,
        recordedAt: daysFromNow(-meeting.daysAgo),
        segments: {
          create: (meeting.segments ?? []).map(([speaker, text], i) => ({
            speaker,
            text,
            startMs: i * 20_000,
            endMs: i * 20_000 + 18_000,
          })),
        },
        report: meeting.report ? { create: meeting.report } : undefined,
      },
      include: { segments: { orderBy: { startMs: "asc" } } },
    });

    for (const item of meeting.actionItems ?? []) {
      await prisma.actionItem.create({
        data: {
          meetingId: created.id,
          text: item.text,
          owner: item.owner,
          done: item.done ?? false,
          dueDate:
            item.dueInDays === undefined
              ? undefined
              : daysFromNow(item.dueInDays),
          sourceSegmentId:
            item.segment === undefined
              ? undefined
              : created.segments[item.segment]?.id,
        },
      });
    }
  }

  console.log(
    `Seeded ${meetings.length} meetings for ${DEMO_USER.email} (password in prisma/seed.ts).`,
  );
}

async function uploadSeedAudio({
  file,
  contentType,
  seconds,
}: NonNullable<SeedMeeting["audio"]>) {
  const body = await readFile(new URL(`seed-audio/${file}`, import.meta.url));
  const audioKey = `seed/${file}`;
  await storage.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: audioKey,
      Body: body,
      ContentType: contentType,
    }),
  );
  return {
    audioKey,
    audioSizeBytes: body.length,
    audioContentType: contentType,
    durationSeconds: seconds,
  };
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
