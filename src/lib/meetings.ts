import "server-only";

import { cache } from "react";

import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

// Every query here starts from the signed-in user, so one user can never
// read another user's meetings.

export async function getMeetings({ take }: { take?: number } = {}) {
  const user = await requireUser();
  return prisma.meeting.findMany({
    where: { userId: user.id },
    orderBy: [
      { recordedAt: { sort: "desc", nulls: "last" } },
      { createdAt: "desc" },
    ],
    take,
    select: {
      id: true,
      title: true,
      status: true,
      error: true,
      durationSeconds: true,
      recordedAt: true,
      createdAt: true,
      report: { select: { summary: true } },
      _count: { select: { actionItems: { where: { done: false } } } },
    },
  });
}

export type MeetingListItem = Awaited<ReturnType<typeof getMeetings>>[number];

/** One of the user's meetings, or null. Cached per request, so the page and its metadata share one query. */
export const getMeeting = cache(async (id: string) => {
  const user = await requireUser();
  return prisma.meeting.findFirst({
    where: { id, userId: user.id },
    select: {
      id: true,
      title: true,
      status: true,
      error: true,
      audioKey: true,
      audioSizeBytes: true,
      audioContentType: true,
      durationSeconds: true,
      recordedAt: true,
      createdAt: true,
      report: { select: { summary: true } },
    },
  });
});

export type MeetingDetail = NonNullable<Awaited<ReturnType<typeof getMeeting>>>;

export async function getOverviewStats() {
  const user = await requireUser();
  const [meetingCount, openActionItems, duration] = await Promise.all([
    prisma.meeting.count({ where: { userId: user.id } }),
    prisma.actionItem.count({
      where: { done: false, meeting: { userId: user.id } },
    }),
    prisma.meeting.aggregate({
      where: { userId: user.id },
      _sum: { durationSeconds: true },
    }),
  ]);
  return {
    meetingCount,
    openActionItems,
    totalSeconds: duration._sum.durationSeconds ?? 0,
  };
}

export async function getActionItems() {
  const user = await requireUser();
  const items = await prisma.actionItem.findMany({
    where: { meeting: { userId: user.id } },
    // Open items first, soonest due date first.
    orderBy: [
      { done: "asc" },
      { dueDate: { sort: "asc", nulls: "last" } },
      { createdAt: "desc" },
    ],
    select: {
      id: true,
      text: true,
      owner: true,
      dueDate: true,
      done: true,
      meeting: { select: { title: true } },
    },
  });

  const now = new Date();
  return items.map((item) => ({
    ...item,
    overdue: !item.done && item.dueDate !== null && item.dueDate < now,
  }));
}

export type ActionItemListItem = Awaited<
  ReturnType<typeof getActionItems>
>[number];
