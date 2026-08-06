"use client";

import { useCallback, useState } from "react";
import type { FileResult, ProcessingStatus } from "@/types";

type ProcessOptions = {
  endpoint: string;
  buildFormData: (file: File) => FormData;
};

export function useToolProcess() {
  const [status, setStatus] = useState<ProcessingStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<FileResult | null>(null);

  const reset = useCallback(() => {
    setStatus("idle");
    setProgress(0);
    setError(null);
    setResult(null);
  }, []);

  const processFile = useCallback(async (file: File, options: ProcessOptions) => {
    setStatus("processing");
    setProgress(10);
    setError(null);
    setResult(null);

    try {
      const formData = options.buildFormData(file);
      setProgress(30);

      const res = await fetch(options.endpoint, {
        method: "POST",
        body: formData,
      });

      setProgress(80);

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? `Request failed (${res.status})`);
      }

      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition");
      const match = disposition?.match(/filename="?([^"]+)"?/);
      const filename = match?.[1] ?? `result-${file.name}`;

      setResult({
        blob,
        filename,
        originalSize: file.size,
        resultSize: blob.size,
      });
      setProgress(100);
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Processing failed");
    }
  }, []);

  return { status, progress, error, result, processFile, reset, setResult };
}
