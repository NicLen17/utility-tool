"use client";

import Link from "next/link";
import {
  ImageDown,
  RefreshCw,
  Scaling,
  Crop,
  Stamp,
  Eraser,
  ShieldOff,
  FileImage,
  Film,
  Clapperboard,
  Music,
  AudioLines,
  Files,
  Scissors,
  FileArchive,
  Images,
  QrCode,
  Braces,
  Binary,
  Palette,
  Hash,
  Fingerprint,
  Link as LinkIcon,
  KeyRound,
  Regex,
  KeySquare,
  GitCompare,
  Text,
  FileText,
  Spline,
  Paintbrush,
  Clock,
  Wrench,
  Star,
  type LucideIcon,
} from "lucide-react";
import { TOOLS, CATEGORY_LABELS } from "@/lib/tools";
import type { ToolCategory } from "@/types";
import { useFavorites } from "@/stores/favorites";
import { useRecent } from "@/stores/recent";
import { Badge } from "@/components/ui/badge";

const ICONS: Record<string, LucideIcon> = {
  ImageDown,
  RefreshCw,
  Scaling,
  Crop,
  Stamp,
  Eraser,
  ShieldOff,
  FileImage,
  Film,
  Clapperboard,
  Music,
  AudioLines,
  Files,
  Scissors,
  FileArchive,
  Images,
  QrCode,
  Braces,
  Binary,
  Palette,
  Hash,
  Fingerprint,
  Link: LinkIcon,
  KeyRound,
  Regex,
  KeySquare,
  GitCompare,
  Text,
  FileText,
  Spline,
  Paintbrush,
  Clock,
};

const CATEGORY_ORDER: ToolCategory[] = ["image", "video", "audio", "pdf", "qr", "dev"];

export default function HomePage() {
  const favorites = useFavorites((s) => s.favorites);
  const recent = useRecent((s) => s.recent);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10">
      <section className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-muted/80 via-background to-muted/40 px-6 py-10 md:px-10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,oklch(0.7_0.05_250/0.15),transparent_50%)]" />
        <div className="relative">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Wrench className="size-4" />
            Local-first toolkit
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
            Utility Tool
          </h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Compress, convert and transform files on your machine. No uploads, no
            limits, no subscriptions — {TOOLS.length} tools ready locally.
          </p>
        </div>
      </section>

      {favorites.length > 0 ? (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-medium">
            <Star className="size-4 text-amber-500" /> Favorites
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.filter((t) => favorites.includes(t.id)).map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </section>
      ) : null}

      {recent.length > 0 ? (
        <section>
          <h2 className="mb-3 text-lg font-medium">Recent</h2>
          <div className="flex flex-wrap gap-2">
            {recent.map((r) => (
              <Link key={r.toolId} href={r.href}>
                <Badge variant="secondary">{r.toolName}</Badge>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {CATEGORY_ORDER.map((category) => {
        const tools = TOOLS.filter((t) => t.category === category);
        return (
          <section key={category}>
            <h2 className="mb-3 text-lg font-medium">{CATEGORY_LABELS[category]}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function ToolCard({ tool }: { tool: (typeof TOOLS)[number] }) {
  const Icon = ICONS[tool.icon] ?? Wrench;
  return (
    <Link
      href={tool.href}
      className="group flex gap-3 rounded-xl border bg-card p-4 transition-colors hover:bg-muted/50"
    >
      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
        <Icon className="size-5 text-muted-foreground transition-colors group-hover:text-foreground" />
      </div>
      <div className="min-w-0">
        <p className="font-medium">{tool.name}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{tool.description}</p>
      </div>
    </Link>
  );
}
