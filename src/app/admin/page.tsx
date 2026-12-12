"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PLAN_LABELS, type LicensePlan } from "@/lib/license/public";
import type { PublicLicenseView } from "@/lib/license/types";

export default function AdminPage() {
  const [keys, setKeys] = useState<PublicLicenseView[]>([]);
  const [backend, setBackend] = useState<string>("");
  const [plan, setPlan] = useState<LicensePlan>("trial");
  const [friendName, setFriendName] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/keys", { credentials: "include" });
      if (!res.ok) {
        setError("Нет доступа к админке");
        return;
      }
      const data = await res.json();
      setKeys(data.keys || []);
      setBackend(data.backend || "");
      setError(null);
    } catch {
      setError("Ошибка загрузки");
    }
  }, []);

  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), 15000);
    return () => clearInterval(t);
  }, [load]);

  const create = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/keys", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, friendName, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка создания");
      } else {
        setFriendName("");
        setComment("");
        await load();
        if (data.key?.link) {
          await navigator.clipboard.writeText(data.key.link);
          setCopied(data.key.code);
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const revoke = async (code: string) => {
    if (!confirm(`Заблокировать ключ ${code}?`)) return;
    await fetch("/api/admin/revoke", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, blocked: true }),
    });
    await load();
  };

  const copyLink = async (link: string, code: string) => {
    await navigator.clipboard.writeText(link);
    setCopied(code);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <main className="page-shell space-y-6 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-display text-xs uppercase tracking-[0.2em] text-amber-400">
            Master Admin
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">
            Админ-панель · одноразовые ссылки
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Хранилище:{" "}
            <span className="text-cyan-300">{backend || "…"}</span>
            {backend === "upstash"
              ? " (Upstash Redis)"
              : " — для продакшена нужен Upstash"}
          </p>
        </div>
        <Link
          href="/"
          className="min-h-11 rounded-lg border border-white/15 bg-white/5 px-3 text-sm text-slate-200"
        >
          ← На базу
        </Link>
      </div>

      {error ? (
        <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {error}
        </p>
      ) : null}

      <section className="glass-card space-y-4 p-5">
        <h2 className="font-semibold text-white">Создать ссылку</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs text-slate-400">
            Тариф
            <select
              value={plan}
              onChange={(e) => setPlan(e.target.value as LicensePlan)}
              className="mt-1 min-h-11 w-full rounded-lg border border-white/15 bg-black/40 px-3 text-sm text-white"
            >
              {(Object.keys(PLAN_LABELS) as LicensePlan[]).map((p) => (
                <option key={p} value={p}>
                  {PLAN_LABELS[p]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-xs text-slate-400">
            Имя друга
            <input
              value={friendName}
              onChange={(e) => setFriendName(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-lg border border-white/15 bg-black/40 px-3 text-sm text-white"
              placeholder="Саша"
            />
          </label>
        </div>
        <label className="block text-xs text-slate-400">
          Комментарий
          <input
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="mt-1 min-h-11 w-full rounded-lg border border-white/15 bg-black/40 px-3 text-sm text-white"
            placeholder="проба на выходные"
          />
        </label>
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
        <h2 className="font-semibold text-white">Все ключи ({keys.length})</h2>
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
