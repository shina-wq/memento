import { MicIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { PageContainer } from "@/components/dashboard/page-container";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Overview · Memento" };

export default function OverviewPage() {
  return (
    <PageContainer>
      <div className="flex flex-col gap-1">
        <Suspense fallback={<Skeleton className="h-8 w-64" />}>
          <Greeting />
        </Suspense>
        <p className="text-muted-foreground">
          Here&apos;s what&apos;s happening with your meetings.
        </p>
      </div>
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <MicIcon />
          </EmptyMedia>
          <EmptyTitle>No meetings yet</EmptyTitle>
          <EmptyDescription>
            Upload a recording and Memento will turn it into a transcript, a
            summary and action items. Uploading is coming soon.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </PageContainer>
  );
}

async function Greeting() {
  const user = await requireUser();
  const firstName = user.name.split(" ")[0];
  return (
    <h2 className="text-2xl font-semibold tracking-tight">
      Welcome back, {firstName}
    </h2>
  );
}
