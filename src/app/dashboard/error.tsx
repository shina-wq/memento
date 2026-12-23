"use client";

import { PageContainer } from "@/components/dashboard/page-container";
import { ErrorState } from "@/components/error-state";

// Keeps the sidebar and header on screen when a dashboard page fails.
export default function DashboardError(props: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <PageContainer>
      <ErrorState {...props} />
    </PageContainer>
  );
}
