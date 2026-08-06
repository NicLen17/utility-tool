"use client";

import { useMemo, useState } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { ToolPage } from "@/components/shared/tool-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Rgb = { r: number; g: number; b: number };
type Hsl = { h: number; s: number; l: number };

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function hexToRgb(hex: string): Rgb | null {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function rgbToHex({ r, g, b }: Rgb): string {
  return `#${[r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("")}`;
}

function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
    }
    h /= 6;
  }

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToRgb({ h, s, l }: Hsl): Rgb {
  const sn = s / 100;
  const ln = l / 100;
  if (s === 0) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const hn = h / 360;

  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

export default function ColorPickerPage() {
  const [hex, setHex] = useState("#3b82f6");
  const [rgb, setRgb] = useState<Rgb>({ r: 59, g: 130, b: 246 });
  const [hsl, setHsl] = useState<Hsl>({ h: 217, s: 91, l: 60 });

  const preview = useMemo(() => rgbToHex(rgb), [rgb]);

  function syncFromHex(value: string) {
    setHex(value);
    const parsed = hexToRgb(value);
    if (!parsed) return;
    setRgb(parsed);
    setHsl(rgbToHsl(parsed));
  }

  function syncFromRgb(next: Rgb) {
    const clamped = { r: clamp(next.r, 0, 255), g: clamp(next.g, 0, 255), b: clamp(next.b, 0, 255) };
    setRgb(clamped);
    setHex(rgbToHex(clamped));
    setHsl(rgbToHsl(clamped));
  }

  function syncFromHsl(next: Hsl) {
    const clamped = {
      h: clamp(next.h, 0, 360),
      s: clamp(next.s, 0, 100),
      l: clamp(next.l, 0, 100),
    };
    setHsl(clamped);
    const nextRgb = hslToRgb(clamped);
    setRgb(nextRgb);
    setHex(rgbToHex(nextRgb));
  }

  async function copy(value: string) {
    await navigator.clipboard.writeText(value);
    toast.success("Copied to clipboard");
  }

  return (
    <ToolPage
      toolId="dev-color"
      title="Color Picker"
      description="Pick a color and convert between HEX, RGB and HSL."
      href="/dev/color-picker"
    >
      <div className="flex flex-col gap-6">
        <div
          className="h-32 w-full rounded-xl ring-1 ring-foreground/10"
          style={{ backgroundColor: preview }}
        />

        <div className="flex flex-col gap-2">
          <Label htmlFor="color-input">Color picker</Label>
          <Input
            id="color-input"
            type="color"
            value={preview}
            onChange={(e) => syncFromHex(e.target.value)}
            className="h-12 w-full cursor-pointer p-1"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-2">
            <Label htmlFor="hex">HEX</Label>
            <div className="flex gap-2">
              <Input
                id="hex"
                value={hex}
                onChange={(e) => syncFromHex(e.target.value)}
                className="font-mono"
              />
              <Button variant="outline" size="icon" onClick={() => void copy(hex)}>
                <Copy />
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label>RGB</Label>
            <div className="flex gap-2">
              <Input
                type="number"
                min={0}
                max={255}
                value={rgb.r}
                onChange={(e) => syncFromRgb({ ...rgb, r: Number(e.target.value) })}
                aria-label="Red"
              />
              <Input
                type="number"
                min={0}
                max={255}
                value={rgb.g}
                onChange={(e) => syncFromRgb({ ...rgb, g: Number(e.target.value) })}
                aria-label="Green"
              />
              <Input
                type="number"
                min={0}
                max={255}
                value={rgb.b}
                onChange={(e) => syncFromRgb({ ...rgb, b: Number(e.target.value) })}
                aria-label="Blue"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => void copy(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`)}
              >
                <Copy />
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label>HSL</Label>
            <div className="flex gap-2">
              <Input
                type="number"
                min={0}
                max={360}
                value={hsl.h}
                onChange={(e) => syncFromHsl({ ...hsl, h: Number(e.target.value) })}
                aria-label="Hue"
              />
              <Input
                type="number"
                min={0}
                max={100}
                value={hsl.s}
                onChange={(e) => syncFromHsl({ ...hsl, s: Number(e.target.value) })}
                aria-label="Saturation"
              />
              <Input
                type="number"
                min={0}
                max={100}
                value={hsl.l}
                onChange={(e) => syncFromHsl({ ...hsl, l: Number(e.target.value) })}
                aria-label="Lightness"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => void copy(`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`)}
              >
                <Copy />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </ToolPage>
  );
}
