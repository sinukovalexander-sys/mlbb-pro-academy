"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import catalog from "@/data/tutorial-catalog.json";
import { useDevice } from "@/components/DeviceProvider";
import { cn } from "@/lib/utils";

const HASH_KEY = "wild_goose_tutorial_hash";
const SEEN_KEY = "wild_goose_auto_seen";

type Discovered = {
  el: HTMLElement;
  label: string;
  help: string;
};

function readHelp(el: HTMLElement): string {
  return (
    el.getAttribute("data-help") ||
    el.getAttribute("aria-label") ||
    el.getAttribute("title") ||
    el.textContent?.trim().slice(0, 80) ||
    "Интерактивный элемент"
  );
}

function discoverInteractive(root: ParentNode = document): Discovered[] {
  const selector = [
    "button:not([disabled])",
    "[role='tab']",
    "select",
    "a[href]",
    "[data-help]",
    "[data-tutorial]",
    ".hero-tap-card",
    ".item-tap-card",
    "[data-action]",
  ].join(",");

  const nodes = Array.from(root.querySelectorAll(selector)) as HTMLElement[];
  const out: Discovered[] = [];
  const seen = new WeakSet<HTMLElement>();

  for (const el of nodes) {
    if (seen.has(el)) continue;
    seen.add(el);
    if (el.closest("[data-tutorial-overlay], [aria-hidden='true']")) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) continue;
    const label =
      el.getAttribute("data-tutorial") ||
      el.getAttribute("data-help") ||
      el.tagName.toLowerCase();
    out.push({ el, label, help: readHelp(el) });
  }
  return out;
}

