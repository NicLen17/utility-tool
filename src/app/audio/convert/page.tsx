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

export default function AudioConvertPage() {
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<AudioFormat>("mp3");
  const { status, progress, error, result, processFile, reset } = useToolProcess();

  return (
    <ToolPage
      toolId="audio-convert"
      title="Audio Converter"
      description="Convert between MP3, WAV, FLAC, OGG, AAC and M4A."
      href="/audio/convert"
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

        <FormatSelector
          value={format}
          onChange={(v) => setFormat(v as AudioFormat)}
          options={AUDIO_FORMATS}
        />

        <Button
          disabled={!file || status === "processing"}
          onClick={() => {
            if (!file) return;
            void processFile(file, {
              endpoint: "/api/audio/convert",
              buildFormData: (f) => {
                const fd = new FormData();
                fd.append("file", f);
                fd.append("format", format);
                return fd;
              },
            });
          }}
        >
          Convert Audio
        </Button>

        <ConversionProgress status={status} progress={progress} message={error ?? undefined} />
        <DownloadButton result={result} />
      </div>
    </ToolPage>
  );
}
