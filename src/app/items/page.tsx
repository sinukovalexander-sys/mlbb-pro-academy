"use client";

import { useMemo, useState } from "react";
import { TacticalLayout } from "@/components/AppShell";
import { BuildWithEmblemsCard } from "@/components/BuildWithEmblemsCard";
import { ItemDetailModal } from "@/components/DetailModal";
import { HeroAlphabetPicker } from "@/components/HeroAlphabetPicker";
import { ItemIcon } from "@/components/GameImage";
import { RolePicker } from "@/components/RolePicker";
import { getHeroBuild } from "@/data/emblems";
import { HEROES, heroesByRole } from "@/data/heroes";
import {
  ITEM_CATEGORIES,
  ITEMS,
  THREATS,
  estimateTtl,
  getItem,
  searchItems,
} from "@/data/items";
import type { HeroDef, ItemCategory, ItemDef, RoleId, ThreatId } from "@/data/types";
import { cn } from "@/lib/utils";

const EMPTY = ["", "", "", "", "", ""];

type PageMode = "encyclopedia" | "counter";

function bootsFirst(ids: string[]): string[] {
  const boots = ids.filter((id) => {
    const it = getItem(id);
    return it?.category === "boots" || id.includes("boot") || id.includes("retri");
  });
  const rest = ids.filter((id) => !boots.includes(id));
  return [...boots, ...rest].slice(0, 6);
}

