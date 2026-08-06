"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Moon, Sun, Search } from "lucide-react";
import { useTheme } from "next-themes";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { searchTools } from "@/lib/tools";
import Link from "next/link";

export function AppHeader() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        document.getElementById("tool-search")?.focus();
        setOpen(true);
      }
      if (e.key === "b" && (e.metaKey || e.ctrlKey)) {
        // sidebar shortcut handled by shadcn sidebar
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = query.trim() ? searchTools(query).slice(0, 8) : [];

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur">
      <SidebarTrigger />
      <Separator orientation="vertical" className="h-6" />
      <div className="relative max-w-md flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          id="tool-search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="Search tools… (Ctrl+K)"
          className="pl-8"
          onKeyDown={(e) => {
            if (e.key === "Enter" && results[0]) {
              router.push(results[0].href);
              setQuery("");
              setOpen(false);
            }
          }}
        />
        {open && results.length > 0 ? (
          <div className="absolute top-full mt-1 w-full rounded-lg border bg-popover p-1 shadow-md">
            {results.map((tool) => (
              <Link
                key={tool.id}
                href={tool.href}
                className="block rounded-md px-3 py-2 text-sm hover:bg-muted"
                onClick={() => {
                  setQuery("");
                  setOpen(false);
                }}
              >
                <span className="font-medium">{tool.name}</span>
                <span className="ml-2 text-muted-foreground">{tool.description}</span>
              </Link>
            ))}
          </div>
        ) : null}
      </div>
      <div className="ml-auto">
        {mounted ? (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun /> : <Moon />}
          </Button>
        ) : (
          <Button variant="ghost" size="icon" aria-hidden>
            <Sun />
          </Button>
        )}
      </div>
    </header>
  );
}
