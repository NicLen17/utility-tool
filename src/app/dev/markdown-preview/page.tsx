"use client";

import { useMemo, useState } from "react";
import { marked } from "marked";
import { ToolPage } from "@/components/shared/tool-page";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const DEFAULT_MD = `# Markdown Preview

Write **Markdown** on the left and see the rendered HTML on the right.

## Features

- Headings, lists, and links
- \`inline code\` and code blocks
- Tables and blockquotes

> Preview updates as you type.
`;

export default function MarkdownPreviewPage() {
  const [markdown, setMarkdown] = useState(DEFAULT_MD);

  const html = useMemo(() => {
    try {
      return marked.parse(markdown, { async: false }) as string;
    } catch {
      return "<p>Invalid Markdown</p>";
    }
  }, [markdown]);

  return (
    <ToolPage
      toolId="dev-markdown"
      title="Markdown Preview"
      description="Live side-by-side Markdown editor and HTML preview."
      href="/dev/markdown-preview"
    >
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="md-input">Markdown</Label>
            <Textarea
              id="md-input"
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              className="min-h-[28rem] font-mono text-sm"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Preview</Label>
            <div
              className="min-h-[28rem] overflow-auto rounded-lg border p-4 text-sm [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_h1]:mb-3 [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-semibold [&_li]:ml-4 [&_ol]:list-decimal [&_p]:mb-2 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3 [&_ul]:list-disc"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          </div>
        </div>
      </div>
    </ToolPage>
  );
}
