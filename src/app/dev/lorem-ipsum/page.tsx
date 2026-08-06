"use client";

import { useState } from "react";
import { Copy, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { ToolPage } from "@/components/shared/tool-page";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";

const WORDS = [
  "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit",
  "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore",
  "magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud",
  "exercitation", "ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo",
  "consequat", "duis", "aute", "irure", "in", "reprehenderit", "voluptate",
  "velit", "esse", "cillum", "fugiat", "nulla", "pariatur", "excepteur", "sint",
  "occaecat", "cupidatat", "non", "proident", "sunt", "culpa", "qui", "officia",
  "deserunt", "mollit", "anim", "id", "est", "laborum",
];

function randomWord() {
  return WORDS[Math.floor(Math.random() * WORDS.length)] ?? "lorem";
}

function generateSentence(min = 8, max = 16): string {
  const len = min + Math.floor(Math.random() * (max - min + 1));
  const words = Array.from({ length: len }, () => randomWord());
  words[0] = (words[0] ?? "lorem").charAt(0).toUpperCase() + (words[0] ?? "lorem").slice(1);
  return `${words.join(" ")}.`;
}

function generateParagraph(): string {
  const count = 3 + Math.floor(Math.random() * 4);
  return Array.from({ length: count }, () => generateSentence()).join(" ");
}

function generateLorem(paragraphs: number): string {
  return Array.from({ length: paragraphs }, () => generateParagraph()).join("\n\n");
}

export default function LoremIpsumPage() {
  const [paragraphs, setParagraphs] = useState(3);
  const [text, setText] = useState("");

  function generate() {
    setText(generateLorem(paragraphs));
  }

  async function copy() {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  }

  return (
    <ToolPage
      toolId="dev-lorem"
      title="Lorem Ipsum"
      description="Generate placeholder paragraphs for mockups and prototypes."
      href="/dev/lorem-ipsum"
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Label>Paragraphs: {paragraphs}</Label>
          <Slider
            value={[paragraphs]}
            onValueChange={(v) => setParagraphs(Array.isArray(v) ? (v[0] ?? 3) : 3)}
            min={1}
            max={20}
            step={1}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={generate}>
            <RefreshCw data-icon="inline-start" />
            Generate
          </Button>
          <Button variant="outline" disabled={!text} onClick={() => void copy()}>
            <Copy data-icon="inline-start" />
            Copy
          </Button>
        </div>

        {text ? (
          <Textarea value={text} readOnly className="min-h-64 text-sm leading-relaxed" />
        ) : null}
      </div>
    </ToolPage>
  );
}
