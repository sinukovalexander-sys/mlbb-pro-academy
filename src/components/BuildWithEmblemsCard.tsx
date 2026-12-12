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
  size = 72,
}: {
  emblemId: string;
  size?: number;
}) {
  const e = getEmblem(emblemId);
  const label = e?.name || emblemId;
  const color = e?.color || "#94a3b8";
  const src = e?.icon || `/images/emblems/${emblemId}.png`;
  return (
    <div className="flex flex-col items-center gap-1.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={label}
        width={size}
        height={size}
        className="rounded-full border-2 border-white/20 bg-[#0B1220] object-contain shadow-[0_0_18px_rgba(245,158,11,0.25)]"
        style={{ width: size, height: size }}
        onError={(ev) => {
          const el = ev.currentTarget;
          if (!el.dataset.triedSvg) {
            el.dataset.triedSvg = "1";
            el.src = `/images/emblems/${emblemId}.svg`;
            return;
          }
          el.style.display = "none";
          const fallback = el.nextElementSibling as HTMLElement | null;
          if (fallback) fallback.classList.remove("hidden");
        }}
      />
      <span
        className="hidden flex items-center justify-center rounded-full border-2 text-sm font-bold"
        style={{
          borderColor: color,
          color,
          width: size,
          height: size,
          background: `radial-gradient(circle at 35% 30%, ${color}55, #0B1220)`,
        }}
        aria-hidden
      >
        {label.slice(0, 1)}
      </span>
      <span className="max-w-[5.5rem] text-center text-xs font-semibold text-slate-100">
        {label}
      </span>
    </div>
  );
}

function TalentBadge({
  talentId,
  size = 56,
}: {
  talentId: string;
  size?: number;
}) {
  const t = getTalent(talentId);
  const tier = t?.tier || 1;
  const tone =
    tier === 3
      ? "border-amber-400/60 text-amber-200"
      : tier === 2
        ? "border-cyan-400/50 text-cyan-200"
        : "border-white/25 text-slate-200";
  const src = t?.icon || `/images/emblems/${talentId}.png`;
  return (
    <div className="flex flex-col items-center gap-1.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={t?.name || talentId}
        width={size}
        height={size}
        className="rounded-full border-2 border-white/15 bg-[#0B1220] object-contain shadow-[0_0_14px_rgba(56,189,248,0.2)]"
        style={{ width: size, height: size }}
        onError={(ev) => {
          const el = ev.currentTarget;
          if (!el.dataset.triedSvg) {
            el.dataset.triedSvg = "1";
            el.src = `/images/emblems/${talentId}.svg`;
            return;
          }
          el.style.display = "none";
          const fallback = el.nextElementSibling as HTMLElement | null;
          if (fallback) fallback.classList.remove("hidden");
        }}
      />
      <span
        className={cn(
          "hidden flex items-center justify-center rounded-full border-2 text-[11px] font-bold",
          tone,
        )}
        style={{ width: size, height: size }}
        aria-hidden
      >
        T{tier}
      </span>
      <span
        className={cn(
          "rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide",
          tone,
        )}
      >
        T{tier}
      </span>
      <span className="max-w-[5.2rem] text-center text-[11px] font-medium leading-tight text-slate-200">
        {t?.name || talentId}
      </span>
    </div>
  );
}

function LoadoutBlock({
  loadout,
  tone,
  compact,
}: {
  loadout: BuildLoadout;
  tone: "primary" | "alt";
  compact?: boolean;
}) {
  const emblemSize = compact ? 64 : 80;
  const talentSize = compact ? 52 : 64;
  const itemSize = compact ? 48 : 56;
  return (
    <div
      className={cn(
        "space-y-3 rounded-xl border p-3 sm:p-4",
        tone === "primary"
          ? "border-amber-400/25 bg-amber-400/5"
          : "border-white/10 bg-white/[0.03]",
      )}
    >
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
        {loadout.label}
      </p>
      <div className="flex flex-wrap items-end gap-4 sm:gap-5">
        <EmblemBadge emblemId={loadout.emblemId} size={emblemSize} />
        <div className="flex flex-wrap gap-3 sm:gap-4">
          {loadout.talentIds.map((id) => (
            <TalentBadge key={id} talentId={id} size={talentSize} />
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 sm:gap-2.5">
        {loadout.itemIds.map((id) => {
          const item = getItem(id);
          return (
            <div key={id} className="flex flex-col items-center gap-1">
              <ItemIcon id={id} name={item?.name || id} size={itemSize} />
              <span className="max-w-[4rem] truncate text-center text-[10px] text-slate-400">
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
      <LoadoutBlock loadout={data.primary} tone="primary" compact={compact} />
      {!compact ? (
        <LoadoutBlock loadout={data.alternate} tone="alt" />
      ) : null}
    </article>
  );
}
