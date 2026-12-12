"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { TacticalLayout } from "@/components/AppShell";
import { BuildWithEmblemsCard } from "@/components/BuildWithEmblemsCard";
import { HeroAvatar, ItemIcon } from "@/components/GameImage";
import { HEROES } from "@/data/heroes";
import { ITEMS, getItem, searchItems } from "@/data/items";
import type { HeroDef } from "@/data/types";
import {
  BOT_SCENARIOS,
  applyCoachSwap,
  buildCombatStats,
  coachVerdict,
  defaultBuildForHero,
  simulateAttack,
  type AttackResult,
  type BotScenarioId,
  type FloatNumber,
} from "@/lib/duelCombat";
import { cn } from "@/lib/utils";

const EMPTY = ["", "", "", "", "", ""];

export default function DuelPage() {
  const [playerHeroId, setPlayerHeroId] = useState(HEROES.find((h) => h.id === "layla")?.id ?? HEROES[0].id);
  const [botHeroId, setBotHeroId] = useState(HEROES.find((h) => h.id === "tigreal")?.id ?? HEROES[1].id);
  const [playerSlots, setPlayerSlots] = useState<string[]>(() =>
    defaultBuildForHero(HEROES.find((h) => h.id === "layla") ?? HEROES[0]),
  );
  const [botSlots, setBotSlots] = useState<string[]>(
    () => BOT_SCENARIOS[0].itemIds,
  );
  const [scenario, setScenario] = useState<BotScenarioId>("phys_armor");
  const [activeSide, setActiveSide] = useState<"player" | "bot">("player");
  const [activeSlot, setActiveSlot] = useState(0);
  const [itemQuery, setItemQuery] = useState("");
  const [botHp, setBotHp] = useState(100);
  const [floats, setFloats] = useState<FloatNumber[]>([]);
  const [shake, setShake] = useState(false);
  const [lastResult, setLastResult] = useState<AttackResult | null>(null);
  const [lastPct, setLastPct] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);

  const playerHero = HEROES.find((h) => h.id === playerHeroId) ?? HEROES[0];
  const botHero = HEROES.find((h) => h.id === botHeroId) ?? HEROES[1];

  const playerStats = useMemo(
    () => buildCombatStats(playerHero, playerSlots),
    [playerHero, playerSlots],
  );
  const botStats = useMemo(
    () => buildCombatStats(botHero, botSlots),
    [botHero, botSlots],
  );

  const botMax = botStats.maxHp;
  const botCurrentHp = Math.round((botHp / 100) * botMax);

  const verdict = useMemo(
    () => coachVerdict(scenario, playerSlots, lastPct),
    [scenario, playerSlots, lastPct],
  );

  const filteredItems = useMemo(
    () => searchItems(itemQuery, "all").slice(0, 36),
    [itemQuery],
  );

  function setScenarioBuild(id: BotScenarioId) {
    const sc = BOT_SCENARIOS.find((s) => s.id === id)!;
    setScenario(id);
    setBotSlots([...sc.itemIds]);
    setBotHp(100);
    setLastResult(null);
    setFloats([]);
    setLastPct(0);
  }

  function loadPlayerBuild() {
    setPlayerSlots(defaultBuildForHero(playerHero));
  }

  function pickHero(hero: HeroDef) {
    if (activeSide === "player") {
      setPlayerHeroId(hero.id);
      setPlayerSlots(defaultBuildForHero(hero));
    } else {
      setBotHeroId(hero.id);
    }
    setPickerOpen(false);
  }

  function setSlot(side: "player" | "bot", index: number, itemId: string) {
    if (side === "player") {
      setPlayerSlots((prev) => {
        const next = [...prev];
        next[index] = itemId;
        return next;
      });
    } else {
      setBotSlots((prev) => {
        const next = [...prev];
        next[index] = itemId;
        return next;
      });
    }
  }

  function runAttack(mode: "aa" | "fullcast" | "dps5") {
    const result = simulateAttack(
      mode,
      playerStats,
      botStats,
      botCurrentHp,
    );
    setLastResult(result);
    setLastPct(result.pctRemoved);
    setFloats(result.hits);
    setShake(true);
    window.setTimeout(() => setShake(false), 420);
    const pct = botMax > 0 ? (result.targetHpAfter / botMax) * 100 : 0;
    setBotHp(Math.max(0, pct));
    window.setTimeout(() => setFloats([]), 1600);
  }

  function applyCoach() {
    setPlayerSlots((prev) =>
      applyCoachSwap(prev, verdict.swapFromId, verdict.swapToId),
    );
  }

  return (
    <main className="page-shell space-y-5" data-tutorial="duel-page">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-400">
          Дуэль-симулятор
        </p>
        <h1 className="section-title mt-1">⚔️ 1 на 1 против Бота</h1>
        <p className="mt-1 text-sm text-slate-400">
          Собери слоты, выбери сценарий брони бота, бей кнопками атаки — тренер
          скажет, что заменить.
        </p>
      </header>

      <TacticalLayout
        left={
          <section className="glass-card space-y-4 p-4" data-tutorial="duel-player">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-amber-200">
                Твой герой
              </h2>
              <button
                type="button"
                onClick={() => {
                  setActiveSide("player");
                  setPickerOpen(true);
                }}
                data-help="Сменить своего героя в дуэли 1v1"
                className="min-h-11 rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 text-xs font-bold text-amber-100"
              >
                Сменить героя
              </button>
            </div>
            <div className="flex items-center gap-3">
              <HeroAvatar
                id={playerHero.id}
                name={playerHero.name}
                size={72}
                role={playerHero.roles[0]}
                selected
              />
              <div>
                <p className="font-display text-lg font-bold text-white">
                  {playerHero.name}
                </p>
                <p className="text-xs text-slate-400">
                  ATK {Math.round(playerStats.physAtk)} · MAG{" "}
                  {Math.round(playerStats.magPower)} · HP {playerStats.maxHp}
                </p>
              </div>
            </div>
            <SlotRow
              slots={playerSlots}
              active={activeSide === "player" ? activeSlot : -1}
              onSelect={(i) => {
                setActiveSide("player");
                setActiveSlot(i);
              }}
              onClear={(i) => setSlot("player", i, "")}
            />
            <button
              type="button"
              onClick={loadPlayerBuild}
              className="min-h-11 w-full rounded-xl border border-cyan-400/40 bg-cyan-400/10 text-sm font-bold text-cyan-100"
            >
              Загрузить сборку
            </button>
            <BuildWithEmblemsCard
              heroId={playerHero.id}
              heroName={playerHero.name}
              compact
            />
          </section>
        }
        right={
          <section className="glass-card space-y-4 p-4" data-tutorial="duel-bot">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold text-rose-200">
                Бот-враг
              </h2>
              <button
                type="button"
                onClick={() => {
                  setActiveSide("bot");
                  setPickerOpen(true);
                }}
                data-help="Сменить героя бота-врага"
                className="min-h-11 rounded-xl border border-rose-400/40 bg-rose-400/10 px-3 text-xs font-bold text-rose-100"
              >
                Сменить бота
              </button>
            </div>
            <div className="relative flex items-center gap-3">
              <motion.div
                animate={shake ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
                transition={{ duration: 0.4 }}
              >
                <HeroAvatar
                  id={botHero.id}
                  name={botHero.name}
                  size={72}
                  role={botHero.roles[0]}
                />
              </motion.div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-bold text-white">
                  {botHero.name}
                </p>
                <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-400 transition-all"
                    style={{ width: `${botHp}%` }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  {botCurrentHp} / {botMax} ХП ({Math.round(botHp)}%)
                </p>
              </div>
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <AnimatePresence>
                  {floats.map((f) => (
                    <motion.span
                      key={f.id}
                      className={cn(
                        "absolute text-xs font-bold",
                        f.kind === "phys" && "text-amber-300",
                        f.kind === "magic" && "text-violet-300",
                        f.kind === "true" && "text-white",
                        f.kind === "heal" && "text-emerald-300",
                      )}
                      style={{ left: `${f.x}%`, top: "20%" }}
                      initial={{ opacity: 0, y: 8, scale: 0.8 }}
                      animate={{ opacity: 1, y: -36, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.9 }}
                    >
                      {f.label}
                    </motion.span>
                  ))}
                </AnimatePresence>
              </div>
            </div>
            <SlotRow
              slots={botSlots}
              active={activeSide === "bot" ? activeSlot : -1}
              onSelect={(i) => {
                setActiveSide("bot");
                setActiveSlot(i);
              }}
              onClear={(i) => setSlot("bot", i, "")}
            />
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Сценарий боя
              </p>
              {BOT_SCENARIOS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setScenarioBuild(s.id)}
                  className={cn(
                    "min-h-11 w-full rounded-xl border px-3 text-left text-xs font-semibold",
                    scenario === s.id
                      ? "border-amber-400/50 bg-amber-400/15 text-amber-50"
                      : "border-white/10 bg-white/5 text-slate-300",
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </section>
        }
      />

      <section className="glass-card space-y-3 p-4" data-tutorial="duel-attacks">
        <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
          Атака
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          <AttackBtn label="Автоатака" onClick={() => runAttack("aa")} />
          <AttackBtn
            label="Полный прокаст (1+2+Ульт)"
            onClick={() => runAttack("fullcast")}
          />
          <AttackBtn
            label="Бой за 5 секунд (DPS)"
            onClick={() => runAttack("dps5")}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setBotHp(100)}
            className="min-h-11 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-semibold text-slate-200"
          >
            Сбросить ХП бота
          </button>
        </div>
        {lastResult ? (
          <p className="text-sm text-slate-300">{lastResult.summary}</p>
        ) : null}
      </section>

      <section className="glass-card space-y-3 border-amber-400/20 p-4" data-tutorial="duel-coach">
        <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
          Вердикт тренера
        </p>
        <p
          className={cn(
            "font-display text-base font-bold",
            verdict.impact === "strong" && "text-emerald-300",
            verdict.impact === "ok" && "text-amber-200",
            verdict.impact === "weak" && "text-rose-300",
          )}
        >
          {verdict.headline}
        </p>
        <ul className="space-y-2">
          {verdict.tips.map((t) => (
            <li key={t} className="flex gap-2 text-sm text-slate-200">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
        {verdict.botWarn ? (
          <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-100">
            ⚠️ Респек бота: {verdict.botWarn}
          </p>
        ) : null}
        <button
          type="button"
          disabled={!verdict.swapToId}
          onClick={applyCoach}
          className="min-h-12 w-full rounded-xl border border-amber-400/50 bg-amber-400/20 text-sm font-bold text-amber-50 disabled:opacity-40"
        >
          ⚡ Пересобраться по совету тренера в 1 клик
          {verdict.swapLabel ? ` (${verdict.swapLabel})` : ""}
        </button>
      </section>

      <section className="glass-card space-y-3 p-4">
        <label className="block">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Предметы в слот ({activeSide === "player" ? "ты" : "бот"} #{activeSlot + 1})
          </span>
          <input
            value={itemQuery}
            onChange={(e) => setItemQuery(e.target.value)}
            placeholder="Поиск предмета…"
            className="mt-2 min-h-11 w-full rounded-xl border border-white/10 bg-black/30 px-3 text-sm text-white outline-none focus:border-cyan-400/50"
          />
        </label>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
          {filteredItems.map((item) => (
            <button
              key={item.id}
              type="button"
              title={item.name}
              onClick={() =>
                setSlot(activeSide, activeSlot, item.id)
              }
              className="carbon-slot flex flex-col items-center gap-1 rounded-xl border border-white/10 p-2 hover:border-cyan-400/40"
            >
              <ItemIcon id={item.id} name={item.name} size={40} />
              <span className="line-clamp-2 text-[9px] text-slate-300">
                {item.name}
              </span>
            </button>
          ))}
        </div>
        <p className="text-[11px] text-slate-500">
          Всего артефактов в базе: {ITEMS.length}
        </p>
      </section>

      {pickerOpen ? (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-3 sm:items-center">
          <div className="max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0B1220] p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-display font-bold text-white">
                Выбери героя ({activeSide === "player" ? "ты" : "бот"})
              </p>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="min-h-11 rounded-xl border border-white/15 px-4 text-sm"
              >
                Закрыть
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {HEROES.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => pickHero(h)}
                  className="flex flex-col items-center gap-1 rounded-xl border border-white/10 p-2 hover:border-amber-400/40"
                >
                  <HeroAvatar id={h.id} name={h.name} size={52} role={h.roles[0]} />
                  <span className="truncate text-[10px] text-slate-200">
                    {h.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function SlotRow({
  slots,
  active,
  onSelect,
  onClear,
}: {
  slots: string[];
  active: number;
  onSelect: (i: number) => void;
  onClear: (i: number) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-1.5">
      {slots.map((id, i) => {
        const item = id ? getItem(id) : undefined;
        return (
          <button
            key={`${i}-${id}`}
            type="button"
            onClick={() => onSelect(i)}
            onDoubleClick={() => onClear(i)}
            data-help={`Слот сборки ${i + 1}${item ? `: ${item.name}` : " (пусто)"}`}
            className={cn(
              "item-tap-card carbon-slot flex min-h-11 min-w-11 aspect-square items-center justify-center rounded-xl border p-1",
              active === i
                ? "border-amber-400/60 slot-selected"
                : "border-white/10",
            )}
            title={item?.name ?? "Пустой слот"}
          >
            {item ? (
              <ItemIcon id={item.id} name={item.name} size={36} />
            ) : (
              <span className="text-[10px] text-slate-600">{i + 1}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function AttackBtn({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-help={`Атака в симуляторе: ${label}`}
      data-action="duel-attack"
      className="min-h-12 rounded-xl border border-rose-400/40 bg-rose-500/15 text-sm font-bold text-rose-50 transition hover:bg-rose-500/25"
    >
      {label}
    </button>
  );
}
