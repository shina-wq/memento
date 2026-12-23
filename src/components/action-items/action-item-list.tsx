import { CircleCheckIcon, CircleIcon, ListChecksIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/format";
import type { ActionItemListItem } from "@/lib/meetings";
import { cn } from "@/lib/utils";

function DueDate({ date, overdue }: { date: Date; overdue: boolean }) {
  return (
    <span className={cn(overdue && "font-medium text-destructive")}>
      {overdue ? "Overdue · " : "Due "}
      {formatDate(date)}
    </span>
  );
}

export function ActionItemList({ items }: { items: ActionItemListItem[] }) {
  if (items.length === 0) {
    return (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ListChecksIcon />
          </EmptyMedia>
          <EmptyTitle>No action items yet</EmptyTitle>
          <EmptyDescription>
            Tasks from your meetings will show up here, so you can track what
            you owe people.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <Card className="gap-0 py-0">
      <ul className="divide-y">
        {items.map((item, index) => (
          <li
            key={item.id}
            className="flex animate-in items-start gap-3 px-4 py-3 duration-500 fill-mode-both fade-in"
            style={{ animationDelay: `${index * 40}ms` }}
          >
            {item.done ? (
              <CircleCheckIcon className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <CircleIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            )}
            <div className="flex min-w-0 flex-col gap-1">
              <p
                className={cn(
                  "text-sm font-medium",
                  item.done && "text-muted-foreground line-through",
                )}
              >
                {item.text}
              </p>
              <p className="flex flex-wrap gap-x-2 text-xs text-muted-foreground">
                <span>{item.meeting.title}</span>
                {item.owner && <span>· {item.owner}</span>}
                {item.dueDate && (
                  <>
                    <span>·</span>
                    <DueDate date={item.dueDate} overdue={item.overdue} />
                  </>
                )}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function ActionItemListSkeleton() {
  return (
    <Card className="gap-0 py-0">
      <div className="divide-y">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="flex items-start gap-3 px-4 py-3">
            <Skeleton className="size-4 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
