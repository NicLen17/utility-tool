"use client";

import { useState } from "react";
import { ToolPage } from "@/components/shared/tool-page";
import { FileDropzone, FileChip } from "@/components/shared/file-dropzone";
import { ConversionProgress } from "@/components/shared/conversion-progress";
import { DownloadButton } from "@/components/shared/download-button";
import { Button } from "@/components/ui/button";
import { PDF_ACCEPT } from "@/lib/utils/formats";
import type { FileResult, ProcessingStatus } from "@/types";

export default function PdfMergePage() {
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

  const handleMerge = async () => {
    if (!files.length) return;
    setStatus("processing");
    setProgress(10);
    setError(null);
    setResult(null);

    try {
      const fd = new FormData();
      for (const f of files) fd.append("files[]", f);
      setProgress(30);

      const res = await fetch("/api/pdf/merge", { method: "POST", body: fd });
      setProgress(80);

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? `Request failed (${res.status})`);
      }

      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition");
      const match = disposition?.match(/filename="?([^"]+)"?/);
      const filename = match?.[1] ?? "merged.pdf";
      const originalSize = files.reduce((sum, f) => sum + f.size, 0);

      setResult({ blob, filename, originalSize, resultSize: blob.size });
      setProgress(100);
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Merge failed");
    }
  };

  return (
    <ToolPage
      toolId="pdf-merge"
      title="PDF Merger"
      description="Combine multiple PDF files into a single document."
      href="/pdf/merge"
    >
      <div className="flex flex-col gap-6">
        <FileDropzone
          accept={PDF_ACCEPT}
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

        <Button disabled={!files.length || status === "processing"} onClick={() => void handleMerge()}>
          Merge PDFs
        </Button>

        <ConversionProgress status={status} progress={progress} message={error ?? undefined} />
        <DownloadButton result={result} />
      </div>
    </ToolPage>
  );
}
