"use client";

import { useMemo, useState } from "react";
import { diffLines } from "diff";
import { ToolPage } from "@/components/shared/tool-page";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function DiffCheckerPage() {
  const [left, setLeft] = useState("Line one\nLine two\nLine three");
  const [right, setRight] = useState("Line one\nLine two changed\nLine three\nLine four");

  const diff = useMemo(() => diffLines(left, right), [left, right]);

  return (
    <ToolPage
      toolId="dev-diff"
      title="Diff Checker"
      description="Compare two texts and highlight added and removed lines."
      href="/dev/diff-checker"
    >
      <div className="flex flex-col gap-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="left">Original</Label>
            <Textarea
              id="left"
              value={left}
              onChange={(e) => setLeft(e.target.value)}
              className="min-h-48 font-mono text-sm"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="right">Modified</Label>
            <Textarea
              id="right"
              value={right}
              onChange={(e) => setRight(e.target.value)}
              className="min-h-48 font-mono text-sm"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label>Diff</Label>
          <div className="overflow-x-auto rounded-lg border font-mono text-sm">
            {diff.map((part, i) => {
              const className = part.added
                ? "block bg-green-500/15 text-green-700 dark:text-green-400"
                : part.removed
                  ? "block bg-red-500/15 text-red-700 dark:text-red-400"
                  : "block text-muted-foreground";
              const prefix = part.added ? "+ " : part.removed ? "- " : "  ";
              return part.value.split("\n").map((line, j, arr) => {
                if (j === arr.length - 1 && line === "") return null;
                return (
                  <span key={`${i}-${j}`} className={className}>
                    {prefix}
                    {line}
                    {"\n"}
                  </span>
                );
              });
            })}
          </div>
        </div>
      </div>
    </ToolPage>
  );
}
