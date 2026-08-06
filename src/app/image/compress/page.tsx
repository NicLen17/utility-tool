"use client";

import { useState } from "react";
import { ToolPage } from "@/components/shared/tool-page";
import { FileDropzone, FileChip } from "@/components/shared/file-dropzone";
import { FormatSelector } from "@/components/shared/format-selector";
import { ConversionProgress } from "@/components/shared/conversion-progress";
import { DownloadButton } from "@/components/shared/download-button";
import { BatchFileList } from "@/components/shared/batch-file-list";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { IMAGE_ACCEPT, IMAGE_FORMATS } from "@/lib/utils/formats";
import { useToolProcess } from "@/hooks/use-tool-process";
import { useBatchProcess } from "@/hooks/use-batch-process";
import type { ImageFormat } from "@/types";

export default function ImageCompressPage() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(80);
  const [format, setFormat] = useState<ImageFormat | "auto">("auto");
  const [batchMode, setBatchMode] = useState(false);
  const { status, progress, error, result, processFile, reset } = useToolProcess();
  const batch = useBatchProcess();

  const buildFormData = (f: File) => {
    const fd = new FormData();
    fd.append("file", f);
    fd.append("quality", String(quality));
    if (format !== "auto") fd.append("format", format);
    return fd;
  };

  return (
    <ToolPage
      toolId="image-compress"
      title="Image Compressor"
      description="Reduce image size while keeping visual quality. Runs entirely on your machine."
      href="/image/compress"
    >
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-2">
          <Switch
            id="batch"
            checked={batchMode}
            onCheckedChange={(checked) => {
              setBatchMode(checked);
              setFile(null);
              reset();
              batch.clear();
            }}
          />
          <Label htmlFor="batch">Batch mode</Label>
        </div>

        <FileDropzone
          accept={IMAGE_ACCEPT}
          multiple={batchMode}
          onFiles={(files) => {
            if (batchMode) {
              batch.setFiles(files);
            } else {
              reset();
              setFile(files[0] ?? null);
            }
          }}
        />

        {!batchMode && file ? (
          <FileChip
            file={file}
            onRemove={() => {
              setFile(null);
              reset();
            }}
          />
        ) : null}

        {batchMode ? <BatchFileList items={batch.items} onRemove={batch.remove} /> : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label>Quality: {quality}</Label>
            <Slider
              value={[quality]}
              onValueChange={(v) => setQuality(Array.isArray(v) ? (v[0] ?? 80) : 80)}
              min={10}
              max={100}
              step={1}
            />
          </div>
          <FormatSelector
            label="Output format"
            value={format}
            onChange={(v) => setFormat(v as ImageFormat | "auto")}
            options={[{ value: "auto", label: "Keep original" }, ...IMAGE_FORMATS]}
          />
        </div>

        {!batchMode ? (
          <>
            <Button
              disabled={!file || status === "processing"}
              onClick={() => {
                if (!file) return;
                void processFile(file, {
                  endpoint: "/api/image/compress",
                  buildFormData,
                });
              }}
            >
              Compress
            </Button>
            <ConversionProgress status={status} progress={progress} message={error ?? undefined} />
            <DownloadButton result={result} />
          </>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button
              disabled={!batch.items.length || batch.running}
              onClick={() =>
                void batch.processAll({
                  endpoint: "/api/image/compress",
                  buildFormData,
                })
              }
            >
              Compress all ({batch.items.length})
            </Button>
            <Button
              variant="outline"
              disabled={!batch.items.some((i) => i.status === "done") || batch.running}
              onClick={batch.downloadAll}
            >
              Download all
            </Button>
          </div>
        )}
      </div>
    </ToolPage>
  );
}
