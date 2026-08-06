"use client";

import { useMemo, useState } from "react";
import { Copy, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ToolPage } from "@/components/shared/tool-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

type ColorStop = { id: string; color: string; position: number };

function createStop(color: string, position: number): ColorStop {
  return { id: crypto.randomUUID(), color, position };
}

export default function GradientGeneratorPage() {
  const [angle, setAngle] = useState(90);
  const [stops, setStops] = useState<ColorStop[]>([
    createStop("#3b82f6", 0),
    createStop("#8b5cf6", 50),
    createStop("#ec4899", 100),
  ]);

  const css = useMemo(() => {
    const sorted = [...stops].sort((a, b) => a.position - b.position);
    const stopsStr = sorted.map((s) => `${s.color} ${s.position}%`).join(", ");
    return `background: linear-gradient(${angle}deg, ${stopsStr});`;
  }, [angle, stops]);

  function updateStop(id: string, patch: Partial<ColorStop>) {
    setStops((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }

  function addStop() {
    setStops((prev) => [...prev, createStop("#22c55e", 50)]);
  }

  function removeStop(id: string) {
    setStops((prev) => (prev.length <= 2 ? prev : prev.filter((s) => s.id !== id)));
  }

  async function copyCss() {
    await navigator.clipboard.writeText(css);
    toast.success("CSS copied to clipboard");
  }

  return (
    <ToolPage
      toolId="dev-gradient"
      title="CSS Gradient"
      description="Build linear gradients visually and copy the CSS."
      href="/dev/gradient-generator"
    >
      <div className="flex flex-col gap-6">
        <div
          className="h-40 w-full rounded-xl ring-1 ring-foreground/10"
          style={{ background: css.replace("background: ", "").replace(";", "") }}
        />

        <div className="flex flex-col gap-2">
          <Label>Angle: {angle}°</Label>
          <Slider
            value={[angle]}
            onValueChange={(v) => setAngle(Array.isArray(v) ? (v[0] ?? 90) : 90)}
            min={0}
            max={360}
            step={1}
          />
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <Label>Color stops</Label>
            <Button variant="outline" size="sm" onClick={addStop}>
              <Plus data-icon="inline-start" />
              Add stop
            </Button>
          </div>

          {stops.map((stop) => (
            <div key={stop.id} className="flex flex-wrap items-center gap-3">
              <Input
                type="color"
                value={stop.color}
                onChange={(e) => updateStop(stop.id, { color: e.target.value })}
                className="h-10 w-14 cursor-pointer p-1"
              />
              <Input
                value={stop.color}
                onChange={(e) => updateStop(stop.id, { color: e.target.value })}
                className="w-28 font-mono text-sm"
              />
              <div className="flex min-w-40 flex-1 items-center gap-2">
                <Slider
                  value={[stop.position]}
                  onValueChange={(v) =>
                    updateStop(stop.id, { position: Array.isArray(v) ? (v[0] ?? 0) : 0 })
                  }
                  min={0}
                  max={100}
                  step={1}
                  className="flex-1"
                />
                <span className="w-10 text-sm text-muted-foreground">{stop.position}%</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                disabled={stops.length <= 2}
                onClick={() => removeStop(stop.id)}
              >
                <Trash2 />
              </Button>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label>CSS</Label>
            <Button variant="ghost" size="sm" onClick={() => void copyCss()}>
              <Copy data-icon="inline-start" />
              Copy
            </Button>
          </div>
          <Input value={css} readOnly className="font-mono text-sm" />
        </div>
      </div>
    </ToolPage>
  );
}
