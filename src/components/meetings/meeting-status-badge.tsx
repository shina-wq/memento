import {
  CircleAlertIcon,
  CircleCheckIcon,
  ClockIcon,
  Loader2Icon,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { MeetingStatus } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils";

const statuses: Record<
  MeetingStatus,
  { label: string; icon: LucideIcon; className: string; spin?: boolean }
> = {
  UPLOADED: {
    label: "Queued",
    icon: ClockIcon,
    className: "bg-muted text-muted-foreground",
  },
  TRANSCRIBING: {
    label: "Transcribing",
    icon: Loader2Icon,
    spin: true,
    className: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  ANALYZING: {
    label: "Analyzing",
    icon: Loader2Icon,
    spin: true,
    className: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
  },
  READY: {
    label: "Ready",
    icon: CircleCheckIcon,
    className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  FAILED: {
    label: "Failed",
    icon: CircleAlertIcon,
    className: "bg-destructive/10 text-destructive dark:bg-destructive/20",
  },
};

export function MeetingStatusBadge({ status }: { status: MeetingStatus }) {
  const { label, icon: Icon, className, spin } = statuses[status];
  return (
    <Badge className={className}>
      <Icon className={cn(spin && "animate-spin")} />
      {label}
    </Badge>
  );
}
