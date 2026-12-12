"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BuildWithEmblemsCard } from "@/components/BuildWithEmblemsCard";
import { TacticalMap } from "@/components/TacticalMap";
import { HeroAvatar, ItemIcon } from "@/components/GameImage";
import { heroesByRole } from "@/data/heroes";
import {
  ROLE_COURSE_BUTTONS,
  ROLE_COURSES,
  type RoleCourseDef,
} from "@/data/roleCourse";
import type { MapPoint, RoleId } from "@/data/types";
import { cn } from "@/lib/utils";

type Stage = 1 | 2 | 3 | 4 | 5;

export function RoleHardCourse() {
  const [role, setRole] = useState<RoleId | null>(null);
  const [stage, setStage] = useState<Stage>(1);
  const [cpIndex, setCpIndex] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [highlightIds, setHighlightIds] = useState<string[]>([]);
  const [coachMsg, setCoachMsg] = useState<string | null>(null);
  const [coachTone, setCoachTone] = useState<"ok" | "bad">("ok");
  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({});
  const [progress, setProgress] = useState(0);
  const [mapDone, setMapDone] = useState(false);

  const course = role ? ROLE_COURSES[role] : null;
  const roleHeroes = useMemo(
    () => (role ? heroesByRole(role) : []),
    [role],
  );
  const topPicks = roleHeroes.filter((h) => h.tier === "S+" || h.tier === "S");
  const rest = roleHeroes.filter((h) => h.tier !== "S+" && h.tier !== "S");

  function selectRole(id: RoleId) {
    setRole(id);
    setStage(1);
    setCpIndex(0);
    setWrongIds([]);
    setHighlightIds([]);
    setCoachMsg(null);
    setExamAnswers({});
    setProgress(8);
    setMapDone(false);
  }

  function goStage(s: Stage) {
    setStage(s);
    setProgress((p) => Math.max(p, s * 18));
    if (s === 2 && !mapDone) {
      setCpIndex(0);
      setWrongIds([]);
      setHighlightIds([]);
      setCoachMsg("Кликай точку на карте. Угадайки нет — только правильный чекпоинт.");
      setCoachTone("ok");
    }
  }

  function onZoneClick(zone: MapPoint) {
    if (!course || stage !== 2) return;
    const cp = course.checkpoints[cpIndex];
    if (!cp) return;
    if (zone.id === cp.correctZoneId) {
      setWrongIds([]);
      setHighlightIds([cp.correctZoneId]);
      setCoachMsg(cp.coachOk);
      setCoachTone("ok");
      setProgress((p) => Math.min(92, p + 6));
      window.setTimeout(() => {
        if (cpIndex < course.checkpoints.length - 1) {
          setCpIndex((i) => i + 1);
          setHighlightIds([]);
          setCoachMsg(
            `Следующий тайминг ${course.checkpoints[cpIndex + 1].clock}: ${course.checkpoints[cpIndex + 1].label}. Кликай карту.`,
          );
        } else {
          setMapDone(true);
          setCoachMsg("Маршрут 0:00→8:00+ закрыт. Этап 3 — закуп.");
          setProgress((p) => Math.max(p, 45));
        }
      }, 700);
    } else {
      setWrongIds([zone.id]);
      setHighlightIds([]);
      setCoachMsg(cp.coachBad);
      setCoachTone("bad");
    }
  }

  function finishExam() {
    if (!course) return;
    const ok = course.examQuestions.every(
      (q) =>
        examAnswers[q.id] &&
        q.options.find((o) => o.id === examAnswers[q.id])?.correct,
    );
    if (ok) {
      setProgress(100);
      setCoachMsg("ЭКЗАМЕН СДАН. 100%. Теперь в рейтинге без отмазок.");
      setCoachTone("ok");
    } else {
      setCoachMsg("ЭКЗАМЕН ПРОВАЛЕН. Перечитай ошибки роли и сдай снова.");
      setCoachTone("bad");
      setProgress((p) => Math.min(p, 88));
    }
  }

  return (
    <section className="relative overflow-hidden rounded-3xl border border-cyan-400/25 bg-[#0B1220]/90 p-4 shadow-[0_0_40px_rgba(34,211,238,0.12)] sm:p-6">
      <div className="pointer-events-none absolute inset-0 neon-grid opacity-25" />
      <div className="relative">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
          Жёсткий про-курс
        </p>
        <h2 className="mt-2 font-display text-xl font-bold text-white sm:text-2xl">
          🎓 Научиться играть на роли (Жёсткий про-курс + Симулятор карты
          0–100%)
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-400">
          Выбери роль → пул героев → кликай чекпоинты на Земле Рассвета → закуп →
          ошибки → экзамен до 100%.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {ROLE_COURSE_BUTTONS.map((b) => (
            <button
              key={b.roleId}
              type="button"
              onClick={() => selectRole(b.roleId)}
              className={cn(
                "min-h-12 rounded-xl border px-4 text-sm font-bold transition",
                role === b.roleId
                  ? "border-amber-400/60 bg-amber-400/15 text-amber-200"
                  : "border-white/15 bg-white/5 text-slate-200 hover:border-cyan-400/40",
              )}
            >
              {b.label}
            </button>
          ))}
        </div>

        {role && course ? (
          <div className="mt-5 space-y-4">
            <ProgressBar value={progress} />
            <StageTabs stage={stage} onChange={goStage} />

            <AnimatePresence mode="wait">
              <motion.div
                key={`${role}-${stage}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
              >
                {stage === 1 ? (
                  <StageHeroPool
                    course={course}
                    topPicks={topPicks}
                    rest={rest}
                    onNext={() => goStage(2)}
                  />
                ) : null}
                {stage === 2 ? (
                  <StageMapSim
                    course={course}
                    cpIndex={cpIndex}
                    wrongIds={wrongIds}
                    highlightIds={highlightIds}
                    coachMsg={coachMsg}
                    coachTone={coachTone}
                    onZoneClick={onZoneClick}
                    mapDone={mapDone}
                    onNext={() => goStage(3)}
                  />
                ) : null}
                {stage === 3 ? (
                  <StageBuy
                    course={course}
                    onNext={() => goStage(4)}
                    sampleHeroId={topPicks[0]?.id || roleHeroes[0]?.id}
                    sampleHeroName={topPicks[0]?.name || roleHeroes[0]?.name}
                  />
                ) : null}
                {stage === 4 ? (
                  <StageMistakes course={course} onNext={() => goStage(5)} />
                ) : null}
                {stage === 5 ? (
                  <StageExam
                    course={course}
                    examAnswers={examAnswers}
                    setExamAnswers={setExamAnswers}
                    onFinish={finishExam}
                    progress={progress}
                    coachMsg={coachMsg}
                    coachTone={coachTone}
                  />
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>
        ) : (
          <p className="mt-6 text-sm text-slate-500">
            Нажми роль выше — курс и симулятор откроются здесь.
          </p>
        )}
      </div>
    </section>
  );
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-[11px] font-semibold text-slate-400">
        <span>Прогресс курса</span>
        <span className="text-cyan-300">{value}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-amber-400 via-cyan-400 to-emerald-400"
          animate={{ width: `${value}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </div>
    </div>
  );
}

function StageTabs({
  stage,
  onChange,
}: {
  stage: Stage;
  onChange: (s: Stage) => void;
}) {
  const tabs: { id: Stage; label: string }[] = [
    { id: 1, label: "1. Пул / драфт" },
    { id: 2, label: "2. Карта" },
    { id: 3, label: "3. Закуп" },
    { id: 4, label: "4. Ошибки" },
    { id: 5, label: "5. Экзамен" },
  ];
  return (
    <div className="phone-tabs-scroll flex gap-1.5 overflow-x-auto pb-1">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={stage === t.id}
          onClick={() => onChange(t.id)}
          data-help={`Этап курса: ${t.label}`}
          className={cn(
            "tap-target min-h-11 shrink-0 rounded-lg border px-3 text-[11px] font-semibold",
            stage === t.id
              ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-100"
              : "border-white/10 bg-white/5 text-slate-400",
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function StageHeroPool({
  course,
  topPicks,
  rest,
  onNext,
}: {
  course: RoleCourseDef;
  topPicks: { id: string; name: string; tier: string; roles: RoleId[] }[];
  rest: { id: string; name: string; tier: string; roles: RoleId[] }[];
  onNext: () => void;
}) {
  const [picked, setPicked] = useState<{
    id: string;
    name: string;
  } | null>(null);

  return (
    <div className="space-y-4">
      <h3 className="font-display text-lg font-bold text-white">
        Этап 1: Пул героев и драфт · {course.emoji} {course.title}
      </h3>
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-300">
          🔥 Лучшие пики (S+/S)
        </p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
          {topPicks.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => setPicked({ id: h.id, name: h.name })}
              className={cn(
                "carbon-slot flex flex-col items-center gap-1 rounded-xl border p-2 transition",
                picked?.id === h.id
                  ? "border-amber-400/60 bg-amber-400/10"
                  : "border-amber-400/30 hover:border-amber-400/50",
              )}
            >
              <HeroAvatar
                id={h.id}
                name={h.name}
                size={68}
                role={h.roles[0]}
                selected={picked?.id === h.id}
              />
              <span className="truncate text-[10px] font-semibold text-slate-200">
                {h.name}
              </span>
              <span className="text-[9px] font-bold text-amber-300">{h.tier}</span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          Остальные герои линии
        </p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
          {rest.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => setPicked({ id: h.id, name: h.name })}
              className={cn(
                "carbon-slot flex flex-col items-center gap-1 rounded-xl border p-2 transition",
                picked?.id === h.id
                  ? "border-cyan-400/50 bg-cyan-500/10"
                  : "border-white/10 hover:border-cyan-400/40",
              )}
            >
              <HeroAvatar
                id={h.id}
                name={h.name}
                size={64}
                role={h.roles[0]}
                selected={picked?.id === h.id}
              />
              <span className="truncate text-[10px] text-slate-300">{h.name}</span>
              <span className="text-[9px] text-slate-500">{h.tier}</span>
            </button>
          ))}
        </div>
      </div>
      {picked ? (
        <BuildWithEmblemsCard heroId={picked.id} heroName={picked.name} />
      ) : (
        <p className="text-sm text-slate-500">
          Тапни героя — сборка 6 предметов + эмблема + таланты.
        </p>
      )}
      <button
        type="button"
        onClick={onNext}
        className="min-h-12 rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-5 text-sm font-bold text-cyan-100"
      >
        Далее: живой симулятор карты →
      </button>
    </div>
  );
}

function StageMapSim({
  course,
  cpIndex,
  wrongIds,
  highlightIds,
  coachMsg,
  coachTone,
  onZoneClick,
  mapDone,
  onNext,
}: {
  course: RoleCourseDef;
  cpIndex: number;
  wrongIds: string[];
  highlightIds: string[];
  coachMsg: string | null;
  coachTone: "ok" | "bad";
  onZoneClick: (z: MapPoint) => void;
  mapDone: boolean;
  onNext: () => void;
}) {
  const cp = course.checkpoints[cpIndex];

  return (
    <div className="space-y-3" data-tutorial="map-timing">
      <h3 className="font-display text-lg font-bold text-white">
        Этап 2: Живой симулятор карты 0:00–8:00+
      </h3>
      <p className="text-sm text-slate-400">
        Чекпоинт {Math.min(cpIndex + 1, course.checkpoints.length)}/
        {course.checkpoints.length}:{" "}
        <span className="font-semibold text-cyan-200">
          {cp?.clock} · {cp?.label}
        </span>
        . Кликай ТОЛЬКО правильную точку на карте.
      </p>
      <TacticalMap
        interactive
        chips={cp?.chips ?? []}
        highlightIds={highlightIds}
        wrongIds={wrongIds}
        onZoneClick={onZoneClick}
        className="aspect-square w-full max-w-xl"
      />
      {coachMsg ? (
        <div
          className={cn(
            "rounded-xl border p-3 text-sm font-medium",
            coachTone === "ok"
              ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100"
              : "border-rose-400/50 bg-rose-500/15 text-rose-100",
          )}
        >
          {coachTone === "bad" ? "⛔ КОУЧ: " : "✅ "}
          {coachMsg}
        </div>
      ) : null}
      {cp?.routeHint ? (
        <p className="text-xs text-amber-200/80">Маршрут: {cp.routeHint}</p>
      ) : null}
      <button
        type="button"
        onClick={onNext}
        disabled={!mapDone}
        className="min-h-12 rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-5 text-sm font-bold text-cyan-100 disabled:opacity-40"
      >
        Далее: железная логика закупа →
      </button>
    </div>
  );
}

function StageBuy({
  course,
  onNext,
  sampleHeroId,
  sampleHeroName,
}: {
  course: RoleCourseDef;
  onNext: () => void;
  sampleHeroId?: string;
  sampleHeroName?: string;
}) {
  return (
    <div className="space-y-4">
      <h3 className="font-display text-lg font-bold text-white">
        Этап 3: Железная логика закупа
      </h3>
      <div className="grid gap-3 sm:grid-cols-3">
        {course.buy.map((b) => (
          <article key={b.slot} className="glass-card space-y-2 p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Слот {b.slot}
            </p>
            <div className="flex items-center gap-3">
              <ItemIcon id={b.itemId} name={b.itemName} size={48} selected />
              <p className="text-sm font-semibold text-white">{b.itemName}</p>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">{b.why}</p>
          </article>
        ))}
      </div>
      {sampleHeroId ? (
        <BuildWithEmblemsCard
          heroId={sampleHeroId}
          heroName={sampleHeroName}
        />
      ) : null}
      <button
        type="button"
        onClick={onNext}
        className="min-h-12 rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-5 text-sm font-bold text-cyan-100"
      >
        Далее: смертельные ошибки →
      </button>
    </div>
  );
}

function StageMistakes({
  course,
  onNext,
}: {
  course: RoleCourseDef;
  onNext: () => void;
}) {
  return (
    <div className="space-y-4">
      <h3 className="font-display text-lg font-bold text-white">
        Этап 4: Смертельные ошибки роли
      </h3>
      <ul className="space-y-2">
        {course.mistakes.map((m) => (
          <li
            key={m}
            className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-50"
          >
            ☠ {m}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onNext}
        className="min-h-12 rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-5 text-sm font-bold text-cyan-100"
      >
        Далее: финальный экзамен →
      </button>
    </div>
  );
}

function StageExam({
  course,
  examAnswers,
  setExamAnswers,
  onFinish,
  progress,
  coachMsg,
  coachTone,
}: {
  course: RoleCourseDef;
  examAnswers: Record<string, string>;
  setExamAnswers: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  onFinish: () => void;
  progress: number;
  coachMsg: string | null;
  coachTone: "ok" | "bad";
}) {
  return (
    <div className="space-y-4">
      <h3 className="font-display text-lg font-bold text-white">
        Этап 5: Финальный экзамен + прогресс до 100%
      </h3>
      {course.examQuestions.map((q) => (
        <article key={q.id} className="glass-card space-y-2 p-4">
          <p className="text-sm font-semibold text-white">{q.q}</p>
          <div className="space-y-1.5">
            {q.options.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() =>
                  setExamAnswers((prev) => ({ ...prev, [q.id]: o.id }))
                }
                className={cn(
                  "flex min-h-11 w-full items-center rounded-lg border px-3 text-left text-xs font-medium",
                  examAnswers[q.id] === o.id
                    ? "border-amber-400/50 bg-amber-400/15 text-amber-100"
                    : "border-white/10 bg-white/5 text-slate-300",
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
        </article>
      ))}
      <button
        type="button"
        onClick={onFinish}
        className="min-h-12 rounded-xl border border-amber-400/50 bg-amber-400/15 px-5 text-sm font-bold text-amber-100"
      >
        Сдать экзамен
      </button>
      {coachMsg && progress >= 88 ? (
        <div
          className={cn(
            "rounded-xl border p-3 text-sm font-semibold",
            coachTone === "ok"
              ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100"
              : "border-rose-400/50 bg-rose-500/15 text-rose-100",
          )}
        >
          {coachMsg}
        </div>
      ) : null}
      {progress === 100 ? (
        <p className="font-display text-lg font-bold text-emerald-300">
          100% · Роль {course.title} закрыта
        </p>
      ) : null}
    </div>
  );
}
