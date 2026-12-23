import type { ReactNode } from "react";

/** Padded page body that fades in on navigation. */
export function PageContainer({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-1 animate-in flex-col gap-6 p-4 duration-500 fade-in slide-in-from-bottom-2 md:p-6">
      {children}
    </div>
  );
}
