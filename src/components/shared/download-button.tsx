"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadBlob, formatBytes, compressionRatio } from "@/lib/utils/file-helpers";
import type { FileResult } from "@/types";

type DownloadButtonProps = {
  result: FileResult | null;
  disabled?: boolean;
};

export function DownloadButton({ result, disabled }: DownloadButtonProps) {
  if (!result) return null;

  const saved = result.originalSize > result.resultSize;

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <div>
          <p className="text-muted-foreground">Original</p>
          <p className="font-medium">{formatBytes(result.originalSize)}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Result</p>
          <p className="font-medium">{formatBytes(result.resultSize)}</p>
        </div>
        {saved ? (
          <div>
            <p className="text-muted-foreground">Saved</p>
            <p className="font-medium">
              {compressionRatio(result.originalSize, result.resultSize)}
            </p>
          </div>
        ) : null}
      </div>
      <Button
        disabled={disabled}
        onClick={() => downloadBlob(result.blob, result.filename)}
      >
        <Download data-icon="inline-start" />
        Download {result.filename}
      </Button>
    </div>
  );
}
