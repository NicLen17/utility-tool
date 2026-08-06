"use client";

import { useState } from "react";
import { ToolPage } from "@/components/shared/tool-page";
import { FileDropzone, FileChip } from "@/components/shared/file-dropzone";
import { FormatSelector } from "@/components/shared/format-selector";
import { ConversionProgress } from "@/components/shared/conversion-progress";
import { DownloadButton } from "@/components/shared/download-button";
import { FfmpegBanner } from "@/components/shared/ffmpeg-banner";
import { Button } from "@/components/ui/button";
import { VIDEO_ACCEPT, VIDEO_FORMATS } from "@/lib/utils/formats";
import { useToolProcess } from "@/hooks/use-tool-process";
import type { VideoFormat } from "@/types";

export default function VideoConvertPage() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<VideoFormat>("mp4");
  const { status, progress, error, result, processFile, reset } = useToolProcess();

  return (
    <ToolPage
      toolId="video-convert"
      title="Video Converter"
      description="Convert between MP4, WebM, MOV, AVI and MKV."
      href="/video/convert"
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

        <FormatSelector
          value={format}
          onChange={(v) => setFormat(v as VideoFormat)}
          options={VIDEO_FORMATS}
        />

        <Button
          disabled={!file || status === "processing"}
          onClick={() => {
            if (!file) return;
            void processFile(file, {
              endpoint: "/api/video/convert",
              buildFormData: (f) => {
                const fd = new FormData();
                fd.append("file", f);
                fd.append("format", format);
                return fd;
              },
            });
          }}
        >
          Convert Video
        </Button>

        <ConversionProgress status={status} progress={progress} message={error ?? undefined} />
        <DownloadButton result={result} />
      </div>
    </ToolPage>
  );
}
