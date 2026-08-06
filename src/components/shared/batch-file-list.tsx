"use client";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatBytes } from "@/lib/utils/file-helpers";
import type { BatchFileItem } from "@/types";
import { cn } from "@/lib/utils";

type BatchFileListProps = {
  items: BatchFileItem[];
  onRemove?: (id: string) => void;
  onReorder?: (from: number, to: number) => void;
  className?: string;
};

export function BatchFileList({ items, onRemove, className }: BatchFileListProps) {
  if (!items.length) return null;

  return (
    <ul className={cn("flex flex-col gap-2", className)}>
      {items.map((item) => (
        <li
          key={item.id}
          className="flex items-center gap-3 rounded-lg border bg-card px-3 py-2"
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-medium">{item.file.name}</p>
              <span className="shrink-0 text-xs text-muted-foreground">
                {formatBytes(item.file.size)}
              </span>
            </div>
            {(item.status === "processing" || item.status === "uploading") && (
              <Progress value={item.progress} className="mt-2" />
            )}
            {item.status === "error" && (
              <p className="mt-1 text-xs text-destructive">{item.error ?? "Failed"}</p>
            )}
            {item.status === "done" && item.result && (
              <p className="mt-1 text-xs text-muted-foreground">
                → {formatBytes(item.result.resultSize)}
              </p>
            )}
          </div>
          {onRemove && item.status !== "processing" ? (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onRemove(item.id)}
              aria-label="Remove file"
            >
              <X />
            </Button>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
