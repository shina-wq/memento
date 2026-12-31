import type { Metadata } from "next";

import { PageContainer } from "@/components/dashboard/page-container";
import { UploadForm } from "@/components/meetings/upload-form";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Upload a recording · Memento" };

export default function UploadPage() {
  return (
    <PageContainer>
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl font-semibold tracking-tight">
          Upload a recording
        </h2>
        <p className="text-muted-foreground">
          Add a meeting you recorded with OBS or any other recorder.
        </p>
      </div>
      <Card className="max-w-2xl">
        <CardContent>
          <UploadForm />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
