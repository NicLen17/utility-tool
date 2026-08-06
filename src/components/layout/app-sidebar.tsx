"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { TOOLS, CATEGORY_LABELS } from "@/lib/tools";
import type { ToolCategory } from "@/types";
import { useFavorites } from "@/stores/favorites";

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

export function AppSidebar() {
  const pathname = usePathname();
  const favorites = useFavorites((s) => s.favorites);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton render={<Link href="/" />} tooltip="Utility Tool">
              <Wrench />
              <span className="font-semibold">Utility Tool</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {favorites.length > 0 ? (
          <SidebarGroup>
            <SidebarGroupLabel>
              <Star className="mr-1 inline size-3" /> Favorites
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {TOOLS.filter((t) => favorites.includes(t.id)).map((tool) => {
                  const Icon = ICONS[tool.icon] ?? Wrench;
                  return (
                    <SidebarMenuItem key={tool.id}>
                      <SidebarMenuButton
                        isActive={pathname === tool.href}
                        render={<Link href={tool.href} />}
                        tooltip={tool.name}
                      >
                        <Icon />
                        <span>{tool.name}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ) : null}

        {CATEGORY_ORDER.map((category) => {
          const tools = TOOLS.filter((t) => t.category === category);
          return (
            <SidebarGroup key={category}>
              <SidebarGroupLabel>{CATEGORY_LABELS[category]}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {tools.map((tool) => {
                    const Icon = ICONS[tool.icon] ?? Wrench;
                    return (
                      <SidebarMenuItem key={tool.id}>
                        <SidebarMenuButton
                          isActive={pathname === tool.href}
                          render={<Link href={tool.href} />}
                          tooltip={tool.name}
                        >
                          <Icon />
                          <span>{tool.name}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          );
        })}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
