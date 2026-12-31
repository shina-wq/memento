import { UPLOAD_FORMATS, type UploadExtension } from "@/lib/validation/upload";

// Audio is stored under a prefix per user: audio/{userId}/{uuid}.{extension}.
// The server always picks the key, so a user can only ever complete an upload
// into their own prefix.

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const EXTENSIONS = Object.keys(UPLOAD_FORMATS).join("|");

/** A new, unguessable object key for one of the user's recordings. */
export function newAudioKey(userId: string, extension: UploadExtension) {
  return `audio/${userId}/${crypto.randomUUID()}.${extension}`;
}

/** Whether a key has exactly the shape newAudioKey gives this user's keys. */
export function isOwnAudioKey(userId: string, key: string) {
  const escapedId = userId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^audio/${escapedId}/${UUID}\\.(${EXTENSIONS})$`).test(key);
}
