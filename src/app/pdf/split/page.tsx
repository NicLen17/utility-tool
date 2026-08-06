"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { ToolPage } from "@/components/shared/tool-page";
import { FileDropzone, FileChip } from "@/components/shared/file-dropzone";
import { ConversionProgress } from "@/components/shared/conversion-progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FormatSelector } from "@/components/shared/format-selector";
import { PDF_ACCEPT } from "@/lib/utils/formats";
import { downloadBlob } from "@/lib/utils/file-helpers";
import type { ProcessingStatus } from "@/types";

type SplitFile = { filename: string; data: string };

function downloadBase64Files(files: SplitFile[]) {
  for (const f of files) {
    const binary = atob(f.data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    downloadBlob(new Blob([bytes], { type: "application/pdf" }), f.filename);
  }
}

export default function PdfSplitPage() {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<"pages" | "range">("pages");
  const [ranges, setRanges] = useState("1-3, 5-7");
  const [status, setStatus] = useState<ProcessingStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<SplitFile[]>([]);

  const reset = () => {
    setStatus("idle");
    setProgress(0);
    setError(null);
    setResults([]);
  };

  const parseRanges = (input: string): { start: number; end: number }[] => {
    return input
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const [startStr, endStr] = part.split("-").map((s) => s.trim());
        const start = Number(startStr);
        const end = endStr !== undefined ? Number(endStr) : start;
        return { start, end };
      })
      .filter((r) => Number.isFinite(r.start) && Number.isFinite(r.end));
  };

  const handleSplit = async () => {
    if (!file) return;
    setStatus("processing");
    setProgress(10);
    setError(null);
    setResults([]);

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("mode", mode);
      if (mode === "range") {
        const parsed = parseRanges(ranges);
        if (!parsed.length) throw new Error("Enter valid ranges like 1-3, 5-7");
        fd.append("ranges", JSON.stringify(parsed));
      }
      setProgress(30);

      const res = await fetch("/api/pdf/split", { method: "POST", body: fd });
      setProgress(80);

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? `Request failed (${res.status})`);
      }

      const data = (await res.json()) as { files: SplitFile[] };
      setResults(data.files);
      setProgress(100);
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Split failed");
    }
  };

  return (
    <ToolPage
      toolId="pdf-split"
      title="PDF Splitter"
      description="Split a PDF into separate files by page or custom ranges."
      href="/pdf/split"
    >
      <div className="flex flex-col gap-6">
        <FileDropzone
          accept={PDF_ACCEPT}
          multiple={false}
          onFiles={(incoming) => {
            reset();
            setFile(incoming[0] ?? null);
          }}
        />
        {file ? <FileChip file={file} onRemove={() => { setFile(null); reset(); }} /> : null}

        <FormatSelector
          label="Split mode"
          value={mode}
          onChange={(v) => setMode(v as "pages" | "range")}
          options={[
            { value: "pages", label: "One file per page" },
            { value: "range", label: "Custom page ranges" },
          ]}
        />

        {mode === "range" ? (
          <div className="flex flex-col gap-2">
            <Label htmlFor="ranges">Page ranges</Label>
            <Input
              id="ranges"
              value={ranges}
              onChange={(e) => setRanges(e.target.value)}
              placeholder="1-3, 5-7"
            />
            <p className="text-xs text-muted-foreground">
              Comma-separated ranges. Use 5 for a single page.
            </p>
          </div>
        ) : null}

        <Button disabled={!file || status === "processing"} onClick={() => void handleSplit()}>
          Split PDF
        </Button>

        <ConversionProgress status={status} progress={progress} message={error ?? undefined} />

        {results.length > 0 ? (
          <div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
            <p className="text-sm font-medium">{results.length} file(s) ready</p>
            <Button onClick={() => downloadBase64Files(results)}>
              <Download data-icon="inline-start" />
              Download all
            </Button>
          </div>
        ) : null}
      </div>
    </ToolPage>
  );
}
