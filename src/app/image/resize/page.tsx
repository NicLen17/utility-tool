"use client";

import { useState } from "react";
import { ToolPage } from "@/components/shared/tool-page";
import { FileDropzone, FileChip } from "@/components/shared/file-dropzone";
import { ConversionProgress } from "@/components/shared/conversion-progress";
import { DownloadButton } from "@/components/shared/download-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { IMAGE_ACCEPT, RESIZE_PRESETS } from "@/lib/utils/formats";
import { useToolProcess } from "@/hooks/use-tool-process";

export default function ImageResizePage() {
  const [file, setFile] = useState<File | null>(null);
  const [width, setWidth] = useState("1080");
  const [height, setHeight] = useState("1080");
  const [maintainAspect, setMaintainAspect] = useState(true);
  const { status, progress, error, result, processFile, reset } = useToolProcess();

  return (
    <ToolPage
      toolId="image-resize"
      title="Image Resizer"
      description="Resize images to exact dimensions or social media presets."
      href="/image/resize"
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

        <div className="flex flex-wrap gap-2">
          {RESIZE_PRESETS.map((preset) => (
            <Button
              key={preset.name}
              variant="outline"
              size="sm"
              type="button"
              onClick={() => {
                setWidth(String(preset.width));
                setHeight(String(preset.height));
              }}
            >
              {preset.name}
            </Button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="width">Width (px)</Label>
            <Input
              id="width"
              type="number"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              min={1}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="height">Height (px)</Label>
            <Input
              id="height"
              type="number"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              min={1}
              disabled={maintainAspect && !!width}
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Switch
            id="aspect"
            checked={maintainAspect}
            onCheckedChange={setMaintainAspect}
          />
          <Label htmlFor="aspect">Maintain aspect ratio</Label>
        </div>

        <Button
          disabled={!file || status === "processing"}
          onClick={() => {
            if (!file) return;
            void processFile(file, {
              endpoint: "/api/image/resize",
              buildFormData: (f) => {
                const fd = new FormData();
                fd.append("file", f);
                if (width) fd.append("width", width);
                if (height && !maintainAspect) fd.append("height", height);
                if (!maintainAspect && height) fd.append("height", height);
                if (maintainAspect && !width && height) fd.append("height", height);
                fd.append("maintainAspect", String(maintainAspect));
                return fd;
              },
            });
          }}
        >
          Resize
        </Button>

        <ConversionProgress status={status} progress={progress} message={error ?? undefined} />
        <DownloadButton result={result} />
      </div>
    </ToolPage>
  );
}
