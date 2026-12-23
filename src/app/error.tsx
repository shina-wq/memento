"use client";

import { ErrorState } from "@/components/error-state";

export default function RootError(props: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center p-8">
      <ErrorState {...props} />
    </main>
  );
}
