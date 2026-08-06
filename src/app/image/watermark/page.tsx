"use client";

import { useState } from "react";
import { ToolPage } from "@/components/shared/tool-page";
import { FileDropzone, FileChip } from "@/components/shared/file-dropzone";
import { ConversionProgress } from "@/components/shared/conversion-progress";
import { DownloadButton } from "@/components/shared/download-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { IMAGE_ACCEPT } from "@/lib/utils/formats";
import { useToolProcess } from "@/hooks/use-tool-process";

export default function ImageWatermarkPage() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("Watermark");
  const [opacity, setOpacity] = useState(0.4);
  const [fontSize, setFontSize] = useState(48);
  const { status, progress, error, result, processFile, reset } = useToolProcess();

  return (
    <ToolPage
      toolId="image-watermark"
      title="Watermark"
      description="Add a text watermark overlay to protect your images."
      href="/image/watermark"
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
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label htmlFor="text">Watermark text</Label>
            <Input id="text" value={text} onChange={(e) => setText(e.target.value)} />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Opacity: {opacity.toFixed(2)}</Label>
            <Slider
              value={[opacity * 100]}
              onValueChange={(v) => {
                const val = Array.isArray(v) ? (v[0] ?? 40) : 40;
                setOpacity(val / 100);
              }}
              min={5}
              max={100}
              step={1}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="fontSize">Font size (px)</Label>
            <Input
              id="fontSize"
              type="number"
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              min={12}
            />
          </div>
        </div>

        <Button
          disabled={!file || status === "processing"}
          onClick={() => {
            if (!file) return;
            void processFile(file, {
              endpoint: "/api/image/watermark",
              buildFormData: (f) => {
                const fd = new FormData();
                fd.append("file", f);
                fd.append("text", text);
                fd.append("opacity", String(opacity));
                fd.append("fontSize", String(fontSize));
                return fd;
              },
            });
          }}
        >
          Apply watermark
        </Button>

        <ConversionProgress status={status} progress={progress} message={error ?? undefined} />
        <DownloadButton result={result} />
      </div>
    </ToolPage>
  );
}
