"use client";

import { useState } from "react";
import { ToolPage } from "@/components/shared/tool-page";
import { FileDropzone, FileChip } from "@/components/shared/file-dropzone";
import { ConversionProgress } from "@/components/shared/conversion-progress";
import { DownloadButton } from "@/components/shared/download-button";
import { Button } from "@/components/ui/button";
import { SVG_ACCEPT } from "@/lib/utils/formats";
import { useToolProcess } from "@/hooks/use-tool-process";

export default function SvgOptimizerPage() {
  const [file, setFile] = useState<File | null>(null);
  const { status, progress, error, result, processFile, reset } = useToolProcess();

  return (
    <ToolPage
      toolId="dev-svg"
      title="SVG Optimizer"
      description="Clean and minify SVG files with SVGO."
      href="/dev/svg-optimizer"
    >
      <div className="flex flex-col gap-6">
        <FileDropzone
          accept={SVG_ACCEPT}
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
              endpoint: "/api/svg/optimize",
              buildFormData: (f) => {
                const fd = new FormData();
                fd.append("file", f);
                return fd;
              },
            });
          }}
        >
          Optimize SVG
        </Button>

        <ConversionProgress status={status} progress={progress} message={error ?? undefined} />
        <DownloadButton result={result} />
      </div>
    </ToolPage>
  );
}
