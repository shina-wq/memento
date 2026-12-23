"use client";

import { RotateCwIcon, TriangleAlertIcon } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

type ErrorStateProps = {
  error: unknown;
  retry: () => void;
};

/** Fallback UI for error boundaries (error.tsx files). */
export function ErrorState({ error, retry }: ErrorStateProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  // Server errors carry a digest that matches the entry in the server logs.
  const digest =
    error instanceof Error &&
    "digest" in error &&
    typeof error.digest === "string"
      ? error.digest
      : undefined;

  return (
    <Empty className="animate-in border border-dashed duration-500 fade-in">
      <EmptyHeader>
        <EmptyMedia
          variant="icon"
          className="bg-destructive/10 text-destructive"
        >
          <TriangleAlertIcon />
        </EmptyMedia>
        <EmptyTitle>Something went wrong</EmptyTitle>
        <EmptyDescription>
          This page couldn&apos;t load. Try again, and if it keeps happening,
          check that the database and storage are running.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={() => retry()}>
          <RotateCwIcon />
          Try again
        </Button>
        {digest && (
          <p className="font-mono text-xs text-muted-foreground">
            Reference: {digest}
          </p>
        )}
      </EmptyContent>
    </Empty>
  );
}
