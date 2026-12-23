import { ListChecksIcon } from "lucide-react";
import type { Metadata } from "next";

import { PageContainer } from "@/components/dashboard/page-container";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export const metadata: Metadata = { title: "Action items · Memento" };

export default function ActionItemsPage() {
  return (
    <PageContainer>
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
    </PageContainer>
  );
}
