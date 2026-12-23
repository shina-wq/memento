// Runs once when the server starts. Importing env validates it, so a missing
// or malformed variable stops the server with a clear message.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("@/lib/env");
  }
}
