import { UploadIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PageContainer } from "@/components/dashboard/page-container";
import {
  MeetingList,
  MeetingListSkeleton,
} from "@/components/meetings/meeting-list";
import { buttonVariants } from "@/components/ui/button";
import { getMeetings } from "@/lib/meetings";

export const metadata: Metadata = { title: "Meetings · Memento" };

export default function MeetingsPage() {
  return (
    <PageContainer>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-semibold tracking-tight">Meetings</h2>
          <p className="text-muted-foreground">
            Every meeting you&apos;ve recorded or uploaded, newest first.
          </p>
        </div>
        <Link href="/dashboard/meetings/new" className={buttonVariants()}>
          <UploadIcon />
          Upload recording
        </Link>
      </div>
      <Suspense fallback={<MeetingListSkeleton count={6} />}>
        <AllMeetings />
      </Suspense>
    </PageContainer>
  );
}

async function AllMeetings() {
  const meetings = await getMeetings();
  return <MeetingList meetings={meetings} />;
}
