"use client";

import { useState } from "react";
import { ArrowLeftRight, Copy } from "lucide-react";
import { toast } from "sonner";
import { ToolPage } from "@/components/shared/tool-page";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

export default function UrlEncoderPage() {
  const [input, setInput] = useState("Hello World! & special=chars?");
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);

  function encode() {
    setOutput(encodeURIComponent(input));
    setError(null);
  }

  function decode() {
    try {
      setOutput(decodeURIComponent(input));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid encoded string");
      setOutput("");
    }
  }

  async function copy(value: string) {
    await navigator.clipboard.writeText(value);
    toast.success("Copied to clipboard");
  }

  return (
    <ToolPage
      toolId="dev-url"
      title="URL Encoder"
      description="Encode and decode URI components with encodeURIComponent."
      href="/dev/url-encoder"
    >
      <div className="flex flex-col gap-6">
        <Tabs defaultValue="encode">
          <TabsList>
            <TabsTrigger value="encode">Encode</TabsTrigger>
            <TabsTrigger value="decode">Decode</TabsTrigger>
          </TabsList>

          <TabsContent value="encode" className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="url-input">Plain text</Label>
              <Textarea
                id="url-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="min-h-32 font-mono text-sm"
              />
            </div>
            <Button onClick={encode}>
              <ArrowLeftRight data-icon="inline-start" />
              Encode
            </Button>
          </TabsContent>

          <TabsContent value="decode" className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="url-encoded">Encoded text</Label>
              <Textarea
                id="url-encoded"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="min-h-32 font-mono text-sm"
              />
            </div>
            <Button onClick={decode}>
              <ArrowLeftRight data-icon="inline-start" />
              Decode
            </Button>
          </TabsContent>
        </Tabs>

        {error ? (
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        {output ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label>Result</Label>
              <Button variant="ghost" size="sm" onClick={() => void copy(output)}>
                <Copy data-icon="inline-start" />
                Copy
              </Button>
            </div>
            <Textarea value={output} readOnly className="min-h-32 font-mono text-sm break-all" />
          </div>
        ) : null}
      </div>
    </ToolPage>
  );
}
