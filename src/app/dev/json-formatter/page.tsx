"use client";

import { useMemo, useState } from "react";
import { Copy, Minimize2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { ToolPage } from "@/components/shared/tool-page";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function JsonFormatterPage() {
  const [input, setInput] = useState('{"name":"Utility Tool","version":1}');
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isValid = useMemo(() => {
    if (!input.trim()) return null;
    try {
      JSON.parse(input);
      return true;
    } catch {
      return false;
    }
  }, [input]);

  function formatJson(minify = false) {
    try {
      const parsed = JSON.parse(input);
      const formatted = minify ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2);
      setOutput(formatted);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid JSON");
      setOutput("");
    }
  }

  async function copy(text: string) {
    await navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  }

  return (
    <ToolPage
      toolId="dev-json"
      title="JSON Formatter"
      description="Format, validate and minify JSON. Runs entirely in your browser."
      href="/dev/json-formatter"
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Label htmlFor="json-input">Input JSON</Label>
          <Textarea
            id="json-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-40 font-mono text-sm"
            spellCheck={false}
          />
        </div>

        {isValid === false ? (
          <Alert variant="destructive">
            <AlertTitle>Invalid JSON</AlertTitle>
            <AlertDescription>Fix syntax errors before formatting.</AlertDescription>
          </Alert>
        ) : isValid === true ? (
          <Alert>
            <AlertTitle>Valid JSON</AlertTitle>
            <AlertDescription>Input parses successfully.</AlertDescription>
          </Alert>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <Button onClick={() => formatJson(false)}>
            <Sparkles data-icon="inline-start" />
            Format
          </Button>
          <Button variant="outline" onClick={() => formatJson(true)}>
            <Minimize2 data-icon="inline-start" />
            Minify
          </Button>
          <Button variant="outline" disabled={!input.trim()} onClick={() => void copy(input)}>
            <Copy data-icon="inline-start" />
            Copy Input
          </Button>
        </div>

        {error ? (
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        {output ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="json-output">Output</Label>
              <Button variant="ghost" size="sm" onClick={() => void copy(output)}>
                <Copy data-icon="inline-start" />
                Copy
              </Button>
            </div>
            <Textarea id="json-output" value={output} readOnly className="min-h-40 font-mono text-sm" />
          </div>
        ) : null}
      </div>
    </ToolPage>
  );
}
