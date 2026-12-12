"use client";

import { getHeroTactics } from "@/data/heroTactics";
import { cn } from "@/lib/utils";

function MatchCol({
  title,
  tone,
  items,
}: {
  title: string;
  tone: "ok" | "mid" | "bad";
  items: { id: string; name: string; how: string }[];
}) {
  const color =
    tone === "ok"
      ? "text-emerald-300 border-emerald-400/30"
      : tone === "mid"
        ? "text-amber-200 border-amber-400/30"
        : "text-rose-300 border-rose-400/30";
  return (
    <div className={cn("space-y-2 rounded-xl border p-3", color)}>
      <p className="text-[11px] font-bold uppercase tracking-wider">{title}</p>
      <ul className="space-y-2">
        {items.map((m) => (
          <li key={m.id} className="text-xs leading-relaxed text-slate-300">
            <span className="font-semibold text-white">{m.name}</span>
            <span className="mt-0.5 block text-slate-400">{m.how}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HeroProTactics({
  heroId,
  className,
}: {
  heroId: string;
  className?: string;
}) {
  const t = getHeroTactics(heroId);
  if (!t) return null;

  return (
    <section className={cn("space-y-3", className)} data-hero-tactics={heroId}>
      <article className="glass-card space-y-2 p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
          A · {t.A.title}
        </p>
        <p className="text-sm leading-relaxed text-slate-200">{t.A.gameplan}</p>
        <ul className="space-y-1.5 text-sm text-slate-300">
          {t.A.powerSpikes.map((s) => (
            <li key={s} className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
              <span>{s}</span>
            </li>
          ))}
        </ul>
      </article>

      <article className="glass-card space-y-2 p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-violet-300">
          B · {t.B.title}
        </p>
        <ul className="space-y-2 text-sm text-slate-200">
          {t.B.tips.map((tip) => (
            <li key={tip} className="flex gap-2">
              <span className="shrink-0 text-violet-300">▸</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </article>

      <article className="glass-card space-y-3 p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
          C · {t.C.title}
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          <MatchCol title="Фаворит" tone="ok" items={t.C.favored} />
          <MatchCol title="Равно" tone="mid" items={t.C.even} />
          <MatchCol title="Сложно" tone="bad" items={t.C.lose} />
        </div>
      </article>
    </section>
  );
}
