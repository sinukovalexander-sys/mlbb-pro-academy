import patch from "../../../data/patch.json";
import { ROLES } from "@/data/roles";
import type { RoleId } from "@/data/types";
import { cn } from "@/lib/utils";

const TIER_ORDER = ["S+", "S", "A", "B"] as const;

export default function MetaPage() {
  const byRole = (role: RoleId) =>
    patch.tiers.filter((t) => t.role === role);

  return (
    <main className="page-shell space-y-5">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-400">
          Секция 5
        </p>
        <h1 className="section-title mt-1">Мета и патч-радар</h1>
        <p className="mt-1 text-sm text-slate-400">
          Тир-лист по ролям и изменения. Данные:{" "}
          <span className="text-slate-200">{patch.patch}</span> · обновлено{" "}
          {patch.updatedAt} ({patch.source}).
        </p>
      </header>

      <section className="glass-card space-y-2 p-4 text-sm text-slate-300">
        <p className="font-semibold text-amber-300">Как обновить бесплатно</p>
        <ol className="list-decimal space-y-1 pl-4 text-slate-400">
          <li>
            В корне проекта: <code className="text-blue-300">npm run fetch-patch</code>
          </li>
          <li>
            Скрипт пишет JSON в <code className="text-blue-300">data/patch.json</code>
          </li>
          <li>Пересобери / задеплой — мета подтянется из файла.</li>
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
                        <li
                          key={`${e.hero}-${e.role}-${e.tier}`}
                          className="flex items-start justify-between gap-2 text-sm"
                        >
                          <span className="font-semibold text-slate-100">
                            {e.hero}
                          </span>
                          <span className="text-right text-xs text-slate-400">
                            {e.note}
                          </span>
                        </li>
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
        {patch.changes.map((c, i) => (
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
