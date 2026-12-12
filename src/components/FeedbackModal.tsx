"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useDevice } from "@/components/DeviceProvider";
import {
  collectDeviceFingerprint,
  detectDeviceType,
} from "@/lib/license/fingerprint";
import { cn } from "@/lib/utils";

type Topic = "feature" | "bug";

export function FeedbackModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const { mode } = useDevice();
  const [mounted, setMounted] = useState(false);
  const [topic, setTopic] = useState<Topic>("feature");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const onHome = () => onClose();
    window.addEventListener("keydown", onKey);
    window.addEventListener("wild-goose-go-home", onHome);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wild-goose-go-home", onHome);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setDone(false);
      setError(null);
    }
  }, [open]);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const section =
        document
          .querySelector("[data-tutorial]:not([data-tutorial^='nav-'])")
          ?.getAttribute("data-tutorial") || "";
      const heroEl = document.querySelector(
        "[data-hero-id], [data-selected-hero]",
      ) as HTMLElement | null;
      const heroContext =
        heroEl?.getAttribute("data-hero-id") ||
        heroEl?.getAttribute("data-selected-hero") ||
        "";

      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          name,
          message,
          page: pathname,
          section,
          heroContext,
          device: detectDeviceType() === "phone" || mode === "phone" ? "phone" : "pc",
          fingerprint: collectDeviceFingerprint(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Не удалось отправить");
        return;
      }
      setDone(true);
      setMessage("");
      setName("");
    } catch {
      setError("Сеть недоступна — попробуй ещё раз");
    } finally {
      setBusy(false);
    }
  }

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[130] flex items-end justify-center bg-black/75 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal
            aria-label="Идеи и баги"
            className="w-full max-w-md overflow-y-auto rounded-2xl border border-amber-400/30 bg-[#0B1220] p-5 shadow-xl"
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 20, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="font-display text-lg font-bold text-amber-100">
              💡 Идеи и баги
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Сообщение уйдёт мастеру в админку. Укажи, что добавить или где
              ошибка.
            </p>

            {done ? (
              <div className="mt-4 space-y-3">
                <p className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-3 text-sm text-emerald-100">
                  ✅ Принято. Спасибо, командир!
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="tap-target min-h-11 w-full rounded-xl border border-white/15 bg-white/5 text-sm font-semibold text-slate-200"
                >
                  Закрыть
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTopic("feature")}
                    className={cn(
                      "tap-target min-h-11 rounded-xl border px-2 text-xs font-bold sm:text-sm",
                      topic === "feature"
                        ? "border-amber-400/50 bg-amber-400/20 text-amber-50"
                        : "border-white/10 bg-white/5 text-slate-400",
                    )}
                  >
                    🚀 Что добавить
                  </button>
                  <button
                    type="button"
                    onClick={() => setTopic("bug")}
                    className={cn(
                      "tap-target min-h-11 rounded-xl border px-2 text-xs font-bold sm:text-sm",
                      topic === "bug"
                        ? "border-rose-400/50 bg-rose-400/20 text-rose-50"
                        : "border-white/10 bg-white/5 text-slate-400",
                    )}
                  >
                    🐞 Ошибка
                  </button>
                </div>

                <label className="block text-xs text-slate-400">
                  Имя (необязательно)
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 min-h-11 w-full rounded-xl border border-white/15 bg-black/40 px-3 text-sm text-white"
                    placeholder="Гость / ник в TG"
                    maxLength={80}
                  />
                </label>

                <label className="block text-xs text-slate-400">
                  Сообщение
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={5}
                    maxLength={2000}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-sm text-white"
                    placeholder={
                      topic === "bug"
                        ? "Где сломалось и что ожидалось…"
                        : "Какую кнопку / раздел хочешь видеть…"
                    }
                  />
                </label>

                <p className="text-[11px] text-slate-500">
                  Контекст: {pathname}
                  {mode === "phone" ? " · 📱 телефон" : " · 💻 ПК"}
                </p>

                {error ? (
                  <p className="rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-100">
                    {error}
                  </p>
                ) : null}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="tap-target min-h-11 flex-1 rounded-xl border border-white/15 bg-white/5 text-sm font-semibold text-slate-300"
                  >
                    Отмена
                  </button>
                  <button
                    type="button"
                    disabled={busy || message.trim().length < 5}
                    onClick={() => void submit()}
                    className="tap-target min-h-11 flex-[1.4] rounded-xl border border-amber-400/50 bg-amber-400/20 text-sm font-bold text-amber-50 disabled:opacity-40"
                  >
                    {busy ? "Отправляю…" : "Отправить"}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
