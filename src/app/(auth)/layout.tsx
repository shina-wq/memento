import Link from "next/link";
import type { ReactNode } from "react";

import { LogoMark } from "@/components/logo";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      <div className="flex w-full max-w-sm animate-in flex-col gap-6 duration-500 fade-in slide-in-from-bottom-4">
        <Link
          href="/"
          className="flex items-center gap-2 self-center text-lg font-semibold tracking-tight"
        >
          <LogoMark />
          Memento
        </Link>
        {children}
      </div>
    </main>
  );
}
