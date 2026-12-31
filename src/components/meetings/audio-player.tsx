"use client";

import { useState } from "react";

/** Plays a recording, with a way out when the browser can't play the format. */
export function AudioPlayer({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <p className="text-sm text-muted-foreground">
        Your browser can&apos;t play this format.{" "}
        <a href={src} className="underline underline-offset-4">
          Open the file
        </a>{" "}
        to play it elsewhere.
      </p>
    );
  }

  return (
    <audio
      controls
      preload="metadata"
      src={src}
      onError={() => setFailed(true)}
      className="w-full"
    />
  );
}
