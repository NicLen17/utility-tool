"use client";

import { useState } from "react";
import { ToolPage } from "@/components/shared/tool-page";
import { FileDropzone, FileChip } from "@/components/shared/file-dropzone";
import { ConversionProgress } from "@/components/shared/conversion-progress";
import { DownloadButton } from "@/components/shared/download-button";
import { Button } from "@/components/ui/button";
import { IMAGE_ACCEPT } from "@/lib/utils/formats";
import type { FileResult, ProcessingStatus } from "@/types";

export default function ImageToPdfPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<ProcessingStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<FileResult | null>(null);

  const reset = () => {
    setStatus("idle");
    setProgress(0);
    setError(null);
    setResult(null);
  };

  const handleConvert = async () => {
    if (!files.length) return;
    setStatus("processing");
    setProgress(10);
    setError(null);
    setResult(null);

    try {
      const fd = new FormData();
      for (const f of files) fd.append("files[]", f);
      setProgress(30);

      const res = await fetch("/api/image/to-pdf", { method: "POST", body: fd });
      setProgress(80);

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? `Request failed (${res.status})`);
      }

      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition");
      const match = disposition?.match(/filename="?([^"]+)"?/);
      const filename = match?.[1] ?? "images.pdf";
      const originalSize = files.reduce((sum, f) => sum + f.size, 0);

      setResult({ blob, filename, originalSize, resultSize: blob.size });
      setProgress(100);
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Conversion failed");
    }
  };

  return (
    <ToolPage
      toolId="image-to-pdf"
      title="Images to PDF"
      description="Combine multiple images into a single PDF document."
      href="/image/to-pdf"
    >
      <div className="flex flex-col gap-6">
        <FileDropzone
          accept={IMAGE_ACCEPT}
          multiple
          onFiles={(incoming) => {
            reset();
            setFiles(incoming);
          }}
        />

        {files.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {files.map((file, i) => (
              <FileChip
                key={`${file.name}-${i}`}
                file={file}
                onRemove={() => {
                  setFiles((prev) => prev.filter((_, idx) => idx !== i));
                  reset();
                }}
              />
            ))}
          </ul>
        ) : null}

        <Button disabled={!files.length || status === "processing"} onClick={() => void handleConvert()}>
          Create PDF
        </Button>

        <ConversionProgress status={status} progress={progress} message={error ?? undefined} />
        <DownloadButton result={result} />
      </div>
    </ToolPage>
  );
}
