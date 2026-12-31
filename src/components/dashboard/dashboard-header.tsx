"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

import { isActivePath, navItems } from "./nav-items";

export function DashboardHeader() {
  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur">
      <SidebarTrigger className="-ml-1" />
      <Separator
        orientation="vertical"
        className="mr-2 data-vertical:h-4 data-vertical:self-auto"
      />
      <h1 className="text-sm font-medium">
        {/* Waits for the URL on pages with dynamic params. */}
        <Suspense>
          <SectionTitle />
        </Suspense>
      </h1>
      <div className="ml-auto">
        <ThemeToggle />
      </div>
    </header>
  );
}

function SectionTitle() {
  const pathname = usePathname();
  return (
    navItems.find((item) => isActivePath(pathname, item.href))?.title ??
    "Dashboard"
  );
}
