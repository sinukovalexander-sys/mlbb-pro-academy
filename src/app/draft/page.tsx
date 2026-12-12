"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { TacticalLayout } from "@/components/AppShell";
import { BuildWithEmblemsCard } from "@/components/BuildWithEmblemsCard";
import { HeroDetailModal } from "@/components/DetailModal";
import { HeroProTactics } from "@/components/HeroProTactics";
import { HeroAvatar } from "@/components/GameImage";
import { PatchBadge } from "@/components/PatchBadge";
import { HEROES, HERO_COUNT, PRO_COMPS, SYNERGIES } from "@/data/heroes";
import { ROLES } from "@/data/roles";
import type { HeroDef, HeroLink, RoleId } from "@/data/types";
import { cn } from "@/lib/utils";

export default function DraftPage() {
  const [roleFilter, setRoleFilter] = useState<RoleId | "all">("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(HEROES[0].id);
  const [modalHero, setModalHero] = useState<HeroDef | null>(null);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HEROES.filter((h) => {
      if (roleFilter !== "all" && !h.roles.includes(roleFilter)) return false;
      if (!q) return true;
      const en = h.enName?.toLowerCase() || "";
      return (
        h.name.toLowerCase().includes(q) ||
        h.id.includes(q) ||
        en.includes(q)
      );
    });
  }, [roleFilter, query]);

  const selectedHero =
    HEROES.find((h) => h.id === selected) ?? list[0] ?? HEROES[0];

  return (
    <main className="page-shell space-y-5" data-tutorial="draft-page">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-400">
          Секция 4
        </p>
        <h1 className="section-title mt-1">Драфт, контрпики, про-компы</h1>
        <p className="mt-1 text-sm text-slate-400">
          Полный ростер: {HERO_COUNT} героев. Выбери героя — правая панель строго
          под него. Без чужого Атласа в карточке Эстеса.
        </p>
        <div className="mt-2">
          <PatchBadge />
        </div>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
        <label className="relative block w-full sm:max-w-xs">
          <span className="sr-only">Поиск героя</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск: Мия, Atlas…"
            className="min-h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-amber-400/40"
          />
        </label>
      </div>

      <TacticalLayout
        left={
          <>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7">
              {list.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setSelected(h.id)}
                  onDoubleClick={() => setModalHero(h)}
                  data-help={`Выбрать героя: ${h.name}`}
                  data-hero-id={h.id}
                  className={cn(
                    "hero-tap-card carbon-slot flex min-h-11 flex-col items-center gap-1 rounded-xl border p-2 transition",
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
            {list.length === 0 ? (
              <p className="text-sm text-slate-500">Нет героев по фильтру/поиску.</p>
            ) : (
              <p className="text-[11px] text-slate-500">
                Показано {list.length} из {HERO_COUNT}. Тап — выбрать. Двойной тап —
                карточка героя.
              </p>
            )}
          </>
        }
        right={
          <DraftHeroPanel
            key={selectedHero.id}
            hero={selectedHero}
            onOpen={() => setModalHero(selectedHero)}
          />
        }
      />

      <section className="space-y-3">
        <h2 className="font-display text-base font-bold">Топ-композиции патча</h2>
        <div className="grid gap-3 md:grid-cols-2">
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
                {c.slots
                  .map((s) => {
                    const h = HEROES.find((x) => x.id === s.heroId);
                    const role =
                      s.role === "roam"
                        ? "Роум"
                        : s.role === "jungle"
                          ? "Лес"
                          : s.role === "mid"
                            ? "Мид"
                            : s.role === "gold"
                              ? "Золото"
                              : "Опыт";
                    return `${h?.name ?? s.heroId} (${role})`;
                  })
                  .join(" · ")}
              </p>
              <p className="text-sm text-slate-300">
                <b className="text-slate-100">Ранняя:</b> {c.early}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-base font-bold">Избранные синергии</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {SYNERGIES.slice(0, 4).map((s) => (
            <article key={s.id} className="glass-card space-y-1 p-3">
              <p className="text-sm font-bold text-amber-300">
                {s.heroes.join(" + ")}
              </p>
              <p className="text-xs text-slate-400">{s.combo}</p>
            </article>
          ))}
        </div>
      </section>

      <HeroDetailModal hero={modalHero} onClose={() => setModalHero(null)} />
    </main>
  );
}

