"use client";

import { useMemo, useState } from "react";
import { ToolPage } from "@/components/shared/tool-page";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type MatchInfo = {
  match: string;
  index: number;
  groups: string[];
};

export default function RegexTesterPage() {
  const [pattern, setPattern] = useState("\\w+");
  const [flags, setFlags] = useState("g");
  const [testString, setTestString] = useState("Hello world 123");

  const result = useMemo(() => {
    if (!pattern) return { error: "Pattern is required", matches: [] as MatchInfo[] };
    try {
      const re = new RegExp(pattern, flags);
      const matches: MatchInfo[] = [];
      if (flags.includes("g")) {
        let m: RegExpExecArray | null;
        while ((m = re.exec(testString)) !== null) {
          matches.push({
            match: m[0],
            index: m.index,
            groups: m.slice(1),
          });
          if (m[0].length === 0) re.lastIndex++;
        }
      } else {
        const m = re.exec(testString);
        if (m) {
          matches.push({
            match: m[0],
            index: m.index,
            groups: m.slice(1),
          });
        }
      }
      return { error: null, matches };
    } catch (err) {
      return {
        error: err instanceof Error ? err.message : "Invalid regex",
        matches: [] as MatchInfo[],
      };
    }
  }, [pattern, flags, testString]);

  return (
    <ToolPage
      toolId="dev-regex"
      title="Regex Tester"
      description="Test regular expressions against sample text and inspect matches."
      href="/dev/regex-tester"
    >
      <div className="flex flex-col gap-6">
        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <div className="flex flex-col gap-2">
            <Label htmlFor="pattern">Pattern</Label>
            <Input
              id="pattern"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              className="font-mono"
              placeholder="e.g. \\d+"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="flags">Flags</Label>
            <Input
              id="flags"
              value={flags}
              onChange={(e) => setFlags(e.target.value.replace(/[^gimsuyd]/g, ""))}
              className="font-mono w-24"
              placeholder="gim"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="test-string">Test string</Label>
          <Textarea
            id="test-string"
            value={testString}
            onChange={(e) => setTestString(e.target.value)}
            className="min-h-32 font-mono text-sm"
          />
        </div>

        {result.error ? (
          <Alert variant="destructive">
            <AlertTitle>Invalid regex</AlertTitle>
            <AlertDescription>{result.error}</AlertDescription>
          </Alert>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Label>Matches</Label>
              <Badge variant="secondary">{result.matches.length}</Badge>
            </div>
            {result.matches.length === 0 ? (
              <p className="text-sm text-muted-foreground">No matches found.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {result.matches.map((m, i) => (
                  <div
                    key={`${m.index}-${i}`}
                    className="rounded-lg border px-3 py-2 font-mono text-sm"
                  >
                    <span className="text-muted-foreground">#{i + 1} </span>
                    <span className="font-medium">{JSON.stringify(m.match)}</span>
                    <span className="text-muted-foreground"> at index {m.index}</span>
                    {m.groups.length > 0 ? (
                      <span className="text-muted-foreground">
                        {" "}
                        — groups: {m.groups.map((g) => JSON.stringify(g)).join(", ")}
                      </span>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </ToolPage>
  );
}
