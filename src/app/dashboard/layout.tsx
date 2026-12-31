import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";

import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { NavUser, NavUserSkeleton } from "@/components/dashboard/nav-user";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { requireUser } from "@/lib/session";

// Private pages: keep them out of search results.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar
          user={
            <Suspense fallback={<NavUserSkeleton />}>
              <SidebarUser />
            </Suspense>
          }
        />
        <SidebarInset>
          <DashboardHeader />
          {children}
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}

// Reads the session, so it streams in behind the Suspense boundary.
async function SidebarUser() {
  const user = await requireUser();
  return (
    <NavUser user={{ name: user.name, email: user.email, image: user.image }} />
  );
}
