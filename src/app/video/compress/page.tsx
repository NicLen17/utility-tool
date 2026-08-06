"use client";

import { useState } from "react";
import { ToolPage } from "@/components/shared/tool-page";
import { FileDropzone, FileChip } from "@/components/shared/file-dropzone";
import { FormatSelector } from "@/components/shared/format-selector";
import { ConversionProgress } from "@/components/shared/conversion-progress";
import { DownloadButton } from "@/components/shared/download-button";
import { FfmpegBanner } from "@/components/shared/ffmpeg-banner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { VIDEO_ACCEPT, VIDEO_FORMATS } from "@/lib/utils/formats";
import { useToolProcess } from "@/hooks/use-tool-process";
import type { VideoFormat } from "@/types";

export default function VideoCompressPage() {
  const [file, setFile] = useState<File | null>(null);
  const [crf, setCrf] = useState(28);
  const [preset, setPreset] = useState("medium");
  const [format, setFormat] = useState<VideoFormat>("mp4");
  const { status, progress, error, result, processFile, reset } = useToolProcess();

  return (
    <ToolPage
      toolId="video-compress"
      title="Video Compressor"
      description="Shrink videos with CRF quality control. Requires FFmpeg installed locally."
      href="/video/compress"
    >
      <div className="flex flex-col gap-6">
        <FfmpegBanner />
        <FileDropzone
          accept={VIDEO_ACCEPT}
          multiple={false}
          onFiles={(files) => {
            reset();
            setFile(files[0] ?? null);
          }}
        />
        {file ? <FileChip file={file} onRemove={() => { setFile(null); reset(); }} /> : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label>Quality CRF: {crf} (lower = better)</Label>
            <Slider
              value={[crf]}
              onValueChange={(v) => setCrf(Array.isArray(v) ? (v[0] ?? 28) : 28)}
              min={18}
              max={40}
              step={1}
            />
          </div>
          <FormatSelector
            label="Preset"
            value={preset}
            onChange={setPreset}
            options={[
              { value: "ultrafast", label: "Ultrafast" },
              { value: "fast", label: "Fast" },
              { value: "medium", label: "Medium" },
              { value: "slow", label: "Slow (best)" },
            ]}
          />
          <FormatSelector
            value={format}
            onChange={(v) => setFormat(v as VideoFormat)}
            options={VIDEO_FORMATS}
          />
        </div>

        <Button
          disabled={!file || status === "processing"}
          onClick={() => {
            if (!file) return;
            void processFile(file, {
              endpoint: "/api/video/compress",
              buildFormData: (f) => {
                const fd = new FormData();
                fd.append("file", f);
                fd.append("crf", String(crf));
                fd.append("preset", preset);
                fd.append("format", format);
                return fd;
              },
            });
          }}
        >
          Compress Video
        </Button>

        <ConversionProgress status={status} progress={progress} message={error ?? undefined} />
        <DownloadButton result={result} />
      </div>
    </ToolPage>
  );
}
