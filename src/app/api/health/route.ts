import { connection } from "next/server";

import { prisma } from "@/lib/prisma";
import { checkStorage } from "@/lib/storage";

/** Reports whether the app can reach its database and file storage. */
export async function GET() {
  await connection(); // Check on every request, never at build time.

  const [database, storage] = await Promise.allSettled([
    prisma.$queryRaw`SELECT 1`,
    checkStorage(),
  ]);

  for (const result of [database, storage]) {
    if (result.status === "rejected")
      console.error("Health check failed:", result.reason);
  }

  const body = {
    database: database.status === "fulfilled" ? "ok" : "error",
    storage: storage.status === "fulfilled" ? "ok" : "error",
  };
  const healthy = body.database === "ok" && body.storage === "ok";

  return Response.json(body, { status: healthy ? 200 : 503 });
}
