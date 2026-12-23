import type { Metadata } from "next";
import Link from "next/link";

import { LogoMark } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found · Memento" };

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center p-8">
      <div className="flex max-w-md animate-in flex-col items-center gap-6 text-center duration-700 fade-in slide-in-from-bottom-4">
        <LogoMark />
        <div className="space-y-2">
          <p className="font-mono text-sm text-muted-foreground">404</p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Page not found
          </h1>
          <p className="text-balance text-muted-foreground">
            The page you&apos;re looking for doesn&apos;t exist or has moved.
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard" className={buttonVariants()}>
            Go to dashboard
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
