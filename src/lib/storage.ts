import "server-only";

import {
  GetObjectCommand,
  HeadBucketCommand,
  HeadObjectCommand,
  NotFound,
  PutBucketCorsCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { env } from "@/lib/env";

export const storage = new S3Client({
  endpoint: env.S3_ENDPOINT,
  region: env.S3_REGION,
  // Garage serves buckets as paths (host/bucket), not subdomains (bucket.host).
  forcePathStyle: true,
  // By default the SDK adds a checksum to every request. In a presigned URL
  // that's the checksum of an empty body, so the browser's real upload would
  // be rejected. Only send checksums when an operation requires them.
  requestChecksumCalculation: "WHEN_REQUIRED",
  credentials: {
    accessKeyId: env.S3_ACCESS_KEY_ID,
    secretAccessKey: env.S3_SECRET_ACCESS_KEY,
  },
});

/** Throws if the bucket is unreachable or the credentials are wrong. */
export async function checkStorage() {
  await storage.send(new HeadBucketCommand({ Bucket: env.S3_BUCKET }));
}

/**
 * Lets the browser upload files straight to the bucket from the app's own
 * origin (BETTER_AUTH_URL is the app's base URL). Replaces any earlier rules,
 * so it's safe to run on every start. Uploads still need a presigned URL:
 * CORS only decides which websites may send them.
 */
export async function configureBucketCors() {
  await storage.send(
    new PutBucketCorsCommand({
      Bucket: env.S3_BUCKET,
      CORSConfiguration: {
        CORSRules: [
          {
            AllowedOrigins: [new URL(env.BETTER_AUTH_URL).origin],
            AllowedMethods: ["PUT"],
            AllowedHeaders: ["*"],
            MaxAgeSeconds: 3600,
          },
        ],
      },
    }),
  );
}

// Long enough to listen to most meetings and seek around in them; reloading
// the page gives a fresh URL.
const AUDIO_URL_TTL_SECONDS = 60 * 60;

/**
 * A short-lived URL for playing a stored file, or null if the file is
 * missing. The bucket stays private: only someone with the URL can read it.
 */
export async function getAudioUrl(key: string) {
  try {
    await storage.send(
      new HeadObjectCommand({ Bucket: env.S3_BUCKET, Key: key }),
    );
  } catch (error) {
    if (error instanceof NotFound) return null;
    throw error;
  }
  return getSignedUrl(
    storage,
    new GetObjectCommand({ Bucket: env.S3_BUCKET, Key: key }),
    { expiresIn: AUDIO_URL_TTL_SECONDS },
  );
}
