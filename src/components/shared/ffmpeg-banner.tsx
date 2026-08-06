"use client";

import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { FfmpegStatus } from "@/lib/utils/ffmpeg-check";

export function FfmpegBanner() {
  const [status, setStatus] = useState<FfmpegStatus | null>(null);

  useEffect(() => {
    void fetch("/api/ffmpeg/status")
      .then((r) => r.json())
      .then((data: FfmpegStatus) => setStatus(data))
      .catch(() =>
        setStatus({ available: false, error: "Could not check FFmpeg status" })
      );
  }, []);

  if (!status || status.available) {
    if (status?.available && status.version) {
      return (
        <p className="text-xs text-muted-foreground">FFmpeg {status.version} detected</p>
      );
    }
    return null;
  }

  return (
    <Alert variant="destructive">
      <AlertTriangle />
      <AlertTitle>FFmpeg required</AlertTitle>
      <AlertDescription>
        {status.error}
        <br />
        Windows: <code className="text-xs">choco install ffmpeg</code> · macOS:{" "}
        <code className="text-xs">brew install ffmpeg</code>
      </AlertDescription>
    </Alert>
  );
}
