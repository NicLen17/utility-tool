"use client";

import { useState } from "react";
import { Copy, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { v4 as uuidv4, v7 as uuidv7 } from "uuid";
import { ToolPage } from "@/components/shared/tool-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type UuidVersion = "v4" | "v7";

export default function UuidPage() {
  const [version, setVersion] = useState<UuidVersion>("v4");
  const [count, setCount] = useState(1);
  const [uuids, setUuids] = useState<string[]>([uuidv4()]);

  function generate() {
    const safeCount = Math.min(Math.max(count, 1), 50);
    const next = Array.from({ length: safeCount }, () => (version === "v4" ? uuidv4() : uuidv7()));
    setUuids(next);
  }

  async function copyAll() {
    await navigator.clipboard.writeText(uuids.join("\n"));
    toast.success("Copied to clipboard");
  }

  async function copyOne(value: string) {
    await navigator.clipboard.writeText(value);
    toast.success("Copied to clipboard");
  }

  return (
    <ToolPage
      toolId="dev-uuid"
      title="UUID Generator"
      description="Generate random UUID v4 and time-sortable UUID v7 identifiers."
      href="/dev/uuid"
    >
      <div className="flex flex-col gap-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label>Version</Label>
            <Select value={version} onValueChange={(v) => v && setVersion(v as UuidVersion)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="v4">UUID v4 (random)</SelectItem>
                  <SelectItem value="v7">UUID v7 (time-sortable)</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="count">Count (1–50)</Label>
            <Input
              id="count"
              type="number"
              min={1}
              max={50}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={generate}>
            <RefreshCw data-icon="inline-start" />
            Generate
          </Button>
          <Button variant="outline" onClick={() => void copyAll()}>
            <Copy data-icon="inline-start" />
            Copy All
          </Button>
        </div>

        <div className="flex flex-col gap-2">
          {uuids.map((id) => (
            <div key={id} className="flex items-center gap-2">
              <Input value={id} readOnly className="font-mono text-sm" />
              <Button variant="outline" size="icon" onClick={() => void copyOne(id)}>
                <Copy />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </ToolPage>
  );
}
