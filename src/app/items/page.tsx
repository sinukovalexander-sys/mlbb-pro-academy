"use client";

import { useMemo, useState } from "react";
import { RolePicker } from "@/components/RolePicker";
import {
  ITEMS,
  THREATS,
  estimateTtl,
  getItem,
} from "@/data/items";
import type { RoleId, ThreatId } from "@/data/types";
import { cn } from "@/lib/utils";

const EMPTY = ["", "", "", "", "", ""];

export default function ItemsPage() {
  const [role, setRole] = useState<RoleId>("gold");
  const [threatId, setThreatId] = useState<ThreatId>("crit");
  const [slots, setSlots] = useState<string[]>([...EMPTY]);

  const threat = THREATS.find((t) => t.id === threatId)!;

  const stats = useMemo(() => {
    const equipped = slots.map((id) => getItem(id)).filter(Boolean);
    const hp = 2500 + equipped.reduce((s, i) => s + (i?.hp ?? 0), 0);
    const physDef = 20 + equipped.reduce((s, i) => s + (i?.physDef ?? 0), 0);
    const magDef = 10 + equipped.reduce((s, i) => s + (i?.magDef ?? 0), 0);
    const critRed = equipped.reduce((s, i) => s + (i?.critRed ?? 0), 0);
    const antiheal = equipped.reduce((s, i) => s + (i?.antiheal ?? 0), 0);
    const hasWon = slots.includes("won");
    const ttl = estimateTtl(
      hp,
      physDef,
      magDef,
      critRed,
      antiheal,
      threat,
      hasWon,
    );
    return { hp, physDef, magDef, critRed, antiheal, ttl, hasWon };
  }, [slots, threat]);

  function setSlot(index: number, itemId: string) {
    setSlots((prev) => {
      const next = [...prev];
      next[index] = itemId;
      return next;
    });
  }

  function loadRecommended() {
    const ids = threat.recommendedItemIds.slice(0, 6);
    const next = [...EMPTY];
    ids.forEach((id, i) => {
      next[i] = id;
    });
    setSlots(next);
  }

  return (
    <main className="page-shell space-y-5">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
          Секция 3
        </p>
        <h1 className="section-title mt-1">Предметы и контрбай</h1>
        <p className="mt-1 text-sm text-slate-400">
          Выбери угрозу врага и свою роль. Собери слоты — смотри время жизни под фокусом.
        </p>
      </header>

      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          Твоя роль
        </p>
        <RolePicker value={role} onChange={setRole} />
      </div>

      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          Угроза врага
        </p>
        <div className="flex flex-wrap gap-2">
          {THREATS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setThreatId(t.id)}
              className={cn(
                "min-h-11 rounded-xl border px-3 text-xs font-semibold",
                threatId === t.id
                  ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                  : "border-white/10 bg-white/5 text-slate-400",
              )}
            >
              {t.name}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-slate-400">{threat.description}</p>
      </div>

      <button
        type="button"
        onClick={loadRecommended}
        className="min-h-11 w-full rounded-xl border border-blue-400/40 bg-blue-500/10 text-sm font-bold text-blue-200"
      >
        Загрузить рекомендованный набор
      </button>

      <section className="glass-card grid grid-cols-2 gap-3 p-4 sm:grid-cols-3">
        {slots.map((id, i) => (
          <label key={i} className="block text-xs">
            <span className="mb-1 block text-slate-500">Слот {i + 1}</span>
            <select
              value={id}
              onChange={(e) => setSlot(i, e.target.value)}
              className="min-h-11 w-full rounded-lg border border-white/10 bg-[#0B1220] px-2 text-sm text-slate-100"
            >
              <option value="">— пусто —</option>
              {ITEMS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        ))}
      </section>

      <section className="glass-card grid grid-cols-2 gap-3 p-4 text-center sm:grid-cols-3">
        <Stat label="ХП" value={String(stats.hp)} />
        <Stat label="Физ. деф" value={String(stats.physDef)} />
        <Stat label="Маг. деф" value={String(stats.magDef)} />
        <Stat label="Срез крита %" value={String(stats.critRed)} />
        <Stat label="Антихил %" value={String(stats.antiheal)} />
        <Stat
          label="Время жизни под фокусом"
          value={`${stats.ttl}с`}
          highlight
        />
      </section>
      <p className="text-center text-[11px] text-slate-500">
        Оценка грубая (учебная). Роль влияет на приоритет слотов, не на формулу
        напрямую.
        {stats.hasWon ? " Ветер природы учтён как окно иммуна." : ""}
      </p>

      <section className="space-y-3">
        <h2 className="font-display text-base font-bold text-white">
          Почему эти предметы
        </h2>
        {threat.recommendedItemIds.map((id) => {
          const item = getItem(id);
          if (!item) return null;
          return (
            <article key={id} className="glass-card space-y-2 p-4">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-semibold text-amber-300">{item.name}</h3>
                <span className="text-xs text-slate-500">{item.cost} зол.</span>
              </div>
              <p className="text-sm text-slate-300">
                <span className="font-bold text-blue-300">Почему: </span>
                {item.why}
              </p>
              <p className="text-sm text-slate-300">
                <span className="font-bold text-emerald-300">Когда: </span>
                {item.when}
              </p>
              <p className="text-sm text-rose-200/90">
                <span className="font-bold">Не бери альтернативу вслепую: </span>
                {item.whyNotAlt}
              </p>
            </article>
          );
        })}
      </section>
    </main>
  );
}

function Stat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-white/10 bg-white/5 px-2 py-3",
        highlight && "border-amber-400/40 bg-amber-400/10",
      )}
    >
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p
        className={cn(
          "mt-1 font-display text-xl font-bold",
          highlight ? "text-amber-300" : "text-white",
        )}
      >
        {value}
      </p>
    </div>
  );
}
