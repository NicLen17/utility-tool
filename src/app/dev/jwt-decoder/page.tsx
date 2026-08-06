"use client";

import { useMemo, useState } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { ToolPage } from "@/components/shared/tool-page";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

function base64UrlDecode(segment: string): string {
  const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
  const pad = base64.length % 4 === 0 ? "" : "=".repeat(4 - (base64.length % 4));
  return atob(base64 + pad);
}

function decodeJwtPart(segment: string): { json: string; error: string | null } {
  try {
    const decoded = base64UrlDecode(segment);
    const parsed = JSON.parse(decoded);
    return { json: JSON.stringify(parsed, null, 2), error: null };
  } catch (err) {
    return {
      json: "",
      error: err instanceof Error ? err.message : "Failed to decode segment",
    };
  }
}

export default function JwtDecoderPage() {
  const [token, setToken] = useState(
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"
  );

  const decoded = useMemo(() => {
    const parts = token.trim().split(".");
    if (parts.length < 2) {
      return {
        error: "JWT must have at least header and payload segments",
        header: "",
        payload: "",
      };
    }
    const header = decodeJwtPart(parts[0] ?? "");
    const payload = decodeJwtPart(parts[1] ?? "");
    const error = header.error ?? payload.error;
    return { error, header: header.json, payload: payload.json };
  }, [token]);

  async function copy(value: string) {
    await navigator.clipboard.writeText(value);
    toast.success("Copied to clipboard");
  }

  return (
    <ToolPage
      toolId="dev-jwt"
      title="JWT Decoder"
      description="Decode JWT header and payload. Does not verify signatures."
      href="/dev/jwt-decoder"
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Label htmlFor="jwt">JWT token</Label>
          <Textarea
            id="jwt"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="min-h-24 font-mono text-xs break-all"
            spellCheck={false}
          />
        </div>

        {decoded.error ? (
          <Alert variant="destructive">
            <AlertTitle>Decode error</AlertTitle>
            <AlertDescription>{decoded.error}</AlertDescription>
          </Alert>
        ) : null}

        {decoded.header ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label>Header</Label>
              <Button variant="ghost" size="sm" onClick={() => void copy(decoded.header)}>
                <Copy data-icon="inline-start" />
                Copy
              </Button>
            </div>
            <Textarea value={decoded.header} readOnly className="min-h-32 font-mono text-sm" />
          </div>
        ) : null}

        {decoded.payload ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label>Payload</Label>
              <Button variant="ghost" size="sm" onClick={() => void copy(decoded.payload)}>
                <Copy data-icon="inline-start" />
                Copy
              </Button>
            </div>
            <Textarea value={decoded.payload} readOnly className="min-h-40 font-mono text-sm" />
          </div>
        ) : null}
      </div>
    </ToolPage>
  );
}
