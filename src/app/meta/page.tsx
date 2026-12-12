"use client";

import { useEffect, useState } from "react";
import { MetaHeroRow } from "@/components/MetaHeroRow";
import { PatchBadge } from "@/components/PatchBadge";
import { BuildWithEmblemsCard } from "@/components/BuildWithEmblemsCard";
import { PATCH, type Top10Entry } from "@/data/patchMeta";
import { ROLES } from "@/data/roles";
import type { RoleId } from "@/data/types";
import { cn } from "@/lib/utils";

const TIER_ORDER = ["S+", "S", "A", "B"] as const;

export default function MetaPage() {
  const [patch, setPatch] = useState(PATCH);
  const [top10, setTop10] = useState<Top10Entry[]>(PATCH.top10 || []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/meta/live");
        if (!res.ok) return;
        const data = await res.json();
        setPatch((p) => ({ ...p, ...data }));
        if (Array.isArray(data.top10)) setTop10(data.top10);
      } catch {
        /* static */
      }
    })();
  }, []);

  const byRole = (role: RoleId) =>
    (patch.tiers || []).filter((t) => t.role === role);

  return (
    <main className="page-shell space-y-5">
      <header className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-400">
          Секция 5
        </p>
        <h1 className="section-title mt-1">Мета и патч-радар</h1>
        <PatchBadge />
        <p className="mt-1 text-sm text-slate-400">
          Источник: <span className="text-slate-200">{patch.source}</span>. Скоупы:{" "}
          {(patch.scopes || ["MPL", "M-Series", "Mythic"]).join(" · ")}.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="font-display text-base font-bold text-white">
          Честный Top-10 (PR + BR + WR)
        </h2>
        <p className="text-xs text-slate-500">
          Bane снят с S при медленном старте. Цифры — свежий снимок патч-радара.
        </p>
        <div className="space-y-2">
          {top10.map((h) => (
            <article key={h.heroId} className="glass-card space-y-2 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-lg font-bold text-amber-300">
                  #{h.rank}
                </span>
                <span className="font-semibold text-white">{h.name}</span>
                <span className="rounded border border-white/10 px-1.5 py-0.5 text-[10px] uppercase text-slate-400">
                  {h.role}
                </span>
                <span className="rounded border border-amber-400/30 bg-amber-400/10 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                  {h.tier}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                PR <b className="text-cyan-200">{h.pr}%</b> · BR{" "}
                <b className="text-rose-200">{h.br}%</b> · WR{" "}
                <b className="text-emerald-200">{h.wr}%</b>
              </p>
              <p className="text-sm text-slate-300">{h.whyPick}</p>
              <p className="text-sm text-slate-400">{h.whyBan}</p>
              <BuildWithEmblemsCard
                heroId={h.heroId}
                heroName={h.name}
                compact
              />
            </article>
          ))}
        </div>
      </section>

      <section className="glass-card space-y-2 p-4 text-sm text-slate-300">
        <p className="font-semibold text-amber-300">Как обновить</p>
        <ol className="list-decimal space-y-1 pl-4 text-slate-400">
          <li>
            <code className="text-blue-300">npm run fetch-patch</code> (также в
            prebuild)
          </li>
          <li>
            Админ: кнопка «Обновить под сегодняшний патч»
          </li>
        </ol>
      </section>

      {ROLES.map((role) => {
        const entries = byRole(role.id);
        if (!entries.length) return null;
        return (
          <section key={role.id} className="space-y-2">
            <h2 className="font-display text-base font-bold text-white">
              {role.name}
            </h2>
            <div className="space-y-2">
              {TIER_ORDER.map((tier) => {
                const row = entries.filter((e) => e.tier === tier);
                if (!row.length) return null;
                return (
                  <div key={tier} className="glass-card p-3">
                    <p
                      className={cn(
                        "mb-2 text-xs font-bold tracking-wider",
                        tier === "S+"
                          ? "text-amber-300"
                          : tier === "S"
                            ? "text-blue-300"
                            : tier === "A"
                              ? "text-slate-200"
                              : "text-slate-500",
                      )}
                    >
                      {tier}
                    </p>
                    <ul className="space-y-1.5">
                      {row.map((e) => (
                        <MetaHeroRow
                          key={`${e.hero}-${e.role}-${e.tier}`}
                          heroName={e.hero}
                          note={e.note}
                        />
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      <section className="space-y-3">
        <h2 className="font-display text-base font-bold">Изменения патча</h2>
        {(patch.changes || []).map((c, i) => (
          <article key={`${c.target}-${i}`} className="glass-card space-y-1 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-white">{c.target}</span>
              <span
                className={cn(
                  "rounded px-1.5 py-0.5 text-[10px] font-bold uppercase",
                  c.type === "buff" && "bg-emerald-500/20 text-emerald-300",
                  c.type === "nerf" && "bg-rose-500/20 text-rose-300",
                  c.type === "adjust" && "bg-blue-500/20 text-blue-300",
                  c.type === "item" && "bg-amber-500/20 text-amber-300",
                )}
              >
                {c.type === "buff"
                  ? "бафф"
                  : c.type === "nerf"
                    ? "нерф"
                    : c.type === "adjust"
                      ? "правка"
                      : "предмет"}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-300">{c.text}</p>
          </article>
        ))}
      </section>

      <p className="text-center text-[11px] text-slate-600">{patch.notes}</p>
    </main>
  );
}
