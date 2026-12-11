"use client";

import { useMemo, useState } from "react";
import { CoachPanel } from "@/components/CoachPanel";
import { RolePicker } from "@/components/RolePicker";
import { TacticalMap } from "@/components/TacticalMap";
import { casesForRole } from "@/data/trainer";
import type { MapPoint, RoleId } from "@/data/types";
import { cn } from "@/lib/utils";

type Result = "idle" | "correct" | "wrong";

export default function TrainerPage() {
  const [role, setRole] = useState<RoleId>("roam");
  const cases = useMemo(() => casesForRole(role), [role]);
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<Result>("idle");
  const [picked, setPicked] = useState<string[]>([]);

  const current = cases[index] ?? cases[0];

  function resetCase(nextIndex: number) {
    setIndex(nextIndex);
    setResult("idle");
    setPicked([]);
  }

  function onRoleChange(r: RoleId) {
    setRole(r);
    resetCase(0);
  }

  function judge(zoneOrOptionId: string, fromOption = false) {
    if (result !== "idle" || !current) return;
    const ok = fromOption
      ? Boolean(current.options?.find((o) => o.id === zoneOrOptionId)?.correct)
      : current.correctZoneIds.includes(zoneOrOptionId);
    setPicked([zoneOrOptionId]);
    setResult(ok ? "correct" : "wrong");
  }

  function onZoneClick(zone: MapPoint) {
    judge(zone.id, false);
  }

  if (!current) {
    return (
      <main className="page-shell">
        <p>Нет кейсов для роли.</p>
      </main>
    );
  }

  const highlight =
    result === "correct"
      ? current.correctZoneIds
      : result === "wrong"
        ? current.correctZoneIds
        : [];
  const wrong =
    result === "wrong"
      ? picked.filter((id) => !current.correctZoneIds.includes(id))
      : [];

  return (
    <main className="page-shell space-y-5">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-400">
          Секция 2
        </p>
        <h1 className="section-title mt-1">Макро-тренер</h1>
        <p className="mt-1 text-sm text-slate-400">
          Ситуация на карте. Кликни зону или выбери действие. Ошибка = красный +
          разбор.
        </p>
      </header>

      <RolePicker value={role} onChange={onRoleChange} />

      <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
        <span>
          Кейс {index + 1} / {cases.length}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            className="min-h-10 rounded-lg border border-white/10 px-3 font-semibold text-slate-300"
            onClick={() => resetCase((index - 1 + cases.length) % cases.length)}
          >
            ←
          </button>
          <button
            type="button"
            className="min-h-10 rounded-lg border border-white/10 px-3 font-semibold text-slate-300"
            onClick={() => resetCase((index + 1) % cases.length)}
          >
            →
          </button>
        </div>
      </div>

      <section className="glass-card space-y-2 p-4">
        <h2 className="font-semibold text-white">{current.title}</h2>
        <p className="text-sm leading-relaxed text-slate-300">
          {current.situation}
        </p>
      </section>

      <TacticalMap
        interactive={result === "idle" && !current.options}
        onZoneClick={onZoneClick}
        highlightIds={highlight}
        wrongIds={wrong}
        className="aspect-square w-full"
      />

      {current.options && (
        <div className="space-y-2">
          {current.options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              disabled={result !== "idle"}
              onClick={() => judge(opt.id, true)}
              className={cn(
                "flex min-h-12 w-full items-center rounded-xl border px-4 text-left text-sm font-semibold transition",
                result === "idle" &&
                  "border-white/10 bg-white/5 text-slate-200 hover:border-blue-400/40",
                result !== "idle" &&
                  opt.correct &&
                  "border-emerald-400/50 bg-emerald-500/15 text-emerald-200",
                result === "wrong" &&
                  picked.includes(opt.id) &&
                  !opt.correct &&
                  "border-rose-400/50 bg-rose-500/15 text-rose-200",
                result !== "idle" &&
                  !opt.correct &&
                  !picked.includes(opt.id) &&
                  "border-white/5 bg-white/[0.03] text-slate-500",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {!current.options && result === "idle" && (
        <p className="text-center text-xs text-slate-500">
          Нажми на зону карты (куст / башня / яма / линия)
        </p>
      )}

      {result !== "idle" && (
        <CoachPanel
          title={result === "correct" ? "Верно" : "Ошибка"}
          beat={{
            must:
              result === "correct"
                ? current.explainCorrect
                : current.explainWrong,
            minimap:
              result === "correct"
                ? "Зелёные зоны — правильный ответ. Запомни вход."
                : "Красный — твой клик. Зелёный — куда надо было.",
            why:
              result === "correct"
                ? "Так играют пятёрки: конвертация темпа и вижена."
                : "Цена ошибки — килл, стил объекта или сломанный спайк.",
            mistake:
              result === "correct"
                ? "Не расслабляйся: следующий кейс жёстче."
                : current.explainWrong,
          }}
        />
      )}

      {result !== "idle" && (
        <button
          type="button"
          onClick={() => resetCase((index + 1) % cases.length)}
          className="flex min-h-12 w-full items-center justify-center rounded-xl border border-amber-400/40 bg-amber-400/15 text-sm font-bold text-amber-300"
        >
          Следующий кейс
        </button>
      )}
    </main>
  );
}
