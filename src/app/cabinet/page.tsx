"use client";

import { useState } from "react";
import Link from "next/link";
import { BuildWithEmblemsCard } from "@/components/BuildWithEmblemsCard";
import { PatchBadge } from "@/components/PatchBadge";
import { HEROES } from "@/data/heroes";
import { cn } from "@/lib/utils";

type Verdict = {
  strengths: string[];
  mistakes: string[];
  plan: string[];
};

export default function CabinetPage() {
  const [nickname, setNickname] = useState("");
  const [playerId, setPlayerId] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [syncCode, setSyncCode] = useState("");
  const [syncMsg, setSyncMsg] = useState<string | null>(null);
  const [hero, setHero] = useState(HEROES[0]?.id || "ling");
  const [enemies, setEnemies] = useState("");
  const [kills, setKills] = useState("5");
  const [deaths, setDeaths] = useState("3");
  const [assists, setAssists] = useState("8");
  const [gold, setGold] = useState("11000");
  const [fightPct, setFightPct] = useState("58");
  const [towerDmg, setTowerDmg] = useState("4200");
  const [items, setItems] = useState("");
  const [wr, setWr] = useState("52");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [lesson, setLesson] = useState<string | null>(null);
  const [audit, setAudit] = useState<{
    focus: string;
    drills: string[];
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const sync = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/player/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname, playerId, zoneId, syncCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSyncMsg(data.error || "Ошибка синхронизации");
      } else {
        setSyncMsg(
          `Синхронизировано. Код привязки: ${data.profile?.syncCode}. ${data.note || ""}`,
        );
        try {
          localStorage.setItem(
            "wga-player-profile",
            JSON.stringify(data.profile),
          );
        } catch {
          /* */
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const analyze = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/match/analyze-screenshot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hero,
          enemies: enemies
            .split(/[,;\n]/)
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 5),
          kills: Number(kills),
          deaths: Number(deaths),
          assists: Number(assists),
          gold: Number(gold),
          fightPct: Number(fightPct),
          towerDmg: Number(towerDmg),
          items: items
            .split(/[,;\n]/)
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 6),
          wr: Number(wr),
          audit: true,
        }),
      });
      const data = await res.json();
      setVerdict(data.verdict || null);
      setLesson(data.academyLesson || null);
      setAudit(data.audit || null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page-shell space-y-5 pb-24">
      <header className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
          Кабинет
        </p>
        <h1 className="section-title">Мой ID и Разбор матчей</h1>
        <PatchBadge />
      </header>

      <section className="glass-card space-y-3 p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
          Player ID · Zone ID · ник
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="text-sm text-slate-300">
            Ник
            <input
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-lg border border-white/10 bg-white/5 px-3"
            />
          </label>
          <label className="text-sm text-slate-300">
            Код из почты / привязки
            <input
              value={syncCode}
              onChange={(e) => setSyncCode(e.target.value)}
              placeholder="4–8 символов"
              className="mt-1 min-h-11 w-full rounded-lg border border-white/10 bg-white/5 px-3"
            />
          </label>
          <label className="text-sm text-slate-300">
            Player ID
            <input
              value={playerId}
              onChange={(e) => setPlayerId(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-lg border border-white/10 bg-white/5 px-3"
            />
          </label>
          <label className="text-sm text-slate-300">
            Zone ID
            <input
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-lg border border-white/10 bg-white/5 px-3"
            />
          </label>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => void sync()}
          className="min-h-11 rounded-xl border border-amber-400/40 bg-amber-400/15 px-4 text-sm font-bold text-amber-100"
        >
          Синхронизировать профиль
        </button>
        {syncMsg ? (
          <p className="text-xs leading-relaxed text-slate-400">{syncMsg}</p>
        ) : (
          <p className="text-xs text-slate-500">
            Официальный MLBB gateway может быть stub — профиль храним в Redis /
            локально Академии.
          </p>
        )}
      </section>

      <section className="glass-card space-y-3 p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
          Разбор матча (скрин / поля)
        </p>
        <label className="block text-sm text-slate-300">
          Герой
          <select
            value={hero}
            onChange={(e) => setHero(e.target.value)}
            className="mt-1 min-h-11 w-full rounded-lg border border-white/10 bg-white/5 px-3"
          >
            {HEROES.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-slate-300">
          5 врагов (через запятую)
          <input
            value={enemies}
            onChange={(e) => setEnemies(e.target.value)}
            className="mt-1 min-h-11 w-full rounded-lg border border-white/10 bg-white/5 px-3"
          />
        </label>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {(
            [
              ["K", kills, setKills],
              ["D", deaths, setDeaths],
              ["A", assists, setAssists],
              ["Gold", gold, setGold],
              ["Fight%", fightPct, setFightPct],
              ["Tower", towerDmg, setTowerDmg],
            ] as const
          ).map(([label, val, set]) => (
            <label key={label} className="text-xs text-slate-400">
              {label}
              <input
                value={val}
                onChange={(e) => set(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-lg border border-white/10 bg-white/5 px-2 text-sm text-white"
              />
            </label>
          ))}
        </div>
        <label className="block text-sm text-slate-300">
          6 предметов (id или имена, через запятую)
          <input
            value={items}
            onChange={(e) => setItems(e.target.value)}
            className="mt-1 min-h-11 w-full rounded-lg border border-white/10 bg-white/5 px-3"
          />
        </label>
        <button
          type="button"
          disabled={busy}
          onClick={() => void analyze()}
          className="min-h-12 w-full rounded-xl border border-cyan-400/40 bg-cyan-400/15 text-sm font-bold text-cyan-100"
        >
          Разобрать матч
        </button>
      </section>

      {verdict ? (
        <section className="space-y-3">
          <article className="glass-card space-y-2 border-emerald-400/20 p-4">
            <p className="font-bold text-emerald-300">✅ Сильные стороны</p>
            <ul className="space-y-1 text-sm text-slate-200">
              {verdict.strengths.map((s) => (
                <li key={s}>• {s}</li>
              ))}
            </ul>
          </article>
          <article className="glass-card space-y-2 border-rose-400/20 p-4">
            <p className="font-bold text-rose-300">❌ Ошибки</p>
            <ul className="space-y-1 text-sm text-slate-200">
              {verdict.mistakes.map((s) => (
                <li key={s}>• {s}</li>
              ))}
            </ul>
          </article>
          <article className="glass-card space-y-2 border-amber-400/20 p-4">
            <p className="font-bold text-amber-300">🎯 План на следующую катку</p>
            <ul className="space-y-1 text-sm text-slate-200">
              {verdict.plan.map((s) => (
                <li key={s}>• {s}</li>
              ))}
            </ul>
            {lesson ? (
              <Link
                href={lesson}
                className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-cyan-300 underline"
              >
                Открыть урок Академии →
              </Link>
            ) : null}
          </article>
          <BuildWithEmblemsCard
            heroId={hero}
            heroName={HEROES.find((h) => h.id === hero)?.name}
          />
        </section>
      ) : null}

      <section className="glass-card space-y-3 p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-violet-300">
          Быстрый аудит 50→100 звёзд
        </p>
        <label className="text-sm text-slate-300">
          Твой WR %
          <input
            value={wr}
            onChange={(e) => setWr(e.target.value)}
            className="mt-1 min-h-11 w-full rounded-lg border border-white/10 bg-white/5 px-3"
          />
        </label>
        <p className="text-xs text-slate-500">
          Заполни KDA / tower / fight% выше и нажми «Разобрать матч» — аудит
          построится автоматически.
        </p>
        {audit ? (
          <div
            className={cn(
              "rounded-xl border border-violet-400/30 bg-violet-400/10 p-3 text-sm text-slate-200",
            )}
          >
            <p className="font-bold text-violet-100">Фокус: {audit.focus}</p>
            <ul className="mt-2 space-y-1">
              {audit.drills.map((d) => (
                <li key={d}>• {d}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
    </main>
  );
}
