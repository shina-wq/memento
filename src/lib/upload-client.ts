// Browser-only helpers for the upload form.

/** A failed upload to storage, with a message fit to show the user. */
export class UploadError extends Error {}

/**
 * PUTs a file to a presigned URL, reporting progress from 0 to 1.
 * Uses XMLHttpRequest because fetch can't report upload progress.
 */
export function putFile(
  url: string,
  file: File,
  contentType: string,
  {
    onProgress,
    signal,
  }: { onProgress: (fraction: number) => void; signal: AbortSignal },
) {
  return new Promise<void>((resolve, reject) => {
    // An abort listener added to an already-aborted signal never fires.
    if (signal.aborted) return reject(new UploadError("Upload cancelled."));

    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    // Must match the type signed into the URL.
    xhr.setRequestHeader("Content-Type", contentType);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else
        reject(new UploadError(`Storage rejected the upload (${xhr.status}).`));
    };
    xhr.onerror = () =>
      reject(new UploadError("The upload failed. Check your connection."));
    xhr.onabort = () => reject(new UploadError("Upload cancelled."));

    signal.addEventListener("abort", () => xhr.abort(), { once: true });
    xhr.send(file);
  });
}

/**
 * The file's duration in seconds, or undefined when the browser can't read it
 * (most .mkv files, some .webm recordings).
 */
export function readDuration(file: File) {
  return new Promise<number | undefined>((resolve) => {
    // A video element reads both audio and video containers.
    const media = document.createElement("video");
    const url = URL.createObjectURL(file);

    const finish = (seconds?: number) => {
      clearTimeout(timeout);
      URL.revokeObjectURL(url);
      media.removeAttribute("src");
      resolve(
        seconds !== undefined && Number.isFinite(seconds) ? seconds : undefined,
      );
    };
    const timeout = setTimeout(() => finish(), 5000);

    media.preload = "metadata";
    media.onloadedmetadata = () => finish(media.duration);
    media.onerror = () => finish();
    media.src = url;
  });
}
