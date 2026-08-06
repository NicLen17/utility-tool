"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type RecentEntry = {
  toolId: string;
  toolName: string;
  href: string;
  at: number;
};

type RecentState = {
  recent: RecentEntry[];
  add: (entry: Omit<RecentEntry, "at">) => void;
};

export const useRecent = create<RecentState>()(
  persist(
    (set) => ({
      recent: [],
      add: (entry) =>
        set((state) => {
          const filtered = state.recent.filter((r) => r.toolId !== entry.toolId);
          return {
            recent: [{ ...entry, at: Date.now() }, ...filtered].slice(0, 8),
          };
        }),
    }),
    { name: "utility-tool-recent" }
  )
);
