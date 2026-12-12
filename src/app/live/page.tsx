"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BuildWithEmblemsCard } from "@/components/BuildWithEmblemsCard";
import { PatchBadge } from "@/components/PatchBadge";
import { HEROES } from "@/data/heroes";
import {
  defaultSettings,
  type LiveCoachMode,
  type LiveTrainerSettings,
} from "@/lib/liveSession/types";
import { cn } from "@/lib/utils";

const PRESET_KEY = "wga-live-coach-preset";
const PROFILE_KEY = "wga-live-coach-profile";

const MODES: { id: LiveCoachMode; label: string; desc: string }[] = [
  { id: "build", label: "Только билд", desc: "Эмблемы, слоты, sell/replace" },
  { id: "macro", label: "Только макро", desc: "Пуш / деф / сплит / объекты" },
  { id: "optimal", label: "Оптимум", desc: "Билд + ключевой макро" },
  { id: "full", label: "Full PRO", desc: "Всё + ульта/Purify + голос" },
];

function loadPreset(): LiveTrainerSettings {
  try {
    const raw = localStorage.getItem(PRESET_KEY);
    if (raw) return { ...defaultSettings(), ...JSON.parse(raw) };
  } catch {
    /* */
  }
  return defaultSettings();
}

function speak(text: string, settings: LiveTrainerSettings) {
  if (!settings.voiceRu || typeof window === "undefined") return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ru-RU";
    u.rate = settings.voiceSpeed || 1;
    window.speechSynthesis.speak(u);
  } catch {
    /* */
  }
}

