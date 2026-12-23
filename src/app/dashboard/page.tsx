import { ArrowRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import {
  OverviewStats,
  OverviewStatsSkeleton,
} from "@/components/dashboard/overview-stats";
import { PageContainer } from "@/components/dashboard/page-container";
import {
  MeetingList,
  MeetingListSkeleton,
} from "@/components/meetings/meeting-list";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getMeetings } from "@/lib/meetings";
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

      <Suspense fallback={<OverviewStatsSkeleton />}>
        <OverviewStats />
      </Suspense>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Recent meetings</h3>
          <Link
            href="/dashboard/meetings"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            View all
            <ArrowRightIcon />
          </Link>
        </div>
        <Suspense fallback={<MeetingListSkeleton />}>
          <RecentMeetings />
        </Suspense>
      </section>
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

async function RecentMeetings() {
  const meetings = await getMeetings({ take: 3 });
  return <MeetingList meetings={meetings} />;
}
