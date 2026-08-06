"use client";

import { useCallback, useState } from "react";
import { Copy, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { ToolPage } from "@/components/shared/tool-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijklmnopqrstuvwxyz";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()-_=+[]{}|;:,.<>?";

function generatePassword(
  length: number,
  opts: { uppercase: boolean; lowercase: boolean; numbers: boolean; symbols: boolean }
): string {
  let charset = "";
  if (opts.uppercase) charset += UPPER;
  if (opts.lowercase) charset += LOWER;
  if (opts.numbers) charset += NUMBERS;
  if (opts.symbols) charset += SYMBOLS;
  if (!charset) charset = LOWER + NUMBERS;

  const values = crypto.getRandomValues(new Uint32Array(length));
  return Array.from(values, (v) => charset[v % charset.length]).join("");
}

export default function PasswordGeneratorPage() {
  const [length, setLength] = useState(16);
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(false);
  const [password, setPassword] = useState("");

  const generate = useCallback(() => {
    setPassword(
      generatePassword(length, { uppercase, lowercase, numbers, symbols })
    );
  }, [length, uppercase, lowercase, numbers, symbols]);

  async function copy() {
    if (!password) return;
    await navigator.clipboard.writeText(password);
    toast.success("Copied to clipboard");
  }

  return (
    <ToolPage
      toolId="dev-password"
      title="Password Generator"
      description="Generate secure random passwords with customizable character sets."
      href="/dev/password-generator"
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Label>Length: {length}</Label>
          <Slider
            value={[length]}
            onValueChange={(v) => setLength(Array.isArray(v) ? (v[0] ?? 16) : 16)}
            min={4}
            max={128}
            step={1}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <Switch id="upper" checked={uppercase} onCheckedChange={setUppercase} />
            <Label htmlFor="upper">Uppercase (A–Z)</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="lower" checked={lowercase} onCheckedChange={setLowercase} />
            <Label htmlFor="lower">Lowercase (a–z)</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="nums" checked={numbers} onCheckedChange={setNumbers} />
            <Label htmlFor="nums">Numbers (0–9)</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="sym" checked={symbols} onCheckedChange={setSymbols} />
            <Label htmlFor="sym">Symbols (!@#…)</Label>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={generate}>
            <RefreshCw data-icon="inline-start" />
            Generate
          </Button>
          <Button variant="outline" disabled={!password} onClick={() => void copy()}>
            <Copy data-icon="inline-start" />
            Copy
          </Button>
        </div>

        {password ? (
          <Input value={password} readOnly className="font-mono text-sm" />
        ) : null}
      </div>
    </ToolPage>
  );
}
