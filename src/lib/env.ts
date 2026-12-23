import "server-only";

import { parseEnv } from "@/lib/validation/env";

export const env = parseEnv(process.env);
