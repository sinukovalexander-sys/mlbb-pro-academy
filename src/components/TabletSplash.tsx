"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

const SESSION_KEY = "mlbb-splash-seen";
const SPLASH_MS = 2200;

export function TabletSplash({ onFinished }: { onFinished?: () => void }) {
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<"boot" | "emerge" | "unfold">("boot");

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "1") {
        onFinished?.();
        return;
      }
    } catch {
      /* ignore */
    }
    setVisible(true);
    const emerge = window.setTimeout(() => setPhase("emerge"), 280);
    const unfold = window.setTimeout(() => setPhase("unfold"), 1500);
    const t = window.setTimeout(() => dismiss(), SPLASH_MS);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(emerge);
      window.clearTimeout(unfold);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function dismiss() {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* ignore */
    }
    setVisible(false);
    window.setTimeout(() => onFinished?.(), 480);
  }

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#05080f]"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.05,
            filter: "brightness(1.35)",
          }}
          transition={{ duration: 0.48 }}
        >
          <div className="pointer-events-none absolute inset-0 neon-grid opacity-45" />

          {/* fog layer */}
          <motion.div
            className="pointer-events-none absolute inset-0"
            initial={{ opacity: 0.9 }}
            animate={{ opacity: phase === "unfold" ? 0.25 : 0.7 }}
            style={{
              background:
                "radial-gradient(ellipse 80% 50% at 50% 70%, rgba(34,211,238,0.22), transparent 60%), radial-gradient(ellipse 60% 40% at 50% 85%, rgba(15,23,42,0.9), transparent 70%)",
            }}
          />

          {/* particles */}
          {[...Array(14)].map((_, i) => (
            <motion.span
              key={i}
              className="pointer-events-none absolute h-1 w-1 rounded-full bg-cyan-300/80"
              style={{
                left: `${8 + ((i * 17) % 84)}%`,
                top: `${30 + ((i * 23) % 55)}%`,
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{
                opacity: [0, 0.9, 0],
                y: [20, -30 - (i % 5) * 8],
                x: [(i % 2 === 0 ? 1 : -1) * (8 + i)],
              }}
              transition={{
                duration: 2.1,
                repeat: Infinity,
                delay: i * 0.12,
                ease: "easeOut",
              }}
            />
          ))}

          {/* holographic tablet frame unfold */}
          <motion.div
            className="pointer-events-none absolute inset-[8%] rounded-[1.5rem] border border-cyan-400/30 sm:inset-[12%]"
            initial={{ opacity: 0, scaleY: 0.15, rotateX: 55 }}
            animate={
              phase === "unfold"
                ? { opacity: 0.85, scaleY: 1, rotateX: 0 }
                : { opacity: 0.35, scaleY: 0.55, rotateX: 28 }
            }
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
            style={{
              background:
                "linear-gradient(145deg, rgba(34,211,238,0.08), rgba(245,158,11,0.05))",
              boxShadow:
                "inset 0 0 40px rgba(34,211,238,0.15), 0 0 60px rgba(245,158,11,0.12)",
              transformPerspective: 900,
            }}
          />

          {/* scanning laser */}
          <motion.div
            className="pointer-events-none absolute inset-x-0 h-20 bg-gradient-to-b from-transparent via-cyan-300/45 to-transparent blur-[2px]"
            initial={{ top: "-12%" }}
            animate={{ top: "112%" }}
            transition={{ duration: 1.7, ease: "linear", repeat: Infinity }}
          />

          <button
            type="button"
            onClick={dismiss}
            className="absolute right-3 top-3 z-20 min-h-11 rounded-xl border border-white/20 bg-black/40 px-4 text-sm font-semibold text-slate-200 backdrop-blur-sm hover:bg-white/10 sm:right-5 sm:top-5"
          >
            Пропустить
          </button>

          <div className="relative z-10 flex w-full max-w-lg flex-col items-center px-6">
            {/* title ABOVE logo */}
            <motion.h1
              className="text-center font-display text-2xl font-bold leading-tight tracking-[0.06em] sm:text-3xl md:text-4xl"
              style={{
                background:
                  "linear-gradient(115deg, #FDE68A 0%, #F59E0B 35%, #22D3EE 70%, #67E8F9 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                filter:
                  "drop-shadow(0 0 18px rgba(245,158,11,0.45)) drop-shadow(0 0 28px rgba(34,211,238,0.35))",
              }}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.45 }}
            >
              АКАДЕМИЯ ДИКОГО ГУСЬ
            </motion.h1>
            <motion.p
              className="mt-2 text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-200/90 sm:text-xs"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              ТАКТИЧЕСКИЙ ПЛАНШЕТ • PRO MLBB
            </motion.p>

            {/* logo emerging from fog UNDER title */}
            <div className="relative mt-6 flex h-44 w-44 items-center justify-center sm:h-52 sm:w-52">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="absolute inset-0 rounded-full border border-cyan-400/35"
                  initial={{ scale: 0.65, opacity: 0.55 }}
                  animate={{ scale: 1.28 + i * 0.14, opacity: 0 }}
                  transition={{
                    duration: 1.8,
                    repeat: Infinity,
                    delay: i * 0.38,
                    ease: "easeOut",
                  }}
                  style={{ boxShadow: "0 0 24px rgba(34,211,238,0.3)" }}
                />
              ))}
              <motion.div
                className="absolute inset-[8%] rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(34,211,238,0.2), transparent 65%)",
                }}
                animate={{ opacity: [0.35, 0.75, 0.35], scale: [0.95, 1.05, 0.95] }}
                transition={{ duration: 1.6, repeat: Infinity }}
              />
              <motion.img
                src="/images/branding/goose-emblem.svg"
                alt="Академия Дикого Гусь"
                width={188}
                height={188}
                className="relative z-10 h-[78%] w-[78%] drop-shadow-[0_0_32px_rgba(245,158,11,0.55)]"
                initial={{ scale: 0.55, opacity: 0, y: 36, filter: "blur(8px)" }}
                animate={
                  phase === "boot"
                    ? { scale: 0.7, opacity: 0.35, y: 24, filter: "blur(6px)" }
                    : {
                        scale: 1,
                        opacity: 1,
                        y: 0,
                        filter: "blur(0px)",
                      }
                }
                transition={{ type: "spring", stiffness: 160, damping: 18 }}
              />
              <motion.span
                className="pointer-events-none absolute inset-[14%] rounded-full"
                animate={{
                  boxShadow: [
                    "0 0 22px rgba(34,211,238,0.35), 0 0 44px rgba(245,158,11,0.25)",
                    "0 0 40px rgba(34,211,238,0.55), 0 0 72px rgba(245,158,11,0.42)",
                    "0 0 22px rgba(34,211,238,0.35), 0 0 44px rgba(245,158,11,0.25)",
                  ],
                }}
                transition={{ duration: 1.45, repeat: Infinity }}
              />
            </div>

            {/* progress at bottom of splash content */}
            <motion.div
              className="mt-8 h-1.5 w-56 overflow-hidden rounded-full bg-white/10 sm:w-64"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 via-cyan-400 to-blue-500"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 2.05, ease: "easeInOut" }}
              />
            </motion.div>
            <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-slate-500">
              Загрузка планшета…
            </p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
