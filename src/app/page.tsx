import Link from "next/link";

import { LogoMark } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center p-8">
      <div className="flex max-w-xl animate-in flex-col items-center gap-6 text-center duration-700 fade-in slide-in-from-bottom-4">
        <div className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <LogoMark />
          Memento
        </div>
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Remember every meeting
        </h1>
        <p className="text-lg text-balance text-muted-foreground">
          Record a meeting. Get a transcript, a summary and your action items.
        </p>
        <div className="flex gap-3">
          <Link href="/sign-up" className={buttonVariants({ size: "lg" })}>
            Get started
          </Link>
          <Link
            href="/sign-in"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            Sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