export default function ItemsPage() {
  const [mode, setMode] = useState<PageMode>("encyclopedia");
  const [category, setCategory] = useState<ItemCategory | "all">("all");
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<RoleId>("gold");
  const [threatId, setThreatId] = useState<ThreatId>("crit");
  const [slots, setSlots] = useState<string[]>([...EMPTY]);
  const [activeSlot, setActiveSlot] = useState(0);
  const [modalItem, setModalItem] = useState<ItemDef | null>(null);
  const [selectedHero, setSelectedHero] = useState<HeroDef | null>(
    () => heroesByRole("gold")[0] || HEROES[0] || null,
  );

  const threat = THREATS.find((t) => t.id === threatId)!;
  const heroBuild = selectedHero ? getHeroBuild(selectedHero.id) : null;

  const filtered = useMemo(
    () => searchItems(query, category),
    [query, category],
  );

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

  function pickForBuild(itemId: string) {
    setSlot(activeSlot, itemId);
    const item = getItem(itemId);
    if (item) setModalItem(item);
  }

  function openItem(item: ItemDef) {
    setModalItem(item);
  }

  function clearSlot(index: number) {
    setSlot(index, "");
  }

  function applyHeroBuild(hero: HeroDef) {
    setSelectedHero(hero);
    if (hero.roles[0]) setRole(hero.roles[0]);
    const build = getHeroBuild(hero.id);
    const ids = build?.primary.itemIds?.length
      ? bootsFirst(build.primary.itemIds)
      : threat.recommendedItemIds.slice(0, 6);
    const next = [...EMPTY];
    ids.forEach((id, i) => {
      next[i] = id;
    });
    setSlots(next);
    setActiveSlot(0);
  }

  function loadRecommended() {
    if (selectedHero) {
      applyHeroBuild(selectedHero);
      return;
    }
    const ids = threat.recommendedItemIds.slice(0, 6);
    const next = [...EMPTY];
    ids.forEach((id, i) => {
      next[i] = id;
    });
    setSlots(next);
  }

  function highlightName(name: string) {
    const q = query.trim();
    if (!q) return name;
    const idx = name.toLowerCase().indexOf(q.toLowerCase());
    if (idx < 0) return name;
    return (
      <>
        {name.slice(0, idx)}
        <mark className="rounded bg-amber-400/30 px-0.5 text-amber-100">
          {name.slice(idx, idx + q.length)}
        </mark>
        {name.slice(idx + q.length)}
      </>
    );
  }

  return (
    <main className="page-shell space-y-5">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
          Секция 3
        </p>
        <h1 className="section-title mt-1">Предметы</h1>
        <p className="mt-1 text-sm text-slate-400">
          Энциклопедия финальных артефактов, сапог и благословений — с коуч-карточками.
          Или собери 6 слотов против пика врагов.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode("encyclopedia")}
          data-help="Энциклопедия предметов"
          className={cn(
            "tap-target min-h-11 rounded-xl border px-4 text-sm font-bold",
            mode === "encyclopedia"
              ? "border-amber-400/50 bg-amber-500/15 text-amber-100"
              : "border-white/10 bg-white/5 text-slate-400",
          )}
        >
          Энциклопедия
        </button>
        <button
          type="button"
          onClick={() => setMode("counter")}
          data-help="Конструктор 6 слотов против угрозы"
          className={cn(
            "tap-target min-h-11 rounded-xl border px-4 text-sm font-bold",
            mode === "counter"
              ? "border-blue-400/50 bg-blue-500/15 text-blue-100"
              : "border-white/10 bg-white/5 text-slate-400",
          )}
        >
          Подобрать 6 слотов против пика врагов
        </button>
      </div>

      {mode === "encyclopedia" ? (
        <>
          <div className="space-y-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Поиск по имени или проблеме
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="хил, криты, маг, антихил, сапоги…"
                className="min-h-11 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white placeholder:text-slate-600 outline-none focus:border-amber-400/40"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              {ITEM_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={cn(
                    "min-h-11 rounded-xl border px-3 text-xs font-semibold",
                    category === c.id
                      ? "slot-selected border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                      : "border-white/10 bg-white/5 text-slate-400",
                  )}
                >
                  {c.label}
                  {c.id !== "all"
                    ? ` (${ITEMS.filter((i) => i.category === c.id).length})`
                    : ` (${ITEMS.length})`}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              Найдено: {filtered.length}. Тап по карточке — разбор коуча.
            </p>
          </div>

          <section className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openItem(item)}
                className="carbon-slot flex flex-col items-center gap-2 rounded-xl border border-white/10 p-3 text-left transition hover:border-amber-400/40"
              >
                <ItemIcon id={item.id} name={item.name} size={64} />
                <span className="line-clamp-2 w-full text-center text-[11px] font-semibold text-slate-200">
                  {highlightName(item.name)}
                </span>
                <span className="text-[10px] text-slate-500">
                  {item.cost > 0 ? `${item.cost} зол.` : "благословение"}
                </span>
              </button>
            ))}
          </section>
          {filtered.length === 0 ? (
            <p className="text-center text-sm text-slate-500">
              Ничего не найдено. Попробуй «хил», «криты» или «маг».
            </p>
          ) : null}
        </>
      ) : (
        <>
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              Твоя роль (фильтр пула)
            </p>
            <RolePicker
              value={role}
              onChange={(r) => {
                setRole(r);
              }}
            />
          </div>

          <section className="glass-card space-y-3 p-4">
            <h2 className="font-display text-base font-bold text-white">
              Выбери героя — сразу 6 слотов + эмблема
            </h2>
            <p className="text-sm text-slate-400">
              А–Я по русскому имени, поиск, все {HEROES.length} героев. Клик =
              полный рекомендованный билд в слоты.
            </p>
            <HeroAlphabetPicker
              selectedId={selectedHero?.id}
              roleFilter={role}
              onSelect={applyHeroBuild}
            />
          </section>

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
            {selectedHero
              ? `Загрузить рекомендованный набор · ${selectedHero.name}`
              : "Загрузить рекомендованный набор"}
          </button>

          <div className="space-y-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Фильтр предметов в сетке
              </span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="имя или тег…"
                className="min-h-11 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white placeholder:text-slate-600 outline-none focus:border-blue-400/40"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              {ITEM_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={cn(
                    "min-h-11 rounded-xl border px-3 text-xs font-semibold",
                    category === c.id
                      ? "slot-selected border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                      : "border-white/10 bg-white/5 text-slate-400",
                  )}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <TacticalLayout
            left={
              <>
                <section className="glass-card grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 md:grid-cols-6">
                  {slots.map((id, i) => {
                    const item = getItem(id);
                    const active = activeSlot === i;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActiveSlot(i)}
                        onDoubleClick={() => clearSlot(i)}
                        data-help={`Слот контрбая ${i + 1}`}
                        className={cn(
                          "item-tap-card carbon-slot flex min-h-[5.5rem] flex-col items-center justify-center gap-1 rounded-xl border p-2 transition",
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
                  очистить. Тап по предмету также открывает коуч-карточку.
                </p>

                <section>
                  <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Сетка предметов ({filtered.length})
                  </h2>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                    {filtered.map((item) => {
                      const inBuild = slots.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => pickForBuild(item.id)}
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
                            {highlightName(item.name)}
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
                  Оценка грубая (учебная). Герой — основной источник 6 слотов;
                  угроза влияет на TTL.
                  {stats.hasWon ? " Ветер природы учтён как окно иммуна." : ""}
                </p>

                {selectedHero ? (
                  <BuildWithEmblemsCard
                    heroId={selectedHero.id}
                    heroName={selectedHero.name}
                    build={heroBuild}
                  />
                ) : null}

                <section className="space-y-3">
                  <h2 className="font-display text-base font-bold text-white">
                    Почему эти предметы
                  </h2>
                  {(heroBuild?.primary.itemIds || threat.recommendedItemIds).map(
                    (id) => {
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
                    },
                  )}
                </section>
              </>
            }
          />
        </>
      )}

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
