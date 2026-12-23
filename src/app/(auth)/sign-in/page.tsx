import type { Metadata } from "next";
import Link from "next/link";

import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Sign in · Memento" };

export default function SignInPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">
        Sign in to Memento
      </h1>
      <SignInForm />
      <p className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
        No account yet?{" "}
        <Link href="/sign-up" className="font-medium underline">
          Create one
        </Link>
      </p>
    </>
  );
}
