"use client";

import { useMemo, useState } from "react";
import cronstrue from "cronstrue";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { ToolPage } from "@/components/shared/tool-page";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type CronFields = {
  minute: string;
  hour: string;
  dayOfMonth: string;
  month: string;
  dayOfWeek: string;
};

const FIELD_LABELS: { key: keyof CronFields; label: string; hint: string }[] = [
  { key: "minute", label: "Minute", hint: "0-59" },
  { key: "hour", label: "Hour", hint: "0-23" },
  { key: "dayOfMonth", label: "Day of month", hint: "1-31" },
  { key: "month", label: "Month", hint: "1-12" },
  { key: "dayOfWeek", label: "Day of week", hint: "0-6 (Sun-Sat)" },
];

export default function CronBuilderPage() {
  const [fields, setFields] = useState<CronFields>({
    minute: "0",
    hour: "9",
    dayOfMonth: "*",
    month: "*",
    dayOfWeek: "*",
  });

  const expression = useMemo(
    () =>
      `${fields.minute} ${fields.hour} ${fields.dayOfMonth} ${fields.month} ${fields.dayOfWeek}`,
    [fields]
  );

  const explanation = useMemo(() => {
    try {
      return cronstrue.toString(expression);
    } catch (err) {
      return err instanceof Error ? err.message : "Invalid cron expression";
    }
  }, [expression]);

  const isValid = useMemo(() => {
    try {
      cronstrue.toString(expression);
      return true;
    } catch {
      return false;
    }
  }, [expression]);

  function updateField(key: keyof CronFields, value: string) {
    setFields((prev) => ({ ...prev, [key]: value }));
  }

  async function copy(value: string) {
    await navigator.clipboard.writeText(value);
    toast.success("Copied to clipboard");
  }

  return (
    <ToolPage
      toolId="dev-cron"
      title="Cron Builder"
      description="Build 5-field cron expressions and get a human-readable explanation."
      href="/dev/cron-builder"
    >
      <div className="flex flex-col gap-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FIELD_LABELS.map(({ key, label, hint }) => (
            <div key={key} className="flex flex-col gap-2">
              <Label htmlFor={key}>
                {label} <span className="text-muted-foreground">({hint})</span>
              </Label>
              <Input
                id={key}
                value={fields[key]}
                onChange={(e) => updateField(key, e.target.value)}
                className="font-mono"
              />
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label>Expression</Label>
            <Button variant="ghost" size="sm" onClick={() => void copy(expression)}>
              <Copy data-icon="inline-start" />
              Copy
            </Button>
          </div>
          <Input value={expression} readOnly className="font-mono" />
        </div>

        {isValid ? (
          <Alert>
            <AlertTitle>Schedule</AlertTitle>
            <AlertDescription>{explanation}</AlertDescription>
          </Alert>
        ) : (
          <Alert variant="destructive">
            <AlertTitle>Invalid expression</AlertTitle>
            <AlertDescription>{explanation}</AlertDescription>
          </Alert>
        )}
      </div>
    </ToolPage>
  );
}
