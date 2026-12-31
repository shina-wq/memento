"use client";

import { FileAudioIcon, Loader2Icon, UploadIcon, XIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { z } from "zod";

import { completeUpload, createUpload } from "@/app/dashboard/meetings/actions";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup } from "@/components/ui/field";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import {
  formatDuration,
  formatFileSize,
  titleFromFileName,
  toDateTimeLocal,
} from "@/lib/format";
import { putFile, readDuration, UploadError } from "@/lib/upload-client";
import { cn } from "@/lib/utils";
import type { FieldErrors } from "@/lib/validation/auth";
import { UPLOAD_FORMATS, uploadSchema } from "@/lib/validation/upload";

const ACCEPT = Object.keys(UPLOAD_FORMATS)
  .map((extension) => `.${extension}`)
  .join(",");

const fileSchema = uploadSchema.pick({
  fileName: true,
  sizeBytes: true,
  durationSeconds: true,
});

type Phase = "idle" | "uploading" | "saving";

export function UploadForm() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  // The file chosen last, so a slow duration read for an earlier one is ignored.
  const latestFileRef = useRef<File | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [duration, setDuration] = useState<number>();
  const [title, setTitle] = useState("");
  const [titleEdited, setTitleEdited] = useState(false);
  const [recordedAt, setRecordedAt] = useState("");
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string>();
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);

  const busy = phase !== "idle";
  const fileError = (errors.fileName ??
    errors.sizeBytes ??
    errors.durationSeconds)?.[0];

  // Navigating away inside the app stops the upload instead of letting it
  // finish in the background and pull the user back to the new meeting.
  useEffect(() => () => abortRef.current?.abort(), []);

  // Closing or reloading the tab would abandon an upload in progress.
  useEffect(() => {
    if (!busy) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [busy]);

  async function chooseFile(chosen: File | undefined) {
    if (!chosen || busy) return;
    latestFileRef.current = chosen;
    setFile(chosen);
    setDuration(undefined);
    setFormError(undefined);
    if (!titleEdited) setTitle(titleFromFileName(chosen.name));
    // A recorder saves the file when the meeting ends, so this is close.
    setRecordedAt(toDateTimeLocal(new Date(chosen.lastModified)));

    // Check the file right away, so a wrong file doesn't wait for submit.
    const seconds = await readDuration(chosen);
    if (latestFileRef.current !== chosen) return;
    setDuration(seconds);
    const result = fileSchema.safeParse({
      fileName: chosen.name,
      sizeBytes: chosen.size,
      durationSeconds: seconds,
    });
    setErrors((current) => ({
      ...withoutFileErrors(current),
      ...(result.success ? {} : fieldErrorsOf(result.error)),
    }));
  }

  function clearFile() {
    latestFileRef.current = null;
    setFile(null);
    setDuration(undefined);
    setErrors(withoutFileErrors);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(undefined);

    const details = {
      title,
      durationSeconds: duration,
      recordedAt: recordedAt ? new Date(recordedAt) : undefined,
    };
    const parsed = uploadSchema.safeParse({
      ...details,
      fileName: file?.name ?? "",
      sizeBytes: file?.size ?? 0,
    });
    if (!file || !parsed.success) {
      setErrors(parsed.success ? {} : fieldErrorsOf(parsed.error));
      return;
    }
    setErrors({});

    const controller = new AbortController();
    abortRef.current = controller;
    setProgress(0);
    setPhase("uploading");

    try {
      const created = await createUpload(parsed.data);
      if (!created.ok) return showError(created);

      await putFile(created.uploadUrl, file, created.contentType, {
        onProgress: setProgress,
        signal: controller.signal,
      });

      setPhase("saving");
      const completed = await completeUpload({ ...details, key: created.key });
      if (!completed.ok) return showError(completed);
      // The user left the page while the meeting was being saved.
      if (controller.signal.aborted) return;

      // Stay busy until the next page shows.
      router.push(`/dashboard/meetings/${completed.meetingId}`);
    } catch (error) {
      setPhase("idle");
      if (error instanceof UploadError) {
        setFormError(error.message);
      } else {
        console.error(error);
        setFormError("Something went wrong. Please try again.");
      }
    }
  }

  function showError(result: { error?: string; fieldErrors?: FieldErrors }) {
    setPhase("idle");
    setErrors(result.fieldErrors ?? {});
    setFormError(result.error);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FieldGroup>
        <Field data-invalid={fileError ? true : undefined}>
          {file ? (
            <div className="flex animate-in items-center gap-3 rounded-xl border p-4 duration-300 fade-in">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                <FileAudioIcon className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="text-sm text-muted-foreground">
                  {formatFileSize(file.size)}
                  {duration !== undefined && ` · ${formatDuration(duration)}`}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={clearFile}
                disabled={busy}
                aria-label="Remove file"
              >
                <XIcon />
              </Button>
            </div>
          ) : (
            <label
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                chooseFile(event.dataTransfer.files[0]);
              }}
              className={cn(
                "flex cursor-pointer flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center transition-colors hover:bg-muted/50 has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                dragging && "border-primary bg-muted/50",
                fileError && "border-destructive",
              )}
            >
              <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                <UploadIcon className="size-5" />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium">
                  Drop a recording here, or click to choose one
                </span>
                <span className="text-sm text-muted-foreground">
                  MP3, M4A, WAV, WebM, OGG, FLAC, MP4 or MKV · up to 500 MB and
                  4 hours
                </span>
              </div>
              <input
                ref={inputRef}
                type="file"
                accept={ACCEPT}
                className="sr-only"
                aria-invalid={fileError ? true : undefined}
                onChange={(event) => chooseFile(event.target.files?.[0])}
              />
            </label>
          )}
          {fileError && <FieldError>{fileError}</FieldError>}
        </Field>

        <TextField
          label="Title"
          name="title"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setTitleEdited(true);
          }}
          disabled={busy}
          error={errors.title?.[0]}
        />
        <TextField
          label="Recorded on"
          name="recordedAt"
          type="datetime-local"
          value={recordedAt}
          onChange={(event) => setRecordedAt(event.target.value)}
          disabled={busy}
          error={errors.recordedAt?.[0]}
          description="Taken from the file. Change it if it's wrong."
        />

        <Field>
          {busy && (
            <Progress
              value={phase === "saving" ? 100 : Math.round(progress * 100)}
              className="animate-in duration-300 fade-in"
            >
              <ProgressLabel>
                {phase === "saving" ? "Saving meeting…" : "Uploading…"}
              </ProgressLabel>
              <ProgressValue />
            </Progress>
          )}
          {formError && <FieldError>{formError}</FieldError>}
          <div className="flex gap-3">
            <Button type="submit" disabled={busy}>
              {busy && <Loader2Icon className="animate-spin" />}
              Upload
            </Button>
            {phase === "uploading" && (
              <Button
                type="button"
                variant="outline"
                onClick={() => abortRef.current?.abort()}
              >
                Cancel
              </Button>
            )}
          </div>
        </Field>
      </FieldGroup>
    </form>
  );
}

function fieldErrorsOf(error: z.ZodError) {
  return z.flattenError(error).fieldErrors as FieldErrors;
}

function withoutFileErrors(errors: FieldErrors): FieldErrors {
  return {
    ...errors,
    fileName: undefined,
    sizeBytes: undefined,
    durationSeconds: undefined,
  };
}
