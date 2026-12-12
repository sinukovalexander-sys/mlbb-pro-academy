"use client";

import { useMemo, useState } from "react";
import { HeroAvatar } from "@/components/GameImage";
import { HEROES } from "@/data/heroes";
import type { HeroDef, RoleId } from "@/data/types";
import { cn } from "@/lib/utils";

const RU_LETTERS = [
  "А",
  "Б",
  "В",
  "Г",
  "Д",
  "Е",
  "Ё",
  "Ж",
  "З",
  "И",
  "Й",
  "К",
  "Л",
  "М",
  "Н",
  "О",
  "П",
  "Р",
  "С",
  "Т",
  "У",
  "Ф",
  "Х",
  "Ц",
  "Ч",
  "Ш",
  "Щ",
  "Э",
  "Ю",
  "Я",
] as const;

function firstLetter(name: string): string {
  const ch = (name || "").trim().charAt(0).toUpperCase();
  if (ch === "Ё") return "Ё";
  return ch;
}

export function HeroAlphabetPicker({
  selectedId,
  onSelect,
  roleFilter,
  className,
}: {
  selectedId?: string | null;
  onSelect: (hero: HeroDef) => void;
  roleFilter?: RoleId | null;
  className?: string;
}) {
  const [letter, setLetter] = useState<string | "all">("all");
  const [query, setQuery] = useState("");

  const pool = useMemo(() => {
    let list = HEROES;
    if (roleFilter) {
      list = list.filter((h) => h.roles.includes(roleFilter));
    }
    return list;
  }, [roleFilter]);

  const lettersWithHeroes = useMemo(() => {
    const set = new Set(pool.map((h) => firstLetter(h.name)));
    return RU_LETTERS.filter((l) => set.has(l));
  }, [pool]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pool
      .filter((h) => {
        if (letter !== "all" && firstLetter(h.name) !== letter) return false;
        if (!q) return true;
        const en = (h as HeroDef & { enName?: string }).enName?.toLowerCase() || "";
        return h.name.toLowerCase().includes(q) || en.includes(q) || h.id.includes(q);
      })
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, "ru"));
  }, [pool, letter, query]);

  return (
    <div className={cn("space-y-3", className)} data-help="Пикер героев А–Я">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Герой ({filtered.length}
          {letter === "all" ? ` / ${pool.length}` : ""})
        </p>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="поиск по имени…"
          className="min-h-11 w-full max-w-xs rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-white placeholder:text-slate-600 outline-none focus:border-amber-400/40 sm:w-auto"
        />
      </div>

      <div className="phone-tabs-scroll flex gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setLetter("all")}
          className={cn(
            "tap-target min-h-11 shrink-0 rounded-lg border px-3 text-xs font-bold",
            letter === "all"
              ? "border-amber-400/50 bg-amber-500/15 text-amber-100"
              : "border-white/10 bg-white/5 text-slate-400",
          )}
        >
          Все
        </button>
        {lettersWithHeroes.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLetter(l)}
            className={cn(
              "tap-target min-h-11 min-w-11 shrink-0 rounded-lg border px-2.5 text-sm font-bold",
              letter === l
                ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-100"
                : "border-white/10 bg-white/5 text-slate-400",
            )}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="grid max-h-[22rem] grid-cols-3 gap-2 overflow-y-auto overscroll-contain sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
        {filtered.map((h) => {
          const active = selectedId === h.id;
          return (
            <button
              key={h.id}
              type="button"
              onClick={() => onSelect(h)}
              className={cn(
                "carbon-slot flex flex-col items-center gap-1.5 rounded-xl border p-2 transition",
                active
                  ? "border-amber-400/60 bg-amber-400/10"
                  : "border-white/10 hover:border-cyan-400/40",
              )}
            >
              <HeroAvatar
                id={h.id}
                name={h.name}
                size={64}
                role={h.roles[0]}
                selected={active}
              />
              <span className="line-clamp-2 w-full text-center text-[11px] font-semibold text-slate-200">
                {h.name}
              </span>
            </button>
          );
        })}
      </div>
      {filtered.length === 0 ? (
        <p className="text-center text-sm text-slate-500">
          Нет героев на «{letter === "all" ? "Все" : letter}». Смени букву или поиск.
        </p>
      ) : null}
    </div>
  );
}
