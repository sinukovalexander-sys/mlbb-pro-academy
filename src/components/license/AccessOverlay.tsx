"use client";

import { useState } from "react";
import { PUBLIC_TELEGRAM_URL } from "@/lib/license/public";

export function AccessOverlay({
  reason,
  telegram,
  onActivate,
  inviteName,
  onInviteStart,
}: {
  reason: string;
  telegram: string;
  onActivate: (key: string) => Promise<{ ok: boolean; error?: string }>;
  inviteName?: string | null;
  onInviteStart?: (
    displayName: string,
  ) => Promise<{ ok: boolean; error?: string }>;
}) {
  const [key, setKey] = useState("");
  const [nick, setNick] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const tg = telegram || PUBLIC_TELEGRAM_URL;

  if (reason === "device_mismatch") {
    return (
      <div className="fixed inset-0 z-[180] flex items-center justify-center bg-[#02060e]/96 p-4">
        <div className="max-w-md rounded-2xl border border-rose-500/40 bg-[#0B1220] p-6 text-center shadow-[0_0_60px_rgba(244,63,94,0.25)]">
          <p className="text-3xl">⛔</p>
          <h1 className="mt-3 font-display text-xl font-bold text-rose-300">
            Доступ заблокирован
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Эта ссылка уже активирована на другом устройстве. Пересылка
            запрещена.
          </p>
        </div>
      </div>
    );
  }

  if (reason === "invite_closed" || reason === "invite_limit") {
    return (
      <div className="fixed inset-0 z-[180] flex items-center justify-center bg-[#02060e]/96 p-4">
        <div className="max-w-md rounded-2xl border border-amber-500/35 bg-[#0B1220] p-6 text-center">
          <p className="font-display text-xs uppercase tracking-[0.25em] text-amber-400">
            АКАДЕМИЯ ДИКОГО ГУСЯ
          </p>
          <h1 className="mt-3 font-display text-xl font-bold text-white">
            {reason === "invite_limit"
              ? "Лимит активаций исчерпан"
              : "Приём новых участников остановлен"}
          </h1>
          <p className="mt-3 text-sm text-slate-400">
            Если ты уже заходил с этого устройства — обнови страницу. Иначе
            напиши Сане.
          </p>
          <a
            href={tg}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 flex min-h-12 w-full items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-400/15 text-sm font-bold text-cyan-200"
          >
            Написать в Telegram
          </a>
        </div>
      </div>
    );
  }

  if (reason === "invite_gate" && onInviteStart) {
    return (
      <div className="fixed inset-0 z-[180] flex items-center justify-center overflow-hidden bg-[#02060e]/97 p-4">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(ellipse at 50% 30%, rgba(245,158,11,0.18), transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(34,211,238,0.12), transparent 45%)",
          }}
        />
        <div className="pointer-events-none absolute inset-0 neon-grid opacity-25" />
        <div className="relative w-full max-w-lg rounded-2xl border border-amber-400/30 bg-[#0B1220]/95 p-6 shadow-[0_0_80px_rgba(245,158,11,0.15)] sm:p-8">
          <p className="text-center font-display text-xs uppercase tracking-[0.25em] text-amber-400">
            АКАДЕМИЯ ДИКОГО ГУСЯ
          </p>
          <h1 className="mt-3 text-center font-display text-2xl font-bold text-white">
            Пробный доступ в группу
          </h1>
          {inviteName ? (
            <p className="mt-2 text-center text-sm text-cyan-200/90">
              {inviteName}
            </p>
          ) : null}
          <p className="mt-3 text-center text-sm text-slate-400">
            120 минут чистого времени на этом устройстве. Пересылка ссылки на
            другой гаджет не сработает.
          </p>

          <form
            className="mt-6 space-y-3"
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              setErr(null);
              const res = await onInviteStart(nick.trim());
              if (!res.ok) {
                setErr(
                  res.error === "invite_closed"
                    ? "Приём новых остановлен"
                    : res.error === "invite_limit"
                      ? "Лимит активаций исчерпан"
                      : res.error === "missing_name"
                        ? "Введи имя или ник"
                        : "Не удалось начать",
                );
              }
              setBusy(false);
            }}
          >
            <label className="block text-xs text-slate-400">
              Введи своё имя или ник в Telegram
              <input
                value={nick}
                onChange={(e) => setNick(e.target.value)}
                placeholder="@nickname или имя"
                className="mt-1 min-h-12 w-full rounded-xl border border-white/15 bg-black/40 px-3 text-sm text-white outline-none focus:border-amber-400/50"
                autoComplete="nickname"
                required
              />
            </label>
            <button
              type="submit"
              disabled={busy || !nick.trim()}
              className="min-h-12 w-full rounded-xl border border-amber-400/50 bg-amber-400/20 text-sm font-bold text-amber-100 disabled:opacity-50"
            >
              {busy ? "Запускаю…" : "🚀 Начать пробный период (120 минут)"}
            </button>
            {err ? (
              <p className="text-center text-xs text-rose-400">{err}</p>
            ) : null}
          </form>
        </div>
      </div>
    );
  }

  const expired = reason === "expired";

  return (
    <div className="fixed inset-0 z-[180] flex items-center justify-center overflow-hidden bg-[#02060e]/97 p-4">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(ellipse at 50% 30%, rgba(245,158,11,0.18), transparent 50%), radial-gradient(ellipse at 80% 80%, rgba(34,211,238,0.12), transparent 45%)",
        }}
      />
      <div className="pointer-events-none absolute inset-0 neon-grid opacity-25" />
      <div className="relative w-full max-w-lg rounded-2xl border border-amber-400/30 bg-[#0B1220]/95 p-6 shadow-[0_0_80px_rgba(245,158,11,0.15)] sm:p-8">
        {expired ? (
          <>
            <p className="text-center text-3xl">⏱️</p>
            <h1 className="mt-3 text-center font-display text-2xl font-bold text-amber-300">
              Пробные 120 минут закончились!
            </h1>
            <p className="mt-3 text-center text-sm text-slate-300">
              Если понравилось — обратись к Сане
            </p>
          </>
        ) : (
          <>
            <p className="text-center font-display text-xs uppercase tracking-[0.25em] text-amber-400">
              АКАДЕМИЯ ДИКОГО ГУСЯ
            </p>
            <h1 className="mt-3 text-center font-display text-2xl font-bold text-white">
              Доступ по лицензии
            </h1>
            <p className="mt-3 text-center text-sm text-slate-400">
              Контент закрыт. Нужна ссылка-ключ от Сани или мастер-доступ.
            </p>
          </>
        )}

        <a
          href={tg}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 flex min-h-12 w-full items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-400/15 text-sm font-bold text-cyan-200 transition hover:bg-cyan-400/25"
        >
          Написать в Telegram
        </a>

        <div className="mt-6 border-t border-white/10 pt-5">
          <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
            Ввести новый ключ доступа
          </p>
          <form
            className="flex flex-col gap-2 sm:flex-row"
            onSubmit={async (e) => {
              e.preventDefault();
              setBusy(true);
              setErr(null);
              const res = await onActivate(key.trim());
              if (!res.ok) {
                setErr(
                  res.error === "device_mismatch"
                    ? "Ключ уже на другом устройстве"
                    : res.error === "not_found"
                      ? "Ключ не найден"
                      : "Не удалось активировать",
                );
              }
              setBusy(false);
            }}
          >
            <input
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="WGA_…"
              className="min-h-12 flex-1 rounded-xl border border-white/15 bg-black/40 px-3 text-sm text-white outline-none focus:border-amber-400/50"
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={busy || !key.trim()}
              className="min-h-12 rounded-xl border border-amber-400/50 bg-amber-400/20 px-4 text-sm font-bold text-amber-200 disabled:opacity-50"
            >
              {busy ? "…" : "Активировать"}
            </button>
          </form>
          {err ? (
            <p className="mt-2 text-center text-xs text-rose-400">{err}</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
