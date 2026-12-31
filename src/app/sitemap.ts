import type { MetadataRoute } from "next";

import { env } from "@/lib/env";

// Only public pages. No lastModified, so it's prerendered at build time.
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/sign-in", "/sign-up"].map((path) => ({
    url: new URL(path, env.BETTER_AUTH_URL).href,
  }));
}
