"use client";

import { useCallback, useState } from "react";
import { randomUUID } from "@/lib/utils/client-id";
import type { BatchFileItem, FileResult } from "@/types";
import { downloadBlob } from "@/lib/utils/file-helpers";

type BatchOptions = {
  endpoint: string;
  buildFormData: (file: File) => FormData;
};

export function useBatchProcess() {
  const [items, setItems] = useState<BatchFileItem[]>([]);
  const [running, setRunning] = useState(false);

  const setFiles = useCallback((files: File[]) => {
    setItems(
      files.map((file) => ({
        id: randomUUID(),
        file,
        status: "idle" as const,
        progress: 0,
      }))
    );
  }, []);

  const addFiles = useCallback((files: File[]) => {
    setItems((prev) => [
      ...prev,
      ...files.map((file) => ({
        id: randomUUID(),
        file,
        status: "idle" as const,
        progress: 0,
      })),
    ]);
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const processAll = useCallback(
    async (options: BatchOptions) => {
      setRunning(true);
      const current = [...items];

      for (const item of current) {
        setItems((prev) =>
          prev.map((i) =>
            i.id === item.id ? { ...i, status: "processing", progress: 20, error: undefined } : i
          )
        );

        try {
          const formData = options.buildFormData(item.file);
          const res = await fetch(options.endpoint, { method: "POST", body: formData });
          if (!res.ok) {
            const data = (await res.json().catch(() => null)) as { error?: string } | null;
            throw new Error(data?.error ?? `Failed (${res.status})`);
          }
          const blob = await res.blob();
          const disposition = res.headers.get("Content-Disposition");
          const match = disposition?.match(/filename="?([^"]+)"?/);
          const result: FileResult = {
            blob,
            filename: match?.[1] ?? `result-${item.file.name}`,
            originalSize: item.file.size,
            resultSize: blob.size,
          };

          setItems((prev) =>
            prev.map((i) =>
              i.id === item.id ? { ...i, status: "done", progress: 100, result } : i
            )
          );
        } catch (err) {
          setItems((prev) =>
            prev.map((i) =>
              i.id === item.id
                ? {
                    ...i,
                    status: "error",
                    progress: 0,
                    error: err instanceof Error ? err.message : "Failed",
                  }
                : i
            )
          );
        }
      }

      setRunning(false);
    },
    [items]
  );

  const downloadAll = useCallback(() => {
    for (const item of items) {
      if (item.result) downloadBlob(item.result.blob, item.result.filename);
    }
  }, [items]);

  return { items, setFiles, addFiles, remove, clear, processAll, downloadAll, running };
}
