"use client";

import { useCallback, useState } from "react";
import type { FileResult, ProcessingStatus } from "@/types";

type SseProcessOptions = {
  endpoint: string;
  buildFormData: (file: File) => FormData;
};

export function useSseProcess() {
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

  const processFile = useCallback(async (file: File, options: SseProcessOptions) => {
    setStatus("processing");
    setProgress(0);
    setError(null);
    setResult(null);

    try {
      const formData = options.buildFormData(file);
      const res = await fetch(options.endpoint, { method: "POST", body: formData });

      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? `Request failed (${res.status})`);
      }

      const contentType = res.headers.get("Content-Type") ?? "";

      // Direct file response (non-SSE fallback)
      if (!contentType.includes("text/event-stream")) {
        const blob = await res.blob();
        const disposition = res.headers.get("Content-Disposition");
        const match = disposition?.match(/filename="?([^"]+)"?/);
        setResult({
          blob,
          filename: match?.[1] ?? `result-${file.name}`,
          originalSize: file.size,
          resultSize: blob.size,
        });
        setProgress(100);
        setStatus("done");
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let downloadUrl: string | null = null;
      let filename = `result-${file.name}`;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const chunks = buffer.split("\n\n");
        buffer = chunks.pop() ?? "";

        for (const chunk of chunks) {
          const lines = chunk.split("\n");
          let event = "message";
          let data = "";
          for (const line of lines) {
            if (line.startsWith("event:")) event = line.slice(6).trim();
            if (line.startsWith("data:")) data += line.slice(5).trim();
          }
          if (!data) continue;
          try {
            const parsed = JSON.parse(data) as {
              percent?: number;
              error?: string;
              url?: string;
              filename?: string;
            };
            if (event === "progress" && typeof parsed.percent === "number") {
              setProgress(parsed.percent);
            }
            if (event === "error") {
              throw new Error(parsed.error ?? "Processing failed");
            }
            if (event === "done") {
              downloadUrl = parsed.url ?? null;
              if (parsed.filename) filename = parsed.filename;
            }
          } catch (e) {
            if (e instanceof SyntaxError) continue;
            throw e;
          }
        }
      }

      if (!downloadUrl) throw new Error("No result received");

      const fileRes = await fetch(downloadUrl);
      const blob = await fileRes.blob();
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

  return { status, progress, error, result, processFile, reset };
}
