"use client";

import { useMemo, useState } from "react";
import MD5 from "crypto-js/md5";
import SHA1 from "crypto-js/sha1";
import SHA256 from "crypto-js/sha256";
import SHA512 from "crypto-js/sha512";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { ToolPage } from "@/components/shared/tool-page";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type HashAlgorithm = "MD5" | "SHA-1" | "SHA-256" | "SHA-512";

function hashText(text: string, algorithm: HashAlgorithm): string {
  switch (algorithm) {
    case "MD5":
      return MD5(text).toString();
    case "SHA-1":
      return SHA1(text).toString();
    case "SHA-256":
      return SHA256(text).toString();
    case "SHA-512":
      return SHA512(text).toString();
  }
}

const ALGORITHMS: HashAlgorithm[] = ["MD5", "SHA-1", "SHA-256", "SHA-512"];

export default function HashGeneratorPage() {
  const [input, setInput] = useState("Hello, World!");

  const hashes = useMemo(
    () => ALGORITHMS.map((algo) => ({ algo, hash: hashText(input, algo) })),
    [input]
  );

  async function copy(value: string) {
    await navigator.clipboard.writeText(value);
    toast.success("Copied to clipboard");
  }

  return (
    <ToolPage
      toolId="dev-hash"
      title="Hash Generator"
      description="Generate MD5, SHA-1, SHA-256 and SHA-512 hashes from text."
      href="/dev/hash-generator"
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Label htmlFor="hash-input">Input text</Label>
          <Textarea
            id="hash-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="min-h-32 font-mono text-sm"
          />
        </div>

        <div className="flex flex-col gap-4">
          {hashes.map(({ algo, hash }) => (
            <div key={algo} className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Label>{algo}</Label>
                <Button variant="ghost" size="sm" onClick={() => void copy(hash)}>
                  <Copy data-icon="inline-start" />
                  Copy
                </Button>
              </div>
              <Textarea value={hash} readOnly className="min-h-16 font-mono text-xs break-all" />
            </div>
          ))}
        </div>
      </div>
    </ToolPage>
  );
}
