import { MicIcon, UploadIcon } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import type { MeetingListItem } from "@/lib/meetings";

import { MeetingCard } from "./meeting-card";

const grid = "grid gap-4 md:grid-cols-2 xl:grid-cols-3";

export function MeetingList({ meetings }: { meetings: MeetingListItem[] }) {
  if (meetings.length === 0) return <MeetingsEmpty />;

  return (
    <div className={grid}>
      {meetings.map((meeting, index) => (
        // Cards fade in one after another.
        <div
          key={meeting.id}
          className="animate-in duration-500 fill-mode-both fade-in slide-in-from-bottom-2"
          style={{ animationDelay: `${index * 60}ms` }}
        >
          <Link
            href={`/dashboard/meetings/${meeting.id}`}
            className="block h-full rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <MeetingCard meeting={meeting} />
          </Link>
        </div>
      ))}
    </div>
  );
}

export function MeetingListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className={grid}>
      {Array.from({ length: count }, (_, index) => (
        <Card key={index}>
          <CardHeader className="gap-2">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function MeetingsEmpty() {
  return (
    <Empty className="border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <MicIcon />
        </EmptyMedia>
        <EmptyTitle>No meetings yet</EmptyTitle>
        <EmptyDescription>
          Upload a recording and Memento will turn it into a transcript, a
          summary and action items.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link href="/dashboard/meetings/new" className={buttonVariants()}>
          <UploadIcon />
          Upload recording
        </Link>
      </EmptyContent>
    </Empty>
  );
}
