"use client";

import { useMemo, useState } from "react";
import { TacticalLayout } from "@/components/AppShell";
import { BuildWithEmblemsCard } from "@/components/BuildWithEmblemsCard";
import { CoachPanel } from "@/components/CoachPanel";
import { HeroAvatar } from "@/components/GameImage";
import { HeroDetailModal } from "@/components/DetailModal";
import { RolePicker } from "@/components/RolePicker";
import { TacticalMap } from "@/components/TacticalMap";
import { getGuide } from "@/data/guides";
import { HEROES } from "@/data/heroes";
import { getRole } from "@/data/roles";
import { TIMINGS, TIMING_ORDER } from "@/data/timings";
import type { HeroDef, RoleId, TimingId } from "@/data/types";
import { cn } from "@/lib/utils";

export default function AcademyPage() {
  const [role, setRole] = useState<RoleId>("jungle");
  const [timingId, setTimingId] = useState<TimingId>("start");
  const [modalHero, setModalHero] = useState<HeroDef | null>(null);
  const [selectedHero, setSelectedHero] = useState<HeroDef | null>(null);

  const timing = useMemo(
    () => TIMINGS.find((t) => t.timingId === timingId) ?? TIMINGS[0],
    [timingId],
  );
  const beat = timing.byRole[role];
  const guide = getGuide(role);
  const roleMeta = getRole(role);
  const roleHeroes = useMemo(
    () =>
      HEROES.filter((h) => h.roles.includes(role)).sort((a, b) => {
        const tierRank = (t: string) =>
          t === "S+" ? 0 : t === "S" ? 1 : t === "A" ? 2 : t === "B" ? 3 : 4;
        return tierRank(a.tier) - tierRank(b.tier) || a.name.localeCompare(b.name, "ru");
      }),
    [role],
  );

  function pickHero(h: HeroDef) {
    setSelectedHero(h);
    setModalHero(h);
  }

  return (
    <main className="page-shell space-y-5">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
          Секция 1
        </p>
        <h1 className="section-title mt-1">Живая тактическая карта</h1>
        <p className="mt-1 text-sm text-slate-400">
          Роль + тайминг матча. Чипы двигаются по маршруту. Коуч режет ошибки.
        </p>
      </header>

      <RolePicker
        value={role}
        onChange={(r) => {
          setRole(r);
          setSelectedHero(null);
        }}
      />

      <div className="phone-tabs-scroll flex gap-2 overflow-x-auto pb-1" role="tablist">
        {TIMING_ORDER.map((id) => {
          const t = TIMINGS.find((x) => x.timingId === id)!;
          const active = id === timingId;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTimingId(id)}
              data-help={`Тайминг карты: ${t.label}`}
              className={cn(
                "tap-target min-h-11 shrink-0 rounded-xl border px-3 text-left text-xs font-semibold transition",
                active
                  ? "slot-selected border-blue-400/60 bg-blue-500/15 text-blue-200"
                  : "border-white/10 bg-white/5 text-slate-400",
              )}
            >
              <span className="block text-[10px] opacity-70">{t.clock}</span>
              {t.label}
            </button>
          );
        })}
      </div>

      <TacticalLayout
        left={
          <>
            <TacticalMap chips={timing.chips} className="aspect-square w-full" />
            <p className="text-xs text-slate-500">
              Роль: <span className="text-slate-300">{roleMeta.name}</span> ·
              фокус: {roleMeta.focus}
            </p>
            <section>
              <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                Персонажи роли ({roleHeroes.length})
              </h2>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                {roleHeroes.map((h) => {
                  const active = selectedHero?.id === h.id;
                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => pickHero(h)}
                      className={cn(
                        "carbon-slot flex flex-col items-center gap-1.5 rounded-xl border p-2.5 transition",
                        active
                          ? "border-amber-400/60 bg-amber-400/10"
                          : "border-white/10 hover:border-amber-400/40",
                      )}
                    >
                      <HeroAvatar
                        id={h.id}
                        name={h.name}
                        size={72}
                        role={h.roles[0]}
                        selected={active}
                      />
                      <span className="truncate text-[11px] font-semibold text-slate-200">
                        {h.name}
                      </span>
                      <span className="text-[10px] font-bold text-amber-300/90">
                        {h.tier}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
            {selectedHero ? (
              <BuildWithEmblemsCard
                heroId={selectedHero.id}
                heroName={selectedHero.name}
              />
            ) : (
              <p className="text-sm text-slate-500">
                Тапни героя — откроется сборка (6 предметов + эмблема + таланты).
              </p>
            )}
          </>
        }
        right={
          <>
            <CoachPanel beat={beat} title={`Коуч · ${timing.label}`} />
            <section className="glass-card space-y-4 p-4">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  {guide.title}
                </h2>
                <p className="mt-1 text-sm text-slate-400">{guide.summary}</p>
              </div>
              <div className="space-y-4">
                {guide.sections.map((s) => (
                  <article key={s.title} className="border-t border-white/10 pt-3">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-100">
                        {s.title}
                      </h3>
                      <span className="rounded-md border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        {s.level}%
                      </span>
                    </div>
                    <ul className="space-y-1.5 text-sm leading-relaxed text-slate-300">
                      {s.body.map((line) => (
                        <li key={line} className="flex gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </section>
          </>
        }
      />

      <HeroDetailModal hero={modalHero} onClose={() => setModalHero(null)} />
    </main>
  );
}
