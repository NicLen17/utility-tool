"use client";

import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { ProcessingStatus } from "@/types";

type ConversionProgressProps = {
  status: ProcessingStatus;
  progress?: number;
  message?: string;
  className?: string;
};

export function ConversionProgress({
  status,
  progress = 0,
  message,
  className,
}: ConversionProgressProps) {
  if (status === "idle") return null;

  const label =
    message ??
    (status === "uploading"
      ? "Uploading…"
      : status === "processing"
        ? "Processing…"
        : status === "done"
          ? "Done"
          : "Error");

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center justify-between text-sm">
        <span
          className={cn(
            status === "error" && "text-destructive",
            status === "done" && "text-foreground"
          )}
        >
          {label}
        </span>
        {status === "processing" || status === "uploading" ? (
          <span className="text-muted-foreground">{Math.round(progress)}%</span>
        ) : null}
      </div>
      {(status === "processing" || status === "uploading") && (
        <Progress value={progress} />
      )}
    </div>
  );
}
