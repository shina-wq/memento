import { z } from "zod";

// Shared by the upload form (instant feedback) and the upload server actions
// (the real check).

export const MAX_UPLOAD_BYTES = 500 * 1024 * 1024;
export const MAX_DURATION_SECONDS = 4 * 60 * 60;

// Accepted file extensions and the content type each file is stored with.
// The type comes from the extension, not the browser: browsers report some
// formats inconsistently (an .m4a can be audio/mp4 or audio/x-m4a, and an
// .mkv is often reported as an empty string). Video containers are accepted
// because OBS records to them; the speech-to-text service reads their audio.
export const UPLOAD_FORMATS = {
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  wav: "audio/wav",
  webm: "audio/webm",
  ogg: "audio/ogg",
  flac: "audio/flac",
  mp4: "video/mp4",
  mkv: "video/x-matroska",
} as const;

export type UploadExtension = keyof typeof UPLOAD_FORMATS;

/** The extension and stored content type for a file name, or null if the format isn't accepted. */
export function uploadFormat(fileName: string) {
  const extension = fileName.split(".").pop()?.toLowerCase();
  if (!extension || !Object.hasOwn(UPLOAD_FORMATS, extension)) return null;
  const ext = extension as UploadExtension;
  return { extension: ext, contentType: UPLOAD_FORMATS[ext] };
}

const acceptedList = Object.keys(UPLOAD_FORMATS).join(", ");

// What the user enters about the meeting. Checked before the upload starts
// and again when it completes.
const meetingDetails = {
  title: z
    .string()
    .trim()
    .min(1, "Enter a title.")
    .max(200, "Use 200 characters or fewer."),
  // Read from the file in the browser, so it's only an early check: browsers
  // can't read the duration of every format (it's missing for most .mkv files
  // and some .webm recordings). The real duration comes from transcription.
  durationSeconds: z
    .number()
    .positive()
    .max(MAX_DURATION_SECONDS, "Recordings can be up to 4 hours.")
    .optional(),
  recordedAt: z
    .date()
    // A few minutes of slack, in case the browser's clock runs ahead.
    .refine(
      (date) => date.getTime() <= Date.now() + 5 * 60 * 1000,
      "The date can't be in the future.",
    )
    .optional(),
};

/** Checked before the browser gets a presigned upload URL. */
export const uploadSchema = z.object({
  ...meetingDetails,
  fileName: z
    .string()
    .min(1, "Choose a file.")
    .max(255, "The file name is too long. Rename the file and try again.")
    .refine((name) => uploadFormat(name) !== null, {
      message: `Upload an audio or video file: ${acceptedList}.`,
    }),
  sizeBytes: z
    .int()
    .positive("The file is empty.")
    .max(MAX_UPLOAD_BYTES, "Files can be up to 500 MB."),
});

export type UploadInput = z.infer<typeof uploadSchema>;

/** Checked after the file is in storage, before the meeting is created. */
export const completeUploadSchema = z.object({
  ...meetingDetails,
  key: z.string().min(1),
});

export type CompleteUploadInput = z.infer<typeof completeUploadSchema>;
