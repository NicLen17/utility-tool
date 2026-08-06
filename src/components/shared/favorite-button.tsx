"use client";

import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFavorites } from "@/stores/favorites";
import { cn } from "@/lib/utils";

export function FavoriteButton({ toolId }: { toolId: string }) {
  const isFavorite = useFavorites((s) => s.favorites.includes(toolId));
  const toggle = useFavorites((s) => s.toggle);

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={() => toggle(toolId)}
      aria-label={isFavorite ? "Remove favorite" : "Add favorite"}
    >
      <Star className={cn(isFavorite && "fill-current text-amber-500")} />
    </Button>
  );
}
