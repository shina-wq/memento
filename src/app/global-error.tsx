"use client";

import "./globals.css";

// Last resort: replaces the root layout when it fails, so it brings its own
// <html> and <body> and avoids anything that could fail again.
export default function GlobalError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-svh flex-col items-center justify-center gap-4 p-8 text-center font-sans antialiased">
        <h1 className="text-2xl font-semibold tracking-tight">
          Something went wrong
        </h1>
        <p className="text-muted-foreground">
          Memento couldn&apos;t load. Please try again.
        </p>
        <button
          onClick={() => retry()}
          className="cursor-pointer rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Try again
        </button>
      </body>
    </html>
  );
}
