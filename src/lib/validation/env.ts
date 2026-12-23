import { z } from "zod";

// Without a protocol check, "localhost:3900" would pass as a URL with scheme "localhost:".
const httpUrl = z.url({ protocol: /^https?$/ });

const envSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  BETTER_AUTH_SECRET: z
    .string()
    .min(
      32,
      "Use at least 32 characters. Generate one with: npx auth@latest secret",
    ),
  BETTER_AUTH_URL: httpUrl,
  S3_ENDPOINT: httpUrl,
  S3_REGION: z.string().min(1),
  S3_BUCKET: z.string().min(1),
  S3_ACCESS_KEY_ID: z.string().min(1),
  S3_SECRET_ACCESS_KEY: z.string().min(1),
});

export type Env = z.infer<typeof envSchema>;

/** Validates the environment, listing every problem at once instead of failing on first use. */
export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    throw new Error(
      `Invalid environment variables. Check your .env file against .env.example.\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}
