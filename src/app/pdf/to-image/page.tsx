"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { ToolPage } from "@/components/shared/tool-page";
import { FileDropzone, FileChip } from "@/components/shared/file-dropzone";
import { ConversionProgress } from "@/components/shared/conversion-progress";
import { FormatSelector } from "@/components/shared/format-selector";
import { Button } from "@/components/ui/button";
import { PDF_ACCEPT } from "@/lib/utils/formats";
import { downloadBlob } from "@/lib/utils/file-helpers";
import type { ProcessingStatus } from "@/types";

type OutputFile = { filename: string; data: string };

function downloadBase64Files(files: OutputFile[], mime: string) {
  for (const f of files) {
    const binary = atob(f.data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    downloadBlob(new Blob([bytes], { type: mime }), f.filename);
  }
}

export default function PdfToImagePage() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<"png" | "jpeg">("png");
  const [status, setStatus] = useState<ProcessingStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<OutputFile[]>([]);

  const reset = () => {
    setStatus("idle");
    setProgress(0);
    setError(null);
    setResults([]);
  };

  const handleConvert = async () => {
    if (!file) return;
    setStatus("processing");
    setProgress(10);
    setError(null);
    setResults([]);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("format", format);
      setProgress(30);

      const res = await fetch("/api/pdf/to-image", { method: "POST", body: fd });
      setProgress(80);

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? `Request failed (${res.status})`);
      }

      const data = (await res.json()) as { files: OutputFile[] };
      setResults(data.files);
      setProgress(100);
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Conversion failed");
    }
  };

  return (
    <ToolPage
      toolId="pdf-to-image"
      title="PDF to Images"
      description="Export each PDF page as a PNG or JPEG image."
      href="/pdf/to-image"
    >
      <div className="flex flex-col gap-6">
        <FileDropzone
          accept={PDF_ACCEPT}
          multiple={false}
          onFiles={(files) => {
            reset();
            setFile(files[0] ?? null);
          }}
        />
        {file ? <FileChip file={file} onRemove={() => { setFile(null); reset(); }} /> : null}

        <FormatSelector
          label="Output format"
          value={format}
          onChange={(v) => setFormat(v as "png" | "jpeg")}
          options={[
            { value: "png", label: "PNG" },
            { value: "jpeg", label: "JPEG" },
          ]}
        />

        <Button disabled={!file || status === "processing"} onClick={() => void handleConvert()}>
          Convert to images
        </Button>

        <ConversionProgress status={status} progress={progress} message={error ?? undefined} />

        {results.length > 0 ? (
          <div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
            <p className="text-sm font-medium">{results.length} image(s) ready</p>
            <Button
              onClick={() =>
                downloadBase64Files(results, format === "jpeg" ? "image/jpeg" : "image/png")
              }
            >
              <Download data-icon="inline-start" />
              Download all
            </Button>
          </div>
        ) : null}
      </div>
    </ToolPage>
  );
}
