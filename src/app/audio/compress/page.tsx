"use client";

import { useState } from "react";
import { ToolPage } from "@/components/shared/tool-page";
import { FileDropzone, FileChip } from "@/components/shared/file-dropzone";
import { FormatSelector } from "@/components/shared/format-selector";
import { ConversionProgress } from "@/components/shared/conversion-progress";
import { DownloadButton } from "@/components/shared/download-button";
import { FfmpegBanner } from "@/components/shared/ffmpeg-banner";
import { Button } from "@/components/ui/button";
import { AUDIO_ACCEPT, AUDIO_FORMATS } from "@/lib/utils/formats";
import { useToolProcess } from "@/hooks/use-tool-process";
import type { AudioFormat } from "@/types";

export default function AudioCompressPage() {
  const [file, setFile] = useState<File | null>(null);
  const [bitrate, setBitrate] = useState("128k");
  const [format, setFormat] = useState<AudioFormat>("mp3");
  const { status, progress, error, result, processFile, reset } = useToolProcess();

  return (
    <ToolPage
      toolId="audio-compress"
      title="Audio Compressor"
      description="Reduce audio file size by controlling bitrate."
      href="/audio/compress"
    >
      <div className="flex flex-col gap-6">
        <FfmpegBanner />
        <FileDropzone
          accept={AUDIO_ACCEPT}
          multiple={false}
          onFiles={(files) => {
            reset();
            setFile(files[0] ?? null);
          }}
        />
        {file ? <FileChip file={file} onRemove={() => { setFile(null); reset(); }} /> : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <FormatSelector
            label="Bitrate"
            value={bitrate}
            onChange={setBitrate}
            options={[
              { value: "64k", label: "64 kbps" },
              { value: "96k", label: "96 kbps" },
              { value: "128k", label: "128 kbps" },
              { value: "192k", label: "192 kbps" },
              { value: "256k", label: "256 kbps" },
              { value: "320k", label: "320 kbps" },
            ]}
          />
          <FormatSelector
            value={format}
            onChange={(v) => setFormat(v as AudioFormat)}
            options={AUDIO_FORMATS.filter((f) => f.value !== "wav" && f.value !== "flac")}
          />
        </div>

        <Button
          disabled={!file || status === "processing"}
          onClick={() => {
            if (!file) return;
            void processFile(file, {
              endpoint: "/api/audio/compress",
              buildFormData: (f) => {
                const fd = new FormData();
                fd.append("file", f);
                fd.append("bitrate", bitrate);
                fd.append("format", format);
                return fd;
              },
            });
          }}
        >
          Compress Audio
        </Button>

        <ConversionProgress status={status} progress={progress} message={error ?? undefined} />
        <DownloadButton result={result} />
      </div>
    </ToolPage>
  );
}
