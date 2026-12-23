import { CalendarIcon, ClockIcon, ListChecksIcon } from "lucide-react";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDate, formatDuration } from "@/lib/format";
import type { MeetingListItem } from "@/lib/meetings";

import { MeetingStatusBadge } from "./meeting-status-badge";

function previewText(meeting: MeetingListItem) {
  switch (meeting.status) {
    case "READY":
      return meeting.report?.summary ?? "No summary yet.";
    case "FAILED":
      return meeting.error ?? "Processing failed.";
    case "UPLOADED":
      return "Waiting to be processed.";
    default:
      return "Memento is working on this meeting. It'll be ready soon.";
  }
}

export function MeetingCard({ meeting }: { meeting: MeetingListItem }) {
  const openItems = meeting._count.actionItems;

  return (
    <Card className="h-full transition-shadow hover:shadow-md">
      <CardHeader>
        <CardTitle className="line-clamp-1">{meeting.title}</CardTitle>
        <CardDescription className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="flex items-center gap-1">
            <CalendarIcon className="size-3.5" />
            {formatDate(meeting.recordedAt ?? meeting.createdAt)}
          </span>
          {meeting.durationSeconds !== null && (
            <span className="flex items-center gap-1">
              <ClockIcon className="size-3.5" />
              {formatDuration(meeting.durationSeconds)}
            </span>
          )}
        </CardDescription>
        <CardAction>
          <MeetingStatusBadge status={meeting.status} />
        </CardAction>
      </CardHeader>
      <CardContent className="flex-1">
        <p className="line-clamp-3 text-sm text-muted-foreground">
          {previewText(meeting)}
        </p>
      </CardContent>
      {openItems > 0 && (
        <CardFooter className="gap-1.5 text-sm">
          <ListChecksIcon className="size-4 text-muted-foreground" />
          {openItems} open action {openItems === 1 ? "item" : "items"}
        </CardFooter>
      )}
    </Card>
  );
}