export default function LiveCoachPage() {
  const [settings, setSettings] = useState<LiveTrainerSettings>(defaultSettings);
  const [nickname, setNickname] = useState("Goose");
  const [role, setRole] = useState("jungle");
  const [pick, setPick] = useState(HEROES[0]?.id || "ling");
  const [enemies, setEnemies] = useState<string[]>(["", "", "", "", ""]);
  const [roomCode, setRoomCode] = useState("");
  const [mirrorId, setMirrorId] = useState("");
  const [session, setSession] = useState<{
    roomCode: string;
    timerSec: number;
    timerRunning: boolean;
    lastAdvice: string;
    tips: string[];
  } | null>(null);
  const [advice, setAdvice] = useState("Включи Live и отмечай темп/угрозу.");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setSettings(loadPreset());
    try {
      const p = localStorage.getItem(PROFILE_KEY);
      if (p) {
        const j = JSON.parse(p);
        if (j.nickname) setNickname(j.nickname);
        if (j.role) setRole(j.role);
        if (j.pick) setPick(j.pick);
      }
    } catch {
      /* */
    }
  }, []);

  const hero = useMemo(
    () => HEROES.find((h) => h.id === pick) || HEROES[0],
    [pick],
  );

  const savePreset = () => {
    localStorage.setItem(PRESET_KEY, JSON.stringify(settings));
    localStorage.setItem(
      PROFILE_KEY,
      JSON.stringify({ nickname, role, pick }),
    );
    setAdvice("Пресет сохранён в localStorage + профиль.");
  };

  const selectAll = () =>
    setSettings((s) => ({
      ...s,
      jungleTimings: true,
      turtleLord: true,
      sellReplace: true,
      macroPush: true,
      macroDef: true,
      macroSplit: true,
      ultReminders: true,
      purifyReminders: true,
      voiceRu: true,
      voiceReplay: true,
    }));

  const resetSettings = () => setSettings(defaultSettings());

  const launch = async () => {
    setBusy(true);
    try {
      const res = await fetch(
        `/api/live-session/${encodeURIComponent(nickname)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nickname,
            role,
            pick,
            enemies: enemies.filter(Boolean),
            settings,
            battleActive: true,
            timerSec: 0,
            timerRunning: true,
            lastAdvice: advice,
          }),
        },
      );
      const data = await res.json();
      if (data.session) {
        setSession(data.session);
        setRoomCode(data.session.roomCode);
        const msg = `Live запущен. Комната ${data.session.roomCode}. Открой /live на втором устройстве и введи код.`;
        setAdvice(msg);
        speak(msg, settings);
      }
    } finally {
      setBusy(false);
    }
  };

  const mirror = async () => {
    const id = mirrorId.trim() || roomCode.trim();
    if (!id) return;
    const res = await fetch(`/api/live-session/${encodeURIComponent(id)}`);
    const data = await res.json();
    if (data.session) {
      setSession(data.session);
      setNickname(data.session.nickname);
      setPick(data.session.pick || pick);
      setRole(data.session.role || role);
      setSettings({ ...defaultSettings(), ...data.session.settings });
      setAdvice(data.session.lastAdvice || "Зеркало подключено.");
      setRoomCode(data.session.roomCode);
    }
  };

  const patchTimer = async (action: string, delta?: number) => {
    const id = nickname || roomCode;
    if (!id) return;
    const res = await fetch(`/api/live-session/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, delta }),
    });
    const data = await res.json();
    if (data.session) setSession(data.session);
  };

  const pushAdvice = useCallback(
    async (text: string, tips?: string[]) => {
      setAdvice(text);
      speak(text, settings);
      if (settings.voiceReplay) {
        window.setTimeout(() => speak(text, settings), 3500);
      }
      const id = nickname || roomCode;
      if (!id) return;
      await fetch(`/api/live-session/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lastAdvice: text, tips: tips || [text] }),
      });
    },
    [nickname, roomCode, settings],
  );

  const scanTab = async () => {
    const res = await fetch("/api/live-session/scan-tab", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: settings.mode,
        structured: {
          picks: [hero?.name, ...enemies.filter(Boolean)],
          enemies: enemies.filter(Boolean),
          ownSlots: [],
          gold: 0,
          kills: 0,
          deaths: 0,
          mode: settings.mode,
        },
      }),
    });
    const data = await res.json();
    await pushAdvice(data.advice || "Нет совета", data.tips);
  };

  useEffect(() => {
    if (!session?.timerRunning) return;
    const t = setInterval(() => {
      setSession((s) =>
        s ? { ...s, timerSec: (s.timerSec || 0) + 1 } : s,
      );
    }, 1000);
    return () => clearInterval(t);
  }, [session?.timerRunning]);

  const mmss = useMemo(() => {
    const sec = session?.timerSec || 0;
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }, [session?.timerSec]);

  return (
    <main className="page-shell space-y-5 pb-24">
      <header className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">
          Live-экран
        </p>
        <h1 className="section-title">Голосовой тренер в матче</h1>
        <PatchBadge />
        <p className="text-sm text-slate-400">
          Второй экран: настройки → роль/пик/5 врагов → Launch Live → зеркало по
          коду комнаты.
        </p>
      </header>

      <section className="glass-card space-y-3 p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
          Режим тренера
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSettings((s) => ({ ...s, mode: m.id }))}
              className={cn(
                "min-h-11 rounded-xl border px-3 py-2 text-left transition",
                settings.mode === m.id
                  ? "border-amber-400/50 bg-amber-400/15 text-amber-50"
                  : "border-white/10 bg-white/5 text-slate-300",
              )}
            >
              <span className="block text-sm font-bold">{m.label}</span>
              <span className="text-[11px] text-slate-400">{m.desc}</span>
            </button>
          ))}
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {(
            [
              ["voiceRu", "Голос RU (Web Speech)"],
              ["voiceReplay", "Повтор фразы"],
              ["jungleTimings", "Тайминги леса"],
              ["turtleLord", "Черепаха / Лорд"],
              ["sellReplace", "Sell / replace предметов"],
              ["macroPush", "Макро: пуш"],
              ["macroDef", "Макро: деф"],
              ["macroSplit", "Макро: сплит"],
              ["ultReminders", "Напоминания ульты"],
              ["purifyReminders", "Напоминания Purify"],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex min-h-11 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 text-sm text-slate-200"
            >
              <input
                type="checkbox"
                checked={Boolean(settings[key])}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, [key]: e.target.checked }))
                }
              />
              {label}
            </label>
          ))}
        </div>

        <label className="block text-sm text-slate-300">
          Скорость голоса: {settings.voiceSpeed.toFixed(1)}
          <input
            type="range"
            min={0.7}
            max={1.4}
            step={0.1}
            value={settings.voiceSpeed}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                voiceSpeed: Number(e.target.value),
              }))
            }
            className="mt-1 w-full"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={selectAll}
            className="min-h-11 rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-3 text-xs font-bold text-cyan-100"
          >
            Выбрать всё
          </button>
          <button
            type="button"
            onClick={resetSettings}
            className="min-h-11 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-bold text-slate-200"
          >
            Сброс
          </button>
          <button
            type="button"
            onClick={savePreset}
            className="min-h-11 rounded-lg border border-amber-400/40 bg-amber-400/10 px-3 text-xs font-bold text-amber-100"
          >
            Сохранить пресет
          </button>
        </div>
      </section>

      <section className="glass-card space-y-3 p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
          Пик и враги → Launch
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
            Роль
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-lg border border-white/10 bg-white/5 px-3"
            >
              {["roam", "jungle", "mid", "gold", "exp"].map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="block text-sm text-slate-300">
          Твой пик
          <select
            value={pick}
            onChange={(e) => setPick(e.target.value)}
            className="mt-1 min-h-11 w-full rounded-lg border border-white/10 bg-white/5 px-3"
          >
            {HEROES.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
          {enemies.map((e, i) => (
            <input
              key={i}
              value={e}
              placeholder={`Враг ${i + 1}`}
              onChange={(ev) => {
                const next = [...enemies];
                next[i] = ev.target.value;
                setEnemies(next);
              }}
              className="min-h-11 rounded-lg border border-white/10 bg-white/5 px-2 text-sm"
            />
          ))}
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => void launch()}
          className="min-h-12 w-full rounded-xl border border-emerald-400/50 bg-emerald-400/15 text-sm font-bold text-emerald-100"
        >
          🚀 Launch Live
        </button>
        {roomCode ? (
          <p className="text-center text-sm text-amber-200">
            Код комнаты: <b className="text-lg tracking-widest">{roomCode}</b>
          </p>
        ) : null}
      </section>

      <section className="glass-card space-y-3 p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-violet-300">
          Зеркало второго устройства
        </p>
        <div className="flex flex-wrap gap-2">
          <input
            value={mirrorId}
            onChange={(e) => setMirrorId(e.target.value)}
            placeholder="Ник или 4-значный код"
            className="min-h-11 flex-1 rounded-lg border border-white/10 bg-white/5 px-3"
          />
          <button
            type="button"
            onClick={() => void mirror()}
            className="min-h-11 rounded-lg border border-violet-400/40 bg-violet-400/10 px-4 text-sm font-bold text-violet-100"
          >
            Подключить
          </button>
        </div>
      </section>

      <section className="glass-card space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-display text-2xl font-bold text-white">{mmss}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void patchTimer("timer-start")}
              className="min-h-11 rounded-lg border border-emerald-400/40 px-3 text-xs font-bold text-emerald-200"
            >
              Старт
            </button>
            <button
              type="button"
              onClick={() => void patchTimer("timer-pause")}
              className="min-h-11 rounded-lg border border-amber-400/40 px-3 text-xs font-bold text-amber-200"
            >
              Пауза
            </button>
            <button
              type="button"
              onClick={() => void patchTimer("timer-adjust", -30)}
              className="min-h-11 rounded-lg border border-white/15 px-3 text-xs font-bold"
            >
              −30с
            </button>
            <button
              type="button"
              onClick={() => void patchTimer("timer-adjust", 30)}
              className="min-h-11 rounded-lg border border-white/15 px-3 text-xs font-bold"
            >
              +30с
            </button>
          </div>
        </div>
        <p className="rounded-xl border border-cyan-400/20 bg-cyan-400/10 p-3 text-sm text-cyan-50">
          {advice}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void scanTab()}
            className="min-h-11 rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-3 text-xs font-bold text-cyan-100"
          >
            📸 Скан Tab / ситуация
          </button>
          {(
            [
              ["Темп +, давим", "Темп плюс: пушь волну и готовь объект."],
              ["Темп −, сейв", "Темп минус: сейв, вижен, не корми."],
              ["Угроза дайв", "Угроза дайва: держи Purify/позицию за фронтом."],
              ["Черепаха", "Черепаха: номер + волна, иначе отдай."],
              ["Лорд", "Лорд: только если есть видение и фронт."],
            ] as const
          ).map(([label, text]) => (
            <button
              key={label}
              type="button"
              onClick={() => void pushAdvice(text)}
              className="min-h-11 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-semibold text-slate-200"
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {hero ? (
        <BuildWithEmblemsCard heroId={hero.id} heroName={hero.name} />
      ) : null}

      <Link href="/" className="block text-center text-sm text-slate-400 underline">
        🏠 На базу
      </Link>
    </main>
  );
}
