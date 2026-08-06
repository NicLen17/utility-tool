"use client";

import { useState } from "react";
import { ToolPage } from "@/components/shared/tool-page";
import { FileDropzone, FileChip } from "@/components/shared/file-dropzone";
import { ConversionProgress } from "@/components/shared/conversion-progress";
import { DownloadButton } from "@/components/shared/download-button";
import { Button } from "@/components/ui/button";
import { IMAGE_ACCEPT } from "@/lib/utils/formats";
import { useToolProcess } from "@/hooks/use-tool-process";
import type { ProcessingStatus } from "@/types";

type MetadataView = {
  filename: string;
  metadata: Record<string, unknown>;
};

export default function ImageMetadataPage() {
  const [file, setFile] = useState<File | null>(null);
  const [viewStatus, setViewStatus] = useState<ProcessingStatus>("idle");
  const [viewError, setViewError] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<MetadataView | null>(null);
  const { status, progress, error, result, processFile, reset } = useToolProcess();

  const resetAll = () => {
    reset();
    setViewStatus("idle");
    setViewError(null);
    setMetadata(null);
  };

  const handleView = async () => {
    if (!file) return;
    setViewStatus("processing");
    setViewError(null);
    setMetadata(null);
    reset();

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("action", "view");

      const res = await fetch("/api/image/metadata", { method: "POST", body: fd });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? `Request failed (${res.status})`);
      }

      const data = (await res.json()) as MetadataView;
      setMetadata(data);
      setViewStatus("done");
    } catch (err) {
      setViewStatus("error");
      setViewError(err instanceof Error ? err.message : "Failed to read metadata");
    }
  };

  const handleStrip = () => {
    if (!file) return;
    setMetadata(null);
    setViewStatus("idle");
    setViewError(null);
    void processFile(file, {
      endpoint: "/api/image/metadata",
      buildFormData: (f) => {
        const fd = new FormData();
        fd.append("file", f);
        fd.append("action", "strip");
        return fd;
      },
    });
  };

  return (
    <ToolPage
      toolId="image-metadata"
      title="EXIF Remover"
      description="View image metadata or strip EXIF and other embedded data for privacy."
      href="/image/metadata"
    >
      <div className="flex flex-col gap-6">
        <FileDropzone
          accept={IMAGE_ACCEPT}
          multiple={false}
          onFiles={(files) => {
            resetAll();
            setFile(files[0] ?? null);
          }}
        />
        {file ? <FileChip file={file} onRemove={() => { setFile(null); resetAll(); }} /> : null}

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            disabled={!file || viewStatus === "processing" || status === "processing"}
            onClick={() => void handleView()}
          >
            View metadata
          </Button>
          <Button
            disabled={!file || viewStatus === "processing" || status === "processing"}
            onClick={handleStrip}
          >
            Strip metadata
          </Button>
        </div>

        <ConversionProgress
          status={viewStatus === "processing" ? "processing" : viewStatus}
          message={viewError ?? undefined}
        />
        <ConversionProgress status={status} progress={progress} message={error ?? undefined} />

        {metadata ? (
          <div className="rounded-xl border bg-card p-4">
            <p className="mb-2 text-sm font-medium">{metadata.filename}</p>
            <pre className="max-h-80 overflow-auto rounded-lg bg-muted p-3 text-xs">
              {JSON.stringify(metadata.metadata, null, 2)}
            </pre>
          </div>
        ) : null}

        <DownloadButton result={result} />
      </div>
    </ToolPage>
  );
}
