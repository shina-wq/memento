// Runs once when the server starts, before it handles requests.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    // Importing env validates it, so a missing or malformed variable stops
    // the server with a clear message.
    await import("@/lib/env");

    // Storage being down shouldn't stop the app (the health check reports
    // it), but browser uploads fail until this has run.
    const { configureBucketCors } = await import("@/lib/storage");
    try {
      await configureBucketCors();
    } catch (error) {
      console.error(
        "Could not set the storage bucket's CORS rules, so browser uploads will fail. Start storage, then restart the app.",
        error,
      );
    }
  }
}
