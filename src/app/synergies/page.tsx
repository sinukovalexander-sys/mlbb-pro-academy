"use client";

import { useMemo, useState } from "react";
import { HeroAvatar } from "@/components/GameImage";
import { HEROES, PRO_COMPS, SYNERGIES, getHero } from "@/data/heroes";
import { ROLES } from "@/data/roles";
import type { RoleId } from "@/data/types";
import { cn } from "@/lib/utils";

type Tab = "top10" | "trios" | "fours" | "comps";

export default function SynergiesPage() {
  const [tab, setTab] = useState<Tab>("top10");
  const [role, setRole] = useState<RoleId | "all">("all");

  const top10 = useMemo(() => {
    const ranked = [...HEROES].sort((a, b) => {
      const rank = (t: string) =>
        t === "S+" ? 0 : t === "S" ? 1 : t === "A" ? 2 : 3;
      return rank(a.tier) - rank(b.tier) || a.name.localeCompare(b.name, "ru");
    });
    const filtered =
      role === "all" ? ranked : ranked.filter((h) => h.roles.includes(role));
    return filtered.slice(0, 10);
  }, [role]);

  const trios = SYNERGIES.filter((s) => s.heroes.length === 3);
  const pairsOrMore = SYNERGIES.filter((s) => s.heroes.length >= 2);
  const fours = useMemo(() => {
    // 4 teammates from hero synergies (hero + up to 3 links) + heal front from data
    const fromHeroes = HEROES.filter((h) => h.synergies.length >= 3)
      .slice(0, 12)
      .map((h) => ({
        id: `four-${h.id}`,
        core: h,
        mates: h.synergies.slice(0, 3),
        note: h.coachTip,
      }));
    return fromHeroes;
  }, []);

  return (
    <main className="page-shell space-y-5" data-tutorial="synergies-page">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-300">
          Командная игра
        </p>
        <h1 className="section-title mt-1">Связки</h1>
        <p className="mt-1 text-sm text-slate-400">
          Top-10 героев патча, трио-комбо и четвёрки тиммейтов под твой пик.
        </p>
      </header>

      <div className="flex flex-wrap gap-2" data-tutorial="synergies-tabs">
        {(
          [
            ["top10", "Top-10"],
            ["trios", "Трио"],
            ["fours", "4 тиммейта"],
            ["comps", "Про-компы"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "min-h-11 rounded-xl border px-4 text-sm font-bold",
              tab === id
                ? "border-violet-400/50 bg-violet-500/15 text-violet-100"
                : "border-white/10 bg-white/5 text-slate-400",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "top10" ? (
        <section className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <FilterChip
              active={role === "all"}
              onClick={() => setRole("all")}
              label="Все роли"
            />
            {ROLES.map((r) => (
              <FilterChip
                key={r.id}
                active={role === r.id}
                onClick={() => setRole(r.id)}
                label={r.short}
              />
            ))}
          </div>
          <ol className="space-y-2">
            {top10.map((h, i) => (
              <li
                key={h.id}
                className="glass-card flex items-center gap-3 p-3"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-400/10 font-display text-sm font-bold text-amber-200">
                  {i + 1}
                </span>
                <HeroAvatar
                  id={h.id}
                  name={h.name}
                  size={48}
                  role={h.roles[0]}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-white">
                    {h.name}{" "}
                    <span className="text-xs text-amber-300">· {h.tier}</span>
                  </p>
                  <p className="truncate text-xs text-slate-400">{h.coachTip}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {tab === "trios" ? (
        <section className="grid gap-3 sm:grid-cols-2">
          {(trios.length ? trios : pairsOrMore).map((s) => (
            <article key={s.id} className="glass-card space-y-2 p-4">
              <div className="flex flex-wrap gap-2">
                {s.heroes.map((name) => {
                  const hero = getHero(name);
                  return hero ? (
                    <div key={name} className="flex items-center gap-1.5">
                      <HeroAvatar id={hero.id} name={hero.name} size={36} />
                      <span className="text-xs font-semibold text-slate-200">
                        {hero.name}
                      </span>
                    </div>
                  ) : (
                    <span key={name} className="text-xs text-amber-200">
                      {name}
                    </span>
                  );
                })}
              </div>
              <p className="text-sm text-slate-200">{s.combo}</p>
              <p className="text-xs text-cyan-300/90">⏱ {s.timing}</p>
            </article>
          ))}
        </section>
      ) : null}

      {tab === "fours" ? (
        <section className="space-y-3">
          <p className="text-sm text-slate-400">
            Ядро + 3 лучших тиммейта из базы связок героя.
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {fours.map((row) => (
              <article key={row.id} className="glass-card space-y-3 p-4">
                <div className="flex items-center gap-3">
                  <HeroAvatar
                    id={row.core.id}
                    name={row.core.name}
                    size={56}
                    role={row.core.roles[0]}
                    selected
                  />
                  <div>
                    <p className="font-display text-base font-bold text-white">
                      {row.core.name}
                    </p>
                    <p className="text-xs text-slate-400">+ 3 тиммейта</p>
                  </div>
                </div>
                <ul className="space-y-2">
                  {row.mates.map((m) => (
                    <li key={m.id} className="flex gap-2">
                      <HeroAvatar id={m.id} name={m.name} size={36} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-100">
                          {m.name}
                        </p>
                        <p className="text-xs text-slate-400">{m.note}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="border-t border-white/10 pt-2 text-xs text-amber-100/90">
                  {row.note}
                </p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {tab === "comps" ? (
        <section className="grid gap-3 md:grid-cols-2">
          {PRO_COMPS.map((c) => (
            <article key={c.id} className="glass-card space-y-2 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold text-white">{c.name}</h3>
                <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {c.strategy === "teamfight"
                    ? "тимфайт"
                    : c.strategy === "snowball"
                      ? "снежный ком"
                      : "протект"}
                </span>
              </div>
              <p className="text-sm text-amber-200/90">
                {c.lineup.join(" · ")}
              </p>
              <p className="text-sm text-slate-300">
                <b className="text-slate-100">Ранняя:</b> {c.early}
              </p>
              <p className="text-sm text-slate-300">
                <b className="text-slate-100">Мид:</b> {c.mid}
              </p>
            </article>
          ))}
        </section>
      ) : null}
    </main>
  );
}

function FilterChip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "min-h-10 rounded-lg border px-3 text-xs font-semibold",
        active
          ? "border-violet-400/50 bg-violet-500/15 text-violet-100"
          : "border-white/10 bg-white/5 text-slate-400",
      )}
    >
      {label}
    </button>
  );
}
