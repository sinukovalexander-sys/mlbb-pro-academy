"use client";

import { useMemo, useState } from "react";
import { BuildWithEmblemsCard } from "@/components/BuildWithEmblemsCard";
import { HeroAvatar } from "@/components/GameImage";
import {
  HEROES,
  PRO_COMPS,
  SYNERGIES,
  TOP_COMPS_ACADEMY,
  TOP_COMPS_PRO,
  getHero,
} from "@/data/heroes";
import { ROLES } from "@/data/roles";
import type { CompSlot, RoleId, TopComp } from "@/data/types";
import { assertUniqueFiveRoles } from "@/lib/compValidation";
import { cn } from "@/lib/utils";

type Tab = "top10" | "trios" | "fives" | "comps";
type TopBucket = "pro" | "academy";

const ROLE_SHORT: Record<RoleId, string> = {
  exp: "Опыт",
  jungle: "Лес",
  mid: "Мид",
  gold: "Золото",
  roam: "Роум",
};

/** Разнообразный набор ядер: приоритет тира + покрытие ролей */
function pickFeaturedCores(limit = 15) {
  const rank = (t: string) =>
    t === "S+" ? 0 : t === "S" ? 1 : t === "A" ? 2 : 3;
  const sorted = [...HEROES]
    .filter((h) => h.synergies.length >= 4)
    .sort(
      (a, b) =>
        rank(a.tier) - rank(b.tier) || a.name.localeCompare(b.name, "ru"),
    );

  const picked: typeof HEROES = [];
  const roleCount: Partial<Record<RoleId, number>> = {};

  for (const h of sorted) {
    if (picked.length >= limit) break;
    const primary = h.roles[0];
    const used = roleCount[primary] ?? 0;
    if (used >= 3 && picked.length < limit - 2) continue;
    picked.push(h);
    roleCount[primary] = used + 1;
  }

  for (const h of sorted) {
    if (picked.length >= limit) break;
    if (!picked.some((p) => p.id === h.id)) picked.push(h);
  }

  return picked;
}

function filterCompsByRole(list: TopComp[], role: RoleId | "all") {
  if (role === "all") return list;
  return list.filter((comp) => comp.slots.some((s) => s.role === role));
}

