"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

const SESSION_KEY = "mlbb-splash-seen";
const SPLASH_MS = 1800;

export function TabletSplash() {
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<"boot" | "unfold">("boot");

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "1") return;
    } catch {
      /* ignore */
    }
    setVisible(true);
    const unfold = window.setTimeout(() => setPhase("unfold"), 1400);
    const t = window.setTimeout(() => dismiss(), SPLASH_MS);
    return () => {
      window.clearTimeout(t);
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
  }

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#05080f]"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.04,
            filter: "brightness(1.4)",
          }}
          transition={{ duration: 0.45 }}
        >
          <div className="pointer-events-none absolute inset-0 neon-grid opacity-50" />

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
            className="pointer-events-none absolute inset-x-0 h-20 bg-gradient-to-b from-transparent via-cyan-300/50 to-transparent blur-[2px]"
            initial={{ top: "-12%" }}
            animate={{ top: "112%" }}
            transition={{ duration: 1.55, ease: "linear", repeat: Infinity }}
          />

          {/* pulsing rings + emblem */}
          <div className="relative z-10 flex flex-col items-center px-6">
            <div className="relative flex h-40 w-40 items-center justify-center sm:h-48 sm:w-48">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="absolute inset-0 rounded-full border border-cyan-400/40"
                  initial={{ scale: 0.7, opacity: 0.6 }}
                  animate={{ scale: 1.25 + i * 0.12, opacity: 0 }}
                  transition={{
                    duration: 1.6,
                    repeat: Infinity,
                    delay: i * 0.35,
                    ease: "easeOut",
                  }}
                  style={{
                    boxShadow: "0 0 24px rgba(34,211,238,0.35)",
                  }}
                />
              ))}
              <motion.img
                src="/images/branding/goose-emblem.svg"
                alt=""
                width={168}
                height={168}
                className="relative z-10 h-[70%] w-[70%] drop-shadow-[0_0_28px_rgba(245,158,11,0.55)]"
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 16 }}
              />
              <motion.span
                className="pointer-events-none absolute inset-[18%] rounded-full"
                animate={{
                  boxShadow: [
                    "0 0 20px rgba(34,211,238,0.35), 0 0 40px rgba(245,158,11,0.25)",
                    "0 0 36px rgba(34,211,238,0.55), 0 0 70px rgba(245,158,11,0.4)",
                    "0 0 20px rgba(34,211,238,0.35), 0 0 40px rgba(245,158,11,0.25)",
                  ],
                }}
                transition={{ duration: 1.4, repeat: Infinity }}
              />
            </div>

            <motion.h1
              className="mt-5 text-center font-display text-xl font-bold tracking-[0.08em] text-amber-300 sm:text-2xl"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              АКАДЕМИЯ ДИКИЙ ГУСЬ
            </motion.h1>
            <motion.p
              className="mt-2 text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-cyan-200/90 sm:text-xs"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.28 }}
            >
              ТАКТИЧЕСКИЙ ПЛАНШЕТ • PRO MLBB
            </motion.p>

            <motion.div
              className="mt-6 h-1 w-52 overflow-hidden rounded-full bg-white/10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 via-cyan-400 to-blue-500"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 1.65, ease: "easeInOut" }}
              />
            </motion.div>

            <button
              type="button"
              onClick={dismiss}
              className="relative z-10 mt-7 min-h-11 rounded-xl border border-white/20 bg-white/5 px-5 text-sm font-semibold text-slate-200 hover:bg-white/10"
            >
              Пропустить
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