function DraftHeroPanel({
  hero,
  onOpen,
}: {
  hero: HeroDef;
  onOpen: () => void;
}) {
  const roleNames = hero.roles
    .map((id) => ROLES.find((r) => r.id === id)?.name)
    .filter(Boolean)
    .join(" · ");

  return (
    <motion.aside
      className="space-y-4"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
    >
      <button
        type="button"
        onClick={onOpen}
        className="glass-card flex w-full items-center gap-4 p-4 text-left"
      >
        <HeroAvatar
          id={hero.id}
          name={hero.name}
          size={96}
          role={hero.roles[0]}
          selected
        />
        <div className="min-w-0">
          <h2 className="font-display text-2xl font-bold text-white">{hero.name}</h2>
          <p className="mt-1 text-xs text-slate-400">{roleNames}</p>
          <span
            className={cn(
              "mt-2 inline-block rounded-md border px-2 py-0.5 text-[11px] font-bold",
              hero.tier === "S+"
                ? "border-amber-400/50 bg-amber-400/15 text-amber-200"
                : hero.tier === "S"
                  ? "border-blue-400/50 bg-blue-500/15 text-blue-200"
                  : hero.tier === "A"
                    ? "border-white/20 bg-white/5 text-slate-200"
                    : "border-white/10 bg-white/5 text-slate-500",
            )}
          >
            Тир патча {hero.tier}
          </span>
        </div>
      </button>

      <RelationBlock
        title="Кого жёстко контрит"
        tone="ok"
        items={hero.hardCounters}
        empty="Нет данных"
      />
      <RelationBlock
        title="Кто контрит (банить/бояться)"
        tone="bad"
        items={hero.weakTo}
        empty="Нет данных"
        survival={hero.vsCounter}
      />
      <RelationBlock
        title="Лучшие связки"
        tone="blue"
        items={hero.synergies.slice(0, 4)}
        empty="Нет связок"
      />

      <article className="glass-card space-y-2 p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
          Тайминги и главный совет тренера
        </p>
        <ul className="space-y-1.5 text-sm text-slate-200">
          {hero.powerSpikes.map((line) => (
            <li key={line} className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
        <p className="border-t border-white/10 pt-3 text-sm font-semibold text-amber-100">
          {hero.coachTip}
        </p>
      </article>

      <BuildWithEmblemsCard heroId={hero.id} heroName={hero.name} />
      <HeroProTactics heroId={hero.id} />
    </motion.aside>
  );
}

function RelationBlock({
  title,
  tone,
  items,
  empty,
  survival,
}: {
  title: string;
  tone: "ok" | "bad" | "blue";
  items: HeroLink[];
  empty: string;
  survival?: string;
}) {
  const color = {
    ok: "text-emerald-300",
    bad: "text-rose-300",
    blue: "text-blue-300",
  }[tone];

  return (
    <article className="glass-card space-y-3 p-4">
      <p className={cn("text-[11px] font-bold uppercase tracking-wider", color)}>
        {title}
      </p>
      {items.length === 0 ? (
        <p className="text-sm text-slate-500">{empty}</p>
      ) : (
        <ul className="space-y-2.5">
          {items.map((item) => (
            <li key={`${title}-${item.id}`} className="flex gap-3">
              <HeroAvatar id={item.id} name={item.name} size={40} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">{item.name}</p>
                <p className="text-xs leading-snug text-slate-400">{item.note}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {survival ? (
        <p className="border-t border-white/10 pt-2 text-xs leading-relaxed text-slate-300">
          <span className="font-semibold text-cyan-200">Как выжить: </span>
          {survival}
        </p>
      ) : null}
    </article>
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
