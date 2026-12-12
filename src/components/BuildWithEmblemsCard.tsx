"use client";

import { ItemIcon } from "@/components/GameImage";
import {
  getEmblem,
  getHeroBuild,
  getTalent,
  type BuildLoadout,
  type HeroBuildSet,
} from "@/data/emblems";
import { getItem } from "@/data/items";
import { cn } from "@/lib/utils";

function EmblemBadge({
  emblemId,
  size = 40,
}: {
  emblemId: string;
  size?: number;
}) {
  const e = getEmblem(emblemId);
  const label = e?.name || emblemId;
  const color = e?.color || "#94a3b8";
  return (
    <div className="flex flex-col items-center gap-1">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={e?.icon || `/images/emblems/${emblemId}.svg`}
        alt={label}
        width={size}
        height={size}
        className="rounded-lg border border-white/10 bg-[#0B1220]"
        style={{ width: size, height: size }}
        onError={(ev) => {
          const el = ev.currentTarget;
          el.style.display = "none";
          const fallback = el.nextElementSibling as HTMLElement | null;
          if (fallback) fallback.classList.remove("hidden");
        }}
      />
      <span
        className="hidden flex h-10 w-10 items-center justify-center rounded-lg border text-[10px] font-bold"
        style={{ borderColor: color, color }}
        aria-hidden
      >
        {label.slice(0, 2)}
      </span>
      <span className="max-w-[4.5rem] truncate text-center text-[10px] text-slate-300">
        {label}
      </span>
    </div>
  );
}

function TalentBadge({ talentId }: { talentId: string }) {
  const t = getTalent(talentId);
  const tier = t?.tier || 1;
  const tone =
    tier === 3
      ? "border-amber-400/50 text-amber-200"
      : tier === 2
        ? "border-cyan-400/40 text-cyan-200"
        : "border-white/20 text-slate-300";
  return (
    <div className="flex flex-col items-center gap-1">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={t?.icon || `/images/emblems/${talentId}.svg`}
        alt={t?.name || talentId}
        width={36}
        height={36}
        className="rounded-md border border-white/10 bg-[#0B1220]"
        onError={(ev) => {
          ev.currentTarget.style.display = "none";
        }}
      />
      <span
        className={cn(
          "rounded px-1 py-0.5 text-[9px] font-bold uppercase tracking-wide",
          tone,
        )}
      >
        T{tier}
      </span>
      <span className="max-w-[4.2rem] truncate text-center text-[10px] text-slate-400">
        {t?.name || talentId}
      </span>
    </div>
  );
}

function LoadoutBlock({
  loadout,
  tone,
}: {
  loadout: BuildLoadout;
  tone: "primary" | "alt";
}) {
  return (
    <div
      className={cn(
        "space-y-3 rounded-xl border p-3",
        tone === "primary"
          ? "border-amber-400/25 bg-amber-400/5"
          : "border-white/10 bg-white/[0.03]",
      )}
    >
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
        {loadout.label}
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <EmblemBadge emblemId={loadout.emblemId} />
        <div className="flex flex-wrap gap-2">
          {loadout.talentIds.map((id) => (
            <TalentBadge key={id} talentId={id} />
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {loadout.itemIds.map((id) => {
          const item = getItem(id);
          return (
            <div key={id} className="flex flex-col items-center gap-0.5">
              <ItemIcon id={id} name={item?.name || id} size={40} />
              <span className="max-w-[3.2rem] truncate text-[9px] text-slate-500">
                {item?.name || id}
              </span>
            </div>
          );
        })}
      </div>
      <p className="text-xs leading-relaxed text-slate-300">{loadout.coachWhy}</p>
    </div>
  );
}

export function BuildWithEmblemsCard({
  heroId,
  heroName,
  build,
  compact,
  className,
}: {
  heroId: string;
  heroName?: string;
  build?: HeroBuildSet | null;
  compact?: boolean;
  className?: string;
}) {
  const data = build || getHeroBuild(heroId);
  if (!data) {
    return (
      <article
        className={cn(
          "glass-card space-y-2 p-4 text-sm text-slate-400",
          className,
        )}
      >
        Нет сборки с эмблемами для {heroName || heroId}.
      </article>
    );
  }

  return (
    <article
      className={cn("glass-card space-y-3 p-4", className)}
      data-build-emblems={heroId}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
          Сборка + эмблема + таланты
          {heroName ? ` · ${heroName}` : ""}
        </p>
        <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-slate-400">
          {data.archetype} · {data.role}
        </span>
      </div>
      <LoadoutBlock loadout={data.primary} tone="primary" />
      {!compact ? <LoadoutBlock loadout={data.alternate} tone="alt" /> : null}
    </article>
  );
}
