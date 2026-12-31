"use server";

import {
  DeleteObjectCommand,
  HeadObjectCommand,
  NotFound,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { Prisma } from "@/generated/prisma/client";
import { isOwnAudioKey, newAudioKey } from "@/lib/audio-key";
import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { storage } from "@/lib/storage";
import type { FieldErrors } from "@/lib/validation/auth";
import {
  completeUploadSchema,
  MAX_UPLOAD_BYTES,
  uploadFormat,
  uploadSchema,
  type CompleteUploadInput,
  type UploadInput,
} from "@/lib/validation/upload";

// Uploading takes three steps, so audio never passes through this server:
// 1. createUpload checks the file and returns a presigned URL.
// 2. The browser PUTs the file straight to storage with that URL.
// 3. completeUpload checks the stored file and creates the meeting.

const UPLOAD_URL_TTL_SECONDS = 15 * 60;

type ActionError = { ok: false; error?: string; fieldErrors?: FieldErrors };

export type CreateUploadResult =
  | { ok: true; key: string; uploadUrl: string; contentType: string }
  | ActionError;

export async function createUpload(
  input: UploadInput,
): Promise<CreateUploadResult> {
  const user = await requireUser();
  const parsed = uploadSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  // The schema already checked that the format is accepted.
  const { extension, contentType } = uploadFormat(parsed.data.fileName)!;
  const key = newAudioKey(user.id, extension);

  // Type and size are signed into the URL, so storage rejects any other file.
  // Content-Length is signed by default; Content-Type has to be asked for.
  const uploadUrl = await getSignedUrl(
    storage,
    new PutObjectCommand({
      Bucket: env.S3_BUCKET,
      Key: key,
      ContentType: contentType,
      ContentLength: parsed.data.sizeBytes,
    }),
    {
      expiresIn: UPLOAD_URL_TTL_SECONDS,
      signableHeaders: new Set(["content-type"]),
    },
  );

  return { ok: true, key, uploadUrl, contentType };
}

export type CompleteUploadResult =
  { ok: true; meetingId: string } | ActionError;

export async function completeUpload(
  input: CompleteUploadInput,
): Promise<CompleteUploadResult> {
  const user = await requireUser();
  const parsed = completeUploadSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }
  const { key, title, durationSeconds, recordedAt } = parsed.data;

  if (!isOwnAudioKey(user.id, key)) {
    return { ok: false, error: "This upload doesn't belong to you." };
  }

  // Completing twice (say, a retry after a dropped response) returns the
  // meeting the first call created.
  const existing = await prisma.meeting.findUnique({
    where: { audioKey: key },
    select: { id: true },
  });
  if (existing) return { ok: true, meetingId: existing.id };

  // Trust what storage holds, not what the browser says it sent.
  let stored;
  try {
    stored = await storage.send(
      new HeadObjectCommand({ Bucket: env.S3_BUCKET, Key: key }),
    );
  } catch (error) {
    if (error instanceof NotFound) {
      return {
        ok: false,
        error: "The upload didn't finish. Please try again.",
      };
    }
    throw error;
  }

  // The signed URL already enforces both, so this only fails if storage
  // ignored the signature. Don't keep a file that breaks the rules.
  const size = stored.ContentLength ?? 0;
  // isOwnAudioKey already checked that the key ends in an accepted extension.
  const expectedType = uploadFormat(key)!.contentType;
  if (
    size <= 0 ||
    size > MAX_UPLOAD_BYTES ||
    stored.ContentType !== expectedType
  ) {
    await storage.send(
      new DeleteObjectCommand({ Bucket: env.S3_BUCKET, Key: key }),
    );
    return { ok: false, error: "The uploaded file isn't valid." };
  }

  let meeting;
  try {
    meeting = await prisma.meeting.create({
      data: {
        userId: user.id,
        title,
        audioKey: key,
        audioSizeBytes: size,
        audioContentType: expectedType,
        durationSeconds:
          durationSeconds === undefined
            ? undefined
            : Math.round(durationSeconds),
        recordedAt,
      },
      select: { id: true },
    });
  } catch (error) {
    // Two completions raced past the check above; the other one created it.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const created = await prisma.meeting.findUniqueOrThrow({
        where: { audioKey: key },
        select: { id: true },
      });
      return { ok: true, meetingId: created.id };
    }
    throw error;
  }

  // The overview and meetings pages both list meetings.
  revalidatePath("/dashboard", "layout");
  return { ok: true, meetingId: meeting.id };
}

export async function deleteMeeting(
  meetingId: string,
): Promise<ActionError | undefined> {
  const user = await requireUser();
  const meeting = await prisma.meeting.findFirst({
    where: { id: meetingId, userId: user.id },
    select: { audioKey: true },
  });
  if (!meeting) return { ok: false, error: "This meeting doesn't exist." };

  // Audio first: if that fails, the meeting stays and deleting can be
  // retried. Deleting a file that's already gone succeeds.
  try {
    await storage.send(
      new DeleteObjectCommand({ Bucket: env.S3_BUCKET, Key: meeting.audioKey }),
    );
  } catch (error) {
    console.error("Could not delete a recording from storage:", error);
    return {
      ok: false,
      error: "Couldn't delete the recording from storage. Please try again.",
    };
  }
  // Removes its transcript, report and action items too (cascade).
  await prisma.meeting.delete({ where: { id: meetingId } });

  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/meetings");
}
