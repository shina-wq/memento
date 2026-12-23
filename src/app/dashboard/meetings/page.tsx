import type { Metadata } from "next";
import { Suspense } from "react";

import { PageContainer } from "@/components/dashboard/page-container";
import {
  MeetingList,
  MeetingListSkeleton,
} from "@/components/meetings/meeting-list";
import { getMeetings } from "@/lib/meetings";

export const metadata: Metadata = { title: "Meetings · Memento" };

export default function MeetingsPage() {
  return (
    <PageContainer>
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-semibold tracking-tight">Meetings</h2>
        <p className="text-muted-foreground">
          Every meeting you&apos;ve recorded or uploaded, newest first.
        </p>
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
