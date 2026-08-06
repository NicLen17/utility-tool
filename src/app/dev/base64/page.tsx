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

export default function Base64Page() {
  const [text, setText] = useState("Hello, World!");
  const [encoded, setEncoded] = useState("");
  const [decoded, setDecoded] = useState("");
  const [error, setError] = useState<string | null>(null);

  function encode() {
    try {
      setEncoded(btoa(unescape(encodeURIComponent(text))));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Encoding failed");
    }
  }

  function decode() {
    try {
      setDecoded(decodeURIComponent(escape(atob(text))));
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Decoding failed");
      setDecoded("");
    }
  }

  async function copy(value: string) {
    await navigator.clipboard.writeText(value);
    toast.success("Copied to clipboard");
  }

  return (
    <ToolPage
      toolId="dev-base64"
      title="Base64 Encoder"
      description="Encode and decode text using Base64. All processing happens locally."
      href="/dev/base64"
    >
      <div className="flex flex-col gap-6">
        <Tabs defaultValue="encode">
          <TabsList>
            <TabsTrigger value="encode">Encode</TabsTrigger>
            <TabsTrigger value="decode">Decode</TabsTrigger>
          </TabsList>

          <TabsContent value="encode" className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="text-encode">Plain text</Label>
              <Textarea
                id="text-encode"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-32 font-mono text-sm"
              />
            </div>
            <Button onClick={encode}>
              <ArrowLeftRight data-icon="inline-start" />
              Encode
            </Button>
            {encoded ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <Label>Encoded</Label>
                  <Button variant="ghost" size="sm" onClick={() => void copy(encoded)}>
                    <Copy data-icon="inline-start" />
                    Copy
                  </Button>
                </div>
                <Textarea value={encoded} readOnly className="min-h-32 font-mono text-sm break-all" />
              </div>
            ) : null}
          </TabsContent>

          <TabsContent value="decode" className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="text-decode">Base64 string</Label>
              <Textarea
                id="text-decode"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-32 font-mono text-sm"
              />
            </div>
            <Button onClick={decode}>
              <ArrowLeftRight data-icon="inline-start" />
              Decode
            </Button>
            {decoded ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <Label>Decoded</Label>
                  <Button variant="ghost" size="sm" onClick={() => void copy(decoded)}>
                    <Copy data-icon="inline-start" />
                    Copy
                  </Button>
                </div>
                <Textarea value={decoded} readOnly className="min-h-32 font-mono text-sm" />
              </div>
            ) : null}
          </TabsContent>
        </Tabs>

        {error ? (
          <Alert variant="destructive">
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
      </div>
    </ToolPage>
  );
}
