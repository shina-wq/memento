import "server-only";

import { HeadBucketCommand, S3Client } from "@aws-sdk/client-s3";

import { env } from "@/lib/env";

export const storage = new S3Client({
  endpoint: env.S3_ENDPOINT,
  region: env.S3_REGION,
  // Garage serves buckets as paths (host/bucket), not subdomains (bucket.host).
  forcePathStyle: true,
  credentials: {
    accessKeyId: env.S3_ACCESS_KEY_ID,
    secretAccessKey: env.S3_SECRET_ACCESS_KEY,
  },
});

/** Throws if the bucket is unreachable or the credentials are wrong. */
export async function checkStorage() {
  await storage.send(new HeadBucketCommand({ Bucket: env.S3_BUCKET }));
}
