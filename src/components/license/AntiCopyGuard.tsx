"use client";

import { useEffect, useState } from "react";

/**
 * Best-effort UX deterrent only — not unbreakable.
 * Real gate is server-side cookies + API auth.
 */
export function AntiCopyGuard({ enabled }: { enabled: boolean }) {
  const [devtools, setDevtools] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    const onContext = (e: MouseEvent) => {
      e.preventDefault();
    };

    const onKey = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const ctrl = e.ctrlKey || e.metaKey;
      if (
        key === "f12" ||
        (ctrl && e.shiftKey && (key === "i" || key === "j" || key === "c")) ||
        (ctrl && (key === "u" || key === "s" || key === "c"))
      ) {
        e.preventDefault();
        e.stopPropagation();
        setDevtools(true);
      }
    };

    const onCopy = (e: ClipboardEvent) => {
      e.preventDefault();
    };

    document.addEventListener("contextmenu", onContext);
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("copy", onCopy);

    // Rough DevTools open heuristic (window size gap)
    let last = 0;
    const probe = () => {
      const widthGap = Math.abs(window.outerWidth - window.innerWidth) > 160;
      const heightGap = Math.abs(window.outerHeight - window.innerHeight) > 160;
      const now = Date.now();
      if ((widthGap || heightGap) && now - last > 800) {
        last = now;
        setDevtools(true);
      }
    };
    const interval = window.setInterval(probe, 1200);

    document.documentElement.classList.add("wga-no-select");

    return () => {
      document.removeEventListener("contextmenu", onContext);
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("copy", onCopy);
      window.clearInterval(interval);
      document.documentElement.classList.remove("wga-no-select");
    };
  }, [enabled]);

  if (!enabled || !devtools) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/90 p-6">
      <div className="max-w-md rounded-2xl border border-amber-400/40 bg-[#0B1220] p-6 text-center">
        <p className="font-display text-lg font-bold text-amber-300">
          © АКАДЕМИЯ ДИКОГО ГУСЯ
        </p>
        <p className="mt-3 text-sm text-slate-300">
          Контент защищён. Копирование и разбор инструментов разработчика
          запрещены. Это UX-защита — настоящий доступ проверяется на сервере.
        </p>
        <button
          type="button"
          className="mt-5 min-h-11 rounded-xl border border-white/20 bg-white/10 px-4 text-sm font-semibold text-white"
          onClick={() => setDevtools(false)}
        >
          Закрыть предупреждение
        </button>
      </div>
    </div>
  );
}
