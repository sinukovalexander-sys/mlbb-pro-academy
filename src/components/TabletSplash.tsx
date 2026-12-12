"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

const SESSION_KEY = "mlbb-splash-seen";
const SPLASH_MS = 2500;

type Phase = "boot" | "outline" | "scan" | "activate" | "unfold";

const PARTICLES = Array.from({ length: 36 }, (_, i) => ({
  id: i,
  x: (i * 37 + 11) % 100,
  y: (i * 53 + 7) % 100,
  size: 1.2 + (i % 5) * 0.55,
  gold: i % 3 !== 0,
  dur: 2.2 + (i % 6) * 0.35,
  delay: (i % 12) * 0.11,
  drift: 18 + (i % 7) * 6,
}));

export function TabletSplash({ onFinished }: { onFinished?: () => void }) {
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<Phase>("boot");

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
    const outline = window.setTimeout(() => setPhase("outline"), 320);
    const scan = window.setTimeout(() => setPhase("scan"), 720);
    const activate = window.setTimeout(() => setPhase("activate"), 1550);
    const unfold = window.setTimeout(() => setPhase("unfold"), 1900);
    const t = window.setTimeout(() => dismiss(), SPLASH_MS);
    return () => {
      window.clearTimeout(t);
      window.clearTimeout(outline);
      window.clearTimeout(scan);
      window.clearTimeout(activate);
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
    window.setTimeout(() => onFinished?.(), 520);
  }

  const fillReveal = useMemo(() => {
    if (phase === "boot" || phase === "outline") return 0;
    if (phase === "scan") return 1;
    return 1;
  }, [phase]);

  const showShock =
    phase === "activate" || phase === "unfold";

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden"
          style={{
            background:
              "radial-gradient(ellipse 90% 70% at 50% 40%, #0a1224 0%, #04060c 55%, #020308 100%)",
            perspective: "1200px",
          }}
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.08,
            filter: "brightness(1.55)",
            rotateX: -6,
          }}
          transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* deep vignette */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.72) 100%)",
            }}
          />

          {/* 3D tactical grid floor */}
          <motion.div
            className="pointer-events-none absolute inset-x-[-20%] bottom-[-35%] h-[70%] origin-bottom"
            initial={{ opacity: 0, rotateX: 68 }}
            animate={{
              opacity: phase === "unfold" ? 0.35 : 0.55,
              rotateX: 68,
            }}
            transition={{ duration: 0.8 }}
            style={{
              transformStyle: "preserve-3d",
              backgroundImage: `
                linear-gradient(rgba(34,211,238,0.22) 1px, transparent 1px),
                linear-gradient(90deg, rgba(245,158,11,0.14) 1px, transparent 1px)
              `,
              backgroundSize: "48px 48px",
              maskImage:
                "linear-gradient(to top, rgba(0,0,0,0.85), transparent 85%)",
              WebkitMaskImage:
                "linear-gradient(to top, rgba(0,0,0,0.85), transparent 85%)",
              boxShadow: "0 0 80px rgba(34,211,238,0.12)",
            }}
          />

          {/* floating particles */}
          {PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              className="pointer-events-none absolute rounded-full"
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: p.size,
                height: p.size,
                background: p.gold
                  ? "rgba(253,230,138,0.9)"
                  : "rgba(103,232,249,0.9)",
                boxShadow: p.gold
                  ? "0 0 8px rgba(245,158,11,0.7)"
                  : "0 0 8px rgba(34,211,238,0.7)",
              }}
              initial={{ opacity: 0, y: 12 }}
              animate={{
                opacity: [0, 0.95, 0.2, 0.9, 0],
                y: [12, -p.drift, -p.drift * 1.4],
                x: [(p.id % 2 === 0 ? 1 : -1) * (6 + (p.id % 5))],
              }}
              transition={{
                duration: p.dur,
                repeat: Infinity,
                delay: p.delay,
                ease: "easeOut",
              }}
            />
          ))}

          {/* holographic radar */}
          <div className="pointer-events-none absolute left-1/2 top-[52%] h-[min(72vw,420px)] w-[min(72vw,420px)] -translate-x-1/2 -translate-y-1/2">
            <svg viewBox="0 0 400 400" className="h-full w-full opacity-70">
              <defs>
                <radialGradient id="radarGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.18" />
                  <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#000" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="200" cy="200" r="190" fill="url(#radarGlow)" />
              {[70, 110, 150, 185].map((r) => (
                <circle
                  key={r}
                  cx="200"
                  cy="200"
                  r={r}
                  fill="none"
                  stroke="rgba(34,211,238,0.28)"
                  strokeWidth="1"
                  strokeDasharray={r === 150 ? "4 6" : undefined}
                />
              ))}
              <circle
                cx="200"
                cy="200"
                r="185"
                fill="none"
                stroke="rgba(245,158,11,0.25)"
                strokeWidth="1.2"
                strokeDasharray="8 10"
              />
              <line
                x1="200"
                y1="20"
                x2="200"
                y2="380"
                stroke="rgba(34,211,238,0.15)"
                strokeWidth="1"
              />
              <line
                x1="20"
                y1="200"
                x2="380"
                y2="200"
                stroke="rgba(34,211,238,0.15)"
                strokeWidth="1"
              />
              <defs>
                <linearGradient
                  id="radarSweep"
                  x1="200"
                  y1="200"
                  x2="280"
                  y2="60"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#22D3EE" stopOpacity="0.55" />
                  <stop offset="1" stopColor="#22D3EE" stopOpacity="0" />
                </linearGradient>
              </defs>
              <motion.g
                style={{ transformOrigin: "200px 200px" }}
                animate={{ rotate: 360 }}
                transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
              >
                <path
                  d="M200 200 L200 28 A172 172 0 0 1 340 120 Z"
                  fill="url(#radarSweep)"
                  opacity="0.55"
                />
                <line
                  x1="200"
                  y1="200"
                  x2="200"
                  y2="28"
                  stroke="#67E8F9"
                  strokeWidth="1.5"
                  opacity="0.85"
                />
              </motion.g>
              {/* blips */}
              {[
                [128, 96],
                [268, 148],
                [156, 262],
                [292, 238],
              ].map(([bx, by], i) => (
                <motion.circle
                  key={i}
                  cx={bx}
                  cy={by}
                  r="3"
                  fill={i % 2 === 0 ? "#F59E0B" : "#22D3EE"}
                  animate={{ opacity: [0.2, 1, 0.2], r: [2, 4, 2] }}
                  transition={{
                    duration: 1.4,
                    repeat: Infinity,
                    delay: i * 0.28,
                  }}
                />
              ))}
            </svg>
          </div>

          {/* holographic tablet frame — unfolds at end */}
          <motion.div
            className="pointer-events-none absolute inset-[6%] rounded-[1.75rem] border border-cyan-400/25 sm:inset-[10%]"
            initial={{ opacity: 0, scaleY: 0.08, rotateX: 72, scale: 0.92 }}
            animate={
              phase === "unfold"
                ? {
                    opacity: 0.95,
                    scaleY: 1,
                    rotateX: 0,
                    scale: 1,
                    borderColor: "rgba(245,158,11,0.45)",
                  }
                : phase === "activate"
                  ? {
                      opacity: 0.55,
                      scaleY: 0.72,
                      rotateX: 18,
                      scale: 0.97,
                    }
                  : {
                      opacity: 0.22,
                      scaleY: 0.28,
                      rotateX: 48,
                      scale: 0.94,
                    }
            }
            transition={{ type: "spring", stiffness: 110, damping: 16 }}
            style={{
              background:
                "linear-gradient(155deg, rgba(34,211,238,0.1), rgba(245,158,11,0.06) 50%, rgba(8,12,24,0.4))",
              boxShadow:
                "inset 0 0 50px rgba(34,211,238,0.18), 0 0 80px rgba(245,158,11,0.14), 0 0 120px rgba(34,211,238,0.08)",
              transformStyle: "preserve-3d",
            }}
          />

          <button
            type="button"
            onClick={dismiss}
            className="absolute right-3 top-3 z-30 min-h-11 rounded-xl border border-white/20 bg-black/50 px-4 text-sm font-semibold text-slate-200 backdrop-blur-sm hover:bg-white/10 sm:right-5 sm:top-5"
          >
            Пропустить
          </button>

          <div className="relative z-20 flex w-full max-w-2xl flex-col items-center px-5">
            {/* title */}
            <motion.h1
              className="splash-welcome-title text-center font-display text-[clamp(1.05rem,4.2vw,2.05rem)] font-bold leading-tight tracking-[0.04em]"
              initial={{ opacity: 0, y: -18, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.05, duration: 0.55, ease: "easeOut" }}
            >
              ДОБРО ПОЖАЛОВАТЬ В АКАДЕМИЮ ДИКОГО ГУСЯ
            </motion.h1>
            <motion.p
              className="mt-2 text-center text-[10px] font-semibold uppercase tracking-[0.28em] text-cyan-200/85 sm:text-[11px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.28 }}
            >
              ТАКТИЧЕСКИЙ ПЛАНШЕТ · PRO MLBB
            </motion.p>

            {/* cinematic emblem */}
            <div className="relative mt-5 flex h-[min(48vw,240px)] w-[min(48vw,240px)] items-center justify-center sm:mt-6">
              {/* shockwave rings */}
              {showShock
                ? [0, 1, 2].map((i) => (
                    <motion.span
                      key={`shock-${i}`}
                      className="absolute inset-0 rounded-full border border-amber-300/70"
                      initial={{ scale: 0.55, opacity: 0.85 }}
                      animate={{ scale: 1.55 + i * 0.22, opacity: 0 }}
                      transition={{
                        duration: 0.75,
                        delay: i * 0.08,
                        ease: "easeOut",
                      }}
                      style={{
                        boxShadow:
                          "0 0 30px rgba(245,158,11,0.45), 0 0 50px rgba(34,211,238,0.3)",
                      }}
                    />
                  ))
                : null}

              {showShock ? (
                <motion.div
                  className="pointer-events-none absolute inset-[-10%] rounded-full"
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: [0.9, 0], scale: [0.5, 1.6] }}
                  transition={{ duration: 0.55, ease: "easeOut" }}
                  style={{
                    background:
                      "radial-gradient(circle, rgba(253,230,138,0.55), rgba(34,211,238,0.25) 40%, transparent 70%)",
                  }}
                />
              ) : null}

              <GooseEmblem
                phase={phase}
                fillReveal={fillReveal}
              />
            </div>

            <motion.div
              className="mt-6 h-1.5 w-56 overflow-hidden rounded-full bg-white/10 sm:w-72"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 via-cyan-300 to-blue-500"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 2.35, ease: "easeInOut" }}
              />
            </motion.div>
            <p className="mt-2 text-[10px] uppercase tracking-[0.2em] text-slate-500">
              {phase === "unfold"
                ? "Активация планшета…"
                : phase === "activate"
                  ? "Системы онлайн"
                  : "Инициализация голограммы…"}
            </p>
          </div>

        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function GooseEmblem({
  phase,
  fillReveal,
}: {
  phase: Phase;
  fillReveal: number;
}) {
  const outlineOnly = phase === "boot" || phase === "outline";
  const scanning = phase === "scan";

  return (
    <div className="relative h-full w-full">
      <svg
        viewBox="0 0 240 240"
        className="relative z-10 h-full w-full drop-shadow-[0_0_28px_rgba(245,158,11,0.45)]"
        aria-label="Академия Дикого Гуся"
      >
        <defs>
          <linearGradient id="gGold" x1="40" y1="20" x2="200" y2="220">
            <stop stopColor="#FDE68A" />
            <stop offset="0.45" stopColor="#F59E0B" />
            <stop offset="1" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id="gCyan" x1="60" y1="40" x2="180" y2="200">
            <stop stopColor="#A5F3FC" />
            <stop offset="0.5" stopColor="#22D3EE" />
            <stop offset="1" stopColor="#0891B2" />
          </linearGradient>
          <filter id="neonGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.8" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <clipPath id="scanClip">
            <motion.rect
              x="0"
              width="240"
              initial={{ y: 0, height: 0 }}
              animate={
                fillReveal
                  ? { y: 0, height: 240 }
                  : { y: 0, height: 0 }
              }
              transition={
                scanning
                  ? { duration: 0.78, ease: "linear" }
                  : { duration: 0.01 }
              }
            />
          </clipPath>
          <linearGradient id="laserGrad" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#22D3EE" stopOpacity="0" />
            <stop offset="0.45" stopColor="#ECFEFF" stopOpacity="0.95" />
            <stop offset="0.55" stopColor="#FDE68A" stopOpacity="0.9" />
            <stop offset="1" stopColor="#F59E0B" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* neon outline layer — always visible after boot */}
        <motion.g
          filter="url(#neonGlow)"
          initial={{ opacity: 0 }}
          animate={{
            opacity: phase === "boot" ? 0.15 : 1,
          }}
          transition={{ duration: 0.35 }}
        >
          <path
            d="M78 128 C52 118 34 98 28 78 C42 84 58 92 72 104 C66 92 58 78 56 64 C70 76 86 96 94 118 C90 122 84 126 78 128 Z"
            fill="none"
            stroke="#22D3EE"
            strokeWidth="2.4"
          />
          <path
            d="M162 128 C188 118 206 98 212 78 C198 84 182 92 168 104 C174 92 182 78 184 64 C170 76 154 96 146 118 C150 122 156 126 162 128 Z"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="2.4"
          />
          <path
            d="M48 78 L72 52 H168 L192 78 L176 86 H64 Z"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="2.2"
          />
          <rect
            x="58"
            y="88"
            width="124"
            height="22"
            rx="4"
            fill="none"
            stroke="#22D3EE"
            strokeWidth="2"
          />
          <path
            d="M92 168 C88 148 96 128 118 118 C128 114 138 116 146 122 C156 130 160 142 156 154 C152 168 140 178 122 180 C104 182 96 176 92 168 Z"
            fill="none"
            stroke="#FDE68A"
            strokeWidth="2.6"
          />
          <path
            d="M146 122 C162 118 178 124 186 136 C190 142 188 148 180 150 C168 152 156 146 148 138 Z"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="1.8"
          />
          <path
            d="M108 178 C100 188 98 200 108 208 C124 218 148 212 156 198"
            fill="none"
            stroke="#22D3EE"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M70 200 L120 214 L170 200"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="1.8"
            opacity="0.8"
          />
        </motion.g>

        {/* filled metallic layer revealed by laser scan */}
        <g
          clipPath="url(#scanClip)"
          style={{
            opacity: outlineOnly ? 0 : 1,
          }}
        >
          <ellipse
            cx="120"
            cy="168"
            rx="88"
            ry="36"
            fill="#22D3EE"
            opacity="0.2"
          />
          <circle
            cx="120"
            cy="120"
            r="102"
            stroke="url(#gCyan)"
            strokeWidth="2"
            fill="none"
            opacity="0.5"
          />
          <circle
            cx="120"
            cy="120"
            r="92"
            stroke="url(#gGold)"
            strokeWidth="1.5"
            fill="none"
            opacity="0.4"
            strokeDasharray="6 5"
          />
          <path
            d="M78 128 C52 118 34 98 28 78 C42 84 58 92 72 104 C66 92 58 78 56 64 C70 76 86 96 94 118 C90 122 84 126 78 128 Z"
            fill="#0E1628"
            stroke="url(#gCyan)"
            strokeWidth="2.2"
          />
          <path
            d="M162 128 C188 118 206 98 212 78 C198 84 182 92 168 104 C174 92 182 78 184 64 C170 76 154 96 146 118 C150 122 156 126 162 128 Z"
            fill="#0E1628"
            stroke="url(#gGold)"
            strokeWidth="2.2"
          />
          <path
            d="M48 78 L72 52 H168 L192 78 L176 86 H64 Z"
            fill="#0B1220"
            stroke="url(#gGold)"
            strokeWidth="2.5"
          />
          <path
            d="M78 62 H162 L152 74 H88 Z"
            fill="url(#gGold)"
            opacity="0.9"
          />
          <path
            d="M96 66 H144"
            stroke="#22D3EE"
            strokeWidth="2"
            opacity="0.95"
          />
          <rect
            x="58"
            y="88"
            width="124"
            height="22"
            rx="4"
            fill="#061018"
            stroke="url(#gCyan)"
            strokeWidth="2"
          />
          <rect
            x="64"
            y="94"
            width="112"
            height="10"
            rx="2"
            fill="url(#gCyan)"
            opacity="0.4"
          />
          <path
            d="M70 99 H170"
            stroke="#ECFEFF"
            strokeWidth="1.2"
            opacity="0.85"
          />
          <path
            d="M92 168 C88 148 96 128 118 118 C128 114 138 116 146 122 C156 130 160 142 156 154 C152 168 140 178 122 180 C104 182 96 176 92 168 Z"
            fill="#0E1628"
            stroke="url(#gGold)"
            strokeWidth="3"
          />
          <path
            d="M146 122 C162 118 178 124 186 136 C190 142 188 148 180 150 C168 152 156 146 148 138 Z"
            fill="url(#gGold)"
            stroke="#FDE68A"
            strokeWidth="1.5"
          />
          <circle cx="132" cy="138" r="5.5" fill="#22D3EE" />
          <circle cx="133.5" cy="137" r="2" fill="#ECFEFF" />
          <path
            d="M108 178 C100 188 98 200 108 208 C124 218 148 212 156 198"
            fill="none"
            stroke="url(#gCyan)"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.9"
          />
          <path
            d="M70 200 L120 214 L170 200"
            fill="none"
            stroke="url(#gGold)"
            strokeWidth="2"
            opacity="0.75"
          />
          <path
            d="M82 208 L120 220 L158 208"
            fill="none"
            stroke="url(#gCyan)"
            strokeWidth="1.5"
            opacity="0.55"
          />
        </g>

        {/* laser scan beam */}
        {scanning ? (
          <motion.rect
            x="20"
            width="200"
            height="10"
            fill="url(#laserGrad)"
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 220, opacity: [0, 1, 1, 0] }}
            transition={{ duration: 0.78, ease: "linear" }}
            style={{ filter: "blur(0.5px)" }}
          />
        ) : null}
      </svg>
    </div>
  );
}
