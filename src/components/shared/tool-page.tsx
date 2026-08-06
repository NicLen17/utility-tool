"use client";

import { useEffect } from "react";
import { ToolHeader } from "@/components/layout/tool-header";
import { FavoriteButton } from "@/components/shared/favorite-button";
import { useRecent } from "@/stores/recent";

type ToolPageProps = {
  toolId: string;
  title: string;
  description: string;
  href: string;
  children: React.ReactNode;
};

export function ToolPage({ toolId, title, description, href, children }: ToolPageProps) {
  const addRecent = useRecent((s) => s.add);

  useEffect(() => {
    addRecent({ toolId, toolName: title, href });
  }, [addRecent, toolId, title, href]);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-2 flex items-start justify-between gap-2">
        <ToolHeader title={title} description={description} />
        <FavoriteButton toolId={toolId} />
      </div>
      {children}
    </div>
  );
}