function CompHeroRow({ compId, slots }: { compId: string; slots: CompSlot[] }) {
  // Hard guard at render — never show dual-roam / missing role
  assertUniqueFiveRoles(slots, compId);

  return (
    <div className="flex flex-wrap gap-2.5">
      {slots.map((slot) => {
        const hero = getHero(slot.heroId);
        if (!hero) {
          return (
            <span key={`${compId}-${slot.heroId}`} className="text-xs text-amber-200">
              {slot.heroId}
            </span>
          );
        }
        return (
          <div
            key={`${compId}-${slot.role}-${slot.heroId}`}
            className="flex min-w-[3.75rem] flex-col items-center gap-1"
          >
            <HeroAvatar
              id={hero.id}
              name={hero.name}
              size={44}
              role={slot.role}
            />
            <span className="max-w-[4.25rem] truncate text-center text-[10px] font-semibold text-slate-200">
              {hero.name}
            </span>
            <span className="text-[9px] font-bold uppercase tracking-wide text-slate-500">
              {ROLE_SHORT[slot.role]}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function SynergiesPage() {
  const [tab, setTab] = useState<Tab>("top10");
  const [topBucket, setTopBucket] = useState<TopBucket>("pro");
  const [role, setRole] = useState<RoleId | "all">("all");

  const topComps = useMemo(() => {
    const base = topBucket === "pro" ? TOP_COMPS_PRO : TOP_COMPS_ACADEMY;
    return filterCompsByRole(base, role);
  }, [role, topBucket]);

  const trios = SYNERGIES.filter((s) => s.heroes.length === 3);
  const pairsOrMore = SYNERGIES.filter((s) => s.heroes.length >= 2);

  const fives = useMemo(
    () =>
      pickFeaturedCores(15).map((h) => ({
        id: `five-${h.id}`,
        core: h,
        mates: h.synergies.slice(0, 4),
        note: h.coachTip,
      })),
    [],
  );

  return (
    <main className="page-shell space-y-5 pb-28" data-tutorial="synergies-page">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-300">
          Командная игра
        </p>
        <h1 className="section-title mt-1">Связки</h1>
        <p className="mt-1 text-sm text-slate-400">
          Два Top-10 составов 5v5 (турнирные и Академия), трио-комбо и полный состав
          под твой пик. В каждом компе — ровно одна роль на героя.
        </p>
      </header>

      <div
        className="phone-tabs-scroll flex flex-wrap gap-2"
        data-tutorial="synergies-tabs"
        role="tablist"
      >
        {(
          [
            ["top10", "Top-10"],
            ["trios", "Трио"],
            ["fives", "5 героев"],
            ["comps", "Про-компы"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            data-help={`Вкладка связок: ${label}`}
            className={cn(
              "tap-target min-h-11 rounded-xl border px-4 text-sm font-bold",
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
          <div
            className="grid gap-2 sm:grid-cols-2"
            role="tablist"
            aria-label="Источник Top-10"
          >
            <button
              type="button"
              role="tab"
              aria-selected={topBucket === "pro"}
              onClick={() => setTopBucket("pro")}
              className={cn(
                "tap-target min-h-12 rounded-xl border px-3 py-2 text-left",
                topBucket === "pro"
                  ? "border-amber-400/40 bg-amber-400/10 text-amber-50"
                  : "border-white/10 bg-white/5 text-slate-400",
              )}
            >
              <span className="block text-sm font-bold">
                🏆 Топ-10 турнирных связок (про)
              </span>
              <span className="mt-0.5 block text-[11px] opacity-80">
                MPL / M-Series стиль · 1 роль на героя
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={topBucket === "academy"}
              onClick={() => setTopBucket("academy")}
              className={cn(
                "tap-target min-h-12 rounded-xl border px-3 py-2 text-left",
                topBucket === "academy"
                  ? "border-cyan-400/40 bg-cyan-400/10 text-cyan-50"
                  : "border-white/10 bg-white/5 text-slate-400",
              )}
            >
              <span className="block text-sm font-bold">
                🎓 Топ-10 связок Академии
              </span>
              <span className="mt-0.5 block text-[11px] opacity-80">
                На каждую позицию · учебные составы
              </span>
            </button>
          </div>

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
          <p className="text-xs text-slate-500">
            Порядок на карточке: Роум → Лес → Мид → Золото → Опыт. Фильтр — компы с
            этой ролью.
          </p>
          <ol className="space-y-3">
            {topComps.map((comp, i) => (
              <li key={comp.id} className="glass-card space-y-3 p-3 sm:p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-400/30 bg-amber-400/10 font-display text-sm font-bold text-amber-200">
                    {i + 1}
                  </span>
                  <h3 className="font-display text-base font-bold text-white">
                    {comp.name}
                  </h3>
                  <span className="rounded-md border border-amber-400/25 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200">
                    {comp.strength}
                  </span>
                  <span
                    className={cn(
                      "rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                      comp.source === "pro"
                        ? "border-amber-400/20 bg-amber-400/5 text-amber-200/80"
                        : "border-cyan-400/20 bg-cyan-400/5 text-cyan-200/80",
                    )}
                  >
                    {comp.source === "pro" ? "про" : "академия"}
                  </span>
                </div>
                <CompHeroRow compId={comp.id} slots={comp.slots} />
                <p className="border-t border-white/10 pt-2 text-sm leading-snug text-slate-200">
                  {comp.comment}
                </p>
                {comp.slots[0] ? (
                  <BuildWithEmblemsCard
                    heroId={comp.slots[0].heroId}
                    heroName={getHero(comp.slots[0].heroId)?.name}
                    compact
                  />
                ) : null}
              </li>
            ))}
          </ol>
          {topComps.length === 0 ? (
            <p className="text-sm text-slate-400">
              Нет компов с героем этой роли — выбери «Все роли».
            </p>
          ) : null}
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

      {tab === "fives" ? (
        <section className="space-y-3">
          <p className="text-sm text-slate-400">
            Ядро + 4 лучших тиммейта = полный состав 5v5.
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {fives.map((row) => (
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
                    <p className="text-xs text-slate-400">
                      + 4 тиммейта · состав 5
                      {row.core.roles[0] ? (
                        <span className="text-slate-500">
                          {" "}
                          · {ROLE_SHORT[row.core.roles[0]]}
                        </span>
                      ) : null}
                    </p>
                  </div>
                </div>
                <ul className="space-y-2.5">
                  {row.mates.map((m) => {
                    const mate = getHero(m.id);
                    const mateRole = mate?.roles[0];
                    return (
                      <li key={m.id} className="flex gap-2">
                        <HeroAvatar
                          id={m.id}
                          name={m.name}
                          size={36}
                          role={mateRole}
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-100">
                            {m.name}
                            {mateRole ? (
                              <span className="ml-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                                {ROLE_SHORT[mateRole]}
                              </span>
                            ) : null}
                          </p>
                          <p className="text-xs leading-snug text-slate-400">
                            {m.note}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <p className="border-t border-white/10 pt-2 text-xs leading-relaxed text-amber-100/90">
                  {row.note}
                </p>
                <BuildWithEmblemsCard
                  heroId={row.core.id}
                  heroName={row.core.name}
                  compact
                />
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {tab === "comps" ? (
        <section className="grid gap-3 md:grid-cols-2">
          {PRO_COMPS.map((c) => {
            assertUniqueFiveRoles(c.slots, c.id);
            return (
              <article key={c.id} className="glass-card space-y-3 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-white">{c.name}</h3>
                  <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {c.strategy === "teamfight"
                      ? "тимфайт"
                      : c.strategy === "snowball"
                        ? "снежный ком"
                        : "протект"}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-500">
                    5 героев · 5 ролей
                  </span>
                </div>
                <CompHeroRow compId={c.id} slots={c.slots} />
                <p className="text-sm text-slate-300">
                  <b className="text-slate-100">Ранняя:</b> {c.early}
                </p>
                <p className="text-sm text-slate-300">
                  <b className="text-slate-100">Мид:</b> {c.mid}
                </p>
                <p className="text-sm text-slate-300">
                  <b className="text-slate-100">Лейт:</b> {c.late}
                </p>
              </article>
            );
          })}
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
