"use client";

import { useEffect, useState } from "react";
import { formatPatchBadge, PATCH } from "@/data/patchMeta";
import { cn } from "@/lib/utils";

export function PatchBadge({ className }: { className?: string }) {
  const [text, setText] = useState(formatPatchBadge(PATCH));

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/meta/live", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data?.badge) setText(data.badge);
      } catch {
        /* keep static */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div
      className={cn(
        "rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1.5 text-[10px] font-semibold leading-snug text-emerald-100 sm:text-[11px]",
        className,
      )}
      data-tutorial="patch-badge"
      title={text}
    >
      {text}
    </div>
  );
}
