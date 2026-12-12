"use client";

import { useState } from "react";
import { HeroDetailModal } from "@/components/DetailModal";
import { HeroAvatar } from "@/components/GameImage";
import { getHero } from "@/data/heroes";
import type { HeroDef } from "@/data/types";

export function MetaHeroRow({
  heroName,
  note,
}: {
  heroName: string;
  note: string;
}) {
  const [open, setOpen] = useState<HeroDef | null>(null);
  const hero = getHero(heroName);

  return (
    <>
      <li className="flex items-start justify-between gap-2 text-sm">
        <button
          type="button"
          className="flex min-w-0 items-center gap-2 text-left"
          onClick={() => hero && setOpen(hero)}
          disabled={!hero}
        >
          {hero ? (
            <HeroAvatar
              id={hero.id}
              name={hero.name}
              size={32}
              role={hero.roles[0]}
              shape="round"
            />
          ) : (
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[10px] font-bold text-slate-400">
              {heroName.slice(0, 2)}
            </span>
          )}
          <span className="font-semibold text-slate-100">{heroName}</span>
        </button>
        <span className="text-right text-xs text-slate-400">{note}</span>
      </li>
      <HeroDetailModal hero={open} onClose={() => setOpen(null)} />
    </>
  );
}