export function AutoTutorialEngine({
  splashDone,
}: {
  splashDone: boolean;
}) {
  const pathname = usePathname();
  const { mode } = useDevice();
  const [banner, setBanner] = useState(false);
  const [delta, setDelta] = useState(0);
  const [xray, setXray] = useState(false);
  const [spotlight, setSpotlight] = useState<Discovered | null>(null);
  const [queue, setQueue] = useState<Discovered[]>([]);
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
  } | null>(null);

  const hash = catalog.TUTORIAL_HASH || "bootstrap";
  const catalogCount = catalog.count || 0;

  useEffect(() => {
    if (!splashDone) return;
    if (pathname.startsWith("/admin")) return;
    try {
      const prev = localStorage.getItem(HASH_KEY);
      if (!prev) {
        localStorage.setItem(HASH_KEY, hash);
        return;
      }
      if (prev !== hash) {
        const seenRaw = localStorage.getItem(SEEN_KEY);
        const seenCount = seenRaw ? Number(seenRaw) || 0 : 0;
        const n = Math.max(1, catalogCount - seenCount);
        setDelta(n);
        setBanner(true);
      }
    } catch {
      /* ignore */
    }
  }, [splashDone, pathname, hash, catalogCount]);

  const measure = useCallback((el: HTMLElement | null) => {
    if (!el) {
      setRect(null);
      return;
    }
    if (mode === "phone") {
      el.scrollIntoView({ block: "center", behavior: "smooth", inline: "nearest" });
    }
    const r = el.getBoundingClientRect();
    const pad = 6;
    setRect({
      top: r.top - pad,
      left: r.left - pad,
      width: r.width + pad * 2,
      height: r.height + pad * 2,
    });
  }, [mode]);

  useEffect(() => {
    if (!spotlight) return;
    measure(spotlight.el);
    const onScroll = () => measure(spotlight.el);
    window.addEventListener("resize", onScroll);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [spotlight, measure, step]);

  useEffect(() => {
    if (!xray) return;
    const paint = () => {
      const items = discoverInteractive();
      for (const { el, help } of items) {
        if (el.dataset.xrayHint) continue;
        el.dataset.xrayHint = "1";
        el.classList.add("ring-1", "ring-cyan-400/40");
        if (!el.title) el.title = help;
      }
    };
    paint();
    const mo = new MutationObserver(() => paint());
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      document.querySelectorAll("[data-xray-hint]").forEach((node) => {
        const el = node as HTMLElement;
        el.classList.remove("ring-1", "ring-cyan-400/40");
        delete el.dataset.xrayHint;
      });
    };
  }, [xray, pathname]);

  // Keep discovering on tab / route changes for future spotlight tours
  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    let timer: number | undefined;
    const mo = new MutationObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        discoverInteractive();
      }, 180);
    });
    mo.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-tutorial", "data-help", "role", "aria-selected"],
    });
    return () => {
      mo.disconnect();
      window.clearTimeout(timer);
    };
  }, [pathname]);

  function startDiscoveryTour() {
    const items = discoverInteractive().filter(
      (d) =>
        d.el.hasAttribute("data-help") ||
        d.el.hasAttribute("data-tutorial") ||
        d.el.getAttribute("role") === "tab",
    );
    const unique: Discovered[] = [];
    const labels = new Set<string>();
    for (const d of items) {
      const k = `${d.label}|${d.help}`;
      if (labels.has(k)) continue;
      labels.add(k);
      unique.push(d);
      if (unique.length >= 12) break;
    }
    setQueue(unique);
    setStep(0);
    setSpotlight(unique[0] ?? null);
    setBanner(false);
    try {
      localStorage.setItem(HASH_KEY, hash);
      localStorage.setItem(SEEN_KEY, String(catalogCount));
    } catch {
      /* ignore */
    }
  }

  function dismissBanner() {
    setBanner(false);
    try {
      localStorage.setItem(HASH_KEY, hash);
      localStorage.setItem(SEEN_KEY, String(catalogCount));
    } catch {
      /* ignore */
    }
  }

  function nextSpot() {
    if (step >= queue.length - 1) {
      setSpotlight(null);
      setQueue([]);
      return;
    }
    const n = step + 1;
    setStep(n);
    setSpotlight(queue[n] ?? null);
  }

  const tip = useMemo(() => spotlight?.help ?? "", [spotlight]);

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      <AnimatePresence>
        {banner ? (
          <motion.div
            className="fixed inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] z-[85] mx-auto max-w-lg sm:inset-x-auto"
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
          >
            <div className="rounded-2xl border border-cyan-400/40 bg-[#0B1220]/95 p-3 shadow-[0_0_28px_rgba(34,211,238,0.25)] backdrop-blur-md">
              <p className="text-sm font-semibold text-cyan-100">
                🆕 Обновление Академии! Изучить новые кнопки (+{delta})
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={startDiscoveryTour}
                  className="tap-target min-h-11 flex-1 rounded-xl border border-amber-400/50 bg-amber-400/20 px-3 text-xs font-bold text-amber-50"
                >
                  Изучить
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setXray(true);
                    dismissBanner();
                  }}
                  className="tap-target min-h-11 flex-1 rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-3 text-xs font-semibold text-cyan-100"
                >
                  Рентген-подсказки
                </button>
                <button
                  type="button"
                  onClick={dismissBanner}
                  className="tap-target min-h-11 rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-semibold text-slate-300"
                >
                  Позже
                </button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {xray ? (
        <button
          type="button"
          onClick={() => setXray(false)}
          className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-3 z-[86] min-h-11 rounded-xl border border-cyan-400/40 bg-[#0B1220]/95 px-3 text-xs font-bold text-cyan-100 shadow-lg"
          data-tutorial-overlay
        >
          Выкл. рентген
        </button>
      ) : null}

      <AnimatePresence>
        {spotlight && rect ? (
          <motion.div
            className="fixed inset-0 z-[96]"
            data-tutorial-overlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <svg className="absolute inset-0 h-full w-full" aria-hidden>
              <defs>
                <mask id="auto-tut-mask">
                  <rect width="100%" height="100%" fill="white" />
                  <rect
                    x={rect.left}
                    y={rect.top}
                    width={rect.width}
                    height={rect.height}
                    rx="12"
                    fill="black"
                  />
                </mask>
              </defs>
              <rect
                width="100%"
                height="100%"
                fill="rgba(0,0,0,0.68)"
                mask="url(#auto-tut-mask)"
              />
            </svg>
            <div
              className="pointer-events-none absolute rounded-xl border-2 border-cyan-300 shadow-[0_0_0_4px_rgba(34,211,238,0.25)]"
              style={{
                top: rect.top,
                left: rect.left,
                width: rect.width,
                height: rect.height,
              }}
            />
            <div
              className={cn(
                "absolute z-[97] w-[min(92vw,22rem)] rounded-2xl border border-cyan-400/30 bg-[#0B1220]/95 p-4 shadow-xl",
              )}
              style={{
                left: Math.min(
                  typeof window !== "undefined" ? window.innerWidth - 340 : 8,
                  Math.max(8, rect.left),
                ),
                top: Math.min(
                  typeof window !== "undefined" ? window.innerHeight - 200 : 8,
                  rect.top + rect.height + 12,
                ),
              }}
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                Авто-гид {step + 1}/{queue.length}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-200">{tip}</p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSpotlight(null);
                    setQueue([]);
                  }}
                  className="min-h-11 flex-1 rounded-xl border border-white/15 bg-white/5 text-xs font-semibold text-slate-300"
                >
                  Закрыть
                </button>
                <button
                  type="button"
                  onClick={nextSpot}
                  className="min-h-11 flex-[1.3] rounded-xl border border-cyan-400/50 bg-cyan-400/20 text-sm font-bold text-cyan-50"
                >
                  {step >= queue.length - 1 ? "Готово" : "Дальше"}
                </button>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
