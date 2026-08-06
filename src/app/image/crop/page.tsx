"use client";

import { useState } from "react";
import { ToolPage } from "@/components/shared/tool-page";
import { FileDropzone, FileChip } from "@/components/shared/file-dropzone";
import { ConversionProgress } from "@/components/shared/conversion-progress";
import { DownloadButton } from "@/components/shared/download-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IMAGE_ACCEPT } from "@/lib/utils/formats";
import { useToolProcess } from "@/hooks/use-tool-process";

export default function ImageCropPage() {
  const [file, setFile] = useState<File | null>(null);
  const [left, setLeft] = useState("0");
  const [top, setTop] = useState("0");
  const [width, setWidth] = useState("800");
  const [height, setHeight] = useState("600");
  const [rotate, setRotate] = useState("0");
  const { status, progress, error, result, processFile, reset } = useToolProcess();

  return (
    <ToolPage
      toolId="image-crop"
      title="Crop & Rotate"
      description="Crop a region from an image and optionally rotate it."
      href="/image/crop"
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

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="left">Left (px)</Label>
            <Input id="left" type="number" value={left} onChange={(e) => setLeft(e.target.value)} min={0} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="top">Top (px)</Label>
            <Input id="top" type="number" value={top} onChange={(e) => setTop(e.target.value)} min={0} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="width">Width (px)</Label>
            <Input id="width" type="number" value={width} onChange={(e) => setWidth(e.target.value)} min={1} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="height">Height (px)</Label>
            <Input id="height" type="number" value={height} onChange={(e) => setHeight(e.target.value)} min={1} />
          </div>
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label htmlFor="rotate">Rotate (degrees)</Label>
            <Input id="rotate" type="number" value={rotate} onChange={(e) => setRotate(e.target.value)} step={90} />
          </div>
        </div>

        <Button
          disabled={!file || status === "processing"}
          onClick={() => {
            if (!file) return;
            void processFile(file, {
              endpoint: "/api/image/crop",
              buildFormData: (f) => {
                const fd = new FormData();
                fd.append("file", f);
                fd.append("left", left);
                fd.append("top", top);
                fd.append("width", width);
                fd.append("height", height);
                fd.append("rotate", rotate);
                return fd;
              },
            });
          }}
        >
          Crop image
        </Button>

        <ConversionProgress status={status} progress={progress} message={error ?? undefined} />
        <DownloadButton result={result} />
      </div>
    </ToolPage>
  );
}
