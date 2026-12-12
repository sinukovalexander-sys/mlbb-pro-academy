"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";
import { cn } from "@/lib/utils";

export const TUTORIAL_KEY = "wild_goose_tutorial_done";

type Step = {
  id: string;
  title: string;
  body: string;
  /** CSS selector via data-tutorial */
  target: string;
  href?: string;
  placement?: "top" | "bottom" | "left" | "right";
};

const STEPS: Step[] = [
  {
    id: "device",
    title: "Индикатор устройства",
    body: "Здесь видно режим: телефон / планшет / компьютер. Тапни — переключишь раскладку интерфейса.",
    target: "[data-tutorial='device-indicator']",
    href: "/",
    placement: "bottom",
  },
  {
    id: "role-course",
    title: "Курс по роли",
    body: "На главной — жёсткий курс 0→100% по твоей роли. Выбери роль и пройди чекпоинты.",
    target: "[data-tutorial='role-course']",
    href: "/",
    placement: "top",
  },
  {
    id: "map",
    title: "Клик по карте / тайминги",
    body: "В курсе роли кликай точки на карте Земли Рассвета — тренер проверяет тайминги.",
    target: "[data-tutorial='map-timing']",
    href: "/",
    placement: "top",
  },
  {
    id: "draft",
    title: "Драфт",
    body: "Контрпики, слабые стороны и тайминги строго по выбранному герою. Открой Драфт внизу.",
    target: "[data-tutorial='nav-draft']",
    href: "/draft",
    placement: "top",
  },
  {
    id: "synergies",
    title: "Связки",
    body: "Top-10 связок 5v5, трио-комбо и полный состав под пик. Собирай композиции, а не рандом.",
    target: "[data-tutorial='nav-synergies']",
    href: "/synergies",
    placement: "top",
  },
  {
    id: "items",
    title: "Предметы",
    body: "Энциклопедия артефактов и 6 слотов контрбая против угрозы врага.",
    target: "[data-tutorial='nav-items']",
    href: "/items",
    placement: "top",
  },
  {
    id: "duel",
    title: "1 на 1 против Бота",
    body: "Симулятор дуэли: сценарии брони, атаки с цифрами урона и советы тренера в 1 клик.",
    target: "[data-tutorial='nav-duel']",
    href: "/duel",
    placement: "top",
  },
  {
    id: "finish",
    title: "Готово, командир!",
    body: "Ты освоил кнопки планшета АКАДЕМИЯ ДИКОГО ГУСЯ. Гид всегда доступен в шапке: «❓ Гид по кнопкам».",
    target: "[data-tutorial='guide-button']",
    href: "/",
    placement: "bottom",
  },
];

type Rect = { top: number; left: number; width: number; height: number };

