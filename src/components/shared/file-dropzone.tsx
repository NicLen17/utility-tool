"use client";

import { useCallback } from "react";
import { useDropzone, type Accept } from "react-dropzone";
import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatBytes } from "@/lib/utils/file-helpers";

type FileDropzoneProps = {
  onFiles: (files: File[]) => void;
  accept?: Accept;
  multiple?: boolean;
  maxFiles?: number;
  disabled?: boolean;
  className?: string;
  label?: string;
};

export function FileDropzone({
  onFiles,
  accept,
  multiple = true,
  maxFiles = 20,
  disabled = false,
  className,
  label = "Drop files here or click to browse",
}: FileDropzoneProps) {
  const onDrop = useCallback(
    (accepted: File[]) => {
      if (accepted.length) onFiles(accepted);
    },
    [onFiles]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    multiple,
    maxFiles,
    disabled,
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-muted/30 px-6 py-12 transition-colors",
        isDragActive && "border-primary bg-primary/5",
        disabled && "pointer-events-none opacity-50",
        className
      )}
    >
      <input {...getInputProps()} />
      <div className="flex size-12 items-center justify-center rounded-full bg-muted">
        <Upload className="size-5 text-muted-foreground" />
      </div>
      <div className="text-center">
        <p className="text-sm font-medium">{label}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {multiple ? `Up to ${maxFiles} files` : "Single file"} · Max ~500 MB each
        </p>
      </div>
    </div>
  );
}

export function FileChip({
  file,
  onRemove,
}: {
  file: File;
  onRemove?: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border bg-card px-3 py-2 text-sm">
      <div className="min-w-0">
        <p className="truncate font-medium">{file.name}</p>
        <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
      </div>
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          className="shrink-0 text-xs text-muted-foreground hover:text-foreground"
        >
          Remove
        </button>
      ) : null}
    </div>
  );
}
