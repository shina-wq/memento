import { describe, expect, test } from "vitest";
import { z } from "zod";

import {
  completeUploadSchema,
  MAX_DURATION_SECONDS,
  MAX_UPLOAD_BYTES,
  uploadFormat,
  uploadSchema,
} from "./upload";

function fieldErrors(input: unknown) {
  const result = uploadSchema.safeParse(input);
  return result.success ? {} : z.flattenError(result.error).fieldErrors;
}

describe("uploadFormat", () => {
  test("maps accepted extensions to their stored content type", () => {
    expect(uploadFormat("standup.mp3")).toEqual({
      extension: "mp3",
      contentType: "audio/mpeg",
    });
    expect(uploadFormat("obs 2026-12-31.mkv")).toEqual({
      extension: "mkv",
      contentType: "video/x-matroska",
    });
  });

  test("ignores the extension's case", () => {
    expect(uploadFormat("Call.M4A")?.contentType).toBe("audio/mp4");
  });

  test("rejects other formats and names without an extension", () => {
    expect(uploadFormat("notes.pdf")).toBeNull();
    expect(uploadFormat("recording")).toBeNull();
    expect(uploadFormat("recording.")).toBeNull();
    // Inherited object keys aren't formats.
    expect(uploadFormat("file.constructor")).toBeNull();
  });
});

describe("uploadSchema", () => {
  const valid = {
    title: "Sprint planning",
    fileName: "sprint-planning.m4a",
    sizeBytes: 40 * 1024 * 1024,
    durationSeconds: 42 * 60,
  };

  test("accepts a valid upload, trimming the title", () => {
    const result = uploadSchema.parse({
      ...valid,
      title: "  Sprint planning ",
    });
    expect(result.title).toBe("Sprint planning");
  });

  test("accepts an upload without a duration", () => {
    expect(
      uploadSchema.safeParse({ ...valid, durationSeconds: undefined }).success,
    ).toBe(true);
  });

  test("asks for a title", () => {
    expect(fieldErrors({ ...valid, title: "   " })).toEqual({
      title: ["Enter a title."],
    });
  });

  test("rejects unsupported formats", () => {
    expect(fieldErrors({ ...valid, fileName: "slides.pptx" })).toEqual({
      fileName: [
        "Upload an audio or video file: mp3, m4a, wav, webm, ogg, flac, mp4, mkv.",
      ],
    });
  });

  test("enforces the size limit", () => {
    expect(
      uploadSchema.safeParse({ ...valid, sizeBytes: MAX_UPLOAD_BYTES }).success,
    ).toBe(true);
    expect(fieldErrors({ ...valid, sizeBytes: MAX_UPLOAD_BYTES + 1 })).toEqual({
      sizeBytes: ["Files can be up to 500 MB."],
    });
    expect(fieldErrors({ ...valid, sizeBytes: 0 })).toEqual({
      sizeBytes: ["The file is empty."],
    });
  });

  test("enforces the duration limit", () => {
    expect(
      fieldErrors({ ...valid, durationSeconds: MAX_DURATION_SECONDS + 1 }),
    ).toEqual({ durationSeconds: ["Recordings can be up to 4 hours."] });
  });

  test("rejects an unreadable duration instead of trusting it", () => {
    // Browsers report Infinity for some .webm recordings; the form should
    // leave the duration out in that case.
    expect(
      uploadSchema.safeParse({ ...valid, durationSeconds: Infinity }).success,
    ).toBe(false);
  });
});

describe("recordedAt", () => {
  const valid = { title: "Standup", fileName: "standup.mp3", sizeBytes: 1 };

  test("accepts a past date", () => {
    expect(
      uploadSchema.safeParse({ ...valid, recordedAt: new Date(2026, 0, 5) })
        .success,
    ).toBe(true);
  });

  test("allows a few minutes of clock difference", () => {
    const inTwoMinutes = new Date(Date.now() + 2 * 60 * 1000);
    expect(
      uploadSchema.safeParse({ ...valid, recordedAt: inTwoMinutes }).success,
    ).toBe(true);
  });

  test("rejects a future date", () => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    expect(fieldErrors({ ...valid, recordedAt: tomorrow })).toEqual({
      recordedAt: ["The date can't be in the future."],
    });
  });
});

describe("completeUploadSchema", () => {
  test("needs the key and the meeting details, not the file", () => {
    expect(
      completeUploadSchema.safeParse({
        key: "audio/user1/file.mp3",
        title: "Standup",
      }).success,
    ).toBe(true);
    expect(completeUploadSchema.safeParse({ title: "Standup" }).success).toBe(
      false,
    );
  });
});
