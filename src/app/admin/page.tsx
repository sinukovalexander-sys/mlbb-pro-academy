"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CREATE_LINK_OPTIONS,
  PLAN_LABELS,
  type CreateLinkMode,
  type LicensePlan,
} from "@/lib/license/public";
import type {
  LiveParticipantView,
  PublicInviteView,
  PublicLicenseView,
} from "@/lib/license/types";

export default function AdminPage() {
  const [keys, setKeys] = useState<PublicLicenseView[]>([]);
  const [invites, setInvites] = useState<PublicInviteView[]>([]);
  const [participants, setParticipants] = useState<LiveParticipantView[]>([]);
  const [backend, setBackend] = useState<string>("");
  const [mode, setMode] = useState<CreateLinkMode>("group");
  const [friendName, setFriendName] = useState("");
  const [comment, setComment] = useState("");
  const [limit, setLimit] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/keys", { credentials: "include" });
      if (!res.ok) {
        setError("Нет доступа к админке");
        return;
      }
      const data = await res.json();
      setKeys(data.keys || []);
      setInvites(data.invites || []);
      setParticipants(data.participants || []);
      setBackend(data.backend || "");
      setLastRefresh(data.serverTime || Date.now());
      setError(null);
    } catch {
      setError("Ошибка загрузки");
    }
  }, []);

  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), 10000);
    return () => clearInterval(t);
  }, [load]);

  const create = async () => {
    setBusy(true);
    try {
      const body: Record<string, unknown> = {
        plan: mode,
        friendName,
        comment,
      };
      if (mode === "group" && limit.trim()) {
        body.limit = Number(limit.trim());
      }
      const res = await fetch("/api/admin/keys", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка создания");
      } else {
        setFriendName("");
        setComment("");
        setLimit("");
        await load();
        const link = data.key?.link || data.invite?.link;
        const code = data.key?.code || data.invite?.code;
        if (link && code) {
          await navigator.clipboard.writeText(link);
          setCopied(code);
          setTimeout(() => setCopied(null), 2500);
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const revoke = async (code: string) => {
    if (!confirm(`Заблокировать ${code}?`)) return;
    await fetch("/api/admin/revoke", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, blocked: true }),
    });
    await load();
  };

  const upgrade7 = async (code: string) => {
    if (!confirm(`Выдать полный доступ на 7 дней: ${code}?`)) return;
    await fetch("/api/admin/revoke", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, action: "upgrade7" }),
    });
    await load();
  };

  const closeInvite = async (code: string) => {
    if (!confirm(`Остановить приём новых по ${code}? Уже вошедшие досидят время.`))
      return;
    await fetch("/api/admin/invites", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, status: "closed" }),
    });
    await load();
  };

  const reopenInvite = async (code: string) => {
    await fetch("/api/admin/invites", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, status: "open" }),
    });
    await load();
  };

  const copyLink = async (link: string, code: string) => {
    await navigator.clipboard.writeText(link);
    setCopied(code);
    setTimeout(() => setCopied(null), 2000);
  };

  const isGroup = mode === "group";

  return (
    <main className="page-shell space-y-6 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-xs uppercase tracking-[0.2em] text-amber-400">
            Master Admin
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">
            Админ-панель · ссылки и live
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Хранилище:{" "}
            <span className="text-cyan-300">{backend || "…"}</span>
            {backend === "upstash"
              ? " (Upstash Redis)"
              : " — для продакшена нужен Upstash"}
            {lastRefresh ? (
              <span className="text-slate-500">
                {" "}
                · обновлено{" "}
                {new Date(lastRefresh).toLocaleTimeString("ru-RU")}
              </span>
            ) : null}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void load()}
            className="min-h-11 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-3 text-sm text-cyan-100"
          >
            Обновить
          </button>
          <Link
            href="/"
            className="min-h-11 rounded-lg border border-white/15 bg-white/5 px-3 text-sm text-slate-200"
          >
            ← На базу
          </Link>
        </div>
      </div>

      {error ? (
        <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </p>
      ) : null}

      <section className="glass-card space-y-4 p-5">
        <h2 className="font-semibold text-white">Создать ссылку</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs text-slate-400 sm:col-span-2">
            Тариф
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as CreateLinkMode)}
              className="mt-1 min-h-11 w-full rounded-lg border border-white/15 bg-black/40 px-3 text-sm text-white"
            >
              {CREATE_LINK_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs text-slate-400">
            {isGroup ? "Название группы / Кампании" : "Имя друга"}
            <input
              value={friendName}
              onChange={(e) => setFriendName(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-lg border border-white/15 bg-black/40 px-3 text-sm text-white"
              placeholder={isGroup ? "Основная группа TG" : "Саша"}
            />
          </label>
          {isGroup ? (
            <label className="block text-xs text-slate-400">
              Лимит активаций (пусто = без лимита)
              <input
                value={limit}
                onChange={(e) => setLimit(e.target.value.replace(/\D/g, ""))}
                className="mt-1 min-h-11 w-full rounded-lg border border-white/15 bg-black/40 px-3 text-sm text-white"
                placeholder="50"
                inputMode="numeric"
              />
            </label>
          ) : (
            <label className="block text-xs text-slate-400">
              Комментарий
              <input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-lg border border-white/15 bg-black/40 px-3 text-sm text-white"
                placeholder="проба на выходные"
              />
            </label>
          )}
        </div>
        {isGroup ? (
          <p className="text-xs text-slate-500">
            Ссылка вида{" "}
            <span className="font-mono text-cyan-300/80">
              …/?invite=GROUP_…
            </span>{" "}
            — каждый участник получает свои 120 мин на одном устройстве.
          </p>
        ) : null}
        <button
          type="button"
          disabled={busy}
          onClick={() => void create()}
          className="min-h-12 w-full rounded-xl border border-amber-400/50 bg-amber-400/20 text-sm font-bold text-amber-100 disabled:opacity-50"
        >
          {busy ? "Создаю…" : "Создать и скопировать ссылку"}
        </button>
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-white">
            Live участники ({participants.length})
          </h2>
          <p className="text-[11px] text-slate-500">
            авто-обновление каждые 10 с · 🟢 heartbeat &lt; 30 с
          </p>
        </div>
        {participants.length === 0 ? (
          <p className="text-sm text-slate-500">Пока никого нет.</p>
        ) : (
          <ul className="space-y-2">
            {participants.map((p) => (
              <li
                key={p.code}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-3 sm:p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">
                      {p.online ? "🟢" : "⚪"}{" "}
                      {p.deviceType === "phone"
                        ? "📱"
                        : p.deviceType === "pc"
                          ? "🖥️"
                          : "❔"}{" "}
                      {p.displayName}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      источник: {p.source}
                      {p.plan !== "trial" ? (
                        <span className="text-emerald-300/90">
                          {" "}
                          · {PLAN_LABELS[p.plan as LicensePlan]}
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-1 font-mono text-[10px] text-slate-600">
                      {p.code}
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      использовано {p.minutesUsed} мин ·{" "}
                      {p.blocked ? (
                        <span className="text-rose-300">Заблокирован</span>
                      ) : p.expired ? (
                        <span className="text-rose-300">⛔ Истекло</span>
                      ) : p.minutesLeft != null ? (
                        <span className="text-amber-200">
                          осталось {p.minutesLeft} мин
                        </span>
                      ) : (
                        <span className="text-emerald-200">полный доступ</span>
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {!p.blocked && p.plan === "trial" ? (
                      <button
                        type="button"
                        onClick={() => void upgrade7(p.code)}
                        className="min-h-11 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-3 text-xs font-semibold text-emerald-100"
                      >
                        +7 дней
                      </button>
                    ) : null}
                    {!p.blocked ? (
                      <button
                        type="button"
                        onClick={() => void revoke(p.code)}
                        className="min-h-11 rounded-lg border border-rose-400/30 bg-rose-400/10 px-3 text-xs font-semibold text-rose-200"
                      >
                        Заблокировать
                      </button>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold text-white">
          Групповые инвайты ({invites.length})
        </h2>
        {invites.length === 0 ? (
          <p className="text-sm text-slate-500">Пока нет групповых ссылок.</p>
        ) : (
          <ul className="space-y-3">
            {invites.map((inv) => (
              <li
                key={inv.code}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">{inv.name}</p>
                    <p className="mt-1 font-mono text-xs text-cyan-200">
                      {inv.code}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {inv.status === "open" ? "🟢 открыт" : "🔒 закрыт"} ·
                      активаций {inv.activations}
                      {inv.limit != null ? ` / ${inv.limit}` : " (без лимита)"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void copyLink(inv.link, inv.code)}
                      className="min-h-11 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-3 text-xs font-semibold text-cyan-100"
                    >
                      {copied === inv.code ? "Скопировано ✓" : "Copy link"}
                    </button>
                    {inv.status === "open" ? (
                      <button
                        type="button"
                        onClick={() => void closeInvite(inv.code)}
                        className="min-h-11 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 text-xs font-semibold text-amber-100"
                      >
                        Остановить приём новых людей
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void reopenInvite(inv.code)}
                        className="min-h-11 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-3 text-xs font-semibold text-emerald-100"
                      >
                        Открыть снова
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold text-white">
          Одноразовые ключи ({keys.length})
        </h2>
        {keys.length === 0 ? (
          <p className="text-sm text-slate-500">Пока пусто.</p>
        ) : (
          <ul className="space-y-3">
            {keys.map((k) => (
              <li
                key={k.code}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-sm text-cyan-200">{k.code}</p>
                    <p className="mt-1 text-sm text-white">
                      {k.friendName}
                      {k.comment ? (
                        <span className="text-slate-500"> — {k.comment}</span>
                      ) : null}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {PLAN_LABELS[k.plan]} · {k.statusLabel}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void copyLink(k.link, k.code)}
                      className="min-h-11 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-3 text-xs font-semibold text-cyan-100"
                    >
                      {copied === k.code ? "Скопировано ✓" : "Copy link"}
                    </button>
                    {!k.blocked ? (
                      <button
                        type="button"
                        onClick={() => void revoke(k.code)}
                        className="min-h-11 rounded-lg border border-rose-400/30 bg-rose-400/10 px-3 text-xs font-semibold text-rose-200"
                      >
                        Revoke/Block
                      </button>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
