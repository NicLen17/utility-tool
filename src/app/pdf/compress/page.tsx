"use client";

import { useState } from "react";
import { ToolPage } from "@/components/shared/tool-page";
import { FileDropzone, FileChip } from "@/components/shared/file-dropzone";
import { ConversionProgress } from "@/components/shared/conversion-progress";
import { DownloadButton } from "@/components/shared/download-button";
import { Button } from "@/components/ui/button";
import { PDF_ACCEPT } from "@/lib/utils/formats";
import { useToolProcess } from "@/hooks/use-tool-process";

export default function PdfCompressPage() {
  const [file, setFile] = useState<File | null>(null);
  const { status, progress, error, result, processFile, reset } = useToolProcess();

  return (
    <ToolPage
      toolId="pdf-compress"
      title="PDF Compressor"
      description="Reduce PDF file size by removing unused objects and optimizing structure."
      href="/pdf/compress"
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

        <Button
          disabled={!file || status === "processing"}
          onClick={() => {
            if (!file) return;
            void processFile(file, {
              endpoint: "/api/pdf/compress",
              buildFormData: (f) => {
                const fd = new FormData();
                fd.append("file", f);
                return fd;
              },
            });
          }}
        >
          Compress PDF
        </Button>

        <ConversionProgress status={status} progress={progress} message={error ?? undefined} />
        <DownloadButton result={result} />
      </div>
    </ToolPage>
  );
}
