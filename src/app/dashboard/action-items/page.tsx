import type { Metadata } from "next";
import { Suspense } from "react";

import {
  ActionItemList,
  ActionItemListSkeleton,
} from "@/components/action-items/action-item-list";
import { PageContainer } from "@/components/dashboard/page-container";
import { getActionItems } from "@/lib/meetings";

export const metadata: Metadata = { title: "Action items · Memento" };

export default function ActionItemsPage() {
  return (
    <PageContainer>
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-semibold tracking-tight">Action items</h2>
        <p className="text-muted-foreground">
          Tasks from all your meetings. Open items come first.
        </p>
      </div>
      <Suspense fallback={<ActionItemListSkeleton />}>
        <AllActionItems />
      </Suspense>
    </PageContainer>
  );
}

async function AllActionItems() {
  const items = await getActionItems();
  return <ActionItemList items={items} />;
}
