import {
  ClockIcon,
  ListChecksIcon,
  MicIcon,
  type LucideIcon,
} from "lucide-react";

import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatHours } from "@/lib/format";
import { getOverviewStats } from "@/lib/meetings";

const grid = "grid gap-4 sm:grid-cols-3";

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-3xl font-semibold tabular-nums">
          {value}
        </CardTitle>
        <CardAction>
          <Icon className="size-4 text-muted-foreground" />
        </CardAction>
      </CardHeader>
    </Card>
  );
}

export async function OverviewStats() {
  const stats = await getOverviewStats();

  return (
    <div className={`${grid} animate-in duration-500 fade-in`}>
      <StatCard
        label="Meetings"
        value={String(stats.meetingCount)}
        icon={MicIcon}
      />
      <StatCard
        label="Time recorded"
        value={formatHours(stats.totalSeconds)}
        icon={ClockIcon}
      />
      <StatCard
        label="Open action items"
        value={String(stats.openActionItems)}
        icon={ListChecksIcon}
      />
    </div>
  );
}

export function OverviewStatsSkeleton() {
  return (
    <div className={grid}>
      {Array.from({ length: 3 }, (_, index) => (
        <Card key={index}>
          <CardHeader className="gap-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-16" />
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}
