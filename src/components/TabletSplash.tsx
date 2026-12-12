"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

const SESSION_KEY = "mlbb-splash-seen";

export function TabletSplash() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SESSION_KEY) === "1") return;
    } catch {
      /* ignore */
    }
    setVisible(true);
    const t = window.setTimeout(() => dismiss(), 1200);
    return () => window.clearTimeout(t);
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
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="pointer-events-none absolute inset-0 neon-grid opacity-60" />
          <motion.div
            className="pointer-events-none absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-cyan-400/40 to-transparent blur-sm"
            initial={{ top: "-10%" }}
            animate={{ top: "110%" }}
            transition={{ duration: 1.15, ease: "linear" }}
          />
          <motion.p
            className="relative z-10 px-6 text-center font-display text-sm font-semibold tracking-[0.12em] text-cyan-100 sm:text-base"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Загрузка тактического планшета MLBB…
          </motion.p>
          <motion.div
            className="relative z-10 mt-6 h-1 w-48 overflow-hidden rounded-full bg-white/10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-cyan-400 to-blue-500"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 1.1, ease: "easeInOut" }}
            />
          </motion.div>
          <button
            type="button"
            onClick={dismiss}
            className="relative z-10 mt-8 min-h-11 rounded-xl border border-white/20 bg-white/5 px-5 text-sm font-semibold text-slate-200 hover:bg-white/10"
          >
            Пропустить
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
