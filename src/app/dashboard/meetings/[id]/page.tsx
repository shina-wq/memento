import {
  ArrowLeftIcon,
  CalendarIcon,
  CircleAlertIcon,
  ClockIcon,
  FileAudioIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageContainer } from "@/components/dashboard/page-container";
import { AudioPlayer } from "@/components/meetings/audio-player";
import { DeleteMeetingButton } from "@/components/meetings/delete-meeting-button";
import { MeetingStatusBadge } from "@/components/meetings/meeting-status-badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatDuration, formatFileSize } from "@/lib/format";
import { getMeeting, type MeetingDetail } from "@/lib/meetings";
import { getAudioUrl } from "@/lib/storage";
import { uploadFormat } from "@/lib/validation/upload";

export async function generateMetadata({
  params,
}: PageProps<"/dashboard/meetings/[id]">): Promise<Metadata> {
  const { id } = await params;
  const meeting = await getMeeting(id);
  return { title: meeting?.title ?? "Meeting not found" };
}

export default function MeetingPage({
  params,
}: PageProps<"/dashboard/meetings/[id]">) {
  return (
    <PageContainer>
      <Link
        href="/dashboard/meetings"
        className={buttonVariants({
          variant: "ghost",
          size: "sm",
          className: "-ml-2 self-start",
        })}
      >
        <ArrowLeftIcon />
        Meetings
      </Link>
      {/* The ID is only known at request time. */}
      <Suspense fallback={<MeetingSkeleton />}>
        {params.then(({ id }) => (
          <Meeting id={id} />
        ))}
      </Suspense>
    </PageContainer>
  );
}

async function Meeting({ id }: { id: string }) {
  const meeting = await getMeeting(id);
  if (!meeting) notFound();

  return (
    <>
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-semibold tracking-tight">
            {meeting.title}
          </h2>
          <MeetingStatusBadge status={meeting.status} />
          <div className="ml-auto">
            <DeleteMeetingButton meetingId={meeting.id} title={meeting.title} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <CalendarIcon className="size-4" />
            {formatDate(meeting.recordedAt ?? meeting.createdAt)}
          </span>
          {meeting.durationSeconds !== null && (
            <span className="flex items-center gap-1.5">
              <ClockIcon className="size-4" />
              {formatDuration(meeting.durationSeconds)}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <FileAudioIcon className="size-4" />
            {fileLabel(meeting)}
          </span>
        </div>
      </div>

      {meeting.status === "FAILED" && (
        <div
          role="alert"
          className="flex gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          <CircleAlertIcon className="size-5 shrink-0" />
          <div className="flex flex-col gap-1">
            <p className="font-medium">Processing failed</p>
            <p>{meeting.error ?? "Something went wrong."}</p>
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recording</CardTitle>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<Skeleton className="h-12 w-full" />}>
              <Recording audioKey={meeting.audioKey} />
            </Suspense>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
            {!meeting.report && (
              <CardDescription>{summaryPlaceholder(meeting)}</CardDescription>
            )}
          </CardHeader>
          {meeting.report && (
            <CardContent>
              <p className="text-sm leading-relaxed">
                {meeting.report.summary}
              </p>
            </CardContent>
          )}
        </Card>
      </div>
    </>
  );
}

async function Recording({ audioKey }: { audioKey: string }) {
  let url;
  try {
    url = await getAudioUrl(audioKey);
  } catch (error) {
    // Storage being down shouldn't take the whole page with it.
    console.error("Could not reach storage for a recording:", error);
    return (
      <p className="text-sm text-muted-foreground">
        The recording can&apos;t be loaded right now. Try again in a moment.
      </p>
    );
  }
  if (!url) {
    return (
      <p className="text-sm text-muted-foreground">
        The audio file for this meeting is missing from storage.
      </p>
    );
  }
  return <AudioPlayer src={url} />;
}

/** "WAV · 156 KB" */
function fileLabel(meeting: MeetingDetail) {
  const extension = uploadFormat(meeting.audioKey)?.extension.toUpperCase();
  const size = formatFileSize(meeting.audioSizeBytes);
  return extension ? `${extension} · ${size}` : size;
}

function summaryPlaceholder(meeting: MeetingDetail) {
  switch (meeting.status) {
    case "FAILED":
      return "No summary, because processing failed.";
    case "READY":
      return "This meeting has no summary.";
    default:
      return "The summary will appear here once Memento has processed the recording.";
  }
}

function MeetingSkeleton() {
  return (
    <>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-4 w-56" />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
    </>
  );
}
