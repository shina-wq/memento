import { MicIcon } from "lucide-react";
import type { Metadata } from "next";

import { PageContainer } from "@/components/dashboard/page-container";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export const metadata: Metadata = { title: "Meetings · Memento" };

export default function MeetingsPage() {
  return (
    <PageContainer>
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <MicIcon />
          </EmptyMedia>
          <EmptyTitle>No meetings yet</EmptyTitle>
          <EmptyDescription>
            Your recorded and uploaded meetings will be listed here.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </PageContainer>
  );
}
