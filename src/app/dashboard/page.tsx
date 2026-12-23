import type { Metadata } from "next";
import { Suspense } from "react";

import { signOut } from "@/app/(auth)/actions";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard · Memento" };

// Placeholder until the dashboard layout is built (Day 4).
export default function DashboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <form action={signOut}>
          <button type="submit" className="text-sm font-medium underline">
            Sign out
          </button>
        </form>
      </div>
      <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
        <Greeting />
      </Suspense>
    </main>
  );
}

// Reads the session, so it streams in behind the Suspense boundary.
async function Greeting() {
  const user = await requireUser();
  return (
    <p className="text-zinc-600 dark:text-zinc-400">
      Welcome, {user.name}. Your meetings will show up here.
    </p>
  );
}
