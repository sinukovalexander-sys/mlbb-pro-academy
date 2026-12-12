"use client";

import { useMemo, useState } from "react";
import { TacticalLayout } from "@/components/AppShell";
import { ItemDetailModal } from "@/components/DetailModal";
import { ItemIcon } from "@/components/GameImage";
import { RolePicker } from "@/components/RolePicker";
import {
  ITEMS,
  THREATS,
  estimateTtl,
  getItem,
} from "@/data/items";
import type { ItemDef, RoleId, ThreatId } from "@/data/types";
import { cn } from "@/lib/utils";

const EMPTY = ["", "", "", "", "", ""];

export default function ItemsPage() {
  const [role, setRole] = useState<RoleId>("gold");
  const [threatId, setThreatId] = useState<ThreatId>("crit");
  const [slots, setSlots] = useState<string[]>([...EMPTY]);
  const [activeSlot, setActiveSlot] = useState(0);
  const [modalItem, setModalItem] = useState<ItemDef | null>(null);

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

  function pickItem(itemId: string) {
    setSlot(activeSlot, itemId);
    const item = getItem(itemId);
    if (item) setModalItem(item);
  }

  function clearSlot(index: number) {
    setSlot(index, "");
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
          Выбери угрозу врага и свою роль. Собери слоты — смотри время жизни под
          фокусом.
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
                  ? "slot-selected border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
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

      <TacticalLayout
        left={
          <>
            <section className="glass-card grid grid-cols-3 gap-3 p-4 sm:grid-cols-6">
              {slots.map((id, i) => {
                const item = getItem(id);
                const active = activeSlot === i;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveSlot(i)}
                    onDoubleClick={() => clearSlot(i)}
                    className={cn(
                      "carbon-slot flex min-h-[5.5rem] flex-col items-center justify-center gap-1 rounded-xl border p-2 transition",
                      active
                        ? "slot-selected border-amber-400/60"
                        : "border-white/10 hover:border-blue-400/40",
                    )}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Слот {i + 1}
                    </span>
                    {item ? (
                      <>
                        <ItemIcon
                          id={item.id}
                          name={item.name}
                          size={48}
                          selected={active}
                        />
                        <span className="line-clamp-2 text-center text-[10px] font-semibold text-slate-200">
                          {item.name}
                        </span>
                      </>
                    ) : (
                      <span className="text-xs text-slate-600">пусто</span>
                    )}
                  </button>
                );
              })}
            </section>
            <p className="text-[11px] text-slate-500">
              Тап по слоту → выбери предмет в сетке. Двойной тап по слоту —
              очистить.
            </p>

            <section>
              <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                Сетка предметов
              </h2>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                {ITEMS.map((item) => {
                  const inBuild = slots.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => pickItem(item.id)}
                      className={cn(
                        "carbon-slot flex flex-col items-center gap-1 rounded-xl border p-2 transition",
                        inBuild
                          ? "border-emerald-400/40 bg-emerald-500/10"
                          : "border-white/10 hover:border-amber-400/40",
                      )}
                    >
                      <ItemIcon
                        id={item.id}
                        name={item.name}
                        size={56}
                        selected={inBuild}
                      />
                      <span className="line-clamp-2 text-center text-[10px] font-semibold text-slate-300">
                        {item.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        }
        right={
          <>
            <section className="glass-card grid grid-cols-2 gap-3 p-4 text-center sm:grid-cols-3 lg:grid-cols-2">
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
              Оценка грубая (учебная). Роль влияет на приоритет слотов, не на
              формулу напрямую.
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
                  <button
                    key={id}
                    type="button"
                    onClick={() => setModalItem(item)}
                    className="glass-card block w-full space-y-2 p-4 text-left transition hover:border-amber-400/30"
                  >
                    <div className="flex items-center gap-3">
                      <ItemIcon id={item.id} name={item.name} size={40} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-semibold text-amber-300">
                            {item.name}
                          </h3>
                          <span className="text-xs text-slate-500">
                            {item.cost} зол.
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-slate-300">
                      <span className="font-bold text-blue-300">Почему: </span>
                      {item.why}
                    </p>
                  </button>
                );
              })}
            </section>
          </>
        }
      />

      <ItemDetailModal item={modalItem} onClose={() => setModalItem(null)} />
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
