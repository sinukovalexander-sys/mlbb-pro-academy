"use client";

import { useMemo, useState } from "react";
import { TacticalLayout } from "@/components/AppShell";
import { HeroDetailModal } from "@/components/DetailModal";
import { HeroAvatar } from "@/components/GameImage";
import { HEROES, PRO_COMPS, SYNERGIES } from "@/data/heroes";
import { ROLES } from "@/data/roles";
import type { HeroDef, RoleId } from "@/data/types";
import { cn } from "@/lib/utils";

export default function DraftPage() {
  const [roleFilter, setRoleFilter] = useState<RoleId | "all">("all");
  const [selected, setSelected] = useState(HEROES[0].id);
  const [modalHero, setModalHero] = useState<HeroDef | null>(null);

  const list = useMemo(
    () =>
      roleFilter === "all"
        ? HEROES
        : HEROES.filter((h) => h.roles.includes(roleFilter)),
    [roleFilter],
  );

  const hero = HEROES.find((h) => h.id === selected) ?? list[0] ?? HEROES[0];

  return (
    <main className="page-shell space-y-5">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-400">
          Секция 4
        </p>
        <h1 className="section-title mt-1">Драфт, контрпики, про-компы</h1>
        <p className="mt-1 text-sm text-slate-400">
          База героев, как играть в контр, синергии и топ-композиции патча.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        <FilterChip
          active={roleFilter === "all"}
          onClick={() => setRoleFilter("all")}
          label="Все"
        />
        {ROLES.map((r) => (
          <FilterChip
            key={r.id}
            active={roleFilter === r.id}
            onClick={() => setRoleFilter(r.id)}
            label={r.short}
          />
        ))}
      </div>

      <TacticalLayout
        left={
          <>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
              {list.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setSelected(h.id)}
                  onDoubleClick={() => setModalHero(h)}
                  className={cn(
                    "carbon-slot flex flex-col items-center gap-1 rounded-xl border p-2 transition",
                    selected === h.id
                      ? "slot-selected border-amber-400/50 bg-amber-400/10"
                      : "border-white/10 bg-white/5 hover:border-rose-400/40",
                  )}
                >
                  <HeroAvatar
                    id={h.id}
                    name={h.name}
                    size={56}
                    role={h.roles[0]}
                    selected={selected === h.id}
                  />
                  <span className="truncate text-[10px] font-semibold text-slate-200">
                    {h.name}
                  </span>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500">
              Тап — выбрать. Двойной тап — карточка героя.
            </p>

            <article className="glass-card space-y-3 p-4">
              <button
                type="button"
                className="flex w-full items-center gap-4 text-left"
                onClick={() => setModalHero(hero)}
              >
                <HeroAvatar
                  id={hero.id}
                  name={hero.name}
                  size={72}
                  role={hero.roles[0]}
                  selected
                />
                <div>
                  <h2 className="font-display text-xl font-bold text-white">
                    {hero.name}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Роли:{" "}
                    {hero.roles
                      .map((id) => ROLES.find((r) => r.id === id)?.name)
                      .join(", ")}
                  </p>
                </div>
              </button>
              <Block title="Контрит" text={hero.counters.join(" · ")} tone="ok" />
              <Block
                title="Контрится"
                text={hero.counteredBy.join(" · ")}
                tone="bad"
              />
              <Block
                title="Как играть vs контр"
                text={hero.vsCounter}
                tone="blue"
              />
              <Block title="Коуч" text={hero.tip} tone="gold" />
            </article>
          </>
        }
        right={
          <>
            <section className="space-y-3">
              <h2 className="font-display text-base font-bold">Про-синергии</h2>
              {SYNERGIES.map((s) => (
                <article key={s.id} className="glass-card space-y-2 p-4">
                  <p className="text-sm font-bold text-amber-300">
                    {s.heroes.join(" + ")}
                  </p>
                  <p className="text-sm text-slate-300">
                    <span className="font-semibold text-blue-300">Комбо: </span>
                    {s.combo}
                  </p>
                  <p className="text-sm text-slate-400">
                    <span className="font-semibold text-slate-200">Тайминг: </span>
                    {s.timing}
                  </p>
                </article>
              ))}
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-base font-bold">
                Топ-5 про-компактов
              </h2>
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
                    <b className="text-slate-100">Середина:</b> {c.mid}
                  </p>
                  <p className="text-sm text-slate-300">
                    <b className="text-slate-100">Поздняя:</b> {c.late}
                  </p>
                </article>
              ))}
            </section>
          </>
        }
      />

      <HeroDetailModal hero={modalHero} onClose={() => setModalHero(null)} />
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
          ? "border-blue-400/50 bg-blue-500/15 text-blue-200"
          : "border-white/10 bg-white/5 text-slate-400",
      )}
    >
      {label}
    </button>
  );
}

function Block({
  title,
  text,
  tone,
}: {
  title: string;
  text: string;
  tone: "ok" | "bad" | "blue" | "gold";
}) {
  const color = {
    ok: "text-emerald-300",
    bad: "text-rose-300",
    blue: "text-blue-300",
    gold: "text-amber-300",
  }[tone];
  return (
    <div>
      <p className={cn("text-[11px] font-bold uppercase tracking-wider", color)}>
        {title}
      </p>
      <p className="mt-0.5 text-sm leading-relaxed text-slate-200">{text}</p>
    </div>
  );
}