export function SiteTutorial({
  splashDone,
}: {
  splashDone: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [welcome, setWelcome] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [missing, setMissing] = useState(false);

  const step = STEPS[stepIndex];

  const finish = useCallback(() => {
    try {
      localStorage.setItem(TUTORIAL_KEY, "1");
    } catch {
      /* ignore */
    }
    setOpen(false);
    setWelcome(false);
    setStepIndex(0);
  }, []);

  const start = useCallback(() => {
    setWelcome(false);
    setStepIndex(0);
    setOpen(true);
  }, []);

  useEffect(() => {
    const onReplay = () => {
      setWelcome(false);
      setStepIndex(0);
      setOpen(true);
    };
    window.addEventListener("wild-goose-tutorial-replay", onReplay);
    return () =>
      window.removeEventListener("wild-goose-tutorial-replay", onReplay);
  }, []);

  useEffect(() => {
    if (!splashDone) return;
    // Never auto-start tutorial on admin — master needs the create-link UI, not /meta tour
    if (pathname.startsWith("/admin")) return;
    try {
      if (localStorage.getItem(TUTORIAL_KEY) === "1") return;
    } catch {
      /* ignore */
    }
    setWelcome(true);
  }, [splashDone, pathname]);

  // If user opens admin while tutorial is running — abort so we don't router.push to /meta etc.
  useEffect(() => {
    if (!pathname.startsWith("/admin")) return;
    if (!welcome && !open) return;
    setWelcome(false);
    setOpen(false);
  }, [pathname, welcome, open]);

  const measure = useCallback(() => {
    if (!open || !step) return;
    const el = document.querySelector(step.target) as HTMLElement | null;
    if (!el) {
      setMissing(true);
      setRect(null);
      return;
    }
    setMissing(false);
    const r = el.getBoundingClientRect();
    const pad = 8;
    setRect({
      top: r.top - pad,
      left: r.left - pad,
      width: r.width + pad * 2,
      height: r.height + pad * 2,
    });
    el.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [open, step]);

  useLayoutEffect(() => {
    if (!open || !step) return;
    // Hard stop: never navigate away from admin while spotlight tour runs
    if (pathname.startsWith("/admin")) return;
    let cancelled = false;
    const go = async () => {
      if (step.href && pathname !== step.href) {
        router.push(step.href);
        // wait for route + paint
        await new Promise((r) => setTimeout(r, 380));
      }
      if (cancelled) return;
      // role course map may need role selected + stage 2
      if (step.id === "map") {
        let map = document.querySelector("[data-tutorial='map-timing']");
        if (!map) {
          const roleBtn = document.querySelector(
            "[data-tutorial='role-course'] button",
          ) as HTMLButtonElement | null;
          roleBtn?.click();
          await new Promise((r) => setTimeout(r, 220));
        }
        map = document.querySelector("[data-tutorial='map-timing']");
        if (!map) {
          const mapTab = Array.from(
            document.querySelectorAll("[data-tutorial='role-course'] button"),
          ).find((b) => b.textContent?.includes("2. Карта")) as
            | HTMLButtonElement
            | undefined;
          mapTab?.click();
          await new Promise((r) => setTimeout(r, 220));
        }
      }
      if (cancelled) return;
      measure();
      // retry a couple times for lazy layout
      window.setTimeout(measure, 200);
      window.setTimeout(measure, 500);
    };
    void go();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [open, step, pathname, router, measure]);

  function next() {
    if (stepIndex >= STEPS.length - 1) {
      finish();
      return;
    }
    setStepIndex((i) => i + 1);
  }

  if (!welcome && !open) return null;

  return (
    <AnimatePresence>
      {welcome ? (
        <motion.div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="w-full max-w-md rounded-2xl border border-amber-400/30 bg-[#0B1220] p-5 shadow-[0_0_40px_rgba(245,158,11,0.2)]"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
          >
            <p className="font-display text-lg font-bold text-amber-200">
              ДОБРО ПОЖАЛОВАТЬ В АКАДЕМИЮ ДИКОГО ГУСЯ
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Покажу 8 кнопок и зон планшета в стиле обучения MLBB: подсветка,
              затемнение остального, коротко и по делу.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={start}
                className="min-h-12 flex-1 rounded-xl border border-amber-400/50 bg-amber-400/20 text-sm font-bold text-amber-50"
              >
                🚀 Начать обучение (8 шагов)
              </button>
              <button
                type="button"
                onClick={finish}
                className="min-h-12 flex-1 rounded-xl border border-white/15 bg-white/5 text-sm font-semibold text-slate-200"
              >
                Пропустить
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}

      {open && step ? (
        <motion.div
          className="fixed inset-0 z-[95]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* dim overlay with hole */}
          <svg className="absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <mask id="tut-mask">
                <rect width="100%" height="100%" fill="white" />
                {rect ? (
                  <rect
                    x={rect.left}
                    y={rect.top}
                    width={rect.width}
                    height={rect.height}
                    rx="12"
                    fill="black"
                  />
                ) : null}
              </mask>
            </defs>
            <rect
              width="100%"
              height="100%"
              fill="rgba(0,0,0,0.72)"
              mask="url(#tut-mask)"
            />
          </svg>

          {rect ? (
            <motion.div
              className="pointer-events-none absolute rounded-xl border-2 border-amber-400 shadow-[0_0_0_4px_rgba(245,158,11,0.25),0_0_28px_rgba(34,211,238,0.35)]"
              style={{
                top: rect.top,
                left: rect.left,
                width: rect.width,
                height: rect.height,
              }}
              initial={{ opacity: 0.5, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
            />
          ) : null}

          {rect ? (
            <motion.div
              className="pointer-events-none absolute z-[96] text-sm font-bold text-amber-200"
              style={{
                top: Math.max(8, rect.top - 28),
                left: Math.min(
                  window.innerWidth - 140,
                  Math.max(8, rect.left),
                ),
              }}
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 1.1, repeat: Infinity }}
            >
              👆 Нажми сюда
            </motion.div>
          ) : null}

          <div
            className={cn(
              "absolute z-[97] w-[min(92vw,22rem)] rounded-2xl border border-cyan-400/30 bg-[#0B1220]/95 p-4 shadow-xl backdrop-blur-md",
              !rect && "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2",
            )}
            style={
              rect
                ? cardPosition(rect, step.placement ?? "bottom")
                : undefined
            }
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
              Шаг {stepIndex + 1} / {STEPS.length}
            </p>
            <h3 className="mt-1 font-display text-base font-bold text-white">
              {step.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
              {step.body}
            </p>
            {missing ? (
              <p className="mt-2 text-xs text-amber-200/90">
                Элемент подгружается… Можно жать «Дальше».
              </p>
            ) : null}
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={finish}
                className="min-h-11 flex-1 rounded-xl border border-white/15 bg-white/5 text-xs font-semibold text-slate-300"
              >
                Закрыть
              </button>
              <button
                type="button"
                onClick={next}
                className="min-h-11 flex-[1.4] rounded-xl border border-amber-400/50 bg-amber-400/20 text-sm font-bold text-amber-50"
              >
                {stepIndex >= STEPS.length - 1 ? "Готово" : "Дальше ->"}
              </button>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function cardPosition(
  rect: Rect,
  placement: "top" | "bottom" | "left" | "right",
): { left: number; top: number } {
  const gap = 14;
  if (placement === "top") {
    return {
      left: Math.min(
        typeof window !== "undefined" ? window.innerWidth - 360 : rect.left,
        Math.max(8, rect.left),
      ),
      top: Math.max(8, rect.top - gap - 180),
    };
  }
  if (placement === "left") {
    return {
      left: Math.max(8, rect.left - 360),
      top: Math.max(8, rect.top),
    };
  }
  if (placement === "right") {
    return {
      left: Math.min(
        typeof window !== "undefined" ? window.innerWidth - 360 : rect.left + rect.width,
        rect.left + rect.width + gap,
      ),
      top: Math.max(8, rect.top),
    };
  }
  // bottom
  return {
    left: Math.min(
      typeof window !== "undefined" ? window.innerWidth - 360 : rect.left,
      Math.max(8, rect.left),
    ),
    top: Math.min(
      typeof window !== "undefined" ? window.innerHeight - 220 : rect.top + rect.height,
      rect.top + rect.height + gap,
    ),
  };
}

export function replayTutorial() {
  window.dispatchEvent(new Event("wild-goose-tutorial-replay"));
}
