"use client";

import { useState } from "react";
import { ToolPage } from "@/components/shared/tool-page";
import { FileDropzone, FileChip } from "@/components/shared/file-dropzone";
import { ConversionProgress } from "@/components/shared/conversion-progress";
import { DownloadButton } from "@/components/shared/download-button";
import { Button } from "@/components/ui/button";
import { IMAGE_ACCEPT } from "@/lib/utils/formats";
import { useToolProcess } from "@/hooks/use-tool-process";

export default function ImageBackgroundRemovePage() {
  const [file, setFile] = useState<File | null>(null);
  const { status, progress, error, result, processFile, reset } = useToolProcess();

  return (
    <ToolPage
      toolId="image-background-remove"
      title="Background Remover"
      description="Remove light/white backgrounds using a simple offline threshold approach."
      href="/image/background-remove"
    >
      <div className="flex flex-col gap-6">
        <FileDropzone
          accept={IMAGE_ACCEPT}
          multiple={false}
          onFiles={(files) => {
            reset();
            setFile(files[0] ?? null);
          }}
        />
        {file ? <FileChip file={file} onRemove={() => { setFile(null); reset(); }} /> : null}

        <Button
          disabled={!file || status === "processing"}
          onClick={() => {
            if (!file) return;
            void processFile(file, {
              endpoint: "/api/image/background-remove",
              buildFormData: (f) => {
                const fd = new FormData();
                fd.append("file", f);
                return fd;
              },
            });
          }}
        >
          Remove background
        </Button>

        <ConversionProgress status={status} progress={progress} message={error ?? undefined} />
        <DownloadButton result={result} />
      </div>
    </ToolPage>
  );
}
